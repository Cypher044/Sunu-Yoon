import express from "express";

export const searchRouter = express.Router();

const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org";
const NOMINATIM_EMAIL = process.env.NOMINATIM_EMAIL || "";
const BROWSER_USER_AGENT =
  process.env.NOMINATIM_USER_AGENT ||
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0 Safari/537.36";
const NOMINATIM_REFERER = process.env.FRONTEND_URL || "http://127.0.0.1:4174/";
const CACHE_TTL_MS = 5 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 30;
const SEARCH_TIMEOUT_MS = 12000;
const REVERSE_TIMEOUT_MS = 10000;
const SEARCH_RETRIES = 2;

const searchCache = new Map();
const requestLogByIp = new Map();

function getDefaultParams() {
  const params = {
    format: "jsonv2",
    addressdetails: "1",
    countrycodes: "sn",
    "accept-language": "fr",
  };

  if (NOMINATIM_EMAIL) {
    params.email = NOMINATIM_EMAIL;
  }

  return params;
}

function buildHeaders() {
  return {
    Accept: "application/json, text/plain, */*",
    "User-Agent": BROWSER_USER_AGENT,
    "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8",
    Referer: NOMINATIM_REFERER,
  };
}

function makeAbortSignal(timeoutMs) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  return { controller, timeoutId };
}

function getClientIp(req) {
  return req.ip || req.connection?.remoteAddress || "unknown";
}

function enforceRateLimit(req, res) {
  const clientIp = getClientIp(req);
  const now = Date.now();
  const previous = requestLogByIp.get(clientIp) ?? [];
  const recent = previous.filter((time) => now - time < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    res.status(429).json({
      error: "Trop de requetes",
      message: `Limite de ${MAX_REQUESTS_PER_WINDOW} requetes par minute depassee`,
      retryAfter: Math.ceil(RATE_LIMIT_WINDOW_MS / 1000),
    });
    return false;
  }

  recent.push(now);
  requestLogByIp.set(clientIp, recent);
  return true;
}

function getCachedSearch(query, req) {
  const cacheKey = `${query.toLowerCase()}::${getClientIp(req)}`;
  const cached = searchCache.get(cacheKey);

  if (!cached) {
    return null;
  }

  if (Date.now() - cached.timestamp > CACHE_TTL_MS) {
    searchCache.delete(cacheKey);
    return null;
  }

  return cached.data;
}

function setCachedSearch(query, req, data) {
  const cacheKey = `${query.toLowerCase()}::${getClientIp(req)}`;
  searchCache.set(cacheKey, {
    timestamp: Date.now(),
    data,
  });

  if (searchCache.size > 1000) {
    const oldestKey = searchCache.keys().next().value;
    searchCache.delete(oldestKey);
  }
}

function formatDisplayName(item) {
  const address = item.address ?? {};

  if (address.name || address.amenity || address.shop) {
    return address.name || address.amenity || address.shop;
  }

  if (address.road && address.city) {
    return `${address.road}, ${address.city}`;
  }

  if (address.road && address.town) {
    return `${address.road}, ${address.town}`;
  }

  if (address.city) {
    return address.city;
  }

  if (address.town) {
    return address.town;
  }

  if (item.display_name) {
    return item.display_name.split(",").slice(0, 2).join(",").trim();
  }

  return item.name || "Lieu inconnu";
}

function normalizeSearchResults(items) {
  return items
    .filter((item) => item.lat && item.lon)
    .map((item) => ({
      name: formatDisplayName(item),
      displayName: item.display_name,
      lat: Number.parseFloat(item.lat),
      lon: Number.parseFloat(item.lon),
      type: item.type,
      importance: item.importance || 0,
      address: {
        city: item.address?.city || item.address?.town || item.address?.village || null,
        country: item.address?.country || null,
        postcode: item.address?.postcode || null,
        road: item.address?.road || null,
        house_number: item.address?.house_number || null,
      },
      bbox: Array.isArray(item.boundingbox)
        ? {
            north: Number.parseFloat(item.boundingbox[0]),
            south: Number.parseFloat(item.boundingbox[1]),
            east: Number.parseFloat(item.boundingbox[2]),
            west: Number.parseFloat(item.boundingbox[3]),
          }
        : null,
    }))
    .sort((left, right) => (right.importance || 0) - (left.importance || 0));
}

function normalizeReverseResult(item) {
  return {
    name: formatDisplayName(item),
    displayName: item.display_name,
    lat: Number.parseFloat(item.lat),
    lon: Number.parseFloat(item.lon),
    type: item.type,
    address: item.address ?? {},
    bbox: Array.isArray(item.boundingbox)
      ? {
          north: Number.parseFloat(item.boundingbox[0]),
          south: Number.parseFloat(item.boundingbox[1]),
          east: Number.parseFloat(item.boundingbox[2]),
          west: Number.parseFloat(item.boundingbox[3]),
        }
      : null,
  };
}

async function fetchJsonFromNominatim(pathname, params, timeoutMs) {
  const query = new URLSearchParams(params);
  const { controller, timeoutId } = makeAbortSignal(timeoutMs);

  try {
    const response = await fetch(`${NOMINATIM_BASE_URL}${pathname}?${query.toString()}`, {
      signal: controller.signal,
      headers: buildHeaders(),
    });

    if (!response.ok) {
      const error = new Error(`Nominatim responded with ${response.status}`);
      error.statusCode = response.status;
      throw error;
    }

    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function fetchJsonFromNominatimWithRetry(pathname, params, timeoutMs, retries = SEARCH_RETRIES) {
  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fetchJsonFromNominatim(pathname, params, timeoutMs);
    } catch (error) {
      lastError = error;

      if (attempt === retries) {
        break;
      }

      const statusCode = error?.statusCode;
      const shouldRetry =
        isTimeoutError(error) ||
        isNetworkError(error) ||
        statusCode === 429 ||
        (typeof statusCode === "number" && statusCode >= 500);

      if (!shouldRetry) {
        break;
      }

      await wait(1000 * (attempt + 1));
    }
  }

  throw lastError;
}

function isTimeoutError(error) {
  return error?.name === "AbortError";
}

function isUpstreamError(error) {
  return typeof error?.statusCode === "number";
}

function isNetworkError(error) {
  const message = String(error?.message ?? "").toLowerCase();
  return (
    message.includes("fetch failed") ||
    message.includes("network") ||
    message.includes("socket") ||
    message.includes("econn") ||
    message.includes("enotfound") ||
    message.includes("etimedout")
  );
}

searchRouter.get("/", async (req, res) => {
  const query = String(req.query.q ?? "").trim();

  if (!query) {
    return res.status(400).json({
      error: "Parametre de recherche requis",
      message: 'Utilisez /api/search?q=dakar',
    });
  }

  if (query.length < 2) {
    return res.json([]);
  }

  if (!enforceRateLimit(req, res)) {
    return undefined;
  }

  const cached = getCachedSearch(query, req);
  if (cached) {
    return res.json(cached);
  }

  try {
    const data = await fetchJsonFromNominatimWithRetry(
      "/search",
      {
        ...getDefaultParams(),
        limit: "5",
        q: query,
      },
      SEARCH_TIMEOUT_MS,
    );

    const results = normalizeSearchResults(Array.isArray(data) ? data : []);
    setCachedSearch(query, req, results);
    return res.json(results);
  } catch (error) {
    console.error("Autocomplete Nominatim indisponible:", error.message);

    if (isTimeoutError(error) || isUpstreamError(error) || isNetworkError(error)) {
      return res.status(503).json({
        error: "Service externe indisponible",
        message: "Nominatim ne repond pas pour le moment. Reessayez dans quelques secondes.",
      });
    }

    return res.status(500).json({
      error: "Erreur interne",
      message: "Une erreur est survenue lors de la recherche",
    });
  }
});

searchRouter.get("/reverse", async (req, res) => {
  const lat = String(req.query.lat ?? "").trim();
  const lon = String(req.query.lon ?? "").trim();

  if (!lat || !lon) {
    return res.status(400).json({
      error: "Coordonnees requises",
      message: "Utilisez /api/search/reverse?lat=14.6928&lon=-17.4467",
    });
  }

  try {
    const data = await fetchJsonFromNominatimWithRetry(
      "/reverse",
      {
        ...getDefaultParams(),
        lat,
        lon,
        zoom: "18",
      },
      REVERSE_TIMEOUT_MS,
      1,
    );

    if (!data || data.error) {
      return res.status(404).json({
        error: "Lieu non trouve",
        message: "Aucun lieu trouve a ces coordonnees",
      });
    }

    return res.json(normalizeReverseResult(data));
  } catch (error) {
    console.error("Reverse geocoding Nominatim indisponible:", error.message);

    if (isTimeoutError(error)) {
      return res.status(408).json({
        error: "Timeout",
        message: "La recherche inversee a pris trop de temps",
      });
    }

    if (isUpstreamError(error) || isNetworkError(error)) {
      return res.json({
        name: "Votre position",
        displayName: `${lat}, ${lon}`,
        lat: Number.parseFloat(lat),
        lon: Number.parseFloat(lon),
        type: "coordinate",
        address: {},
        bbox: null,
        fallback: true,
      });
    }

    return res.status(500).json({
      error: "Erreur interne",
      message: "Une erreur est survenue lors de la recherche inversee",
    });
  }
});

searchRouter.get("/health", async (_req, res) => {
  try {
    await fetchJsonFromNominatimWithRetry(
      "/search",
      {
        format: "json",
        q: "dakar",
        limit: "1",
      },
      6000,
      0,
    );

    return res.json({
      status: "healthy",
      nominatim: "available",
      cacheSize: searchCache.size,
      rateLimitEntries: requestLogByIp.size,
    });
  } catch (error) {
    return res.status(503).json({
      status: "unhealthy",
      nominatim: "unavailable",
      error: error.message,
    });
  }
});

export default searchRouter;

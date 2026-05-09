const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:4012/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    let errorMessage = "Une erreur est survenue.";

    try {
      const errorPayload = await response.json();
      errorMessage = errorPayload.message ?? errorMessage;
    } catch {
      errorMessage = response.statusText || errorMessage;
    }

    throw new Error(errorMessage);
  }

  return response.json();
}

export const api = {
  getAlerts() {
    return request("/alerts");
  },
  createAlert(payload) {
    return request("/alerts", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getReports() {
    return request("/reports");
  },
  createReport(payload) {
    return request("/reports", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  searchPlaces(query) {
    return request(`/search?q=${encodeURIComponent(query)}`);
  },
  reverseSearch(lat, lon) {
    return request(`/search/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`);
  },
  calculateRoute(payload) {
    return request("/routing/route", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};

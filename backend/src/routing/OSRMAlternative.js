/**
 * Alternative OSRM pour le calcul d'itinéraire
 * Utilise l'API publique OSRM ou une instance locale
 */

export class OSRMAlternative {
  constructor(options = {}) {
    this.baseUrl = options.baseUrl || 'https://router.project-osrm.org';
    this.profile = options.profile || 'driving'; // driving, foot, bike
    this.timeout = options.timeout || 10000; // 10 secondes
  }

  /**
   * Calcule un itinéraire avec OSRM
   */
  async calculateRoute(startLat, startLng, endLat, endLng, options = {}) {
    const {
      alternatives = false,
      overview = 'full', // simplified, full, false
      geometries = 'geojson', // geojson, polyline, polyline6
      steps = true,
      annotations = true
    } = options;

    try {
      // Construire l'URL OSRM
      const coordinates = `${startLng},${startLat};${endLng},${endLat}`;
      const url = `${this.baseUrl}/route/v1/${this.profile}/${coordinates}?` +
        `alternatives=${alternatives}&` +
        `overview=${overview}&` +
        `geometries=${geometries}&` +
        `steps=${steps}&` +
        `annotations=${annotations}`;

      // Appeler l'API OSRM
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'SUNU-YOON/1.0'
        },
        signal: AbortSignal.timeout(this.timeout)
      });

      if (!response.ok) {
        throw new Error(`OSRM API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      if (data.code !== 'Ok') {
        throw new Error(`OSRM error: ${data.message}`);
      }

      // Transformer la réponse OSRM vers notre format
      return this.transformOSRMResponse(data);

    } catch (error) {
      console.error('Erreur OSRM:', error);
      throw new Error(`Impossible de calculer l'itinéraire avec OSRM: ${error.message}`);
    }
  }

  /**
   * Transforme la réponse OSRM vers notre format standard
   */
  transformOSRMResponse(osrmData) {
    const routes = osrmData.routes.map((route, index) => ({
      id: `osrm-${index}`,
      distance: route.distance / 1000, // Convertir en km
      duration: route.duration / 60, // Convertir en minutes
      coordinates: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      instructions: this.extractInstructions(route.legs),
      roadTypes: this.extractRoadTypes(route.legs),
      geometry: route.geometry,
      confidence: route.confidence || 1.0,
      isPrimary: index === 0
    }));

    return {
      primary: routes[0],
      alternatives: routes.slice(1),
      metadata: {
        source: 'OSRM',
        profile: this.profile,
        waypoints: osrmData.waypoints.map(wp => ({
          location: [wp.location[1], wp.location[0]], // [lat, lng]
          name: wp.name || 'Point'
        })),
        bbox: osrmData.bbox
      }
    };
  }

  /**
   * Extrait les instructions de navigation depuis les legs OSRM
   */
  extractInstructions(legs) {
    const instructions = [];
    
    legs.forEach((leg, legIndex) => {
      leg.steps.forEach((step, stepIndex) => {
        instructions.push({
          instruction: step.maneuver.instruction || `Continuer sur ${step.name}`,
          distance: step.distance / 1000, // km
          duration: step.duration / 60, // minutes
          name: step.name || 'Route sans nom',
          mode: step.mode || 'driving',
          maneuver: {
            type: step.maneuver.type,
            modifier: step.maneuver.modifier,
            bearing_before: step.maneuver.bearing_before,
            bearing_after: step.maneuver.bearing_after,
            location: [step.maneuver.location[1], step.maneuver.location[0]]
          }
        });
      });
    });

    return instructions;
  }

  /**
   * Extrait les types de routes utilisées
   */
  extractRoadTypes(legs) {
    const roadTypes = new Set();
    
    legs.forEach(leg => {
      leg.steps.forEach(step => {
        if (step.name && step.mode === 'driving') {
          roadTypes.add(step.name);
        }
      });
    });

    return Array.from(roadTypes);
  }

  /**
   * Matrice de distances (pour optimisations futures)
   */
  async calculateDistanceMatrix(coordinates, options = {}) {
    const {
      sources = [],
      destinations = [],
      annotations = ['distance', 'duration']
    } = options;

    try {
      const coords = coordinates.map(([lat, lng]) => `${lng},${lat}`).join(';');
      const url = `${this.baseUrl}/table/v1/${this.profile}/${coords}?` +
        `annotations=${annotations.join(',')}` +
        (sources.length ? `&sources=${sources.join(',')}` : '') +
        (destinations.length ? `&destinations=${destinations.join(',')}` : '');

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'SUNU-YOON/1.0'
        },
        signal: AbortSignal.timeout(this.timeout)
      });

      if (!response.ok) {
        throw new Error(`OSRM Matrix API error: ${response.status}`);
      }

      const data = await response.json();
      return data;

    } catch (error) {
      console.error('Erreur matrice OSRM:', error);
      throw error;
    }
  }

  /**
   * Recherche d'itinéraires proches (nearest)
   */
  async findNearest(lat, lng, number = 1) {
    try {
      const url = `${this.baseUrl}/nearest/v1/${this.profile}/${lng},${lat}?number=${number}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'SUNU-YOON/1.0'
        },
        signal: AbortSignal.timeout(this.timeout)
      });

      if (!response.ok) {
        throw new Error(`OSRM Nearest API error: ${response.status}`);
      }

      const data = await response.json();
      return data.waypoints.map(wp => ({
        location: [wp.location[1], wp.location[0]], // [lat, lng]
        name: wp.name || 'Point',
        distance: wp.distance // mètres
      }));

    } catch (error) {
      console.error('Erreur nearest OSRM:', error);
      throw error;
    }
  }

  /**
   * Matching de trace (pour corriger les traces GPS)
   */
  async matchTrace(coordinates, options = {}) {
    const {
      gaps = 'split',
      tidy = true,
      geometry = 'geojson'
    } = options;

    try {
      const coords = coordinates.map(([lat, lng]) => `${lng},${lat}`).join(';');
      const url = `${this.baseUrl}/match/v1/${this.profile}/${coords}?` +
        `gaps=${gaps}&` +
        `tidy=${tidy}&` +
        `geometries=${geometry}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'SUNU-YOON/1.0'
        },
        signal: AbortSignal.timeout(this.timeout)
      });

      if (!response.ok) {
        throw new Error(`OSRM Match API error: ${response.status}`);
      }

      const data = await response.json();
      return data;

    } catch (error) {
      console.error('Erreur match OSRM:', error);
      throw error;
    }
  }

  /**
   * Vérifie si OSRM est disponible
   */
  async healthCheck() {
    try {
      const response = await fetch(`${this.baseUrl}/version`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000)
      });

      if (!response.ok) {
        throw new Error(`OSRM health check failed: ${response.status}`);
      }

      const version = await response.json();
      return {
        available: true,
        version: version.version,
        build_date: version.build_date
      };

    } catch (error) {
      return {
        available: false,
        error: error.message
      };
    }
  }

  /**
   * Configure le profil de routage
   */
  setProfile(profile) {
    const validProfiles = ['driving', 'foot', 'bike'];
    if (validProfiles.includes(profile)) {
      this.profile = profile;
    } else {
      throw new Error(`Profil invalide: ${profile}. Profils valides: ${validProfiles.join(', ')}`);
    }
  }

  /**
   * Configure l'URL de base (pour instance locale)
   */
  setBaseUrl(url) {
    this.baseUrl = url;
  }
}

/**
 * Instance par défaut pour utilisation rapide
 */
export const osrmService = new OSRMAlternative({
  baseUrl: process.env.OSRM_BASE_URL || 'https://router.project-osrm.org',
  profile: process.env.OSRM_PROFILE || 'driving',
  timeout: parseInt(process.env.OSRM_TIMEOUT) || 10000
});

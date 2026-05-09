import { allLocations } from '../data/senegalLocations.js';

// Moteur de recherche intelligent pour le Sénégal
export class SearchEngine {
  constructor() {
    this.locations = allLocations;
    this.recentSearches = JSON.parse(localStorage.getItem('senegal-recent-searches') || '[]');
  }

  // Recherche par texte avec scoring intelligent
  search(query, limit = 10) {
    if (!query || query.trim().length < 2) {
      return this.getRecentSearches();
    }

    const normalizedQuery = query.toLowerCase().trim();
    const results = [];
    
    // Scoring algorithm pour les résultats de recherche
    for (const location of this.locations) {
      let score = 0;
      
      // Score exact match (100 points)
      if (location.searchTerms === normalizedQuery) {
        score += 100;
      }
      
      // Score pour le nom exact (80 points)
      if (location.name.toLowerCase() === normalizedQuery) {
        score += 80;
      }
      
      // Score pour le début du nom (60 points)
      if (location.name.toLowerCase().startsWith(normalizedQuery)) {
        score += 60;
      }
      
      // Score pour les mots contenus (40 points par mot)
      const queryWords = normalizedQuery.split(' ');
      for (const word of queryWords) {
        if (location.searchTerms.includes(word)) {
          score += 40;
        }
      }
      
      // Score pour la région (30 points)
      if (location.region.toLowerCase().includes(normalizedQuery)) {
        score += 30;
      }
      
      // Score pour le type (20 points)
      if (location.type.toLowerCase().includes(normalizedQuery)) {
        score += 20;
      }
      
      // Score pour la catégorie (15 points)
      if (location.category.toLowerCase().includes(normalizedQuery)) {
        score += 15;
      }
      
      // Score pour la proximité lexicographique (10 points)
      const distance = this.levenshteinDistance(normalizedQuery, location.name.toLowerCase());
      if (distance <= 2) {
        score += (2 - distance) * 5;
      }
      
      if (score > 0) {
        results.push({
          ...location,
          score,
          matchType: this.getMatchType(normalizedQuery, location)
        });
      }
    }
    
    // Trier par score décroissant
    results.sort((a, b) => b.score - a.score);
    
    return results.slice(0, limit);
  }

  // Algorithme de distance de Levenshtein
  levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  // Déterminer le type de correspondance
  getMatchType(query, location) {
    const normalizedQuery = query.toLowerCase();
    const normalizedName = location.name.toLowerCase();
    
    if (normalizedName === normalizedQuery) return 'exact';
    if (normalizedName.startsWith(normalizedQuery)) return 'prefix';
    if (normalizedName.includes(normalizedQuery)) return 'contains';
    if (location.region.toLowerCase() === normalizedQuery) return 'region';
    if (location.type.toLowerCase() === normalizedQuery) return 'type';
    return 'fuzzy';
  }

  // Obtenir les recherches récentes
  getRecentSearches(limit = 5) {
    return this.recentSearches.slice(0, limit);
  }

  // Ajouter une recherche récente
  addRecentSearch(location) {
    // Supprimer si déjà présent
    this.recentSearches = this.recentSearches.filter(item => item.id !== location.id);
    
    // Ajouter au début
    this.recentSearches.unshift({
      ...location,
      timestamp: Date.now()
    });
    
    // Limiter à 10 recherches
    this.recentSearches = this.recentSearches.slice(0, 10);
    
    // Sauvegarder dans localStorage
    localStorage.setItem('senegal-recent-searches', JSON.stringify(this.recentSearches));
  }

  // Obtenir des suggestions populaires
  getPopularSuggestions(limit = 8) {
    const popular = [
      'plateau', 'medina', 'mermoz', 'ouakam', 'fann', 'almadies', 'yoff',
      'aéroport dakar', 'université dakar', 'marché tilene', 'place indépendance',
      'thiès', 'saint louis', 'kaolack', 'ziguinchor'
    ];
    
    const suggestions = [];
    for (const suggestion of popular) {
      const results = this.search(suggestion, 1);
      if (results.length > 0) {
        suggestions.push(results[0]);
      }
    }
    
    return suggestions.slice(0, limit);
  }

  // Géocodage d'une adresse
  geocode(address) {
    const results = this.search(address, 1);
    return results.length > 0 ? results[0] : null;
  }

  // Géocodage inversé (trouver le lieu le plus proche)
  reverseGeocode(lat, lng, maxDistance = 5) {
    let closest = null;
    let minDistance = Infinity;
    
    for (const location of this.locations) {
      const distance = this.calculateDistance(lat, lng, location.lat, location.lng);
      
      if (distance < minDistance && distance <= maxDistance) {
        minDistance = distance;
        closest = location;
      }
    }
    
    return closest ? { ...closest, distance: minDistance } : null;
  }

  // Calcul de distance entre deux points (Haversine)
  calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Rayon de la Terre en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }
}

// Instance globale du moteur de recherche
export const searchEngine = new SearchEngine();

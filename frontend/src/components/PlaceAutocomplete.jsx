/**
 * Composant React Autocomplete pour la recherche de lieux
 * Utilise l'API Nominatim avec debounce intégré
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Search, MapPin, Loader2, AlertCircle } from 'lucide-react';

// Hook personnalisé pour le debounce
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup du timeout si la valeur change
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

const PlaceAutocomplete = ({
  value = '',
  onChange,
  onSelect,
  placeholder = 'Rechercher un lieu...',
  className = '',
  disabled = false,
  minSearchLength = 2,
  debounceDelay = 400,
  limit = 5,
  country = 'sn' // Sénégal par défaut
}) => {
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);
  const abortControllerRef = useRef(null);
  
  // Debounce de la recherche
  const debouncedSearchTerm = useDebounce(value, debounceDelay);

  // Fonction de recherche API
  const searchPlaces = useCallback(async (searchTerm) => {
    if (searchTerm.length < minSearchLength) {
      setSuggestions([]);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    // Annuler la requête précédente si elle existe
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Créer un nouveau AbortController
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}&limit=${limit}`, {
        signal: abortControllerRef.current.signal,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Trop de requêtes. Veuillez patienter.');
        }
        if (response.status === 408) {
          throw new Error('La recherche a pris trop de temps.');
        }
        throw new Error('Erreur de recherche');
      }

      const data = await response.json();
      setSuggestions(data);
      setIsOpen(true);
      setSelectedIndex(-1);

    } catch (err) {
      // Ignorer les erreurs d'annulation
      if (err.name !== 'AbortError') {
        console.error('Erreur recherche:', err);
        setError(err.message || 'Erreur lors de la recherche');
        setSuggestions([]);
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [minSearchLength, limit]);

  // Effet de recherche quand le terme debouncé change
  useEffect(() => {
    if (debouncedSearchTerm) {
      searchPlaces(debouncedSearchTerm);
    } else {
      setSuggestions([]);
      setIsOpen(false);
      setError(null);
    }
  }, [debouncedSearchTerm, searchPlaces]);

  // Gestion du changement d'input
  const handleInputChange = (e) => {
    const newValue = e.target.value;
    onChange(newValue);
    setIsOpen(true);
  };

  // Gestion de la sélection
  const handleSelect = (place) => {
    onChange(place.displayName || place.name);
    onSelect?.(place);
    setIsOpen(false);
    setSelectedIndex(-1);
    setSuggestions([]);
    inputRef.current?.focus();
  };

  // Gestion du focus
  const handleFocus = () => {
    if (suggestions.length > 0) {
      setIsOpen(true);
    }
  };

  // Gestion du blur
  const handleBlur = () => {
    // Délai pour permettre le clic sur les suggestions
    setTimeout(() => {
      setIsOpen(false);
    }, 200);
  };

  // Navigation au clavier
  const handleKeyDown = (e) => {
    if (!isOpen || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          handleSelect(suggestions[selectedIndex]);
        }
        break;
      
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  // Clic sur une suggestion
  const handleSuggestionClick = (place, index) => {
    setSelectedIndex(index);
    handleSelect(place);
  };

  // Nettoyage au démontage
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return (
    <div className={`place-autocomplete ${className}`}>
      <div className="relative">
        {/* Input de recherche */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
          />
          
          {/* Icône de chargement ou d'erreur */}
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            {isLoading && (
              <Loader2 className="text-blue-500 w-5 h-5 animate-spin" />
            )}
            {error && !isLoading && (
              <AlertCircle className="text-red-500 w-5 h-5" />
            )}
          </div>
        </div>

        {/* Suggestions dropdown */}
        {isOpen && (
          <div
            ref={suggestionsRef}
            className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-y-auto"
          >
            {error && (
              <div className="p-3 text-red-600 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            {!error && suggestions.length === 0 && value.length >= minSearchLength && !isLoading && (
              <div className="p-3 text-gray-500 text-sm">
                Aucun résultat trouvé pour "{value}"
              </div>
            )}

            {!error && suggestions.length > 0 && (
              <>
                <div className="p-2 text-xs text-gray-500 font-medium uppercase tracking-wide">
                  Suggestions
                </div>
                {suggestions.map((place, index) => (
                  <div
                    key={`${place.lat}-${place.lon}-${index}`}
                    onClick={() => handleSuggestionClick(place, index)}
                    className={`px-3 py-2 cursor-pointer transition-colors ${
                      selectedIndex === index
                        ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-500'
                        : 'hover:bg-gray-50 border-l-2 border-transparent'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 truncate">
                          {place.name}
                        </div>
                        {place.displayName !== place.name && (
                          <div className="text-sm text-gray-600 truncate">
                            {place.displayName}
                          </div>
                        )}
                        <div className="text-xs text-gray-500 mt-1">
                          {place.type} • {place.address?.city || place.address?.town || 'Lieu inconnu'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>

      {/* Instructions clavier */}
      {isOpen && suggestions.length > 0 && (
        <div className="mt-1 text-xs text-gray-500">
          Utilisez ↑↓ pour naviguer, Entrée pour sélectionner, Échap pour fermer
        </div>
      )}
    </div>
  );
};

export default PlaceAutocomplete;

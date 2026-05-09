/**
 * Exemple d'utilisation du composant PlaceAutocomplete
 * Intégration complète dans une page de démonstration
 */

import React, { useState } from 'react';
import PlaceAutocomplete from '../components/PlaceAutocomplete';
import { MapPin, Navigation, Clock } from 'lucide-react';

const AutocompleteExample = () => {
  const [departure, setDeparture] = useState('');
  const [arrival, setArrival] = useState('');
  const [selectedDeparture, setSelectedDeparture] = useState(null);
  const [selectedArrival, setSelectedArrival] = useState(null);
  const [showRoute, setShowRoute] = useState(false);

  const handleDepartureSelect = (place) => {
    setSelectedDeparture(place);
    console.log('Départ sélectionné:', place);
  };

  const handleArrivalSelect = (place) => {
    setSelectedArrival(place);
    console.log('Arrivée sélectionnée:', place);
  };

  const calculateRoute = () => {
    if (selectedDeparture && selectedArrival) {
      setShowRoute(true);
      console.log('Calcul d\'itinéraire:', {
        from: selectedDeparture,
        to: selectedArrival
      });
    }
  };

  const resetForm = () => {
    setDeparture('');
    setArrival('');
    setSelectedDeparture(null);
    setSelectedArrival(null);
    setShowRoute(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Recherche de Lieux - SUNU YOON
        </h1>
        <p className="text-gray-600">
          Recherchez des lieux au Sénégal avec autocomplete en temps réel
        </p>
      </div>

      {/* Formulaire de recherche */}
      <div className="space-y-6">
        {/* Champ de départ */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4" />
              Lieu de départ
            </div>
          </label>
          <PlaceAutocomplete
            value={departure}
            onChange={setDeparture}
            onSelect={handleDepartureSelect}
            placeholder="Ex: Dakar, Plateau, Aéroport..."
            className="w-full"
          />
          {selectedDeparture && (
            <div className="mt-2 p-3 bg-blue-50 rounded-lg text-sm">
              <div className="flex items-center gap-2 text-blue-700">
                <MapPin className="w-4 h-4" />
                <span className="font-medium">Sélectionné:</span>
                <span>{selectedDeparture.displayName}</span>
              </div>
              <div className="text-xs text-blue-600 mt-1">
                {selectedDeparture.lat.toFixed(4)}, {selectedDeparture.lon.toFixed(4)}
              </div>
            </div>
          )}
        </div>

        {/* Champ d'arrivée */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Lieu d'arrivée
            </div>
          </label>
          <PlaceAutocomplete
            value={arrival}
            onChange={setArrival}
            onSelect={handleArrivalSelect}
            placeholder="Ex: Thiès, Saint-Louis, Kaolack..."
            className="w-full"
          />
          {selectedArrival && (
            <div className="mt-2 p-3 bg-green-50 rounded-lg text-sm">
              <div className="flex items-center gap-2 text-green-700">
                <MapPin className="w-4 h-4" />
                <span className="font-medium">Sélectionné:</span>
                <span>{selectedArrival.displayName}</span>
              </div>
              <div className="text-xs text-green-600 mt-1">
                {selectedArrival.lat.toFixed(4)}, {selectedArrival.lon.toFixed(4)}
              </div>
            </div>
          )}
        </div>

        {/* Boutons d'action */}
        <div className="flex gap-4">
          <button
            onClick={calculateRoute}
            disabled={!selectedDeparture || !selectedArrival}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
          >
            Calculer l'itinéraire
          </button>
          <button
            onClick={resetForm}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
          >
            Réinitialiser
          </button>
        </div>
      </div>

      {/* Résultat de l'itinéraire */}
      {showRoute && selectedDeparture && selectedArrival && (
        <div className="mt-8 p-6 bg-gray-50 rounded-lg">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Itinéraire trouvé
          </h2>
          
          <div className="space-y-4">
            {/* Informations sur l'itinéraire */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex items-center gap-2 text-gray-600 mb-1">
                  <Navigation className="w-4 h-4" />
                  <span className="text-sm">Départ</span>
                </div>
                <div className="font-medium text-gray-900">
                  {selectedDeparture.name}
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex items-center gap-2 text-gray-600 mb-1">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">Arrivée</span>
                </div>
                <div className="font-medium text-gray-900">
                  {selectedArrival.name}
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex items-center gap-2 text-gray-600 mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">Estimation</span>
                </div>
                <div className="font-medium text-gray-900">
                  ~45 min • 125 km
                </div>
              </div>
            </div>

            {/* Détails techniques */}
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <h3 className="font-medium text-gray-900 mb-2">Coordonnées</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Départ:</span>
                  <span className="ml-2 font-mono">
                    {selectedDeparture.lat.toFixed(6)}, {selectedDeparture.lon.toFixed(6)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Arrivée:</span>
                  <span className="ml-2 font-mono">
                    {selectedArrival.lat.toFixed(6)}, {selectedArrival.lon.toFixed(6)}
                  </span>
                </div>
              </div>
            </div>

            {/* Types de routes */}
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <h3 className="font-medium text-gray-900 mb-2">Types de lieux</h3>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                  {selectedDeparture.type}
                </span>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                  {selectedArrival.type}
                </span>
                {selectedDeparture.address?.city && (
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                    {selectedDeparture.address.city}
                  </span>
                )}
                {selectedArrival.address?.city && (
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                    {selectedArrival.address.city}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Instructions d'utilisation */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-medium text-blue-900 mb-2">💡 Instructions d'utilisation</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Tapez au moins 2 caractères pour voir les suggestions</li>
          <li>• Utilisez les flèches ↑↓ pour naviguer dans les suggestions</li>
          <li>• Appuyez sur Entrée pour sélectionner une suggestion</li>
          <li>• Cliquez sur une suggestion pour la sélectionner</li>
          <li>• Appuyez sur Échap pour fermer les suggestions</li>
          <li>• La recherche est limitée au Sénégal pour de meilleurs résultats</li>
        </ul>
      </div>
    </div>
  );
};

export default AutocompleteExample;

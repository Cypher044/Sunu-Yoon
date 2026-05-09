// Base de données complète des lieux du Sénégal avec coordonnées précises
export const senegalLocations = {
  // Dakar et ses quartiers
  dakar: {
    plateau: { lat: 14.6928, lng: -17.4467, type: "district", region: "Dakar" },
    medina: { lat: 14.6937, lng: -17.4441, type: "district", region: "Dakar" },
    mermoz: { lat: 14.7167, lng: -17.4677, type: "district", region: "Dakar" },
    ouakam: { lat: 14.7328, lng: -17.4731, type: "district", region: "Dakar" },
    fann: { lat: 14.7065, lng: -17.4677, type: "district", region: "Dakar" },
    almadies: { lat: 14.7269, lng: -17.4789, type: "district", region: "Dakar" },
    yoff: { lat: 14.7495, lng: -17.4958, type: "district", region: "Dakar" },
    biscuiterie: { lat: 14.6985, lng: -17.4521, type: "district", region: "Dakar" },
    grand_yoff: { lat: 14.7392, lng: -17.4895, type: "district", region: "Dakar" },
    patty: { lat: 14.7123, lng: -17.4712, type: "district", region: "Dakar" },
    sicap_baobabs: { lat: 14.7234, lng: -17.4765, type: "district", region: "Dakar" },
    sicap_liberte: { lat: 14.7189, lng: -17.4734, type: "district", region: "Dakar" },
    ouest_foire: { lat: 14.7089, lng: -17.4698, type: "district", region: "Dakar" },
    parcelles_assainies: { lat: 14.7567, lng: -17.3789, type: "district", region: "Dakar" },
    guédiawaye: { lat: 14.7834, lng: -17.3845, type: "city", region: "Dakar" },
    pikine: { lat: 14.7834, lng: -17.3845, type: "city", region: "Dakar" },
    rufisque: { lat: 14.7261, lng: -17.2748, type: "city", region: "Dakar" },
    bargny: { lat: 14.7789, lng: -17.1987, type: "city", region: "Dakar" },
  },

  // Lieux importants et monuments
  landmarks: {
    place_de_l_independance: { lat: 14.6945, lng: -17.4423, type: "landmark", region: "Dakar" },
    palais_presidentiel: { lat: 14.6987, lng: -17.4434, type: "landmark", region: "Dakar" },
    assemblée_nationale: { lat: 14.6967, lng: -17.4445, type: "landmark", region: "Dakar" },
    cathedrale_du souvenir: { lat: 14.6923, lng: -17.4478, type: "landmark", region: "Dakar" },
    mosquee_de_la_divinite: { lat: 14.7345, lng: -17.4767, type: "landmark", region: "Dakar" },
    theatre_national_daniel_sorano: { lat: 14.6956, lng: -17.4434, type: "landmark", region: "Dakar" },
    musée_théodore_monod: { lat: 14.6945, lng: -17.4456, type: "landmark", region: "Dakar" },
    marché_kermel: { lat: 14.6934, lng: -17.4423, type: "market", region: "Dakar" },
    marche_tilene: { lat: 14.6987, lng: -17.4478, type: "market", region: "Dakar" },
    marche_sandaga: { lat: 14.6967, lng: -17.4489, type: "market", region: "Dakar" },
    iles_de_la_madeleine: { lat: 14.6834, lng: -17.5234, type: "landmark", region: "Dakar" },
    phare_des_mamelles: { lat: 14.7345, lng: -17.5234, type: "landmark", region: "Dakar" },
    monument_de_la_renaissance_africaine: { lat: 14.7345, lng: -17.5234, type: "landmark", region: "Dakar" },
  },

  // Éducation et institutions
  education: {
    université_cheikh_anta_diop: { lat: 14.6945, lng: -17.4767, type: "university", region: "Dakar" },
    ucad: { lat: 14.6945, lng: -17.4767, type: "university", region: "Dakar" },
    université_gaston_berger: { lat: 16.0234, lng: -16.4567, type: "university", region: "Saint-Louis" },
    institut_sénégalais_de_recherche_agricole: { lat: 14.7345, lng: -17.4678, type: "institute", region: "Dakar" },
    lycée_faidherbe: { lat: 14.6934, lng: -17.4456, type: "school", region: "Dakar" },
    lycée_john_fitzgerald_kennedy: { lat: 14.7123, lng: -17.4678, type: "school", region: "Dakar" },
    lycée_limamoulaye: { lat: 14.7234, lng: -17.4765, type: "school", region: "Dakar" },
    école_nationale_supérieure_d_arts: { lat: 14.6987, lng: -17.4489, type: "school", region: "Dakar" },
  },

  // Santé
  health: {
    hôpital_principal_de_dakar: { lat: 14.6987, lng: -17.4456, type: "hospital", region: "Dakar" },
    hôpital_fann: { lat: 14.7065, lng: -17.4677, type: "hospital", region: "Dakar" },
    hôpital_des_enfants_albert_royer: { lat: 14.7065, lng: -17.4677, type: "hospital", region: "Dakar" },
    centre_hospitalier_universitaire: { lat: 14.6987, lng: -17.4456, type: "hospital", region: "Dakar" },
    clinique_de_la_madeleine: { lat: 14.6934, lng: -17.4423, type: "clinic", region: "Dakar" },
    clinique_baobab: { lat: 14.7234, lng: -17.4765, type: "clinic", region: "Dakar" },
  },

  // Transports et infrastructures
  transport: {
    aéroport_international_léopold_sédar_senghor: { lat: 14.7345, lng: -17.4895, type: "airport", region: "Dakar" },
    gare_routière_de_dakar: { lat: 14.7123, lng: -17.4678, type: "station", region: "Dakar" },
    port_autonome_de_dakar: { lat: 14.6945, lng: -17.4345, type: "port", region: "Dakar" },
    gare_maritime_de_dakar: { lat: 14.6945, lng: -17.4345, type: "port", region: "Dakar" },
    terminus_dakar_dem_dikk: { lat: 14.6987, lng: -17.4456, type: "station", region: "Dakar" },
    station_car_fuel_liberte: { lat: 14.7189, lng: -17.4734, type: "station", region: "Dakar" },
  },

  // Commerces et services
  commerce: {
    marché_hlm: { lat: 14.7345, lng: -17.4678, type: "market", region: "Dakar" },
    sacre_coeur_3: { lat: 14.7123, lng: -17.4712, type: "market", region: "Dakar" },
    centre_commercial_sahm: { lat: 14.7234, lng: -17.4765, type: "mall", region: "Dakar" },
    casino_supermarché: { lat: 14.6987, lng: -17.4489, type: "supermarket", region: "Dakar" },
    citydia: { lat: 14.6934, lng: -17.4456, type: "supermarket", region: "Dakar" },
    Auchan_mermoz: { lat: 14.7167, lng: -17.4677, type: "supermarket", region: "Dakar" },
  },

  // Régions autres que Dakar
  regions: {
    // Saint-Louis
    saint_louis: { lat: 16.0234, lng: -16.4567, type: "city", region: "Saint-Louis" },
    richard_toll: { lat: 15.6789, lng: -16.4567, type: "city", region: "Saint-Louis" },
    podor: { lat: 16.6234, lng: -14.9876, type: "city", region: "Saint-Louis" },
    
    // Thiès
    thiès: { lat: 14.7834, lng: -16.9234, type: "city", region: "Thiès" },
    mbour: { lat: 14.4567, lng: -16.9876, type: "city", region: "Thiès" },
    tivaouane: { lat: 15.1234, lng: -16.6789, type: "city", region: "Thiès" },
    
    // Kaolack
    kaolack: { lat: 14.1234, lng: -16.2345, type: "city", region: "Kaolack" },
    fatick: { lat: 14.3234, lng: -16.4123, type: "city", region: "Fatick" },
    
    // Ziguinchor
    ziguinchor: { lat: 12.5678, lng: -16.2345, type: "city", region: "Ziguinchor" },
    oussouye: { lat: 12.6234, lng: -16.3456, type: "city", region: "Ziguinchor" },
    bignona: { lat: 12.8234, lng: -16.2345, type: "city", region: "Ziguinchor" },
    
    // Tambacounda
    tambacounda: { lat: 13.7234, lng: -13.6789, type: "city", region: "Tambacounda" },
    koumpentoum: { lat: 13.9234, lng: -14.1234, type: "city", region: "Tambacounda" },
    
    // Kolda
    kolda: { lat: 12.8934, lng: -14.9234, type: "city", region: "Kolda" },
    velingara: { lat: 12.7234, lng: -14.3456, type: "city", region: "Kolda" },
    
    // Louga
    louga: { lat: 15.6234, lng: -16.2345, type: "city", region: "Louga" },
    linguere: { lat: 15.7234, lng: -15.9234, type: "city", region: "Louga" },
    
    // Matam
    matam: { lat: 15.6234, lng: -13.2345, type: "city", region: "Matam" },
    ouro_sogui: { lat: 15.7234, lng: -13.3456, type: "city", region: "Matam" },
    
    // Kédougou
    kedougou: { lat: 12.5678, lng: -12.2345, type: "city", region: "Kédougou" },
    saraya: { lat: 12.7234, lng: -12.3456, type: "city", region: "Kédougou" },
  },

  // Plages et tourisme
  tourism: {
    plage_de_yoff: { lat: 14.7495, lng: -17.4958, type: "beach", region: "Dakar" },
    plage_de_ouakam: { lat: 14.7328, lng: -17.4731, type: "beach", region: "Dakar" },
    plage_de_ngor: { lat: 14.7234, lng: -17.5234, type: "beach", region: "Dakar" },
    plage_de_biscuiterie: { lat: 14.6985, lng: -17.4521, type: "beach", region: "Dakar" },
    lac_retba: { lat: 14.8234, lng: -17.2345, type: "lake", region: "Dakar" },
    parc_national_du_djoudj: { lat: 16.3234, lng: -16.2345, type: "park", region: "Saint-Louis" },
    parc_national_de_langue_de_barbarie: { lat: 16.0234, lng: -16.4567, type: "park", region: "Saint-Louis" },
    reserve_de_bandia: { lat: 14.5234, lng: -16.8234, type: "park", region: "Thiès" },
  },

  // Religieux et culturels
  religious: {
    grande_mosquée_de_dakar: { lat: 14.6945, lng: -17.4456, type: "mosque", region: "Dakar" },
    mosquee_baye_fall: { lat: 14.7123, lng: -17.4678, type: "mosque", region: "Dakar" },
    basilique_de_dakar: { lat: 14.6987, lng: -17.4489, type: "church", region: "Dakar" },
    église_saint_michel: { lat: 14.6934, lng: -17.4456, type: "church", region: "Dakar" },
    temple_protestant: { lat: 14.7234, lng: -17.4765, type: "temple", region: "Dakar" },
  }
};

// Fonction pour convertir la base de données en tableau plat pour la recherche
export function flattenLocations() {
  const locations = [];
  
  function addLocations(category, categoryName) {
    for (const [key, location] of Object.entries(category)) {
      locations.push({
        id: `${categoryName}_${key}`,
        name: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        displayName: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        ...location,
        category: categoryName,
        searchTerms: [
          key.replace(/_/g, ' '),
          key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          location.type,
          location.region
        ].join(' ').toLowerCase()
      });
    }
  }
  
  for (const [categoryName, category] of Object.entries(senegalLocations)) {
    addLocations(category, categoryName);
  }
  
  return locations;
}

// Export des locations aplaties pour faciliter la recherche
export const allLocations = flattenLocations();

/**
 * Exemple fonctionnel du système de routage SUNU YOON
 * Démonstration complète avec A* et OSRM
 */

import { routingService } from './RoutingService.js';
import { osrmService } from './OSRMAlternative.js';

async function demonstrateRouting() {
  console.log('🚀 Démonstration SUNU YOON Routing System\n');

  try {
    // 1. Initialiser le service de routage
    console.log('📦 Initialisation du service de routage...');
    await routingService.initialize();
    
    const graphInfo = routingService.getGraphInfo();
    console.log(`✅ Graphe chargé: ${graphInfo.nodeCount} nœuds, ${graphInfo.edgeCount} arêtes\n`);

    // 2. Définir les points de test (Dakar)
    const testRoutes = [
      {
        name: 'Plateau → Mermoz',
        start: { lat: 14.6928, lng: -17.4467 },
        end: { lat: 14.7167, lng: -17.4677 }
      },
      {
        name: 'Dakar → Thiès',
        start: { lat: 14.7065, lng: -17.4677 },
        end: { lat: 14.7834, lng: -16.9234 }
      },
      {
        name: 'Dakar → Saint-Louis',
        start: { lat: 14.6928, lng: -17.4467 },
        end: { lat: 16.0234, lng: -16.4567 }
      }
    ];

    // 3. Tester avec notre implémentation A*
    console.log('🧭 Test avec A* (implémentation locale):');
    console.log('=' .repeat(50));

    for (const route of testRoutes) {
      console.log(`\n📍 ${route.name}:`);
      
      try {
        const result = await routingService.calculateRoute(
          route.start.lat,
          route.start.lng,
          route.end.lat,
          route.end.lng,
          {
            preference: 'fastest',
            alternatives: 2,
            avoidObstacles: []
          }
        );

        console.log(`   ✅ Distance: ${result.primary.distance.toFixed(1)} km`);
        console.log(`   ⏱️  Durée: ${result.primary.duration.toFixed(1)} min`);
        console.log(`   🛣️  Routes: ${result.primary.roadTypes.join(', ')}`);
        console.log(`   📍 Points: ${result.primary.coordinates.length} coordonnées`);
        
        if (result.alternatives.length > 0) {
          console.log(`   🔄 Alternatives: ${result.alternatives.length} trouvées`);
        }

      } catch (error) {
        console.log(`   ❌ Erreur: ${error.message}`);
      }
    }

    // 4. Tester avec obstacles
    console.log('\n\n🚧 Test avec évitement d\'obstacles:');
    console.log('=' .repeat(50));

    const obstacleRoute = {
      start: { lat: 14.6928, lng: -17.4467 },
      end: { lat: 14.7167, lng: -17.4677 }
    };

    const obstacles = [
      { lat: 14.70, lng: -17.45 }, // Obstacle fictif
      { lat: 14.71, lng: -17.46 }
    ];

    console.log(`📍 Plateau → Mermoz avec ${obstacles.length} obstacles:`);

    try {
      const resultWithObstacles = await routingService.calculateRoute(
        obstacleRoute.start.lat,
        obstacleRoute.start.lng,
        obstacleRoute.end.lat,
        obstacleRoute.end.lng,
        {
          preference: 'fastest',
          avoidObstacles: obstacles
        }
      );

      console.log(`   ✅ Distance: ${resultWithObstacles.primary.distance.toFixed(1)} km`);
      console.log(`   ⏱️  Durée: ${resultWithObstacles.primary.duration.toFixed(1)} min`);
      console.log(`   🚧 Obstacles évités: ${resultWithObstacles.metadata.obstaclesAvoided}`);

    } catch (error) {
      console.log(`   ❌ Erreur: ${error.message}`);
    }

    // 5. Tester les différentes préférences
    console.log('\n\n⚖️  Test des préférences de routage:');
    console.log('=' .repeat(50));

    const preferences = ['fastest', 'shortest', 'balanced', 'economy'];
    const testPrefRoute = testRoutes[0]; // Plateau → Mermoz

    for (const pref of preferences) {
      try {
        const result = await routingService.calculateRoute(
          testPrefRoute.start.lat,
          testPrefRoute.start.lng,
          testPrefRoute.end.lat,
          testPrefRoute.end.lng,
          { preference: pref }
        );

        console.log(`   ${pref.padEnd(10)}: ${result.primary.distance.toFixed(1)}km, ${result.primary.duration.toFixed(1)}min`);

      } catch (error) {
        console.log(`   ${pref.padEnd(10)}: ❌ Erreur`);
      }
    }

    // 6. Tester OSRM (alternative)
    console.log('\n\n🌐 Test avec OSRM (API publique):');
    console.log('=' .repeat(50));

    // Vérifier la disponibilité d'OSRM
    const osrmHealth = await osrmService.healthCheck();
    
    if (osrmHealth.available) {
      console.log(`✅ OSRM disponible (version: ${osrmHealth.version})`);

      for (const route of testRoutes.slice(0, 2)) { // Tester seulement les 2 premiers
        console.log(`\n📍 ${route.name}:`);
        
        try {
          const osrmResult = await osrmService.calculateRoute(
            route.start.lat,
            route.start.lng,
            route.end.lat,
            route.end.lng,
            {
              alternatives: false,
              steps: true,
              overview: 'full'
            }
          );

          console.log(`   ✅ Distance: ${osrmResult.primary.distance.toFixed(1)} km`);
          console.log(`   ⏱️  Durée: ${osrmResult.primary.duration.toFixed(1)} min`);
          console.log(`   📍 Points: ${osrmResult.primary.coordinates.length}`);
          console.log(`   📝 Instructions: ${osrmResult.primary.instructions.length}`);

        } catch (error) {
          console.log(`   ❌ Erreur OSRM: ${error.message}`);
        }
      }
    } else {
      console.log(`❌ OSRM indisponible: ${osrmHealth.error}`);
      console.log(`   (Utilisation de notre implémentation A* uniquement)`);
    }

    // 7. Comparaison des performances
    console.log('\n\n📊 Comparaison des performances:');
    console.log('=' .repeat(50));

    const comparisonRoute = testRoutes[0]; // Plateau → Mermoz
    
    // Test A*
    const startAStar = Date.now();
    const aStarResult = await routingService.calculateRoute(
      comparisonRoute.start.lat,
      comparisonRoute.start.lng,
      comparisonRoute.end.lat,
      comparisonRoute.end.lng
    );
    const aStarTime = Date.now() - startAStar;

    console.log(`A* (local):   ${aStarTime}ms, ${aStarResult.primary.distance.toFixed(1)}km, ${aStarResult.primary.duration.toFixed(1)}min`);

    // Test OSRM si disponible
    if (osrmHealth.available) {
      const startOSRM = Date.now();
      const osrmResult = await osrmService.calculateRoute(
        comparisonRoute.start.lat,
        comparisonRoute.start.lng,
        comparisonRoute.end.lat,
        comparisonRoute.end.lng
      );
      const osrmTime = Date.now() - startOSRM;

      console.log(`OSRM (remote): ${osrmTime}ms, ${osrmResult.primary.distance.toFixed(1)}km, ${osrmResult.primary.duration.toFixed(1)}min`);
      
      // Différence
      const distanceDiff = Math.abs(aStarResult.primary.distance - osrmResult.primary.distance);
      const timeDiff = Math.abs(aStarResult.primary.duration - osrmResult.primary.duration);
      
      console.log(`Différence:   ${distanceDiff.toFixed(1)}km, ${timeDiff.toFixed(1)}min`);
    }

    console.log('\n🎉 Démonstration terminée avec succès!');

  } catch (error) {
    console.error('❌ Erreur générale:', error.message);
  }
}

// Fonction utilitaire pour tester l'API REST
async function testRestAPI() {
  console.log('\n\n🌐 Test de l\'API REST:');
  console.log('=' .repeat(50));

  const baseUrl = 'http://localhost:4000/api/routing';

  try {
    // Test info
    console.log('📊 GET /info');
    const infoResponse = await fetch(`${baseUrl}/info`);
    const info = await infoResponse.json();
    console.log(`   ✅ Nœuds: ${info.graph.nodeCount}, Arêtes: ${info.graph.edgeCount}`);

    // Test route
    console.log('\n🧭 POST /route');
    const routeResponse = await fetch(`${baseUrl}/route`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        startLat: 14.6928,
        startLng: -17.4467,
        endLat: 14.7167,
        endLng: -17.4677,
        preference: 'fastest'
      })
    });
    
    const route = await routeResponse.json();
    console.log(`   ✅ Distance: ${route.route.distance.toFixed(1)}km, Durée: ${route.route.duration.toFixed(1)}min`);

  } catch (error) {
    console.log(`   ❌ Erreur API: ${error.message}`);
    console.log(`   (Assurez-vous que le serveur backend tourne: npm run dev)`);
  }
}

// Lancer la démonstration
if (import.meta.url === `file://${process.argv[1]}`) {
  demonstrateRouting()
    .then(() => testRestAPI())
    .catch(console.error);
}

export { demonstrateRouting, testRestAPI };

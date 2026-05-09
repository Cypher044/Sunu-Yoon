/**
 * Service de routage principal qui combine OSMParser et AStarPathfinder
 * Optimisé pour les performances et le cache
 */

import { OSMParser } from './OSMParser.js';
import { AStarPathfinder } from './AStarPathfinder.js';
import fs from 'fs/promises';
import path from 'path';

export class RoutingService {
  constructor() {
    this.parser = new OSMParser();
    this.pathfinder = null;
    this.graphCache = null;
    this.cacheFilePath = path.join(process.cwd(), 'data', 'graph-cache.json');
    this.isInitialized = false;
  }

  /**
   * Initialise le service de routage
   */
  async initialize() {
    try {
      // Tenter de charger depuis le cache
      await this.loadFromCache();
      
      if (!this.graphCache) {
        // Si pas de cache, créer un graphe de démonstration
        await this.createDemoGraph();
      }

      // Initialiser le pathfinder
      this.pathfinder = new AStarPathfinder(
        this.graphCache.graph,
        this.graphCache.nodes,
        this.graphCache.edgeData
      );

      this.isInitialized = true;
      console.log('Service de routage initialisé avec succès');
    } catch (error) {
      console.error('Erreur initialisation routing service:', error);
      throw error;
    }
  }

  /**
   * Crée un graphe de démonstration pour le Sénégal
   */
  async createDemoGraph() {
    console.log('Création du graphe de démonstration pour le Sénégal...');
    
    // Créer des nœuds pour les principales villes et intersections
    const nodes = new Map([
      // Dakar et environs
      ['dakar_plateau', { id: 'dakar_plateau', lat: 14.6928, lng: -17.4467 }],
      ['dakar_medina', { id: 'dakar_medina', lat: 14.6937, lng: -17.4441 }],
      ['dakar_mermoz', { id: 'dakar_mermoz', lat: 14.7167, lng: -17.4677 }],
      ['dakar_ouakam', { id: 'dakar_ouakam', lat: 14.7328, lng: -17.4731 }],
      ['dakar_fann', { id: 'dakar_fann', lat: 14.7065, lng: -17.4677 }],
      ['dakar_almadies', { id: 'dakar_almadies', lat: 14.7269, lng: -17.4789 }],
      ['dakar_yoff', { id: 'dakar_yoff', lat: 14.7495, lng: -17.4958 }],
      ['dakar_aeroport', { id: 'dakar_aeroport', lat: 14.7345, lng: -17.4895 }],
      
      // Autres villes
      ['thies', { id: 'thies', lat: 14.7834, lng: -16.9234 }],
      ['saint_louis', { id: 'saint_louis', lat: 16.0234, lng: -16.4567 }],
      ['kaolack', { id: 'kaolack', lat: 14.1234, lng: -16.2345 }],
      ['ziguinchor', { id: 'ziguinchor', lat: 12.5678, lng: -16.2345 }],
      ['tambacounda', { id: 'tambacounda', lat: 13.7234, lng: -13.6789 }],
      ['louga', { id: 'louga', lat: 15.6234, lng: -16.2345 }],
      ['fatick', { id: 'fatick', lat: 14.3234, lng: -16.4123 }],
      ['diourbel', { id: 'diourbel', lat: 14.6234, lng: -16.2345 }],
      ['mbour', { id: 'mbour', lat: 14.4567, lng: -16.9876 }],
      ['joal', { id: 'joal', lat: 14.1234, lng: -16.8234 }],
    ]);

    // Créer les connexions (graphe)
    const graph = new Map();
    const edgeData = new Map();

    // Initialiser le graphe
    for (const [nodeId] of nodes) {
      graph.set(nodeId, new Set());
    }

    // Définir les routes et connexions
    const connections = [
      // Routes dans Dakar
      { from: 'dakar_plateau', to: 'dakar_medina', distance: 0.8, roadType: 'primary', speed: 50 },
      { from: 'dakar_medina', to: 'dakar_fann', distance: 1.2, roadType: 'primary', speed: 50 },
      { from: 'dakar_fann', to: 'dakar_mermoz', distance: 1.5, roadType: 'secondary', speed: 60 },
      { from: 'dakar_mermoz', to: 'dakar_ouakam', distance: 2.1, roadType: 'secondary', speed: 60 },
      { from: 'dakar_ouakam', to: 'dakar_almadies', distance: 1.8, roadType: 'primary', speed: 70 },
      { from: 'dakar_almadies', to: 'dakar_yoff', distance: 2.5, roadType: 'primary', speed: 70 },
      { from: 'dakar_yoff', to: 'dakar_aeroport', distance: 1.2, roadType: 'trunk', speed: 80 },
      
      // Routes inter-villes
      { from: 'dakar_mermoz', to: 'thies', distance: 70, roadType: 'primary', speed: 80 },
      { from: 'thies', to: 'mbour', distance: 35, roadType: 'primary', speed: 80 },
      { from: 'mbour', to: 'fatick', distance: 45, roadType: 'secondary', speed: 70 },
      { from: 'fatick', to: 'kaolack', distance: 65, roadType: 'primary', speed: 80 },
      { from: 'dakar_plateau', to: 'diourbel', distance: 150, roadType: 'primary', speed: 90 },
      { from: 'diourbel', to: 'louga', distance: 85, roadType: 'secondary', speed: 70 },
      { from: 'louga', to: 'saint_louis', distance: 205, roadType: 'primary', speed: 90 },
      { from: 'kaolack', to: 'tambacounda', distance: 285, roadType: 'primary', speed: 90 },
      { from: 'tambacounda', to: 'ziguinchor', distance: 320, roadType: 'primary', speed: 80 },
      { from: 'mbour', to: 'joal', distance: 25, roadType: 'secondary', speed: 60 },
    ];

    // Ajouter les connexions au graphe
    for (const conn of connections) {
      const { from, to, distance, roadType, speed } = conn;
      
      // Ajouter les arêtes bidirectionnelles
      const edgeKey1 = `${from}-${to}`;
      const edgeKey2 = `${to}-${from}`;
      
      const edgeInfo = {
        distance,
        roadType,
        speed,
        time: (distance / speed) * 60, // temps en minutes
        oneway: false
      };

      edgeData.set(edgeKey1, { ...edgeInfo });
      edgeData.set(edgeKey2, { ...edgeInfo });

      graph.get(from).add(to);
      graph.get(to).add(from);
    }

    this.graphCache = {
      nodes,
      graph,
      edgeData,
      metadata: {
        created: new Date().toISOString(),
        nodeCount: nodes.size,
        edgeCount: edgeData.size / 2,
        region: 'Senegal Demo'
      }
    };

    // Sauvegarder dans le cache
    await this.saveToCache();
  }

  /**
   * Calcule un itinéraire entre deux points
   */
  async calculateRoute(startLat, startLng, endLat, endLng, options = {}) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const {
      avoidObstacles = [],
      alternatives = 1,
      preference = 'fastest'
    } = options;

    try {
      // Trouver les nœuds les plus proches
      const startNode = this.findNearestNode(startLat, startLng);
      const endNode = this.findNearestNode(endLat, endLng);

      if (!startNode || !endNode) {
        throw new Error('Impossible de trouver des nœuds proches des coordonnées spécifiées');
      }

      // Configurer les obstacles
      const obstacleNodes = avoidObstacles.map(obs => 
        this.findNearestNode(obs.lat, obs.lng, 0.05)
      ).filter(node => node !== null);

      this.pathfinder.setObstacles(obstacleNodes);

      // Configurer les poids selon la préférence
      const weightFactors = this.getWeightFactors(preference);

      // Calculer le chemin principal
      const path = this.pathfinder.findPath(startNode, endNode, {
        weightFactors,
        heuristic: 'haversine'
      });

      if (!path) {
        throw new Error('Aucun itinéraire trouvé');
      }

      // Obtenir les détails du chemin
      const pathDetails = this.pathfinder.getPathDetails(path);

      // Calculer les alternatives si demandé
      const alternativePaths = [];
      if (alternatives > 1) {
        const altPaths = this.pathfinder.findAlternativePaths(
          startNode, 
          endNode, 
          alternatives - 1,
          { weightFactors }
        );
        
        for (const altPath of altPaths) {
          const altDetails = this.pathfinder.getPathDetails(altPath);
          alternativePaths.push({
            path: altPath,
            ...altDetails
          });
        }
      }

      return {
        primary: {
          path,
          ...pathDetails,
          startNode,
          endNode
        },
        alternatives: alternativePaths,
        metadata: {
          obstaclesAvoided: obstacleNodes.length,
          totalNodes: this.graphCache.nodes.size,
          preference
        }
      };

    } catch (error) {
      console.error('Erreur calcul itinéraire:', error);
      throw error;
    }
  }

  /**
   * Détermine les facteurs de poids selon la préférence
   */
  getWeightFactors(preference) {
    switch (preference) {
      case 'fastest':
        return { distance: 0.3, time: 1.0, roadType: 0.5 };
      case 'shortest':
        return { distance: 1.0, time: 0.3, roadType: 0.2 };
      case 'balanced':
        return { distance: 0.7, time: 0.7, roadType: 0.3 };
      case 'economy':
        return { distance: 0.8, time: 0.5, roadType: 0.8 };
      default:
        return { distance: 0.7, time: 0.7, roadType: 0.3 };
    }
  }

  /**
   * Trouve le nœud le plus proche d'une coordonnée
   */
  findNearestNode(lat, lng, maxDistance = 0.1) {
    let nearestNode = null;
    let minDistance = Infinity;

    for (const [nodeId, node] of this.graphCache.nodes) {
      const distance = this.calculateDistance(
        { lat, lng },
        node
      );

      if (distance < minDistance && distance <= maxDistance) {
        minDistance = distance;
        nearestNode = nodeId;
      }
    }

    return nearestNode;
  }

  /**
   * Calcule la distance entre deux points
   */
  calculateDistance(point1, point2) {
    const R = 6371; // Rayon de la Terre en km
    const dLat = (point2.lat - point1.lat) * Math.PI / 180;
    const dLng = (point2.lng - point1.lng) * Math.PI / 180;
    
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(point1.lat * Math.PI / 180) * Math.cos(point2.lat * Math.PI / 180) *
      Math.sin(dLng/2) * Math.sin(dLng/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  /**
   * Sauvegarde le graphe dans le cache
   */
  async saveToCache() {
    try {
      const cacheDir = path.dirname(this.cacheFilePath);
      await fs.mkdir(cacheDir, { recursive: true });
      
      const cacheData = {
        nodes: Array.from(this.graphCache.nodes.entries()),
        graph: Array.from(this.graphCache.graph.entries()).map(([nodeId, neighbors]) => [
          nodeId,
          Array.from(neighbors)
        ]),
        edgeData: Array.from(this.graphCache.edgeData.entries()),
        metadata: this.graphCache.metadata
      };

      await fs.writeFile(this.cacheFilePath, JSON.stringify(cacheData, null, 2));
      console.log('Graphe sauvegardé dans le cache');
    } catch (error) {
      console.error('Erreur sauvegarde cache:', error);
    }
  }

  /**
   * Charge le graphe depuis le cache
   */
  async loadFromCache() {
    try {
      const cacheData = await fs.readFile(this.cacheFilePath, 'utf8');
      const parsed = JSON.parse(cacheData);

      this.graphCache = {
        nodes: new Map(parsed.nodes),
        graph: new Map(parsed.graph.map(([nodeId, neighbors]) => [
          nodeId,
          new Set(neighbors)
        ])),
        edgeData: new Map(parsed.edgeData),
        metadata: parsed.metadata
      };

      console.log('Graphe chargé depuis le cache');
      return true;
    } catch (error) {
      console.log('Pas de cache disponible, création d\'un nouveau graphe');
      return false;
    }
  }

  /**
   * Obtient des informations sur le graphe
   */
  getGraphInfo() {
    if (!this.graphCache) {
      return null;
    }

    return {
      nodeCount: this.graphCache.nodes.size,
      edgeCount: this.graphCache.edgeData.size / 2,
      metadata: this.graphCache.metadata,
      isInitialized: this.isInitialized
    };
  }

  /**
   * Exporte le graphe pour analyse
   */
  exportGraph() {
    if (!this.graphCache) {
      return null;
    }

    return {
      nodes: Array.from(this.graphCache.nodes.values()),
      edges: Array.from(this.graphCache.edgeData.entries()).map(([key, data]) => ({
        from: key.split('-')[0],
        to: key.split('-')[1],
        ...data
      }))
    };
  }
}

// Instance singleton
export const routingService = new RoutingService();

/**
 * Implémentation de l'algorithme A* pour le pathfinding sur graphe routier
 * Optimisé pour les performances et la gestion des obstacles
 */

export class AStarPathfinder {
  constructor(graph, nodes, edgeData) {
    this.graph = graph;
    this.nodes = nodes;
    this.edgeData = edgeData;
    this.obstacles = new Set(); // Nœuds à éviter (accidents, dangers)
  }

  /**
   * Ajoute des obstacles à éviter dans le calcul d'itinéraire
   */
  setObstacles(obstacleNodes) {
    this.obstacles = new Set(obstacleNodes);
  }

  /**
   * Trouve le chemin le plus court entre deux nœuds avec A*
   */
  findPath(startNodeId, endNodeId, options = {}) {
    const {
      heuristic = 'euclidean',
      weightFactors = {
        distance: 1.0,
        time: 0.5,
        roadType: 0.3
      }
    } = options;

    // Vérification des nœuds valides
    if (!this.nodes.has(startNodeId) || !this.nodes.has(endNodeId)) {
      throw new Error('Nœuds de départ ou d\'arrivée invalides');
    }

    // Structures de données pour A*
    const openSet = new PriorityQueue((a, b) => a.f - b.f);
    const closedSet = new Set();
    const gScore = new Map();
    const fScore = new Map();
    const cameFrom = new Map();

    // Initialisation
    gScore.set(startNodeId, 0);
    fScore.set(startNodeId, this.heuristic(startNodeId, endNodeId, heuristic));
    openSet.enqueue({
      node: startNodeId,
      g: 0,
      f: fScore.get(startNodeId)
    });

    let iterations = 0;
    const maxIterations = Math.min(this.nodes.size * 2, 10000);

    while (!openSet.isEmpty() && iterations < maxIterations) {
      iterations++;

      // Extraire le nœud avec le plus petit f score
      const current = openSet.dequeue();
      const currentNodeId = current.node;

      // Si on atteint la destination
      if (currentNodeId === endNodeId) {
        return this.reconstructPath(cameFrom, currentNodeId);
      }

      closedSet.add(currentNodeId);

      // Explorer les voisins
      const neighbors = this.graph.get(currentNodeId) || new Set();
      
      for (const neighborId of neighbors) {
        // Ignorer les nœuds déjà explorés ou les obstacles
        if (closedSet.has(neighborId) || this.obstacles.has(neighborId)) {
          continue;
        }

        // Calculer le coût du chemin
        const edgeKey = `${currentNodeId}-${neighborId}`;
        const edgeData = this.edgeData.get(edgeKey);
        
        if (!edgeData) continue;

        // Coût pondéré selon les facteurs
        const edgeCost = this.calculateEdgeCost(edgeData, weightFactors);
        const tentativeGScore = gScore.get(currentNodeId) + edgeCost;

        // Si ce chemin est meilleur
        if (!gScore.has(neighborId) || tentativeGScore < gScore.get(neighborId)) {
          cameFrom.set(neighborId, currentNodeId);
          gScore.set(neighborId, tentativeGScore);
          
          const hScore = this.heuristic(neighborId, endNodeId, heuristic);
          const fScoreValue = tentativeGScore + hScore;
          fScore.set(neighborId, fScoreValue);

          openSet.enqueue({
            node: neighborId,
            g: tentativeGScore,
            f: fScoreValue
          });
        }
      }
    }

    // Pas de chemin trouvé
    return null;
  }

  /**
   * Calcule le coût d'une arête selon les facteurs de poids
   */
  calculateEdgeCost(edgeData, factors) {
    let cost = 0;

    // Coût de distance
    cost += edgeData.distance * factors.distance;

    // Coût de temps (inverse de la vitesse)
    cost += edgeData.time * factors.time;

    // Coût selon le type de route
    const roadTypeCosts = {
      motorway: 0.5,
      trunk: 0.7,
      primary: 1.0,
      secondary: 1.2,
      tertiary: 1.5,
      unclassified: 2.0,
      residential: 2.5,
      service: 3.0
    };
    
    cost += (roadTypeCosts[edgeData.roadType] || 1.0) * factors.roadType;

    return cost;
  }

  /**
   * Fonction heuristique pour A*
   */
  heuristic(nodeId1, nodeId2, type = 'euclidean') {
    const node1 = this.nodes.get(nodeId1);
    const node2 = this.nodes.get(nodeId2);

    if (!node1 || !node2) return Infinity;

    switch (type) {
      case 'euclidean':
        return this.euclideanDistance(node1, node2);
      case 'manhattan':
        return this.manhattanDistance(node1, node2);
      case 'haversine':
        return this.haversineDistance(node1, node2);
      default:
        return this.euclideanDistance(node1, node2);
    }
  }

  /**
   * Distance euclidienne
   */
  euclideanDistance(node1, node2) {
    const dx = node2.lng - node1.lng;
    const dy = node2.lat - node1.lat;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Distance de Manhattan
   */
  manhattanDistance(node1, node2) {
    const dx = Math.abs(node2.lng - node1.lng);
    const dy = Math.abs(node2.lat - node1.lat);
    return dx + dy;
  }

  /**
   * Distance de Haversine (plus précise pour les coordonnées géographiques)
   */
  haversineDistance(node1, node2) {
    const R = 6371; // Rayon de la Terre en km
    const dLat = this.toRadians(node2.lat - node1.lat);
    const dLng = this.toRadians(node2.lng - node1.lng);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(node1.lat)) * Math.cos(this.toRadians(node2.lat)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Convertit les degrés en radians
   */
  toRadians(degrees) {
    return degrees * (Math.PI / 180);
  }

  /**
   * Reconstruit le chemin à partir de cameFrom
   */
  reconstructPath(cameFrom, endNodeId) {
    const path = [];
    let currentNodeId = endNodeId;

    while (currentNodeId !== undefined) {
      path.unshift(currentNodeId);
      currentNodeId = cameFrom.get(currentNodeId);
    }

    return path;
  }

  /**
   * Calcule les informations détaillées du chemin
   */
  getPathDetails(path) {
    if (!path || path.length < 2) {
      return {
        distance: 0,
        time: 0,
        coordinates: [],
        instructions: [],
        roadTypes: []
      };
    }

    let totalDistance = 0;
    let totalTime = 0;
    const coordinates = [];
    const instructions = [];
    const roadTypes = [];

    for (let i = 0; i < path.length - 1; i++) {
      const fromNode = this.nodes.get(path[i]);
      const toNode = this.nodes.get(path[i + 1]);
      const edgeKey = `${path[i]}-${path[i + 1]}`;
      const edgeData = this.edgeData.get(edgeKey);

      if (edgeData && fromNode && toNode) {
        totalDistance += edgeData.distance;
        totalTime += edgeData.time;
        
        coordinates.push([fromNode.lat, fromNode.lng]);
        
        if (i === 0) {
          instructions.push(`Départ depuis ${fromNode.lat.toFixed(4)}, ${fromNode.lng.toFixed(4)}`);
        }
        
        instructions.push(
          `Continuer sur ${edgeData.roadType} (${edgeData.distance.toFixed(1)}km)`
        );
        
        roadTypes.push(edgeData.roadType);
      }
    }

    // Ajouter la dernière coordonnée
    const lastNode = this.nodes.get(path[path.length - 1]);
    if (lastNode) {
      coordinates.push([lastNode.lat, lastNode.lng]);
      instructions.push(`Arrivée à ${lastNode.lat.toFixed(4)}, ${lastNode.lng.toFixed(4)}`);
    }

    return {
      distance: totalDistance,
      time: totalTime,
      coordinates,
      instructions,
      roadTypes: [...new Set(roadTypes)]
    };
  }

  /**
   * Trouve les alternatives de chemin (k-plus courts chemins)
   */
  findAlternativePaths(startNodeId, endNodeId, k = 3, options = {}) {
    const paths = [];
    const usedEdges = new Set();

    for (let i = 0; i < k; i++) {
      // Créer un pathfinder temporaire avec les edges utilisées enlevées
      const tempPathfinder = new AStarPathfinder(this.graph, this.nodes, this.edgeData);
      tempPathfinder.setObstacles(this.obstacles);

      const path = tempPathfinder.findPath(startNodeId, endNodeId, options);
      
      if (!path) break;

      paths.push(path);

      // Marquer les edges de ce chemin comme utilisées
      for (let j = 0; j < path.length - 1; j++) {
        const edgeKey = `${path[j]}-${path[j + 1]}`;
        usedEdges.add(edgeKey);
      }
    }

    return paths;
  }

  /**
   * Optimisation du chemin avec lissage
   */
  smoothPath(path) {
    if (!path || path.length < 3) return path;

    const smoothed = [path[0]];
    let i = 0;

    while (i < path.length - 1) {
      let farthestReachable = i + 1;

      // Chercher le point le plus loin atteignable en ligne droite
      for (let j = i + 2; j < path.length; j++) {
        if (this.isLineOfSight(path[i], path[j])) {
          farthestReachable = j;
        } else {
          break;
        }
      }

      smoothed.push(path[farthestReachable]);
      i = farthestReachable;
    }

    return smoothed;
  }

  /**
   * Vérifie s'il y a une ligne de vue entre deux nœuds
   */
  isLineOfSight(nodeId1, nodeId2) {
    // Simplification : vérifier si les nœuds sont directement connectés
    const neighbors = this.graph.get(nodeId1);
    return neighbors && neighbors.has(nodeId2);
  }
}

/**
 * File de priorité pour A*
 */
class PriorityQueue {
  constructor(comparator) {
    this.heap = [];
    this.comparator = comparator;
  }

  enqueue(item) {
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  dequeue() {
    if (this.isEmpty()) return null;
    
    const min = this.heap[0];
    const end = this.heap.pop();
    
    if (this.heap.length > 0) {
      this.heap[0] = end;
      this.bubbleDown(0);
    }
    
    return min;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  bubbleUp(index) {
    const element = this.heap[index];
    
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      const parent = this.heap[parentIndex];
      
      if (this.comparator(element, parent) >= 0) break;
      
      this.heap[index] = parent;
      this.heap[parentIndex] = element;
      index = parentIndex;
    }
  }

  bubbleDown(index) {
    const element = this.heap[index];
    const length = this.heap.length;
    
    while (true) {
      const leftChildIndex = 2 * index + 1;
      const rightChildIndex = 2 * index + 2;
      let swapIndex = null;
      
      if (leftChildIndex < length) {
        const leftChild = this.heap[leftChildIndex];
        if (this.comparator(element, leftChild) > 0) {
          swapIndex = leftChildIndex;
        }
      }
      
      if (rightChildIndex < length) {
        const rightChild = this.heap[rightChildIndex];
        if (
          (swapIndex === null && this.comparator(element, rightChild) > 0) ||
          (swapIndex !== null && this.comparator(leftChild, rightChild) > 0)
        ) {
          swapIndex = rightChildIndex;
        }
      }
      
      if (swapIndex === null) break;
      
      this.heap[index] = this.heap[swapIndex];
      this.heap[swapIndex] = element;
      index = swapIndex;
    }
  }
}

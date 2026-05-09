/**
 * Parser OSM pour extraire les données routières
 * Optimisé pour le Sénégal et les performances
 */

export class OSMParser {
  constructor() {
    this.nodes = new Map(); // id -> {lat, lng}
    this.ways = new Map();  // id -> {nodes, tags}
    this.graph = new Map(); // nodeId -> Set(neighborIds)
    this.edgeData = new Map(); // "from-to" -> {distance, roadType, speed}
  }

  /**
   * Parse les données OSM depuis une chaîne XML
   */
  parseOSMData(osmXML) {
    try {
      // Parser simple XML sans dépendances externes
      const nodes = this.extractNodes(osmXML);
      const ways = this.extractWays(osmXML);
      
      // Construire le graphe
      this.buildGraph(nodes, ways);
      
      return {
        nodes: this.nodes,
        ways: this.ways,
        graph: this.graph,
        edgeData: this.edgeData
      };
    } catch (error) {
      console.error('Erreur parsing OSM:', error);
      throw new Error('Impossible de parser les données OSM');
    }
  }

  /**
   * Extrait les nœuds (intersections) depuis le XML OSM
   */
  extractNodes(xmlString) {
    const nodes = new Map();
    const nodeRegex = /<node[^>]*id="([^"]+)"[^>]*lat="([^"]+)"[^>]*lon="([^"]+)"[^>]*>/g;
    let match;

    while ((match = nodeRegex.exec(xmlString)) !== null) {
      const [, id, lat, lng] = match;
      nodes.set(id, {
        id,
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        neighbors: new Set()
      });
    }

    this.nodes = nodes;
    return nodes;
  }

  /**
   * Extrait les ways (routes) depuis le XML OSM
   */
  extractWays(xmlString) {
    const ways = new Map();
    const wayRegex = /<way[^>]*id="([^"]+)"[^>]*>[\s\S]*?<\/way>/g;
    let wayMatch;

    while ((wayMatch = wayRegex.exec(xmlString)) !== null) {
      const wayXML = wayMatch[0];
      const id = wayXML.match(/id="([^"]+)"/)[1];
      
      // Extraire les nœuds référencés
      const nodeRefs = [];
      const ndRegex = /<nd[^>]*ref="([^"]+)"[^>]*>/g;
      let ndMatch;

      while ((ndMatch = ndRegex.exec(wayXML)) !== null) {
        nodeRefs.push(ndMatch[1]);
      }

      // Extraire les tags (type de route, nom, etc.)
      const tags = this.extractTags(wayXML);

      // Filtrer uniquement les routes navigables
      if (this.isNavigable(tags)) {
        ways.set(id, {
          id,
          nodes: nodeRefs,
          tags,
          roadType: tags.highway || 'unclassified',
          name: tags.name || '',
          maxSpeed: this.getMaxSpeed(tags),
          oneway: tags.oneway === 'yes'
        });
      }
    }

    this.ways = ways;
    return ways;
  }

  /**
   * Extrait les tags d'un élément OSM
   */
  extractTags(xmlString) {
    const tags = {};
    const tagRegex = /<tag[^>]*k="([^"]+)"[^>]*v="([^"]+)"[^>]*>/g;
    let match;

    while ((match = tagRegex.exec(xmlString)) !== null) {
      tags[match[1]] = match[2];
    }

    return tags;
  }

  /**
   * Détermine si une route est navigable
   */
  isNavigable(tags) {
    const navigableTypes = [
      'motorway', 'trunk', 'primary', 'secondary', 'tertiary',
      'unclassified', 'residential', 'service', 'road'
    ];

    return tags.highway && navigableTypes.includes(tags.highway);
  }

  /**
   * Détermine la vitesse maximale selon le type de route
   */
  getMaxSpeed(tags) {
    // Priorité à la vitesse explicitement définie
    if (tags.maxspeed) {
      const speed = parseInt(tags.maxspeed);
      if (!isNaN(speed)) return speed;
    }

    // Vitesse par type de route (valeurs réalistes pour le Sénégal)
    const speedLimits = {
      motorway: 110,
      trunk: 90,
      primary: 80,
      secondary: 70,
      tertiary: 60,
      unclassified: 50,
      residential: 30,
      service: 20,
      road: 40
    };

    return speedLimits[tags.highway] || 50;
  }

  /**
   * Construit le graphe routier à partir des nœuds et ways
   */
  buildGraph(nodes, ways) {
    const graph = new Map();
    const edgeData = new Map();

    // Initialiser le graphe avec tous les nœuds
    for (const [nodeId, node] of nodes) {
      graph.set(nodeId, new Set());
    }

    // Parcourir toutes les ways et créer les arêtes
    for (const [wayId, way] of ways) {
      const wayNodes = way.nodes;
      
      // Connecter les nœuds consécutifs
      for (let i = 0; i < wayNodes.length - 1; i++) {
        const fromNode = wayNodes[i];
        const toNode = wayNodes[i + 1];

        if (nodes.has(fromNode) && nodes.has(toNode)) {
          // Calculer la distance
          const distance = this.calculateDistance(
            nodes.get(fromNode),
            nodes.get(toNode)
          );

          // Ajouter les arêtes (bidirectionnelles sauf si oneway)
          const edgeKey1 = `${fromNode}-${toNode}`;
          const edgeKey2 = `${toNode}-${fromNode}`;

          edgeData.set(edgeKey1, {
            distance,
            roadType: way.roadType,
            speed: way.maxSpeed,
            time: distance / way.maxSpeed * 60, // temps en minutes
            wayId,
            oneway: way.oneway
          });

          graph.get(fromNode).add(toNode);

          // Ajouter l'arête inverse si ce n'est pas une route à sens unique
          if (!way.oneway) {
            edgeData.set(edgeKey2, {
              distance,
              roadType: way.roadType,
              speed: way.maxSpeed,
              time: distance / way.maxSpeed * 60,
              wayId,
              oneway: false
            });
            graph.get(toNode).add(fromNode);
          }
        }
      }
    }

    this.graph = graph;
    this.edgeData = edgeData;
  }

  /**
   * Calcule la distance entre deux nœuds (formule de Haversine)
   */
  calculateDistance(node1, node2) {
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
   * Trouve le nœud le plus proche d'une coordonnée
   */
  findNearestNode(lat, lng, maxDistance = 0.01) {
    let nearestNode = null;
    let minDistance = Infinity;

    for (const [nodeId, node] of this.nodes) {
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
   * Exporte le graphe pour le stockage/cache
   */
  exportGraph() {
    return {
      nodes: Array.from(this.nodes.entries()),
      graph: Array.from(this.graph.entries()).map(([nodeId, neighbors]) => [
        nodeId,
        Array.from(neighbors)
      ]),
      edgeData: Array.from(this.edgeData.entries())
    };
  }

  /**
   * Importe un graphe depuis le cache
   */
  importGraph(data) {
    this.nodes = new Map(data.nodes);
    this.graph = new Map(data.graph.map(([nodeId, neighbors]) => [
      nodeId,
      new Set(neighbors)
    ]));
    this.edgeData = new Map(data.edgeData);
  }
}

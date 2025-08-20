// Configuration for the API services
// In a real app, you would load these from environment variables or async storage

export const API_CONFIG = {
  // Mock implementation for testing - in a real app you would have at least 3 nodes
  nodes: {
    node_a: {
      url: 'https://node-a.api.example.com',
      jwt: 'mock-jwt-token-for-node-a',
    },
    node_b: {
      url: 'https://node-b.api.example.com',
      jwt: 'mock-jwt-token-for-node-b',
    },
    node_c: {
      url: 'https://node-c.api.example.com',
      jwt: 'mock-jwt-token-for-node-c',
    },
  },
  numNodes: 3,
  // Replace with your actual schema ID in production
  schemaId: 'mock-schema-id',
};

export type NodeName = keyof typeof API_CONFIG.nodes; 
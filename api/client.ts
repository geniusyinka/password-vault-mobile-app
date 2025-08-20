import { API_CONFIG, NodeName } from '../services/apiConfig';
import { createSchemaApi } from './schemas';
import { createCredentialApi } from './credentials';
import { createNodeApi } from './nodes';

/**
 * Creates a unified API client for interacting with all node APIs
 */
export const createApiClient = () => {
  // Extract URLs and tokens from the API config
  const baseUrls: Record<NodeName, string> = {} as Record<NodeName, string>;
  const tokens: Record<NodeName, string> = {} as Record<NodeName, string>;
  
  Object.entries(API_CONFIG.nodes).forEach(([nodeName, config]) => {
    baseUrls[nodeName as NodeName] = config.url;
    tokens[nodeName as NodeName] = config.jwt;
  });
  
  // Create individual API modules
  const schemaApi = createSchemaApi(baseUrls, tokens);
  const credentialApi = createCredentialApi(baseUrls, tokens);
  const nodeApi = createNodeApi(baseUrls, tokens);
  
  return {
    /**
     * Schema-related operations
     */
    schemas: schemaApi,
    
    /**
     * Credential-related operations
     */
    credentials: credentialApi,
    
    /**
     * Node management operations
     */
    nodes: nodeApi,
    
    /**
     * Get the current configuration
     */
    getConfig: () => ({
      baseUrls,
      tokens,
      schemaId: API_CONFIG.schemaId,
      numNodes: API_CONFIG.numNodes,
    }),
  };
}; 
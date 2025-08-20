import { API_CONFIG, NodeName } from '../services/apiConfig';
import { createApiMiddleware } from './middleware';
import { v4 as uuidv4 } from 'uuid';

/**
 * Utilities for common API operations
 */
export const ApiUtils = {
  /**
   * Creates a credential schema across all nodes
   */
  createCredentialSchema: async (schemaId: string = uuidv4()) => {
    const api = createApiMiddleware();
    const nodeNames = Object.keys(API_CONFIG.nodes) as NodeName[];
    const schemaDefinition = {
      id: schemaId,
      fields: {
        _id: { type: 'string', required: true },
        username: { type: 'string', required: true },
        password: { type: 'string', required: true },
        service: { type: 'string', required: true },
        registered_at: { type: 'string', required: true },
      },
    };
    
    try {
      // Create schema on all nodes in parallel
      const results = await Promise.all(
        nodeNames.map(async (nodeName) => {
          const result = await api.schemas.createSchema(nodeName, schemaDefinition);
          return { nodeName, success: result.success, error: result.error };
        })
      );
      
      const allSucceeded = results.every((result) => result.success);
      
      return {
        success: allSucceeded,
        schemaId,
        results,
        error: allSucceeded ? undefined : 'Failed to create schema on all nodes',
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  },
  
  /**
   * Get the status of all nodes
   */
  getNodeStatus: async () => {
    const api = createApiMiddleware();
    
    try {
      const nodeStatus = await api.nodes.checkAllNodesStatus();
      const nodeNames = Object.keys(nodeStatus) as NodeName[];
      
      const summary = {
        total: nodeNames.length,
        online: 0,
        offline: 0,
        unauthorized: 0,
      };
      
      for (const nodeName of nodeNames) {
        const status = nodeStatus[nodeName]?.nodeInfo?.status;
        if (status === 'online') summary.online++;
        else if (status === 'offline') summary.offline++;
        else if (status === 'unauthorized') summary.unauthorized++;
      }
      
      return {
        success: true,
        summary,
        details: nodeStatus,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error checking node status',
      };
    }
  },
  
  /**
   * Get all schemas from all nodes
   */
  getAllSchemas: async () => {
    const api = createApiMiddleware();
    const nodeNames = Object.keys(API_CONFIG.nodes) as NodeName[];
    
    try {
      const results = await Promise.all(
        nodeNames.map(async (nodeName) => {
          const result = await api.schemas.getSchemas(nodeName);
          return { 
            nodeName, 
            success: result.success, 
            schemas: result.schemas || [],
            error: result.error,
          };
        })
      );
      
      // Combine all unique schemas across nodes
      const allSchemas = new Map();
      
      for (const result of results) {
        if (result.success) {
          for (const schema of result.schemas) {
            if (!allSchemas.has(schema.id)) {
              allSchemas.set(schema.id, {
                id: schema.id,
                fields: schema.fields,
                nodes: [result.nodeName],
              });
            } else {
              allSchemas.get(schema.id).nodes.push(result.nodeName);
            }
          }
        }
      }
      
      return {
        success: true,
        schemas: Array.from(allSchemas.values()),
        nodeResults: results,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error fetching schemas',
      };
    }
  },
}; 
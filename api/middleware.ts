import { createApiClient } from './client';
import { NodeName } from '../services/apiConfig';

/**
 * API middleware configuration options
 */
export interface ApiMiddlewareConfig {
  /**
   * Enable automatic retry on failed requests
   */
  enableRetry?: boolean;
  
  /**
   * Maximum number of retries before failing
   */
  maxRetries?: number;
  
  /**
   * Enable logging for API requests
   */
  enableLogging?: boolean;
  
  /**
   * Custom logger function
   */
  logger?: (message: string, data?: any) => void;
}

/**
 * Creates an API middleware that wraps the API client
 * for handling error logging, retries, and recovery
 */
export const createApiMiddleware = (config: ApiMiddlewareConfig = {}) => {
  const {
    enableRetry = true,
    maxRetries = 3,
    enableLogging = true,
    logger = console.log,
  } = config;
  
  const apiClient = createApiClient();
  
  /**
   * Log API request info if logging is enabled
   */
  const logRequest = (
    method: string,
    nodeName: NodeName | 'all',
    args: any[] = []
  ) => {
    if (enableLogging) {
      logger(`API Request: ${method} | Node: ${String(nodeName)}`, { args });
    }
  };
  
  /**
   * Log API response info if logging is enabled
   */
  const logResponse = (
    method: string,
    nodeName: NodeName | 'all',
    response: any,
    success: boolean
  ) => {
    if (enableLogging) {
      logger(
        `API Response: ${method} | Node: ${String(nodeName)} | Success: ${success}`,
        { response }
      );
    }
  };
  
  /**
   * Wrap an API method with retry and logging
   */
  const wrapMethod = <R>(
    section: 'schemas' | 'credentials' | 'nodes',
    method: string,
    nodeName: NodeName | 'all',
    fn: () => Promise<R>
  ) => {
    return async (): Promise<R> => {
      logRequest(`${section}.${method}`, nodeName, []);
      
      let lastError: Error | undefined;
      let attempt = 0;
      
      while (attempt < (enableRetry ? maxRetries : 1)) {
        attempt++;
        
        try {
          const result = await fn();
          
          // Check if the result has a success property
          const success = 
            result && typeof result === 'object' && 'success' in result
              ? (result as any).success
              : true;
          
          logResponse(`${section}.${method}`, nodeName, result, success);
          
          return result;
        } catch (error) {
          lastError = error instanceof Error 
            ? error 
            : new Error(String(error));
          
          if (enableLogging) {
            logger(
              `API Error: ${section}.${method} | Node: ${String(nodeName)} | Attempt: ${attempt}/${maxRetries}`,
              { error: lastError }
            );
          }
          
          // If we've reached max retries, or retries are disabled, throw the error
          if (attempt >= maxRetries || !enableRetry) {
            throw lastError;
          }
          
          // Wait a bit before retrying (exponential backoff)
          await new Promise((resolve) => 
            setTimeout(resolve, Math.pow(2, attempt) * 100)
          );
        }
      }
      
      // This shouldn't be reached, but TypeScript requires a return
      throw lastError || new Error('Unknown error occurred');
    };
  };
  
  // Create wrapped API client with middleware
  const wrappedClient = {
    schemas: {
      createSchema: (nodeName: NodeName, schema: Parameters<typeof apiClient.schemas.createSchema>[1]) => {
        return wrapMethod(
          'schemas', 'createSchema', nodeName, 
          () => apiClient.schemas.createSchema(nodeName, schema)
        )();
      },
        
      getSchemas: (nodeName: NodeName) => {
        return wrapMethod(
          'schemas', 'getSchemas', nodeName, 
          () => apiClient.schemas.getSchemas(nodeName)
        )();
      },
        
      getSchemaById: (nodeName: NodeName, schemaId: string) => {
        return wrapMethod(
          'schemas', 'getSchemaById', nodeName, 
          () => apiClient.schemas.getSchemaById(nodeName, schemaId)
        )();
      },
    },
    
    credentials: {
      storeCredential: (nodeName: NodeName, payload: Parameters<typeof apiClient.credentials.storeCredential>[1]) => {
        return wrapMethod(
          'credentials', 'storeCredential', nodeName, 
          () => apiClient.credentials.storeCredential(nodeName, payload)
        )();
      },
        
      retrieveCredentials: (
        nodeName: NodeName, 
        schemaId: string,
        filter?: Parameters<typeof apiClient.credentials.retrieveCredentials>[2]
      ) => {
        return wrapMethod(
          'credentials', 'retrieveCredentials', nodeName, 
          () => apiClient.credentials.retrieveCredentials(nodeName, schemaId, filter)
        )();
      },
        
      getCredentialById: (
        nodeName: NodeName, 
        schemaId: string, 
        credentialId: string
      ) => {
        return wrapMethod(
          'credentials', 'getCredentialById', nodeName, 
          () => apiClient.credentials.getCredentialById(nodeName, schemaId, credentialId)
        )();
      },
        
      deleteCredential: (
        nodeName: NodeName,
        schemaId: string,
        credentialId: string
      ) => {
        return wrapMethod(
          'credentials', 'deleteCredential', nodeName, 
          () => apiClient.credentials.deleteCredential(nodeName, schemaId, credentialId)
        )();
      },
    },
    
    nodes: {
      checkNodeStatus: (nodeName: NodeName) => {
        return wrapMethod(
          'nodes', 'checkNodeStatus', nodeName, 
          () => apiClient.nodes.checkNodeStatus(nodeName)
        )();
      },
        
      checkAllNodesStatus: () => {
        return wrapMethod(
          'nodes', 'checkAllNodesStatus', 'all', 
          () => apiClient.nodes.checkAllNodesStatus()
        )();
      },
        
      updateNodeToken: (nodeName: NodeName, newToken: string) => {
        logRequest('nodes.updateNodeToken', nodeName, [newToken]);
        apiClient.nodes.updateNodeToken(nodeName, newToken);
      },
      
      updateNodeUrl: (nodeName: NodeName, newUrl: string) => {
        logRequest('nodes.updateNodeUrl', nodeName, [newUrl]);
        apiClient.nodes.updateNodeUrl(nodeName, newUrl);
      },
    },
    
    // Pass through the config getter
    getConfig: apiClient.getConfig,
  };
  
  return wrappedClient;
}; 
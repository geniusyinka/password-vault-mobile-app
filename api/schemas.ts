import { API_CONFIG, NodeName } from '../services/apiConfig';

/**
 * Schema definition for a credential
 */
export interface CredentialSchema {
  id: string;
  fields: {
    [key: string]: {
      type: string;
      required: boolean;
    };
  };
}

/**
 * Schema API response type
 */
export interface SchemaResponse {
  success: boolean;
  error?: string;
  schemas?: CredentialSchema[];
}

/**
 * Creates a schema API for managing schemas across nodes
 */
export const createSchemaApi = (baseUrls: Record<NodeName, string>, tokens: Record<NodeName, string>) => {
  /**
   * Create a schema on a specific node
   */
  const createSchema = async (nodeName: NodeName, schema: CredentialSchema): Promise<SchemaResponse> => {
    try {
      const baseUrl = baseUrls[nodeName];
      const token = tokens[nodeName];

      const response = await fetch(`${baseUrl}/api/v1/schemas`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(schema),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.error || `HTTP error: ${response.status}`,
        };
      }

      return {
        success: true,
      };
    } catch (error) {
      console.error(`Error creating schema on node ${String(nodeName)}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  };

  /**
   * Get all schemas from a specific node
   */
  const getSchemas = async (nodeName: NodeName): Promise<SchemaResponse> => {
    try {
      const baseUrl = baseUrls[nodeName];
      const token = tokens[nodeName];

      const response = await fetch(`${baseUrl}/api/v1/schemas`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.error || `HTTP error: ${response.status}`,
        };
      }

      const data = await response.json();
      
      return {
        success: true,
        schemas: data.data || [],
      };
    } catch (error) {
      console.error(`Error getting schemas from node ${String(nodeName)}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  };

  /**
   * Get a specific schema by ID from a node
   */
  const getSchemaById = async (nodeName: NodeName, schemaId: string): Promise<SchemaResponse> => {
    try {
      const baseUrl = baseUrls[nodeName];
      const token = tokens[nodeName];

      const response = await fetch(`${baseUrl}/api/v1/schemas/${schemaId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.error || `HTTP error: ${response.status}`,
        };
      }

      const data = await response.json();
      
      return {
        success: true,
        schemas: data.data ? [data.data] : [],
      };
    } catch (error) {
      console.error(`Error getting schema ${schemaId} from node ${String(nodeName)}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  };

  return {
    createSchema,
    getSchemas,
    getSchemaById,
  };
}; 
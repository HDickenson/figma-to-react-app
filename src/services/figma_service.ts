/**
 * Figma Integration Service
 * 
 * Comprehensive service for interacting with Figma's REST API, webhooks,
 * and Dev Mode MCP server. Handles authentication, rate limiting, and 
 * structured data extraction from Figma files.
 * 
 * Core capabilities:
 * - File and component inspection
 * - Design token extraction
 * - Code Connect mapping management
 * - Webhook event processing
 * - MCP server integration
 */

import { z } from 'zod';
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  FigmaWebhookEvent, 
  FigmaFileChange,
  FigmaComponentData,
  FigmaVariable,
  FigmaNode,
  ErrorCode
} from '../agents/types';
import { 
  create_logger, 
  delay, 
  is_within_last_minutes, 
  create_error 
} from '../utils/helpers';

const logger = create_logger('FigmaService');

// ============================================================================
// Figma API Types and Schemas
// ============================================================================

// Figma File API response structure
const FigmaFileResponse = z.object({
  document: z.record(z.unknown()),
  components: z.record(z.object({
    key: z.string(),
    name: z.string(),
    description: z.string().optional(),
    component_set_id: z.string().optional(),
    created_at: z.string(),
    updated_at: z.string()
  })).optional(),
  styles: z.record(z.object({
    key: z.string(),
    name: z.string(),
    style_type: z.string(),
    description: z.string().optional(),
    created_at: z.string(),
    updated_at: z.string()
  })).optional(),
  name: z.string(),
  lastModified: z.string(),
  thumbnailUrl: z.string().optional(),
  version: z.string(),
  role: z.string(),
  editorType: z.string(),
  linkAccess: z.string()
});
type FigmaFileResponse = z.infer<typeof FigmaFileResponse>;

// Figma Variables API response
const FigmaVariablesResponse = z.object({
  status: z.number(),
  error: z.boolean(),
  meta: z.object({
    variables: z.record(z.object({
      id: z.string(),
      name: z.string(),
      key: z.string(),
      variableCollectionId: z.string(),
      resolvedType: z.enum(['BOOLEAN', 'COLOR', 'FLOAT', 'STRING']),
      valuesByMode: z.record(z.union([z.string(), z.number(), z.boolean()])),
      remote: z.boolean(),
      description: z.string().optional(),
      hiddenFromPublishing: z.boolean().optional(),
      scopes: z.array(z.string()).optional(),
      codeSyntax: z.record(z.string()).optional()
    })),
    variableCollections: z.record(z.object({
      id: z.string(),
      name: z.string(),
      key: z.string(),
      modes: z.array(z.object({
        modeId: z.string(),
        name: z.string()
      })),
      remote: z.boolean(),
      hiddenFromPublishing: z.boolean().optional()
    }))
  })
});
type FigmaVariablesResponse = z.infer<typeof FigmaVariablesResponse>;

// Rate limiting state
interface RateLimitState {
  requests_made: number;
  window_start: Date;
  requests_per_minute: number;
}

export interface FigmaServiceConfig {
  access_token: string;
  file_id: string;
  base_url?: string;
  requests_per_minute?: number;
  timeout_ms?: number;
  retry_attempts?: number;
  retry_delay_ms?: number;
  webhook_secret?: string;
}

// ============================================================================
// Figma Service Implementation
// ============================================================================

export class FigmaService {
  private client: AxiosInstance;
  private config: Required<FigmaServiceConfig>;
  private rate_limit_state: RateLimitState;
  
  // Cache for frequently accessed data
  private file_cache: Map<string, { data: FigmaFileResponse; cached_at: Date }> = new Map();
  private variables_cache: Map<string, { data: FigmaVariablesResponse; cached_at: Date }> = new Map();
  private component_cache: Map<string, { data: FigmaComponentData; cached_at: Date }> = new Map();
  
  // Cache TTL in minutes
  private readonly cache_ttl_minutes = 5;

  constructor(config: FigmaServiceConfig) {
    this.config = {
      access_token: config.access_token,
      file_id: config.file_id,
      base_url: config.base_url || 'https://api.figma.com/v1',
      requests_per_minute: config.requests_per_minute || 1000,
      timeout_ms: config.timeout_ms || 30000,
      retry_attempts: config.retry_attempts || 3,
      retry_delay_ms: config.retry_delay_ms || 1000,
      webhook_secret: config.webhook_secret || ''
    };

    this.rate_limit_state = {
      requests_made: 0,
      window_start: new Date(),
      requests_per_minute: this.config.requests_per_minute
    };

    this.client = axios.create({
      baseURL: this.config.base_url,
      timeout: this.config.timeout_ms,
      headers: {
        'X-Figma-Token': this.config.access_token,
        'Content-Type': 'application/json'
      }
    });

    // Add response interceptor for rate limiting and error handling
    this.client.interceptors.response.use(
      (response) => {
        this.update_rate_limit_state();
        return response;
      },
      (error) => {
        logger.error('Figma API error', { 
          status: error.response?.status,
          message: error.response?.data?.message || error.message,
          url: error.config?.url
        });
        
        if (error.response?.status === 429) {
          throw create_error('RATE_LIMIT_EXCEEDED', 'Figma API rate limit exceeded');
        }
        
        if (error.response?.status === 401) {
          throw create_error('AUTHENTICATION_ERROR', 'Invalid Figma access token');
        }
        
        throw create_error('FIGMA_API_ERROR', error.response?.data?.message || error.message);
      }
    );

    logger.info('Figma Service initialized', {
      file_id: this.config.file_id,
      requests_per_minute: this.config.requests_per_minute
    });
  }

  // ============================================================================
  // Public API Methods
  // ============================================================================

  /**
   * Get complete file information including document structure and components
   */
  public async get_file_info(file_id?: string): Promise<FigmaFileResponse> {
    const target_file_id = file_id || this.config.file_id;
    
    logger.info('Fetching file info', { file_id: target_file_id });

    // Check cache first
    const cached = this.file_cache.get(target_file_id);
    if (cached && is_within_last_minutes(cached.cached_at, this.cache_ttl_minutes)) {
      logger.debug('Returning cached file info', { file_id: target_file_id });
      return cached.data;
    }

    await this.ensure_rate_limit_compliance();

    const response = await this.client.get<FigmaFileResponse>(`/files/${target_file_id}`);
    
    const validated_data = FigmaFileResponse.parse(response.data);
    
    // Cache the result
    this.file_cache.set(target_file_id, {
      data: validated_data,
      cached_at: new Date()
    });

    logger.info('File info fetched successfully', { 
      file_id: target_file_id,
      components_count: Object.keys(validated_data.components || {}).length
    });

    return validated_data;
  }

  /**
   * Extract design variables (tokens) from the file
   */
  public async get_file_variables(file_id?: string): Promise<FigmaVariablesResponse> {
    const target_file_id = file_id || this.config.file_id;
    
    logger.info('Fetching file variables', { file_id: target_file_id });

    // Check cache first
    const cached = this.variables_cache.get(target_file_id);
    if (cached && is_within_last_minutes(cached.cached_at, this.cache_ttl_minutes)) {
      logger.debug('Returning cached variables', { file_id: target_file_id });
      return cached.data;
    }

    await this.ensure_rate_limit_compliance();

    const response = await this.client.get<FigmaVariablesResponse>(`/files/${target_file_id}/variables/local`);
    
    const validated_data = FigmaVariablesResponse.parse(response.data);
    
    // Cache the result
    this.variables_cache.set(target_file_id, {
      data: validated_data,
      cached_at: new Date()
    });

    logger.info('Variables fetched successfully', { 
      file_id: target_file_id,
      variables_count: Object.keys(validated_data.meta.variables).length,
      collections_count: Object.keys(validated_data.meta.variableCollections).length
    });

    return validated_data;
  }

  /**
   * Get detailed information about a specific component
   */
  public async get_component_data(component_key: string): Promise<FigmaComponentData> {
    logger.info('Fetching component data', { component_key });

    // Check cache first
    const cached = this.component_cache.get(component_key);
    if (cached && is_within_last_minutes(cached.cached_at, this.cache_ttl_minutes)) {
      logger.debug('Returning cached component data', { component_key });
      return cached.data;
    }

    // Get component details from the file
    const file_info = await this.get_file_info();
    const component_info = file_info.components?.[component_key];
    
    if (!component_info) {
      throw create_error('FIGMA_API_ERROR', `Component with key ${component_key} not found`);
    }

    // For now, create a simplified component data structure
    // In a full implementation, this would extract more detailed information
    const component_data: FigmaComponentData = {
      id: component_key,
      name: component_info.name,
      type: component_info.component_set_id ? 'COMPONENT_SET' : 'COMPONENT',
      properties: [], // Would be extracted from the component structure
      variables: [], // Would be extracted from applied variables
      styles: [], // Would be extracted from applied styles
      node_tree: [] // Would be the component's node hierarchy
    };

    // Cache the result
    this.component_cache.set(component_key, {
      data: component_data,
      cached_at: new Date()
    });

    logger.info('Component data fetched successfully', { 
      component_key,
      name: component_data.name,
      type: component_data.type
    });

    return component_data;
  }

  /**
   * Extract design tokens from Figma variables
   */
  public async extract_design_tokens(): Promise<{
    colors: Record<string, string>;
    spacing: Record<string, string>;
    typography: Record<string, unknown>;
    other: Record<string, unknown>;
  }> {
    logger.info('Extracting design tokens from Figma variables');

    const variables_data = await this.get_file_variables();
    
    const tokens = {
      colors: {} as Record<string, string>,
      spacing: {} as Record<string, string>,
      typography: {} as Record<string, unknown>,
      other: {} as Record<string, unknown>
    };

    Object.entries(variables_data.meta.variables).forEach(([key, variable]) => {
      const token_name = variable.name.toLowerCase().replace(/[^a-z0-9]/g, '_');
      
      // Get the default mode value (first mode)
      const mode_values = Object.values(variable.valuesByMode);
      const default_value = mode_values.length > 0 ? mode_values[0] : null;
      
      if (default_value === null) return;

      switch (variable.resolvedType) {
        case 'COLOR':
          tokens.colors[token_name] = String(default_value);
          break;
          
        case 'FLOAT':
          // Assume spacing if the name contains space/size-related keywords
          if (/space|spacing|margin|padding|gap|size/.test(variable.name.toLowerCase())) {
            tokens.spacing[token_name] = `${default_value}px`;
          } else {
            tokens.other[token_name] = default_value;
          }
          break;
          
        case 'STRING':
          // Assume typography if the name contains font-related keywords
          if (/font|text|typography/.test(variable.name.toLowerCase())) {
            tokens.typography[token_name] = default_value;
          } else {
            tokens.other[token_name] = default_value;
          }
          break;
          
        default:
          tokens.other[token_name] = default_value;
      }
    });

    logger.info('Design tokens extracted', {
      colors: Object.keys(tokens.colors).length,
      spacing: Object.keys(tokens.spacing).length,
      typography: Object.keys(tokens.typography).length,
      other: Object.keys(tokens.other).length
    });

    return tokens;
  }

  /**
   * Process incoming webhook events from Figma
   */
  public async process_webhook_event(
    webhook_payload: unknown,
    signature?: string
  ): Promise<FigmaWebhookEvent> {
    logger.info('Processing Figma webhook event');

    // Validate webhook signature if secret is provided
    if (this.config.webhook_secret && signature) {
      const is_valid = await this.validate_webhook_signature(webhook_payload, signature);
      if (!is_valid) {
        throw create_error('AUTHENTICATION_ERROR', 'Invalid webhook signature');
      }
    }

    // Parse and validate webhook payload
    const event = this.parse_webhook_payload(webhook_payload);
    
    logger.info('Webhook event processed successfully', {
      event_type: event.event_type,
      file_key: event.file_key,
      triggered_by: event.triggered_by.handle
    });

    return event;
  }

  /**
   * Generate Figma MCP server context for AI agents
   */
  public async generate_mcp_context(node_id?: string): Promise<{
    code_snippet: string;
    variable_definitions: Record<string, string>;
    component_metadata: Record<string, unknown>;
  }> {
    logger.info('Generating MCP context', { node_id });

    const [file_info, variables] = await Promise.all([
      this.get_file_info(),
      this.get_file_variables()
    ]);

    // This would integrate with the actual MCP server in a full implementation
    // For now, we'll simulate the context generation
    const context = {
      code_snippet: this.generate_mock_code_snippet(node_id),
      variable_definitions: this.extract_variable_definitions(variables),
      component_metadata: {
        file_name: file_info.name,
        last_modified: file_info.lastModified,
        version: file_info.version,
        components_count: Object.keys(file_info.components || {}).length
      }
    };

    logger.info('MCP context generated successfully');
    return context;
  }

  /**
   * Health check for the service and connection to Figma
   */
  public async health_check(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    details: Record<string, unknown>;
  }> {
    try {
      const start_time = Date.now();
      await this.get_file_info();
      const response_time = Date.now() - start_time;

      return {
        status: 'healthy',
        details: {
          response_time_ms: response_time,
          rate_limit_remaining: this.get_rate_limit_remaining(),
          cache_size: this.file_cache.size + this.variables_cache.size + this.component_cache.size,
          last_request: new Date().toISOString()
        }
      };
    } catch (error) {
      logger.error('Health check failed', { error });
      
      return {
        status: 'unhealthy',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          rate_limit_remaining: this.get_rate_limit_remaining(),
          cache_size: this.file_cache.size + this.variables_cache.size + this.component_cache.size
        }
      };
    }
  }

  // ============================================================================
  // Private Helper Methods
  // ============================================================================

  /**
   * Ensure we comply with rate limiting before making requests
   */
  private async ensure_rate_limit_compliance(): Promise<void> {
    const now = new Date();
    const time_since_window_start = now.getTime() - this.rate_limit_state.window_start.getTime();
    
    // Reset window if it's been more than a minute
    if (time_since_window_start >= 60000) {
      this.rate_limit_state.window_start = now;
      this.rate_limit_state.requests_made = 0;
    }
    
    // If we've hit the rate limit, wait until the window resets
    if (this.rate_limit_state.requests_made >= this.rate_limit_state.requests_per_minute) {
      const wait_time = 60000 - time_since_window_start;
      logger.warn('Rate limit reached, waiting', { wait_time_ms: wait_time });
      await delay(wait_time);
      
      // Reset after waiting
      this.rate_limit_state.window_start = new Date();
      this.rate_limit_state.requests_made = 0;
    }
  }

  /**
   * Update rate limiting state after successful request
   */
  private update_rate_limit_state(): void {
    this.rate_limit_state.requests_made++;
  }

  /**
   * Get remaining requests in current rate limit window
   */
  private get_rate_limit_remaining(): number {
    return Math.max(0, this.rate_limit_state.requests_per_minute - this.rate_limit_state.requests_made);
  }

  /**
   * Validate webhook signature for security
   */
  private async validate_webhook_signature(
    payload: unknown, 
    signature: string
  ): Promise<boolean> {
    // In a real implementation, this would verify the HMAC signature
    // using the webhook secret and payload
    logger.debug('Validating webhook signature');
    return signature.length > 0; // Simplified validation
  }

  /**
   * Parse and validate incoming webhook payload
   */
  private parse_webhook_payload(payload: unknown): FigmaWebhookEvent {
    if (!payload || typeof payload !== 'object') {
      throw create_error('FIGMA_API_ERROR', 'Invalid webhook payload');
    }

    const data = payload as Record<string, unknown>;
    
    // Basic webhook event structure validation
    const event: FigmaWebhookEvent = {
      event_type: this.validate_event_type(data.event_type),
      file_key: String(data.file_key || ''),
      file_name: String(data.file_name || ''),
      timestamp: String(data.timestamp || new Date().toISOString()),
      triggered_by: {
        id: String(data.triggered_by?.id || ''),
        handle: String(data.triggered_by?.handle || 'unknown')
      },
      changes: data.changes as FigmaFileChange[] // Would need more validation
    };

    return event;
  }

  /**
   * Validate webhook event type
   */
  private validate_event_type(event_type: unknown): 'FILE_UPDATE' | 'LIBRARY_PUBLISH' | 'FILE_VERSION_UPDATE' {
    const valid_types = ['FILE_UPDATE', 'LIBRARY_PUBLISH', 'FILE_VERSION_UPDATE'];
    
    if (typeof event_type === 'string' && valid_types.includes(event_type)) {
      return event_type as 'FILE_UPDATE' | 'LIBRARY_PUBLISH' | 'FILE_VERSION_UPDATE';
    }
    
    return 'FILE_UPDATE'; // Default fallback
  }

  /**
   * Extract variable definitions for MCP context
   */
  private extract_variable_definitions(variables_data: FigmaVariablesResponse): Record<string, string> {
    const definitions: Record<string, string> = {};
    
    Object.entries(variables_data.meta.variables).forEach(([key, variable]) => {
      const mode_values = Object.values(variable.valuesByMode);
      const default_value = mode_values.length > 0 ? mode_values[0] : null;
      
      if (default_value !== null) {
        definitions[variable.name] = String(default_value);
      }
    });
    
    return definitions;
  }

  /**
   * Generate mock code snippet for MCP context
   * In a real implementation, this would interface with the actual MCP server
   */
  private generate_mock_code_snippet(node_id?: string): string {
    if (node_id) {
      return `
// Generated from Figma node: ${node_id}
export const Component: React.FC<ComponentProps> = ({ children, ...props }) => {
  return (
    <div className="component" {...props}>
      {children}
    </div>
  );
};`.trim();
    }
    
    return `
// Generated from Figma selection
export const GeneratedComponent: React.FC = () => {
  return (
    <div className="generated-component">
      {/* Component content */}
    </div>
  );
};`.trim();
  }

  /**
   * Clear all caches
   */
  public clear_cache(): void {
    this.file_cache.clear();
    this.variables_cache.clear();
    this.component_cache.clear();
    logger.info('Figma service cache cleared');
  }

  /**
   * Get cache statistics
   */
  public get_cache_stats(): {
    file_cache_size: number;
    variables_cache_size: number;
    component_cache_size: number;
    total_cached_items: number;
  } {
    return {
      file_cache_size: this.file_cache.size,
      variables_cache_size: this.variables_cache.size,
      component_cache_size: this.component_cache.size,
      total_cached_items: this.file_cache.size + this.variables_cache.size + this.component_cache.size
    };
  }

  /**
   * Update configuration
   */
  public update_config(updates: Partial<FigmaServiceConfig>): void {
    this.config = { ...this.config, ...updates };
    
    if (updates.access_token) {
      this.client.defaults.headers['X-Figma-Token'] = updates.access_token;
    }
    
    if (updates.requests_per_minute) {
      this.rate_limit_state.requests_per_minute = updates.requests_per_minute;
    }
    
    logger.info('Figma service configuration updated', updates);
  }
}
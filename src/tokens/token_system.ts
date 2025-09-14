/**
 * Design Token System - Validation and Transformation Engine
 * 
 * Implements a comprehensive three-tier token architecture:
 * 1. Primitive tokens - Raw, context-agnostic values
 * 2. Semantic tokens - Intent and context assignments  
 * 3. Component tokens - Specific component patterns
 * 
 * Following W3C Design Tokens Community Group specification
 * https://tr.designtokens.org/format/
 */

import { z } from 'zod';
import { create_logger } from '../utils/helpers';

const logger = create_logger('TokenSystem');

// ============================================================================
// W3C Design Token Specification Types
// ============================================================================

export const TokenType = z.enum([
  'color',
  'dimension', 
  'fontFamily',
  'fontWeight',
  'typography',
  'shadow',
  'border',
  'transition',
  'strokeStyle',
  'gradient'
]);
export type TokenType = z.infer<typeof TokenType>;

// Base token structure following W3C spec
export const TokenValue = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.record(z.unknown()) // For composite values like typography or shadow
]);

export const BaseToken = z.object({
  value: TokenValue,
  type: TokenType.optional(),
  description: z.string().optional(),
  extensions: z.record(z.unknown()).optional()
});
export type BaseToken = z.infer<typeof BaseToken>;

// Token group (can contain tokens or nested groups)
export const TokenGroup = z.record(z.union([
  BaseToken,
  z.lazy(() => TokenGroup)
]));
export type TokenGroup = z.infer<typeof TokenGroup>;

// Complete token file structure
export const TokenFile = z.object({
  $schema: z.string().optional(),
  $description: z.string().optional(),
  $extensions: z.record(z.unknown()).optional()
}).and(TokenGroup);
export type TokenFile = z.infer<typeof TokenFile>;

// ============================================================================
// Token Resolution and Transformation Types
// ============================================================================

export interface ResolvedToken {
  name: string;
  path: string[];
  value: unknown;
  type?: TokenType;
  description?: string;
  original_reference?: string;
  tier: 'primitive' | 'semantic' | 'component';
}

export interface TokenReference {
  token_name: string;
  path: string[];
  reference_string: string; // e.g., "{color.blue.500}"
}

export interface ValidationError {
  path: string[];
  message: string;
  severity: 'error' | 'warning';
  suggestion?: string;
}

export interface ValidationResult {
  is_valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  resolved_tokens: ResolvedToken[];
}

export interface TransformationOptions {
  format: 'css' | 'scss' | 'typescript' | 'javascript' | 'json';
  prefix?: string;
  selector?: string;
  include_meta?: boolean;
  flatten?: boolean;
}

export interface TransformationResult {
  content: string;
  file_extension: string;
  tokens_count: number;
  references_resolved: number;
  metadata?: Record<string, unknown>;
}

// ============================================================================
// Token System Implementation
// ============================================================================

export class DesignTokenSystem {
  private primitive_tokens: TokenFile = {};
  private semantic_tokens: TokenFile = {};
  private component_tokens: TokenFile = {};
  private resolved_cache: Map<string, ResolvedToken> = new Map();
  private validation_cache: Map<string, ValidationResult> = new Map();

  constructor() {
    logger.info('Design Token System initialized');
  }

  /**
   * Load token files into the system
   */
  public async load_token_files(files: {
    primitive?: TokenFile;
    semantic?: TokenFile;
    component?: TokenFile;
  }): Promise<void> {
    logger.info('Loading token files', { 
      has_primitive: !!files.primitive,
      has_semantic: !!files.semantic,
      has_component: !!files.component
    });

    if (files.primitive) {
      const validation = this.validate_token_file(files.primitive, 'primitive');
      if (!validation.is_valid) {
        throw new Error(`Invalid primitive tokens: ${validation.errors.map(e => e.message).join(', ')}`);
      }
      this.primitive_tokens = files.primitive;
    }

    if (files.semantic) {
      const validation = this.validate_token_file(files.semantic, 'semantic');
      if (!validation.is_valid) {
        throw new Error(`Invalid semantic tokens: ${validation.errors.map(e => e.message).join(', ')}`);
      }
      this.semantic_tokens = files.semantic;
    }

    if (files.component) {
      const validation = this.validate_token_file(files.component, 'component');
      if (!validation.is_valid) {
        throw new Error(`Invalid component tokens: ${validation.errors.map(e => e.message).join(', ')}`);
      }
      this.component_tokens = files.component;
    }

    // Clear caches when tokens are reloaded
    this.clear_caches();
    
    logger.info('Token files loaded successfully');
  }

  /**
   * Validate a token file against the W3C specification and our conventions
   */
  public validate_token_file(
    token_file: TokenFile, 
    tier: 'primitive' | 'semantic' | 'component'
  ): ValidationResult {
    const cache_key = `${tier}_${JSON.stringify(token_file).substring(0, 100)}`;
    
    if (this.validation_cache.has(cache_key)) {
      return this.validation_cache.get(cache_key)!;
    }

    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];
    const resolved_tokens: ResolvedToken[] = [];

    try {
      // Validate against schema
      TokenFile.parse(token_file);
      
      // Extract and validate all tokens
      this.extract_tokens_recursive(token_file, [], (path, token) => {
        const token_name = path.join('.');
        
        // Validate token structure
        const token_validation = this.validate_single_token(token, path, tier);
        errors.push(...token_validation.errors);
        warnings.push(...token_validation.warnings);
        
        // Create resolved token
        resolved_tokens.push({
          name: token_name,
          path,
          value: token.value,
          type: token.type,
          description: token.description,
          tier
        });
      });

      // Validate references exist and are properly formatted
      this.validate_token_references(resolved_tokens, errors, warnings);
      
      // Tier-specific validations
      this.apply_tier_specific_validations(resolved_tokens, tier, errors, warnings);

    } catch (schema_error) {
      errors.push({
        path: [],
        message: `Schema validation failed: ${schema_error}`,
        severity: 'error'
      });
    }

    const result: ValidationResult = {
      is_valid: errors.length === 0,
      errors,
      warnings,
      resolved_tokens
    };

    this.validation_cache.set(cache_key, result);
    return result;
  }

  /**
   * Resolve all token references and return flattened token list
   */
  public resolve_all_tokens(): ResolvedToken[] {
    const cache_key = 'all_resolved_tokens';
    
    if (this.resolved_cache.has(cache_key)) {
      return [this.resolved_cache.get(cache_key)!];
    }

    const all_tokens: ResolvedToken[] = [];

    // Resolve primitive tokens first (no references)
    this.extract_tokens_recursive(this.primitive_tokens, [], (path, token) => {
      all_tokens.push({
        name: path.join('.'),
        path,
        value: token.value,
        type: token.type,
        description: token.description,
        tier: 'primitive'
      });
    });

    // Resolve semantic tokens (may reference primitives)
    this.extract_tokens_recursive(this.semantic_tokens, [], (path, token) => {
      const resolved_value = this.resolve_token_references(token.value, all_tokens);
      all_tokens.push({
        name: path.join('.'),
        path,
        value: resolved_value.value,
        type: token.type,
        description: token.description,
        original_reference: resolved_value.had_references ? String(token.value) : undefined,
        tier: 'semantic'
      });
    });

    // Resolve component tokens (may reference primitives and semantics)
    this.extract_tokens_recursive(this.component_tokens, [], (path, token) => {
      const resolved_value = this.resolve_token_references(token.value, all_tokens);
      all_tokens.push({
        name: path.join('.'),
        path,
        value: resolved_value.value,
        type: token.type,
        description: token.description,
        original_reference: resolved_value.had_references ? String(token.value) : undefined,
        tier: 'component'
      });
    });

    return all_tokens;
  }

  /**
   * Transform tokens to various output formats
   */
  public transform_tokens(
    options: TransformationOptions
  ): TransformationResult {
    const resolved_tokens = this.resolve_all_tokens();
    const references_resolved = resolved_tokens.filter(t => t.original_reference).length;

    logger.info('Transforming tokens', {
      format: options.format,
      token_count: resolved_tokens.length,
      references_resolved
    });

    let content: string;
    let file_extension: string;

    switch (options.format) {
      case 'css':
        content = this.transform_to_css(resolved_tokens, options);
        file_extension = '.css';
        break;
        
      case 'scss':
        content = this.transform_to_scss(resolved_tokens, options);
        file_extension = '.scss';
        break;
        
      case 'typescript':
        content = this.transform_to_typescript(resolved_tokens, options);
        file_extension = '.ts';
        break;
        
      case 'javascript':
        content = this.transform_to_javascript(resolved_tokens, options);
        file_extension = '.js';
        break;
        
      case 'json':
        content = this.transform_to_json(resolved_tokens, options);
        file_extension = '.json';
        break;
        
      default:
        throw new Error(`Unsupported transformation format: ${options.format}`);
    }

    return {
      content,
      file_extension,
      tokens_count: resolved_tokens.length,
      references_resolved,
      metadata: options.include_meta ? {
        generated_at: new Date().toISOString(),
        token_tiers: {
          primitive: resolved_tokens.filter(t => t.tier === 'primitive').length,
          semantic: resolved_tokens.filter(t => t.tier === 'semantic').length,
          component: resolved_tokens.filter(t => t.tier === 'component').length
        }
      } : undefined
    };
  }

  // ============================================================================
  // Private Helper Methods
  // ============================================================================

  private extract_tokens_recursive(
    obj: TokenGroup, 
    path: string[], 
    callback: (path: string[], token: BaseToken) => void
  ): void {
    Object.entries(obj).forEach(([key, value]) => {
      // Skip metadata keys
      if (key.startsWith('$')) return;
      
      const current_path = [...path, key];
      
      // Check if this is a token (has 'value' property) or a group
      if (typeof value === 'object' && value !== null && 'value' in value) {
        callback(current_path, value as BaseToken);
      } else if (typeof value === 'object' && value !== null) {
        this.extract_tokens_recursive(value as TokenGroup, current_path, callback);
      }
    });
  }

  private validate_single_token(
    token: BaseToken, 
    path: string[], 
    tier: 'primitive' | 'semantic' | 'component'
  ): { errors: ValidationError[]; warnings: ValidationError[] } {
    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];

    // Required fields validation
    if (token.value === undefined) {
      errors.push({
        path,
        message: 'Token must have a value',
        severity: 'error'
      });
    }

    // Description validation
    if (!token.description) {
      warnings.push({
        path,
        message: 'Token should have a description for better maintainability',
        severity: 'warning',
        suggestion: 'Add a description field explaining the token\'s purpose'
      });
    }

    // Type validation for specific tokens
    if (token.type) {
      const type_validation = this.validate_token_type(token.value, token.type, path);
      errors.push(...type_validation);
    }

    return { errors, warnings };
  }

  private validate_token_type(
    value: unknown, 
    type: TokenType, 
    path: string[]
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    switch (type) {
      case 'color':
        if (!this.is_valid_color_value(value)) {
          errors.push({
            path,
            message: 'Invalid color value. Must be hex, rgb, rgba, hsl, or color reference',
            severity: 'error',
            suggestion: 'Use format like "#ffffff", "rgb(255,255,255)", or "{color.primary}"'
          });
        }
        break;
        
      case 'dimension':
        if (!this.is_valid_dimension_value(value)) {
          errors.push({
            path,
            message: 'Invalid dimension value. Must be number with unit or reference',
            severity: 'error',
            suggestion: 'Use format like "16px", "1rem", "2em", or "{spacing.md}"'
          });
        }
        break;
        
      case 'fontFamily':
        if (typeof value !== 'string' && !this.is_token_reference(value)) {
          errors.push({
            path,
            message: 'Font family must be a string or token reference',
            severity: 'error'
          });
        }
        break;
    }

    return errors;
  }

  private validate_token_references(
    tokens: ResolvedToken[],
    errors: ValidationError[],
    warnings: ValidationError[]
  ): void {
    const token_names = new Set(tokens.map(t => t.name));

    tokens.forEach(token => {
      const references = this.extract_references_from_value(token.value);
      
      references.forEach(ref => {
        if (!token_names.has(ref.token_name)) {
          errors.push({
            path: token.path,
            message: `Reference to undefined token: ${ref.reference_string}`,
            severity: 'error',
            suggestion: `Ensure token "${ref.token_name}" exists in primitive or semantic tokens`
          });
        }
      });
    });
  }

  private apply_tier_specific_validations(
    tokens: ResolvedToken[],
    tier: 'primitive' | 'semantic' | 'component',
    errors: ValidationError[],
    warnings: ValidationError[]
  ): void {
    switch (tier) {
      case 'primitive':
        // Primitive tokens should not reference other tokens
        tokens.forEach(token => {
          const references = this.extract_references_from_value(token.value);
          if (references.length > 0) {
            warnings.push({
              path: token.path,
              message: 'Primitive tokens should contain raw values, not references',
              severity: 'warning',
              suggestion: 'Consider moving this to semantic tokens if it needs references'
            });
          }
        });
        break;
        
      case 'semantic':
        // Semantic tokens should primarily reference primitive tokens
        tokens.forEach(token => {
          const references = this.extract_references_from_value(token.value);
          references.forEach(ref => {
            if (ref.path[0] !== 'color' && 
                ref.path[0] !== 'spacing' && 
                ref.path[0] !== 'typography') {
              warnings.push({
                path: token.path,
                message: 'Semantic tokens should primarily reference primitive tokens',
                severity: 'warning'
              });
            }
          });
        });
        break;
        
      case 'component':
        // Component tokens should reference semantic tokens when possible
        tokens.forEach(token => {
          if (token.path.length < 2) {
            warnings.push({
              path: token.path,
              message: 'Component tokens should be organized by component name',
              severity: 'warning',
              suggestion: 'Use structure like "button.primary.background"'
            });
          }
        });
        break;
    }
  }

  private resolve_token_references(
    value: unknown,
    available_tokens: ResolvedToken[]
  ): { value: unknown; had_references: boolean } {
    if (typeof value !== 'string') {
      return { value, had_references: false };
    }

    const token_map = new Map(available_tokens.map(t => [t.name, t.value]));
    let resolved_value: unknown = value;
    let had_references = false;

    // Simple reference resolution: {token.name}
    const reference_pattern = /\{([^}]+)\}/g;
    const references = Array.from(value.matchAll(reference_pattern));

    if (references.length > 0) {
      had_references = true;
      resolved_value = value.replace(reference_pattern, (match, token_name) => {
        const referenced_value = token_map.get(token_name);
        if (referenced_value !== undefined) {
          return String(referenced_value);
        }
        logger.warn('Unresolved token reference', { reference: match, token_name });
        return match; // Return original if not found
      });
    }

    return { value: resolved_value, had_references };
  }

  private extract_references_from_value(value: unknown): TokenReference[] {
    if (typeof value !== 'string') {
      return [];
    }

    const references: TokenReference[] = [];
    const reference_pattern = /\{([^}]+)\}/g;
    const matches = Array.from(value.matchAll(reference_pattern));

    matches.forEach(match => {
      const token_name = match[1];
      const path = token_name.split('.');
      
      references.push({
        token_name,
        path,
        reference_string: match[0]
      });
    });

    return references;
  }

  private is_valid_color_value(value: unknown): boolean {
    if (typeof value !== 'string') {
      return this.is_token_reference(value);
    }

    // Hex colors
    if (/^#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/.test(value)) {
      return true;
    }

    // RGB/RGBA
    if (/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*[\d.]+)?\s*\)$/.test(value)) {
      return true;
    }

    // HSL/HSLA
    if (/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*[\d.]+)?\s*\)$/.test(value)) {
      return true;
    }

    // Token reference
    if (/^\{[^}]+\}$/.test(value)) {
      return true;
    }

    return false;
  }

  private is_valid_dimension_value(value: unknown): boolean {
    if (typeof value !== 'string') {
      return this.is_token_reference(value);
    }

    // Numbers with units
    if (/^-?\d*\.?\d+(px|rem|em|%|vh|vw|vmin|vmax)$/.test(value)) {
      return true;
    }

    // Token reference
    if (/^\{[^}]+\}$/.test(value)) {
      return true;
    }

    return false;
  }

  private is_token_reference(value: unknown): boolean {
    return typeof value === 'string' && /^\{[^}]+\}$/.test(value);
  }

  private transform_to_css(tokens: ResolvedToken[], options: TransformationOptions): string {
    const selector = options.selector || ':root';
    const prefix = options.prefix || '--';
    
    let css = `${selector} {\n`;
    
    tokens.forEach(token => {
      const var_name = options.flatten 
        ? `${prefix}${token.name.replace(/\./g, '-')}`
        : `${prefix}${token.path.join('-')}`;
      
      css += `  ${var_name}: ${token.value};\n`;
      
      if (token.description && options.include_meta) {
        css += `  /* ${token.description} */\n`;
      }
    });
    
    css += '}\n';
    return css;
  }

  private transform_to_scss(tokens: ResolvedToken[], options: TransformationOptions): string {
    const prefix = options.prefix || '$';
    let scss = '';
    
    tokens.forEach(token => {
      const var_name = options.flatten
        ? `${prefix}${token.name.replace(/\./g, '_')}`
        : `${prefix}${token.path.join('_')}`;
      
      if (token.description && options.include_meta) {
        scss += `// ${token.description}\n`;
      }
      
      scss += `${var_name}: ${token.value};\n`;
    });
    
    return scss;
  }

  private transform_to_typescript(tokens: ResolvedToken[], options: TransformationOptions): string {
    let ts = 'export const tokens = {\n';
    
    const nested = this.build_nested_structure(tokens);
    ts += this.stringify_nested_object(nested, 2);
    
    ts += '} as const;\n\n';
    ts += 'export type Tokens = typeof tokens;\n';
    
    return ts;
  }

  private transform_to_javascript(tokens: ResolvedToken[], options: TransformationOptions): string {
    let js = 'export const tokens = {\n';
    
    const nested = this.build_nested_structure(tokens);
    js += this.stringify_nested_object(nested, 2);
    
    js += '};\n';
    
    return js;
  }

  private transform_to_json(tokens: ResolvedToken[], options: TransformationOptions): string {
    const json_object = options.flatten
      ? Object.fromEntries(tokens.map(t => [t.name, t.value]))
      : this.build_nested_structure(tokens);
    
    return JSON.stringify(json_object, null, 2);
  }

  private build_nested_structure(tokens: ResolvedToken[]): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    
    tokens.forEach(token => {
      let current = result;
      
      for (let i = 0; i < token.path.length - 1; i++) {
        const key = token.path[i];
        if (!(key in current)) {
          current[key] = {};
        }
        current = current[key] as Record<string, unknown>;
      }
      
      const final_key = token.path[token.path.length - 1];
      current[final_key] = token.value;
    });
    
    return result;
  }

  private stringify_nested_object(obj: Record<string, unknown>, indent: number): string {
    const spaces = ' '.repeat(indent);
    let result = '';
    
    Object.entries(obj).forEach(([key, value], index, array) => {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        result += `${spaces}${key}: {\n`;
        result += this.stringify_nested_object(value as Record<string, unknown>, indent + 2);
        result += `${spaces}}`;
      } else {
        const formatted_value = typeof value === 'string' ? `'${value}'` : String(value);
        result += `${spaces}${key}: ${formatted_value}`;
      }
      
      if (index < array.length - 1) {
        result += ',';
      }
      result += '\n';
    });
    
    return result;
  }

  private clear_caches(): void {
    this.resolved_cache.clear();
    this.validation_cache.clear();
  }

  // ============================================================================
  // Public API Methods
  // ============================================================================

  /**
   * Get token by name across all tiers
   */
  public get_token(token_name: string): ResolvedToken | undefined {
    const resolved_tokens = this.resolve_all_tokens();
    return resolved_tokens.find(t => t.name === token_name);
  }

  /**
   * Get all tokens for a specific tier
   */
  public get_tokens_by_tier(tier: 'primitive' | 'semantic' | 'component'): ResolvedToken[] {
    const resolved_tokens = this.resolve_all_tokens();
    return resolved_tokens.filter(t => t.tier === tier);
  }

  /**
   * Get tokens matching a path prefix
   */
  public get_tokens_by_prefix(prefix: string): ResolvedToken[] {
    const resolved_tokens = this.resolve_all_tokens();
    return resolved_tokens.filter(t => t.name.startsWith(prefix));
  }

  /**
   * Get system health status
   */
  public get_system_status(): {
    primitive_count: number;
    semantic_count: number;
    component_count: number;
    total_references: number;
    validation_errors: number;
  } {
    const resolved_tokens = this.resolve_all_tokens();
    const primitive_validation = this.validate_token_file(this.primitive_tokens, 'primitive');
    const semantic_validation = this.validate_token_file(this.semantic_tokens, 'semantic');
    const component_validation = this.validate_token_file(this.component_tokens, 'component');

    return {
      primitive_count: resolved_tokens.filter(t => t.tier === 'primitive').length,
      semantic_count: resolved_tokens.filter(t => t.tier === 'semantic').length,
      component_count: resolved_tokens.filter(t => t.tier === 'component').length,
      total_references: resolved_tokens.filter(t => t.original_reference).length,
      validation_errors: primitive_validation.errors.length + 
                        semantic_validation.errors.length + 
                        component_validation.errors.length
    };
  }
}
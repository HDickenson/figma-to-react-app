/**
 * Utility functions for the Multi-Agent System
 * 
 * Following the snake_case naming convention and providing reusable,
 * type-safe utilities for common operations across the system.
 */

import { randomBytes } from 'crypto';

// ============================================================================
// UUID Generation
// ============================================================================

/**
 * Generate a RFC4122-compliant UUID v4
 * 
 * @returns A unique identifier string
 */
export function generate_uuid(): string {
  const bytes = randomBytes(16);
  
  // Set version (4) and variant bits
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // Version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // Variant 10
  
  const hex = bytes.toString('hex');
  return [
    hex.substring(0, 8),
    hex.substring(8, 12),
    hex.substring(12, 16),
    hex.substring(16, 20),
    hex.substring(20, 32)
  ].join('-');
}

// ============================================================================
// Logging System
// ============================================================================

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  timestamp: Date;
  level: LogLevel;
  component: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface Logger {
  debug: (message: string, metadata?: Record<string, unknown>) => void;
  info: (message: string, metadata?: Record<string, unknown>) => void;
  warn: (message: string, metadata?: Record<string, unknown>) => void;
  error: (message: string, metadata?: Record<string, unknown>) => void;
}

/**
 * Create a structured logger for a specific component
 * 
 * @param component_name - The name of the component creating logs
 * @returns A Logger instance with structured logging methods
 */
export function create_logger(component_name: string): Logger {
  const log = (level: LogLevel, message: string, metadata?: Record<string, unknown>) => {
    const entry: LogEntry = {
      timestamp: new Date(),
      level,
      component: component_name,
      message,
      metadata
    };

    // In development, use console logging with formatting
    if (process.env.NODE_ENV === 'development') {
      const timestamp_str = entry.timestamp.toISOString();
      const level_str = level.toUpperCase().padEnd(5);
      const component_str = `[${component_name}]`.padEnd(20);
      
      let log_line = `${timestamp_str} ${level_str} ${component_str} ${message}`;
      
      if (metadata && Object.keys(metadata).length > 0) {
        log_line += ` ${JSON.stringify(metadata)}`;
      }

      switch (level) {
        case 'error':
          console.error(log_line);
          break;
        case 'warn':
          console.warn(log_line);
          break;
        case 'debug':
          console.debug(log_line);
          break;
        default:
          console.log(log_line);
      }
    } else {
      // In production, use structured JSON logging
      console.log(JSON.stringify(entry));
    }
  };

  return {
    debug: (message: string, metadata?: Record<string, unknown>) => 
      log('debug', message, metadata),
    info: (message: string, metadata?: Record<string, unknown>) => 
      log('info', message, metadata),
    warn: (message: string, metadata?: Record<string, unknown>) => 
      log('warn', message, metadata),
    error: (message: string, metadata?: Record<string, unknown>) => 
      log('error', message, metadata)
  };
}

// ============================================================================
// Time and Date Utilities
// ============================================================================

/**
 * Calculate the duration between two dates in milliseconds
 */
export function calculate_duration_ms(start_date: Date, end_date: Date): number {
  return end_date.getTime() - start_date.getTime();
}

/**
 * Format duration in milliseconds to human-readable string
 */
export function format_duration(duration_ms: number): string {
  if (duration_ms < 1000) {
    return `${duration_ms}ms`;
  }
  
  if (duration_ms < 60000) {
    return `${(duration_ms / 1000).toFixed(1)}s`;
  }
  
  if (duration_ms < 3600000) {
    return `${(duration_ms / 60000).toFixed(1)}m`;
  }
  
  return `${(duration_ms / 3600000).toFixed(1)}h`;
}

/**
 * Get ISO timestamp string for the current time
 */
export function get_current_timestamp(): string {
  return new Date().toISOString();
}

/**
 * Check if a date is within the last N minutes
 */
export function is_within_last_minutes(date: Date, minutes: number): boolean {
  const minutes_ago = new Date(Date.now() - (minutes * 60 * 1000));
  return date >= minutes_ago;
}

// ============================================================================
// String Utilities
// ============================================================================

/**
 * Convert camelCase to snake_case
 */
export function camel_to_snake_case(str: string): string {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}

/**
 * Convert snake_case to camelCase
 */
export function snake_to_camel_case(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

/**
 * Capitalize the first letter of a string
 */
export function capitalize_first_letter(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Truncate a string to a maximum length with ellipsis
 */
export function truncate_string(str: string, max_length: number): string {
  if (str.length <= max_length) return str;
  return str.substring(0, max_length - 3) + '...';
}

/**
 * Generate a slug from a string (lowercase, alphanumeric, hyphens)
 */
export function generate_slug(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ============================================================================
// Object Utilities
// ============================================================================

/**
 * Deep clone an object using JSON serialization
 * Note: This method has limitations with functions, symbols, etc.
 */
export function deep_clone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Check if an object has all the required keys
 */
export function has_required_keys(
  obj: Record<string, unknown>, 
  required_keys: string[]
): boolean {
  return required_keys.every(key => key in obj);
}

/**
 * Pick specific keys from an object
 */
export function pick_keys<T extends Record<string, unknown>, K extends keyof T>(
  obj: T, 
  keys: K[]
): Pick<T, K> {
  const result = {} as Pick<T, K>;
  keys.forEach(key => {
    if (key in obj) {
      result[key] = obj[key];
    }
  });
  return result;
}

/**
 * Omit specific keys from an object
 */
export function omit_keys<T extends Record<string, unknown>, K extends keyof T>(
  obj: T, 
  keys: K[]
): Omit<T, K> {
  const result = { ...obj };
  keys.forEach(key => {
    delete result[key];
  });
  return result;
}

// ============================================================================
// Array Utilities
// ============================================================================

/**
 * Remove duplicate items from an array based on a key selector
 */
export function deduplicate_by_key<T>(
  array: T[], 
  key_selector: (item: T) => string | number
): T[] {
  const seen = new Set();
  return array.filter(item => {
    const key = key_selector(item);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

/**
 * Chunk an array into smaller arrays of specified size
 */
export function chunk_array<T>(array: T[], chunk_size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += chunk_size) {
    chunks.push(array.slice(i, i + chunk_size));
  }
  return chunks;
}

/**
 * Get the last N items from an array
 */
export function get_last_n_items<T>(array: T[], n: number): T[] {
  return array.slice(-n);
}

/**
 * Group array items by a key selector
 */
export function group_by_key<T>(
  array: T[], 
  key_selector: (item: T) => string
): Record<string, T[]> {
  const groups: Record<string, T[]> = {};
  
  array.forEach(item => {
    const key = key_selector(item);
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
  });
  
  return groups;
}

// ============================================================================
// Validation Utilities
// ============================================================================

/**
 * Check if a value is a valid URL
 */
export function is_valid_url(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if a string is a valid email address
 */
export function is_valid_email(email: string): boolean {
  const email_regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return email_regex.test(email);
}

/**
 * Check if a value is not null or undefined
 */
export function is_defined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

/**
 * Check if a string is not empty or whitespace-only
 */
export function is_non_empty_string(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

// ============================================================================
// Performance Utilities
// ============================================================================

/**
 * Debounce function execution to prevent excessive calls
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T, 
  delay: number
): T {
  let timeout_id: NodeJS.Timeout;
  
  return ((...args: Parameters<T>) => {
    clearTimeout(timeout_id);
    timeout_id = setTimeout(() => func(...args), delay);
  }) as T;
}

/**
 * Throttle function execution to limit call frequency
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T, 
  delay: number
): T {
  let last_call = 0;
  
  return ((...args: Parameters<T>) => {
    const now = Date.now();
    if (now - last_call >= delay) {
      last_call = now;
      return func(...args);
    }
  }) as T;
}

/**
 * Create a delay/sleep function
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Measure execution time of an async function
 */
export async function measure_execution_time<T>(
  func: () => Promise<T>
): Promise<{ result: T; duration_ms: number }> {
  const start_time = Date.now();
  const result = await func();
  const duration_ms = Date.now() - start_time;
  
  return { result, duration_ms };
}

// ============================================================================
// Error Handling Utilities
// ============================================================================

/**
 * Safely parse JSON with error handling
 */
export function safe_json_parse<T>(
  json_string: string, 
  default_value: T
): T {
  try {
    return JSON.parse(json_string);
  } catch {
    return default_value;
  }
}

/**
 * Create a standardized error object
 */
export function create_error(
  code: string, 
  message: string, 
  context?: Record<string, unknown>
): Error {
  const error = new Error(message);
  (error as any).code = code;
  (error as any).context = context;
  return error;
}

/**
 * Check if an error has a specific code
 */
export function is_error_with_code(error: unknown, code: string): boolean {
  return error instanceof Error && (error as any).code === code;
}

// ============================================================================
// Environment Utilities
// ============================================================================

/**
 * Get environment variable with optional default value
 */
export function get_env_var(key: string, default_value?: string): string {
  const value = process.env[key];
  if (value === undefined) {
    if (default_value !== undefined) {
      return default_value;
    }
    throw new Error(`Environment variable ${key} is required but not set`);
  }
  return value;
}

/**
 * Check if we're running in development mode
 */
export function is_development(): boolean {
  return process.env.NODE_ENV === 'development';
}

/**
 * Check if we're running in production mode
 */
export function is_production(): boolean {
  return process.env.NODE_ENV === 'production';
}

/**
 * Check if we're running in test mode
 */
export function is_test(): boolean {
  return process.env.NODE_ENV === 'test';
}
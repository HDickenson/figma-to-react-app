/**
 * Central export for all type definitions
 */

// Figma and MCP Server types
export * from './figma';

// Agent system types
export * from './agents';

// Design token types
export * from './tokens';

// Common utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredBy<T, K extends keyof T> = T & Required<Pick<T, K>>;
export type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

// API Response wrappers
export interface ApiResponse<T> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: ApiError;
  readonly timestamp: Date;
}

export interface ApiError {
  readonly code: string;
  readonly message: string;
  readonly details?: Record<string, unknown>;
}

// Pagination types
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  readonly pagination: PaginationInfo;
}

export interface PaginationInfo {
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  readonly totalPages: number;
  readonly hasNext: boolean;
  readonly hasPrevious: boolean;
}

// Configuration types
export interface SystemConfig {
  readonly environment: Environment;
  readonly services: ServiceConfig;
  readonly features: FeatureFlags;
}

export enum Environment {
  DEVELOPMENT = 'development',
  STAGING = 'staging',
  PRODUCTION = 'production'
}

export interface ServiceConfig {
  readonly figma: FigmaServiceConfig;
  readonly github: GitHubServiceConfig;
  readonly langflow: LangflowServiceConfig;
  readonly chromatic: ChromaticServiceConfig;
}

export interface FigmaServiceConfig {
  readonly apiUrl: string;
  readonly accessToken: string;
  readonly fileId: string;
  readonly webhookSecret?: string;
}

export interface GitHubServiceConfig {
  readonly apiUrl: string;
  readonly accessToken: string;
  readonly owner: string;
  readonly repo: string;
}

export interface LangflowServiceConfig {
  readonly apiUrl: string;
  readonly accessToken?: string;
  readonly workspaceId?: string;
}

export interface ChromaticServiceConfig {
  readonly projectToken: string;
  readonly buildScriptName?: string;
}

export interface FeatureFlags {
  readonly enableMcpServer: boolean;
  readonly enableRealTimeSync: boolean;
  readonly enableAdvancedConflictResolution: boolean;
  readonly enableExperimentalOptimizations: boolean;
}

// Common TypeScript interfaces for the Kim-SOS app

export interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  className?: string;
}

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

export interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  showNavigation?: boolean;
}

// Placeholder for app-specific types - will be updated based on Figma design
export interface AppState {
  // Will be defined based on the actual app requirements
}

export interface User {
  // Will be defined based on the actual user data structure
  id: string;
  name: string;
}
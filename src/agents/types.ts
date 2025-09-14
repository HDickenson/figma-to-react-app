/**
 * Core types for the Multi-Agent System (MAS) orchestration layer
 * 
 * Following BAML (Behavioral-Architectural Modeling Language) principles
 * for structured, type-safe agent interactions and workflows.
 */

import { z } from 'zod';

// ============================================================================
// Base Agent System Types
// ============================================================================

export const AgentStatus = z.enum(['idle', 'processing', 'completed', 'failed', 'paused']);
export type AgentStatus = z.infer<typeof AgentStatus>;

export const TaskPriority = z.enum(['low', 'medium', 'high', 'critical']);
export type TaskPriority = z.infer<typeof TaskPriority>;

export interface BaseAgent {
  id: string;
  name: string;
  type: AgentType;
  status: AgentStatus;
  capabilities: string[];
  created_at: Date;
  updated_at: Date;
}

export interface AgentTask {
  id: string;
  agent_id: string;
  type: TaskType;
  priority: TaskPriority;
  payload: Record<string, unknown>;
  status: TaskStatus;
  created_at: Date;
  started_at?: Date;
  completed_at?: Date;
  error_message?: string;
  retry_count: number;
  max_retries: number;
}

export const TaskStatus = z.enum([
  'pending',
  'in_progress', 
  'completed',
  'failed',
  'cancelled',
  'retrying'
]);
export type TaskStatus = z.infer<typeof TaskStatus>;

// ============================================================================
// Agent Type Definitions
// ============================================================================

export const AgentType = z.enum([
  'orchestrator',
  'figma_perception',
  'code_analysis',
  'design_to_code',
  'code_to_design',
  'validation',
  'conflict_resolution'
]);
export type AgentType = z.infer<typeof AgentType>;

export const TaskType = z.enum([
  // Orchestrator tasks
  'orchestrate_workflow',
  'decompose_task',
  'coordinate_agents',
  
  // Figma perception tasks
  'monitor_figma_changes',
  'parse_figma_webhook',
  'extract_design_context',
  
  // Code analysis tasks  
  'analyze_code_changes',
  'detect_breaking_changes',
  'calculate_semver_impact',
  
  // Design-to-code tasks
  'generate_component_code',
  'create_pull_request',
  'validate_generated_code',
  
  // Code-to-design tasks
  'sync_storybook_to_figma',
  'update_figma_library',
  'propagate_code_changes',
  
  // Validation tasks
  'run_visual_regression_tests',
  'validate_accessibility',
  'check_design_fidelity',
  
  // Conflict resolution tasks
  'detect_sync_conflicts',
  'escalate_to_human',
  'generate_conflict_report'
]);
export type TaskType = z.infer<typeof TaskType>;

// ============================================================================
// Figma Integration Types
// ============================================================================

export interface FigmaWebhookEvent {
  event_type: 'FILE_UPDATE' | 'LIBRARY_PUBLISH' | 'FILE_VERSION_UPDATE';
  file_key: string;
  file_name: string;
  timestamp: string;
  triggered_by: {
    id: string;
    handle: string;
  };
  changes?: FigmaFileChange[];
}

export interface FigmaFileChange {
  id: string;
  type: 'component' | 'variable' | 'style' | 'page';
  action: 'created' | 'updated' | 'deleted' | 'moved';
  name: string;
  node_id?: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
}

export interface FigmaComponentData {
  id: string;
  name: string;
  type: 'COMPONENT' | 'COMPONENT_SET';
  properties: FigmaComponentProperty[];
  variables: FigmaVariable[];
  styles: FigmaStyle[];
  node_tree: FigmaNode[];
}

export interface FigmaComponentProperty {
  name: string;
  type: 'VARIANT' | 'BOOLEAN' | 'TEXT' | 'INSTANCE_SWAP';
  default_value: string | boolean;
  values?: string[];
}

export interface FigmaVariable {
  id: string;
  name: string;
  type: 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN';
  collection_id: string;
  value_by_mode: Record<string, string | number | boolean>;
}

export interface FigmaStyle {
  id: string;
  name: string;
  type: 'FILL' | 'TEXT' | 'EFFECT' | 'GRID';
  style_type: string;
}

export interface FigmaNode {
  id: string;
  name: string;
  type: string;
  visible: boolean;
  children?: FigmaNode[];
  fills?: unknown[];
  strokes?: unknown[];
  effects?: unknown[];
  [key: string]: unknown;
}

// ============================================================================
// Code Analysis Types
// ============================================================================

export interface CodeChangeAnalysis {
  repository: string;
  branch: string;
  commit_sha: string;
  files_changed: ChangedFile[];
  semver_impact: SemVerImpact;
  breaking_changes: BreakingChange[];
  component_changes: ComponentChange[];
  dependency_changes: DependencyChange[];
}

export interface ChangedFile {
  path: string;
  status: 'added' | 'modified' | 'deleted' | 'renamed';
  additions: number;
  deletions: number;
  changes: number;
}

export const SemVerImpact = z.enum(['patch', 'minor', 'major']);
export type SemVerImpact = z.infer<typeof SemVerImpact>;

export interface BreakingChange {
  file: string;
  line: number;
  type: 'api_change' | 'prop_removal' | 'type_change' | 'export_change';
  description: string;
  suggestion?: string;
}

export interface ComponentChange {
  component_name: string;
  file_path: string;
  change_type: 'created' | 'updated' | 'deleted';
  props_changed: PropChange[];
  style_changes: StyleChange[];
}

export interface PropChange {
  name: string;
  action: 'added' | 'removed' | 'type_changed' | 'default_changed';
  before?: string;
  after?: string;
}

export interface StyleChange {
  property: string;
  before?: string;
  after?: string;
}

export interface DependencyChange {
  name: string;
  version_before?: string;
  version_after?: string;
  action: 'added' | 'updated' | 'removed';
}

// ============================================================================
// Validation Framework Types
// ============================================================================

export interface ValidationResult {
  id: string;
  task_id: string;
  type: ValidationType;
  status: 'passed' | 'failed' | 'warning';
  score?: number;
  message: string;
  details?: ValidationDetail[];
  artifacts?: ValidationArtifact[];
  created_at: Date;
}

export const ValidationType = z.enum([
  'visual_regression',
  'accessibility',
  'performance',
  'type_safety',
  'design_fidelity',
  'code_quality'
]);
export type ValidationType = z.infer<typeof ValidationType>;

export interface ValidationDetail {
  category: string;
  issue: string;
  severity: 'error' | 'warning' | 'info';
  line?: number;
  column?: number;
  file?: string;
  suggestion?: string;
}

export interface ValidationArtifact {
  type: 'screenshot' | 'report' | 'diff' | 'log';
  name: string;
  url: string;
  description?: string;
}

// ============================================================================
// Workflow Orchestration Types
// ============================================================================

export interface WorkflowExecution {
  id: string;
  type: WorkflowType;
  trigger: WorkflowTrigger;
  status: WorkflowStatus;
  tasks: AgentTask[];
  metadata: Record<string, unknown>;
  started_at: Date;
  completed_at?: Date;
  error_message?: string;
}

export const WorkflowType = z.enum([
  'design_to_code_sync',
  'code_to_design_sync',
  'token_update_propagation',
  'conflict_resolution',
  'library_validation'
]);
export type WorkflowType = z.infer<typeof WorkflowType>;

export interface WorkflowTrigger {
  type: 'webhook' | 'manual' | 'scheduled' | 'api_call';
  source: string;
  payload: Record<string, unknown>;
  timestamp: Date;
}

export const WorkflowStatus = z.enum([
  'pending',
  'in_progress',
  'completed',
  'failed',
  'cancelled',
  'requires_approval'
]);
export type WorkflowStatus = z.infer<typeof WorkflowStatus>;

// ============================================================================
// Human-in-the-Loop (HITL) Types
// ============================================================================

export interface ApprovalRequest {
  id: string;
  workflow_id: string;
  type: ApprovalType;
  title: string;
  description: string;
  metadata: Record<string, unknown>;
  requester: string;
  approvers: string[];
  status: ApprovalStatus;
  created_at: Date;
  responded_at?: Date;
  response?: ApprovalResponse;
}

export const ApprovalType = z.enum([
  'code_review',
  'design_review',
  'breaking_change_approval',
  'conflict_resolution'
]);
export type ApprovalType = z.infer<typeof ApprovalType>;

export const ApprovalStatus = z.enum([
  'pending',
  'approved',
  'rejected',
  'cancelled'
]);
export type ApprovalStatus = z.infer<typeof ApprovalStatus>;

export interface ApprovalResponse {
  decision: 'approved' | 'rejected';
  feedback?: string;
  respondent: string;
  timestamp: Date;
}

// ============================================================================
// Error Handling Types
// ============================================================================

export interface AgentError {
  code: string;
  message: string;
  agent_id: string;
  task_id?: string;
  context?: Record<string, unknown>;
  stack_trace?: string;
  timestamp: Date;
}

export const ErrorCode = z.enum([
  'FIGMA_API_ERROR',
  'GITHUB_API_ERROR', 
  'MCP_SERVER_ERROR',
  'VALIDATION_FAILED',
  'CODE_GENERATION_ERROR',
  'SYNC_CONFLICT',
  'AUTHENTICATION_ERROR',
  'RATE_LIMIT_EXCEEDED',
  'UNKNOWN_ERROR'
]);
export type ErrorCode = z.infer<typeof ErrorCode>;

// ============================================================================
// Configuration Types
// ============================================================================

export interface SystemConfiguration {
  figma: FigmaConfiguration;
  github: GitHubConfiguration;
  validation: ValidationConfiguration;
  ai: AIConfiguration;
  workflow: WorkflowConfiguration;
}

export interface FigmaConfiguration {
  access_token: string;
  file_id: string;
  webhook_secret: string;
  mcp_server_port: number;
  rate_limit_requests_per_minute: number;
}

export interface GitHubConfiguration {
  access_token: string;
  repository: string;
  branch: string;
  webhook_secret: string;
  auto_merge: boolean;
}

export interface ValidationConfiguration {
  chromatic_token?: string;
  accessibility_standards: string[];
  visual_regression_threshold: number;
  performance_budget: PerformanceBudget;
}

export interface PerformanceBudget {
  bundle_size_mb: number;
  first_contentful_paint_ms: number;
  largest_contentful_paint_ms: number;
  cumulative_layout_shift: number;
}

export interface AIConfiguration {
  provider: 'openai' | 'anthropic' | 'local';
  model: string;
  api_key?: string;
  base_url?: string;
  max_tokens: number;
  temperature: number;
  retry_attempts: number;
}

export interface WorkflowConfiguration {
  max_concurrent_workflows: number;
  task_timeout_minutes: number;
  retry_delay_seconds: number;
  approval_timeout_hours: number;
  auto_approve_patches: boolean;
}
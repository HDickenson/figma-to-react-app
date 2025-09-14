/**
 * Multi-Agent System type definitions for workflow orchestration
 */

// Core Agent Interfaces
export interface Agent {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly capabilities: AgentCapability[];
  
  process(message: AgentMessage): Promise<AgentResponse>;
  health(): Promise<HealthStatus>;
  configure(config: AgentConfig): Promise<void>;
}

export enum AgentCapability {
  FIGMA_MONITORING = 'figma_monitoring',
  CODE_ANALYSIS = 'code_analysis', 
  CODE_GENERATION = 'code_generation',
  DESIGN_SYNC = 'design_sync',
  VALIDATION = 'validation',
  CONFLICT_RESOLUTION = 'conflict_resolution'
}

// Agent Communication
export interface AgentMessage {
  readonly id: string;
  readonly type: MessageType;
  readonly sender: string;
  readonly recipient: string;
  readonly payload: unknown;
  readonly timestamp: Date;
  readonly correlationId?: string;
  readonly priority?: MessagePriority;
}

export enum MessageType {
  TASK_REQUEST = 'TASK_REQUEST',
  TASK_RESPONSE = 'TASK_RESPONSE',
  STATUS_UPDATE = 'STATUS_UPDATE',
  ERROR_NOTIFICATION = 'ERROR_NOTIFICATION',
  HEALTH_CHECK = 'HEALTH_CHECK',
  CONFIGURATION_UPDATE = 'CONFIGURATION_UPDATE'
}

export enum MessagePriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL', 
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface AgentResponse {
  readonly success: boolean;
  readonly data?: unknown;
  readonly error?: AgentError;
  readonly nextActions?: NextAction[];
  readonly metadata?: ResponseMetadata;
}

export interface AgentError {
  readonly code: string;
  readonly message: string;
  readonly details?: unknown;
  readonly retryable: boolean;
  readonly timestamp: Date;
}

export interface NextAction {
  readonly agentId: string;
  readonly action: string;
  readonly payload: unknown;
  readonly scheduledAt?: Date;
}

export interface ResponseMetadata {
  readonly duration: number;
  readonly resourceUsage: ResourceUsage;
  readonly qualityMetrics?: QualityMetrics;
}

export interface ResourceUsage {
  readonly memoryMb: number;
  readonly cpuPercent: number;
  readonly apiCalls: number;
}

export interface QualityMetrics {
  readonly accuracy?: number;
  readonly confidence?: number;
  readonly completeness?: number;
}

// Agent Health and Configuration
export interface HealthStatus {
  readonly status: HealthState;
  readonly timestamp: Date;
  readonly details?: HealthDetails;
}

export enum HealthState {
  HEALTHY = 'HEALTHY',
  DEGRADED = 'DEGRADED',
  UNHEALTHY = 'UNHEALTHY',
  UNKNOWN = 'UNKNOWN'
}

export interface HealthDetails {
  readonly version: string;
  readonly uptime: number;
  readonly lastProcessedMessage?: Date;
  readonly errorCount: number;
  readonly memoryUsage: number;
  readonly apiConnectivity: boolean;
}

export interface AgentConfig {
  readonly logLevel: LogLevel;
  readonly maxConcurrentTasks: number;
  readonly timeoutMs: number;
  readonly retryPolicy: RetryPolicy;
  readonly apiEndpoints: Record<string, string>;
  readonly featureFlags: Record<string, boolean>;
}

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR'
}

export interface RetryPolicy {
  readonly maxAttempts: number;
  readonly backoffMs: number;
  readonly backoffStrategy: 'LINEAR' | 'EXPONENTIAL';
}

// Specialized Agent Types
export interface OrchestratorAgent extends Agent {
  orchestrate(workflow: WorkflowDefinition): Promise<WorkflowExecution>;
  getWorkflowStatus(workflowId: string): Promise<WorkflowStatus>;
  cancelWorkflow(workflowId: string): Promise<void>;
}

export interface FigmaPerceptionAgent extends Agent {
  detectChanges(fileId: string): Promise<DesignChange[]>;
  analyzeComponent(nodeId: string): Promise<ComponentAnalysis>;
  extractVariables(nodeId: string): Promise<VariableExtraction>;
}

export interface CodeAnalysisAgent extends Agent {
  analyzeRepository(repoPath: string): Promise<RepositoryAnalysis>;
  detectChanges(commitHash: string): Promise<CodeChange[]>;
  assessImpact(changes: CodeChange[]): Promise<ChangeImpact>;
}

export interface DesignToCodeAgent extends Agent {
  generateComponent(analysis: ComponentAnalysis): Promise<GeneratedComponent>;
  createPullRequest(component: GeneratedComponent): Promise<PullRequestInfo>;
  validateGeneration(component: GeneratedComponent): Promise<ValidationResult>;
}

export interface CodeToDesignAgent extends Agent {
  syncToFigma(components: ComponentInfo[]): Promise<SyncResult>;
  updateLibrary(libraryId: string): Promise<LibraryUpdateResult>;
  generateVariants(component: ComponentInfo): Promise<FigmaVariant[]>;
}

export interface ValidationAgent extends Agent {
  runVisualRegression(component: string): Promise<VRTResult>;
  checkAccessibility(component: string): Promise<A11yResult>;
  validateTokenUsage(component: string): Promise<TokenValidationResult>;
}

export interface ConflictResolutionAgent extends Agent {
  detectConflicts(changes: Change[]): Promise<Conflict[]>;
  analyzeConflict(conflict: Conflict): Promise<ConflictAnalysis>;
  suggestResolution(conflict: Conflict): Promise<ResolutionSuggestion>;
}

// Workflow Types
export interface WorkflowDefinition {
  readonly id: string;
  readonly name: string;
  readonly type: WorkflowType;
  readonly steps: WorkflowStep[];
  readonly triggers: WorkflowTrigger[];
  readonly timeout: number;
}

export enum WorkflowType {
  DESIGN_TO_CODE = 'DESIGN_TO_CODE',
  CODE_TO_DESIGN = 'CODE_TO_DESIGN',
  TOKEN_SYNC = 'TOKEN_SYNC',
  VALIDATION = 'VALIDATION',
  CONFLICT_RESOLUTION = 'CONFLICT_RESOLUTION'
}

export interface WorkflowStep {
  readonly id: string;
  readonly name: string;
  readonly agentId: string;
  readonly action: string;
  readonly input: unknown;
  readonly dependencies: string[];
  readonly timeout: number;
  readonly retryPolicy?: RetryPolicy;
}

export interface WorkflowTrigger {
  readonly type: TriggerType;
  readonly source: string;
  readonly conditions: TriggerCondition[];
}

export enum TriggerType {
  WEBHOOK = 'WEBHOOK',
  SCHEDULE = 'SCHEDULE',
  MANUAL = 'MANUAL',
  FILE_CHANGE = 'FILE_CHANGE'
}

export interface TriggerCondition {
  readonly field: string;
  readonly operator: 'EQUALS' | 'CONTAINS' | 'STARTS_WITH' | 'REGEX';
  readonly value: string;
}

export interface WorkflowExecution {
  readonly id: string;
  readonly workflowId: string;
  readonly status: ExecutionStatus;
  readonly trigger: WorkflowTrigger;
  readonly steps: ExecutedStep[];
  readonly context: WorkflowContext;
  readonly startedAt: Date;
  readonly completedAt?: Date;
  readonly error?: WorkflowError;
}

export enum ExecutionStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  TIMED_OUT = 'TIMED_OUT'
}

export interface ExecutedStep {
  readonly stepId: string;
  readonly status: StepStatus;
  readonly agentId: string;
  readonly input: unknown;
  readonly output?: unknown;
  readonly error?: AgentError;
  readonly startedAt: Date;
  readonly completedAt?: Date;
  readonly duration?: number;
}

export enum StepStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING', 
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  SKIPPED = 'SKIPPED'
}

export interface WorkflowContext {
  readonly variables: Record<string, unknown>;
  readonly artifacts: WorkflowArtifact[];
  readonly metadata: Record<string, unknown>;
}

export interface WorkflowArtifact {
  readonly id: string;
  readonly type: ArtifactType;
  readonly name: string;
  readonly url: string;
  readonly metadata: Record<string, unknown>;
}

export enum ArtifactType {
  CODE = 'CODE',
  DESIGN = 'DESIGN',
  DOCUMENTATION = 'DOCUMENTATION',
  TEST_RESULT = 'TEST_RESULT',
  SCREENSHOT = 'SCREENSHOT'
}

export interface WorkflowError {
  readonly code: string;
  readonly message: string;
  readonly stepId?: string;
  readonly details?: unknown;
  readonly timestamp: Date;
}

export interface WorkflowStatus {
  readonly executionId: string;
  readonly status: ExecutionStatus;
  readonly progress: number;
  readonly currentStep?: string;
  readonly estimatedCompletion?: Date;
}

// Data Analysis Types
export interface DesignChange {
  readonly id: string;
  readonly fileId: string;
  readonly nodeId: string;
  readonly changeType: DesignChangeType;
  readonly before?: ComponentSnapshot;
  readonly after?: ComponentSnapshot;
  readonly timestamp: Date;
  readonly author?: string;
}

export enum DesignChangeType {
  COMPONENT_CREATED = 'COMPONENT_CREATED',
  COMPONENT_MODIFIED = 'COMPONENT_MODIFIED',
  COMPONENT_DELETED = 'COMPONENT_DELETED',
  VARIANT_ADDED = 'VARIANT_ADDED',
  VARIANT_REMOVED = 'VARIANT_REMOVED',
  PROPERTY_CHANGED = 'PROPERTY_CHANGED',
  STYLE_MODIFIED = 'STYLE_MODIFIED',
  VARIABLE_UPDATED = 'VARIABLE_UPDATED'
}

export interface ComponentSnapshot {
  readonly nodeId: string;
  readonly name: string;
  readonly properties: Record<string, unknown>;
  readonly styles: Record<string, unknown>;
  readonly variants: Record<string, unknown>;
  readonly timestamp: Date;
}

export interface ComponentAnalysis {
  readonly nodeId: string;
  readonly componentType: ComponentType;
  readonly properties: ComponentProperty[];
  readonly variants: ComponentVariant[];
  readonly dependencies: ComponentDependency[];
  readonly styling: ComponentStyling;
  readonly accessibility: AccessibilityInfo;
  readonly responsive: ResponsiveInfo;
}

export enum ComponentType {
  BUTTON = 'BUTTON',
  INPUT = 'INPUT',
  CARD = 'CARD',
  MODAL = 'MODAL',
  NAVIGATION = 'NAVIGATION',
  LAYOUT = 'LAYOUT',
  TEXT = 'TEXT',
  ICON = 'ICON',
  CUSTOM = 'CUSTOM'
}

export interface ComponentProperty {
  readonly name: string;
  readonly type: PropertyType;
  readonly value: unknown;
  readonly required: boolean;
  readonly description?: string;
}

export enum PropertyType {
  STRING = 'STRING',
  NUMBER = 'NUMBER',
  BOOLEAN = 'BOOLEAN',
  ENUM = 'ENUM',
  OBJECT = 'OBJECT',
  ARRAY = 'ARRAY'
}

export interface ComponentVariant {
  readonly name: string;
  readonly properties: Record<string, unknown>;
  readonly preview?: string;
}

export interface ComponentDependency {
  readonly name: string;
  readonly version?: string;
  readonly type: DependencyType;
}

export enum DependencyType {
  COMPONENT = 'COMPONENT',
  UTILITY = 'UTILITY',
  EXTERNAL = 'EXTERNAL'
}

export interface ComponentStyling {
  readonly tokens: TokenUsage[];
  readonly customStyles: CustomStyle[];
  readonly responsive: ResponsiveBreakpoint[];
}

export interface TokenUsage {
  readonly tokenPath: string;
  readonly value: string;
  readonly property: string;
}

export interface CustomStyle {
  readonly property: string;
  readonly value: string;
  readonly important: boolean;
}

export interface ResponsiveBreakpoint {
  readonly breakpoint: string;
  readonly styles: Record<string, string>;
}

export interface AccessibilityInfo {
  readonly role?: string;
  readonly ariaLabels: Record<string, string>;
  readonly keyboardSupport: boolean;
  readonly contrastRatio?: number;
  readonly issues: A11yIssue[];
}

export interface A11yIssue {
  readonly level: 'ERROR' | 'WARNING' | 'INFO';
  readonly rule: string;
  readonly message: string;
  readonly element?: string;
}

export interface ResponsiveInfo {
  readonly breakpoints: string[];
  readonly behavior: ResponsiveBehavior[];
}

export interface ResponsiveBehavior {
  readonly breakpoint: string;
  readonly layout: LayoutBehavior;
  readonly typography?: TypographyBehavior;
  readonly spacing?: SpacingBehavior;
}

export interface LayoutBehavior {
  readonly display: string;
  readonly flexDirection?: string;
  readonly justifyContent?: string;
  readonly alignItems?: string;
  readonly gap?: string;
}

export interface TypographyBehavior {
  readonly fontSize: string;
  readonly lineHeight?: string;
  readonly fontWeight?: string;
}

export interface SpacingBehavior {
  readonly padding: string;
  readonly margin: string;
}
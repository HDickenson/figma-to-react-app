/**
 * Orchestrator Agent - Central coordination and task decomposition
 * 
 * The Orchestrator Agent serves as the "project manager" of the Multi-Agent System,
 * receiving high-level tasks and decomposing them into logical sequences of sub-tasks
 * that are delegated to specialized agents.
 * 
 * Following BAML principles for behavioral modeling and POML for process orchestration.
 */

import { 
  BaseAgent, 
  AgentTask, 
  AgentType, 
  TaskType, 
  TaskPriority, 
  WorkflowExecution,
  WorkflowType,
  WorkflowTrigger,
  WorkflowStatus,
  ApprovalRequest,
  ApprovalType,
  SystemConfiguration
} from '../types';
import { generate_uuid, create_logger } from '../../utils/helpers';

const logger = create_logger('OrchestratorAgent');

export class OrchestratorAgent implements BaseAgent {
  public readonly id: string;
  public readonly name: string = 'Orchestrator';
  public readonly type: AgentType = 'orchestrator';
  public status: import('../types').AgentStatus = 'idle';
  public capabilities: string[] = [
    'workflow_orchestration',
    'task_decomposition',
    'agent_coordination',
    'conflict_detection',
    'approval_management'
  ];
  public created_at: Date;
  public updated_at: Date;

  private active_workflows: Map<string, WorkflowExecution> = new Map();
  private task_queue: AgentTask[] = [];
  private config: SystemConfiguration;

  constructor(config: SystemConfiguration) {
    this.id = generate_uuid();
    this.created_at = new Date();
    this.updated_at = new Date();
    this.config = config;
    
    logger.info('Orchestrator Agent initialized', { 
      id: this.id,
      capabilities: this.capabilities 
    });
  }

  /**
   * Process incoming workflow triggers and orchestrate appropriate responses
   */
  public async process_workflow_trigger(
    trigger: WorkflowTrigger
  ): Promise<WorkflowExecution> {
    logger.info('Processing workflow trigger', { 
      type: trigger.type,
      source: trigger.source 
    });

    this.status = 'processing';
    this.updated_at = new Date();

    try {
      // Determine workflow type from trigger
      const workflow_type = this.determine_workflow_type(trigger);
      
      // Create workflow execution
      const workflow: WorkflowExecution = {
        id: generate_uuid(),
        type: workflow_type,
        trigger,
        status: 'in_progress',
        tasks: [],
        metadata: {},
        started_at: new Date()
      };

      this.active_workflows.set(workflow.id, workflow);

      // Decompose workflow into tasks
      const tasks = await this.decompose_workflow(workflow);
      workflow.tasks = tasks;

      // Execute workflow
      await this.execute_workflow(workflow);

      logger.info('Workflow completed successfully', { 
        workflow_id: workflow.id,
        type: workflow_type 
      });

      return workflow;

    } catch (error) {
      logger.error('Workflow execution failed', { error });
      this.status = 'failed';
      throw error;
    } finally {
      this.status = 'idle';
      this.updated_at = new Date();
    }
  }

  /**
   * Determine the appropriate workflow type based on the trigger
   */
  private determine_workflow_type(trigger: WorkflowTrigger): WorkflowType {
    switch (trigger.source) {
      case 'figma_webhook':
        return 'design_to_code_sync';
      
      case 'github_webhook':
        return 'code_to_design_sync';
      
      case 'token_update':
        return 'token_update_propagation';
      
      case 'conflict_detector':
        return 'conflict_resolution';
      
      default:
        return 'library_validation';
    }
  }

  /**
   * Decompose workflow into executable tasks based on workflow type
   */
  private async decompose_workflow(workflow: WorkflowExecution): Promise<AgentTask[]> {
    logger.info('Decomposing workflow into tasks', { 
      workflow_id: workflow.id,
      type: workflow.type 
    });

    switch (workflow.type) {
      case 'design_to_code_sync':
        return this.create_design_to_code_tasks(workflow);
      
      case 'code_to_design_sync':
        return this.create_code_to_design_tasks(workflow);
      
      case 'token_update_propagation':
        return this.create_token_propagation_tasks(workflow);
      
      case 'conflict_resolution':
        return this.create_conflict_resolution_tasks(workflow);
      
      case 'library_validation':
        return this.create_validation_tasks(workflow);
      
      default:
        throw new Error(`Unknown workflow type: ${workflow.type}`);
    }
  }

  /**
   * Create tasks for design-to-code synchronization workflow
   */
  private create_design_to_code_tasks(workflow: WorkflowExecution): AgentTask[] {
    const tasks: AgentTask[] = [];

    // Step 1: Parse Figma changes
    tasks.push(this.create_task({
      type: 'parse_figma_webhook',
      priority: 'high',
      payload: workflow.trigger.payload,
      agent_type: 'figma_perception'
    }));

    // Step 2: Extract design context
    tasks.push(this.create_task({
      type: 'extract_design_context',
      priority: 'high',
      payload: { depends_on: tasks[0].id },
      agent_type: 'figma_perception'
    }));

    // Step 3: Generate component code
    tasks.push(this.create_task({
      type: 'generate_component_code',
      priority: 'high',
      payload: { depends_on: tasks[1].id },
      agent_type: 'design_to_code'
    }));

    // Step 4: Validate generated code
    tasks.push(this.create_task({
      type: 'validate_generated_code',
      priority: 'medium',
      payload: { depends_on: tasks[2].id },
      agent_type: 'validation'
    }));

    // Step 5: Create pull request
    tasks.push(this.create_task({
      type: 'create_pull_request',
      priority: 'medium',
      payload: { depends_on: tasks[3].id },
      agent_type: 'design_to_code'
    }));

    return tasks;
  }

  /**
   * Create tasks for code-to-design synchronization workflow
   */
  private create_code_to_design_tasks(workflow: WorkflowExecution): AgentTask[] {
    const tasks: AgentTask[] = [];

    // Step 1: Analyze code changes
    tasks.push(this.create_task({
      type: 'analyze_code_changes',
      priority: 'high',
      payload: workflow.trigger.payload,
      agent_type: 'code_analysis'
    }));

    // Step 2: Sync Storybook to Figma
    tasks.push(this.create_task({
      type: 'sync_storybook_to_figma',
      priority: 'high',
      payload: { depends_on: tasks[0].id },
      agent_type: 'code_to_design'
    }));

    // Step 3: Update Figma library
    tasks.push(this.create_task({
      type: 'update_figma_library',
      priority: 'medium',
      payload: { depends_on: tasks[1].id },
      agent_type: 'code_to_design'
    }));

    // Step 4: Validate synchronization
    tasks.push(this.create_task({
      type: 'check_design_fidelity',
      priority: 'medium',
      payload: { depends_on: tasks[2].id },
      agent_type: 'validation'
    }));

    return tasks;
  }

  /**
   * Create tasks for design token propagation workflow
   */
  private create_token_propagation_tasks(workflow: WorkflowExecution): AgentTask[] {
    const tasks: AgentTask[] = [];

    // Step 1: Detect breaking changes
    tasks.push(this.create_task({
      type: 'detect_breaking_changes',
      priority: 'critical',
      payload: workflow.trigger.payload,
      agent_type: 'code_analysis'
    }));

    // Step 2: Propagate to code (if no breaking changes)
    tasks.push(this.create_task({
      type: 'propagate_code_changes',
      priority: 'high',
      payload: { depends_on: tasks[0].id },
      agent_type: 'code_to_design'
    }));

    // Step 3: Update Figma variables
    tasks.push(this.create_task({
      type: 'update_figma_library',
      priority: 'high',
      payload: { depends_on: tasks[1].id },
      agent_type: 'code_to_design'
    }));

    // Step 4: Run visual regression tests
    tasks.push(this.create_task({
      type: 'run_visual_regression_tests',
      priority: 'high',
      payload: { depends_on: tasks[2].id },
      agent_type: 'validation'
    }));

    return tasks;
  }

  /**
   * Create tasks for conflict resolution workflow
   */
  private create_conflict_resolution_tasks(workflow: WorkflowExecution): AgentTask[] {
    const tasks: AgentTask[] = [];

    // Step 1: Detect sync conflicts
    tasks.push(this.create_task({
      type: 'detect_sync_conflicts',
      priority: 'critical',
      payload: workflow.trigger.payload,
      agent_type: 'conflict_resolution'
    }));

    // Step 2: Generate conflict report
    tasks.push(this.create_task({
      type: 'generate_conflict_report',
      priority: 'critical',
      payload: { depends_on: tasks[0].id },
      agent_type: 'conflict_resolution'
    }));

    // Step 3: Escalate to human
    tasks.push(this.create_task({
      type: 'escalate_to_human',
      priority: 'critical',
      payload: { depends_on: tasks[1].id },
      agent_type: 'conflict_resolution'
    }));

    return tasks;
  }

  /**
   * Create tasks for library validation workflow
   */
  private create_validation_tasks(workflow: WorkflowExecution): AgentTask[] {
    const tasks: AgentTask[] = [];

    // Parallel validation tasks
    tasks.push(
      this.create_task({
        type: 'run_visual_regression_tests',
        priority: 'high',
        payload: workflow.trigger.payload,
        agent_type: 'validation'
      }),
      this.create_task({
        type: 'validate_accessibility',
        priority: 'high',
        payload: workflow.trigger.payload,
        agent_type: 'validation'
      }),
      this.create_task({
        type: 'check_design_fidelity',
        priority: 'medium',
        payload: workflow.trigger.payload,
        agent_type: 'validation'
      })
    );

    return tasks;
  }

  /**
   * Execute workflow tasks in the appropriate order
   */
  private async execute_workflow(workflow: WorkflowExecution): Promise<void> {
    logger.info('Executing workflow', { workflow_id: workflow.id });

    for (const task of workflow.tasks) {
      // Check if task has dependencies
      if (this.has_unresolved_dependencies(task, workflow.tasks)) {
        // Add to queue for later execution
        this.task_queue.push(task);
        continue;
      }

      // Check if approval is required
      if (await this.requires_approval(task, workflow)) {
        const approval = await this.request_approval(task, workflow);
        
        if (approval.status !== 'approved') {
          workflow.status = 'requires_approval';
          logger.info('Workflow paused for approval', { 
            workflow_id: workflow.id,
            task_id: task.id 
          });
          return;
        }
      }

      // Execute task
      await this.execute_task(task);
      
      // Process any tasks that were waiting for this one
      await this.process_queued_tasks(workflow);
    }

    workflow.status = 'completed';
    workflow.completed_at = new Date();
  }

  /**
   * Check if a task has unresolved dependencies
   */
  private has_unresolved_dependencies(task: AgentTask, all_tasks: AgentTask[]): boolean {
    const depends_on = task.payload.depends_on as string;
    if (!depends_on) return false;

    const dependency = all_tasks.find(t => t.id === depends_on);
    return dependency ? dependency.status !== 'completed' : false;
  }

  /**
   * Determine if task requires human approval
   */
  private async requires_approval(
    task: AgentTask, 
    workflow: WorkflowExecution
  ): Promise<boolean> {
    // Breaking changes always require approval
    if (task.type === 'detect_breaking_changes' && task.payload.has_breaking_changes) {
      return true;
    }

    // Large pull requests require approval
    if (task.type === 'create_pull_request' && task.payload.files_changed > 10) {
      return true;
    }

    // Conflict resolution always requires approval
    if (task.type === 'escalate_to_human') {
      return true;
    }

    // Auto-approve patches if configured
    if (this.config.workflow.auto_approve_patches && 
        task.payload.semver_impact === 'patch') {
      return false;
    }

    return false;
  }

  /**
   * Request approval for a task
   */
  private async request_approval(
    task: AgentTask, 
    workflow: WorkflowExecution
  ): Promise<ApprovalRequest> {
    const approval_request: ApprovalRequest = {
      id: generate_uuid(),
      workflow_id: workflow.id,
      type: this.determine_approval_type(task),
      title: `Approval required: ${task.type}`,
      description: this.generate_approval_description(task, workflow),
      metadata: { task_id: task.id },
      requester: this.id,
      approvers: ['design_system_council'], // Configure based on task type
      status: 'pending',
      created_at: new Date()
    };

    // In a real implementation, this would integrate with external approval systems
    // For now, we'll simulate immediate approval for non-breaking changes
    if (!task.payload.has_breaking_changes) {
      approval_request.status = 'approved';
      approval_request.response = {
        decision: 'approved',
        respondent: 'auto_approver',
        timestamp: new Date()
      };
    }

    return approval_request;
  }

  /**
   * Determine the appropriate approval type for a task
   */
  private determine_approval_type(task: AgentTask): ApprovalType {
    switch (task.type) {
      case 'create_pull_request':
        return 'code_review';
      case 'update_figma_library':
        return 'design_review';
      case 'detect_breaking_changes':
        return 'breaking_change_approval';
      case 'escalate_to_human':
        return 'conflict_resolution';
      default:
        return 'code_review';
    }
  }

  /**
   * Generate human-readable approval description
   */
  private generate_approval_description(
    task: AgentTask, 
    workflow: WorkflowExecution
  ): string {
    const base = `Task: ${task.type}\nWorkflow: ${workflow.type}\n`;
    
    if (task.payload.has_breaking_changes) {
      return base + '⚠️  This change includes breaking changes that require review.';
    }
    
    if (task.payload.files_changed > 10) {
      return base + `📁 This change affects ${task.payload.files_changed} files.`;
    }
    
    return base + 'This change requires approval before proceeding.';
  }

  /**
   * Execute a single task by delegating to the appropriate agent
   */
  private async execute_task(task: AgentTask): Promise<void> {
    logger.info('Executing task', { 
      task_id: task.id, 
      type: task.type 
    });

    task.status = 'in_progress';
    task.started_at = new Date();

    try {
      // In a full implementation, this would delegate to the appropriate agent
      // For now, we'll simulate task completion
      await this.simulate_task_execution(task);
      
      task.status = 'completed';
      task.completed_at = new Date();
      
      logger.info('Task completed successfully', { task_id: task.id });
      
    } catch (error) {
      task.status = 'failed';
      task.error_message = error instanceof Error ? error.message : 'Unknown error';
      
      logger.error('Task execution failed', { 
        task_id: task.id, 
        error: task.error_message 
      });
      
      // Retry logic
      if (task.retry_count < task.max_retries) {
        task.retry_count++;
        task.status = 'retrying';
        
        // Add delay before retry
        await this.delay(this.config.workflow.retry_delay_seconds * 1000);
        await this.execute_task(task);
      } else {
        throw error;
      }
    }
  }

  /**
   * Simulate task execution (replace with actual agent delegation)
   */
  private async simulate_task_execution(task: AgentTask): Promise<void> {
    // Simulate processing time
    const processing_time = Math.random() * 2000 + 500; // 0.5-2.5 seconds
    await this.delay(processing_time);

    // Simulate occasional failures for testing
    if (Math.random() < 0.1 && task.retry_count === 0) {
      throw new Error('Simulated task failure');
    }
  }

  /**
   * Process tasks that were queued due to dependencies
   */
  private async process_queued_tasks(workflow: WorkflowExecution): Promise<void> {
    const ready_tasks = this.task_queue.filter(task => 
      !this.has_unresolved_dependencies(task, workflow.tasks)
    );

    for (const task of ready_tasks) {
      this.task_queue = this.task_queue.filter(t => t.id !== task.id);
      await this.execute_task(task);
    }
  }

  /**
   * Helper method to create a standardized task
   */
  private create_task(params: {
    type: TaskType;
    priority: TaskPriority;
    payload: Record<string, unknown>;
    agent_type: AgentType;
  }): AgentTask {
    return {
      id: generate_uuid(),
      agent_id: this.id, // Will be reassigned to appropriate agent
      type: params.type,
      priority: params.priority,
      payload: params.payload,
      status: 'pending',
      created_at: new Date(),
      retry_count: 0,
      max_retries: this.config.workflow.task_timeout_minutes
    };
  }

  /**
   * Utility method for delays
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get current workflow status for monitoring
   */
  public get_workflow_status(workflow_id: string): WorkflowExecution | undefined {
    return this.active_workflows.get(workflow_id);
  }

  /**
   * List all active workflows
   */
  public list_active_workflows(): WorkflowExecution[] {
    return Array.from(this.active_workflows.values());
  }

  /**
   * Get agent health status
   */
  public get_health_status(): Record<string, unknown> {
    return {
      id: this.id,
      name: this.name,
      status: this.status,
      active_workflows: this.active_workflows.size,
      queued_tasks: this.task_queue.length,
      uptime_seconds: Math.floor((Date.now() - this.created_at.getTime()) / 1000),
      last_updated: this.updated_at
    };
  }
}
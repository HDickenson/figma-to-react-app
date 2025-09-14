/**
 * Human-in-the-Loop (HITL) Approval System
 * 
 * Implements strategic approval checkpoints and conflict resolution mechanisms
 * for the sentient design system. Provides interfaces for:
 * - Code review approvals
 * - Design review approvals  
 * - Breaking change approvals
 * - Conflict resolution workflows
 * 
 * Integrates with external systems like Slack, GitHub, and email for notifications.
 */

import { z } from 'zod';
import {
  ApprovalRequest,
  ApprovalType,
  ApprovalStatus,
  ApprovalResponse,
  WorkflowExecution,
  AgentTask
} from '../agents/types';
import { create_logger, generate_uuid, format_duration } from '../utils/helpers';

const logger = create_logger('HITLApprovalSystem');

// ============================================================================
// HITL Configuration and Types
// ============================================================================

export interface HITLConfiguration {
  notifications: {
    slack?: {
      webhook_url: string;
      channel: string;
      mention_users?: string[];
    };
    email?: {
      smtp_config: {
        host: string;
        port: number;
        secure: boolean;
        auth: {
          user: string;
          pass: string;
        };
      };
      from_address: string;
      to_addresses: string[];
    };
    github?: {
      token: string;
      repository: string;
      create_issues: boolean;
    };
  };
  approval_timeouts: {
    code_review_hours: number;
    design_review_hours: number;
    breaking_change_hours: number;
    conflict_resolution_hours: number;
  };
  escalation: {
    enabled: boolean;
    escalation_delay_hours: number;
    escalation_recipients: string[];
  };
  auto_approval: {
    patch_changes: boolean;
    trusted_users: string[];
    low_risk_patterns: string[];
  };
}

export interface ApprovalContext {
  workflow_id: string;
  task: AgentTask;
  metadata: {
    component_names?: string[];
    files_changed?: string[];
    breaking_changes?: string[];
    figma_node_ids?: string[];
    pull_request_url?: string;
    storybook_url?: string;
    visual_diff_url?: string;
  };
}

export interface NotificationPayload {
  type: 'approval_request' | 'approval_response' | 'escalation' | 'reminder';
  approval_request: ApprovalRequest;
  context: ApprovalContext;
  urgent: boolean;
}

// ============================================================================
// Notification Service
// ============================================================================

export class NotificationService {
  private config: HITLConfiguration['notifications'];

  constructor(config: HITLConfiguration['notifications']) {
    this.config = config;
  }

  /**
   * Send approval request notification to all configured channels
   */
  public async send_approval_notification(
    payload: NotificationPayload
  ): Promise<void> {
    logger.info('Sending approval notification', {
      type: payload.type,
      approval_type: payload.approval_request.type,
      urgent: payload.urgent
    });

    const notification_promises: Promise<void>[] = [];

    // Slack notification
    if (this.config.slack) {
      notification_promises.push(this.send_slack_notification(payload));
    }

    // Email notification
    if (this.config.email) {
      notification_promises.push(this.send_email_notification(payload));
    }

    // GitHub notification (create issue or comment)
    if (this.config.github && payload.context.metadata.pull_request_url) {
      notification_promises.push(this.send_github_notification(payload));
    }

    await Promise.allSettled(notification_promises);
    
    logger.info('Approval notifications sent', {
      approval_id: payload.approval_request.id,
      channels: Object.keys(this.config).length
    });
  }

  /**
   * Send Slack notification
   */
  private async send_slack_notification(payload: NotificationPayload): Promise<void> {
    if (!this.config.slack) return;

    const slack_message = this.create_slack_message(payload);
    
    try {
      const response = await fetch(this.config.slack.webhook_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(slack_message)
      });

      if (!response.ok) {
        throw new Error(`Slack API error: ${response.status}`);
      }

      logger.debug('Slack notification sent successfully', {
        approval_id: payload.approval_request.id
      });

    } catch (error) {
      logger.error('Failed to send Slack notification', { error });
    }
  }

  /**
   * Create Slack message payload
   */
  private create_slack_message(payload: NotificationPayload): Record<string, unknown> {
    const { approval_request, context } = payload;
    const urgency_icon = payload.urgent ? '🚨' : '📋';
    const type_emoji = this.get_approval_type_emoji(approval_request.type);

    let message = `${urgency_icon} ${type_emoji} *${approval_request.type.replace('_', ' ').toUpperCase()} Required*\n\n`;
    message += `*Title:* ${approval_request.title}\n`;
    message += `*Description:* ${approval_request.description}\n`;
    
    if (context.metadata.component_names?.length) {
      message += `*Components:* ${context.metadata.component_names.join(', ')}\n`;
    }
    
    if (context.metadata.files_changed?.length) {
      message += `*Files Changed:* ${context.metadata.files_changed.length}\n`;
    }

    // Add action buttons
    const blocks = [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: message
        }
      },
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: { type: 'plain_text', text: '✅ Approve' },
            style: 'primary',
            action_id: `approve_${approval_request.id}`,
            url: this.create_approval_url(approval_request.id, 'approve')
          },
          {
            type: 'button',
            text: { type: 'plain_text', text: '❌ Reject' },
            style: 'danger',
            action_id: `reject_${approval_request.id}`,
            url: this.create_approval_url(approval_request.id, 'reject')
          }
        ]
      }
    ];

    // Add review links if available
    if (context.metadata.pull_request_url || context.metadata.storybook_url || context.metadata.visual_diff_url) {
      const accessory_elements = [];
      
      if (context.metadata.pull_request_url) {
        accessory_elements.push({
          type: 'button',
          text: { type: 'plain_text', text: '📄 View PR' },
          url: context.metadata.pull_request_url
        });
      }
      
      if (context.metadata.storybook_url) {
        accessory_elements.push({
          type: 'button',
          text: { type: 'plain_text', text: '📚 View Storybook' },
          url: context.metadata.storybook_url
        });
      }
      
      if (context.metadata.visual_diff_url) {
        accessory_elements.push({
          type: 'button',
          text: { type: 'plain_text', text: '🎨 Visual Diff' },
          url: context.metadata.visual_diff_url
        });
      }

      if (accessory_elements.length > 0) {
        blocks.push({
          type: 'actions',
          elements: accessory_elements
        });
      }
    }

    return {
      channel: this.config.slack!.channel,
      blocks,
      text: `${approval_request.type.replace('_', ' ').toUpperCase()} Required: ${approval_request.title}`
    };
  }

  /**
   * Send email notification
   */
  private async send_email_notification(payload: NotificationPayload): Promise<void> {
    if (!this.config.email) return;

    const email_content = this.create_email_content(payload);
    
    try {
      // In a real implementation, this would use nodemailer or similar
      logger.debug('Email notification would be sent', {
        approval_id: payload.approval_request.id,
        recipients: this.config.email.to_addresses
      });

    } catch (error) {
      logger.error('Failed to send email notification', { error });
    }
  }

  /**
   * Create email content
   */
  private create_email_content(payload: NotificationPayload): {
    subject: string;
    html: string;
    text: string;
  } {
    const { approval_request, context } = payload;
    const urgency = payload.urgent ? '[URGENT] ' : '';
    
    const subject = `${urgency}${approval_request.type.replace('_', ' ').toUpperCase()} Required: ${approval_request.title}`;
    
    const html = `
      <h2>${approval_request.title}</h2>
      <p><strong>Type:</strong> ${approval_request.type.replace('_', ' ').toUpperCase()}</p>
      <p><strong>Description:</strong> ${approval_request.description}</p>
      
      ${context.metadata.component_names?.length ? 
        `<p><strong>Components:</strong> ${context.metadata.component_names.join(', ')}</p>` : ''
      }
      
      ${context.metadata.files_changed?.length ? 
        `<p><strong>Files Changed:</strong> ${context.metadata.files_changed.length}</p>` : ''
      }
      
      <div style="margin: 20px 0;">
        <a href="${this.create_approval_url(approval_request.id, 'approve')}" 
           style="background: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-right: 10px;">
          ✅ Approve
        </a>
        <a href="${this.create_approval_url(approval_request.id, 'reject')}" 
           style="background: #dc3545; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          ❌ Reject
        </a>
      </div>
      
      ${context.metadata.pull_request_url ? 
        `<p><a href="${context.metadata.pull_request_url}">View Pull Request</a></p>` : ''
      }
      
      ${context.metadata.storybook_url ? 
        `<p><a href="${context.metadata.storybook_url}">View Storybook</a></p>` : ''
      }
      
      ${context.metadata.visual_diff_url ? 
        `<p><a href="${context.metadata.visual_diff_url}">View Visual Diff</a></p>` : ''
      }
    `;
    
    const text = `
      ${approval_request.title}
      
      Type: ${approval_request.type.replace('_', ' ').toUpperCase()}
      Description: ${approval_request.description}
      
      Approve: ${this.create_approval_url(approval_request.id, 'approve')}
      Reject: ${this.create_approval_url(approval_request.id, 'reject')}
      
      ${context.metadata.pull_request_url ? `Pull Request: ${context.metadata.pull_request_url}` : ''}
      ${context.metadata.storybook_url ? `Storybook: ${context.metadata.storybook_url}` : ''}
      ${context.metadata.visual_diff_url ? `Visual Diff: ${context.metadata.visual_diff_url}` : ''}
    `;

    return { subject, html, text };
  }

  /**
   * Send GitHub notification (comment or issue)
   */
  private async send_github_notification(payload: NotificationPayload): Promise<void> {
    if (!this.config.github) return;

    try {
      const github_comment = this.create_github_comment(payload);
      
      // In a real implementation, this would use GitHub API to create a comment
      logger.debug('GitHub notification would be sent', {
        approval_id: payload.approval_request.id,
        repository: this.config.github.repository
      });

    } catch (error) {
      logger.error('Failed to send GitHub notification', { error });
    }
  }

  /**
   * Create GitHub comment content
   */
  private create_github_comment(payload: NotificationPayload): string {
    const { approval_request, context } = payload;
    const type_emoji = this.get_approval_type_emoji(approval_request.type);
    
    let comment = `## ${type_emoji} ${approval_request.type.replace('_', ' ').toUpperCase()} Required\n\n`;
    comment += `**${approval_request.title}**\n\n`;
    comment += `${approval_request.description}\n\n`;
    
    if (context.metadata.component_names?.length) {
      comment += `**Components affected:** ${context.metadata.component_names.join(', ')}\n\n`;
    }
    
    if (context.metadata.breaking_changes?.length) {
      comment += `**⚠️ Breaking changes detected:**\n`;
      context.metadata.breaking_changes.forEach(change => {
        comment += `- ${change}\n`;
      });
      comment += '\n';
    }

    comment += `**Actions:**\n`;
    comment += `- [✅ Approve](${this.create_approval_url(approval_request.id, 'approve')})\n`;
    comment += `- [❌ Reject](${this.create_approval_url(approval_request.id, 'reject')})\n\n`;
    
    if (context.metadata.storybook_url) {
      comment += `**Review Links:**\n`;
      comment += `- [📚 View in Storybook](${context.metadata.storybook_url})\n`;
    }
    
    if (context.metadata.visual_diff_url) {
      comment += `- [🎨 Visual Differences](${context.metadata.visual_diff_url})\n`;
    }

    comment += `\n---\n`;
    comment += `*This approval request was automatically generated by the Sentient Design System*`;

    return comment;
  }

  /**
   * Get emoji for approval type
   */
  private get_approval_type_emoji(type: ApprovalType): string {
    switch (type) {
      case 'code_review': return '👨‍💻';
      case 'design_review': return '🎨';
      case 'breaking_change_approval': return '⚠️';
      case 'conflict_resolution': return '🔄';
      default: return '📋';
    }
  }

  /**
   * Create approval action URL
   */
  private create_approval_url(approval_id: string, action: 'approve' | 'reject'): string {
    // In a real implementation, this would point to your approval interface
    return `https://sentient-design-system.com/approvals/${approval_id}?action=${action}`;
  }
}

// ============================================================================
// Approval Management System
// ============================================================================

export class HITLApprovalSystem {
  private config: HITLConfiguration;
  private notification_service: NotificationService;
  
  // In-memory storage (in production, this would be a database)
  private approval_requests: Map<string, ApprovalRequest> = new Map();
  private approval_timeouts: Map<string, NodeJS.Timeout> = new Map();

  constructor(config: HITLConfiguration) {
    this.config = config;
    this.notification_service = new NotificationService(config.notifications);
    
    logger.info('HITL Approval System initialized', {
      notifications_enabled: Object.keys(config.notifications).length,
      auto_approval_enabled: config.auto_approval.patch_changes
    });
  }

  /**
   * Create and process an approval request
   */
  public async create_approval_request(
    context: ApprovalContext
  ): Promise<ApprovalRequest> {
    logger.info('Creating approval request', {
      workflow_id: context.workflow_id,
      task_type: context.task.type
    });

    // Check if auto-approval applies
    if (await this.should_auto_approve(context)) {
      return this.create_auto_approved_request(context);
    }

    const approval_request: ApprovalRequest = {
      id: generate_uuid(),
      workflow_id: context.workflow_id,
      type: this.determine_approval_type(context.task),
      title: this.generate_approval_title(context),
      description: this.generate_approval_description(context),
      metadata: context.metadata,
      requester: 'sentient_design_system',
      approvers: this.determine_approvers(context),
      status: 'pending',
      created_at: new Date()
    };

    // Store the approval request
    this.approval_requests.set(approval_request.id, approval_request);

    // Set timeout for auto-escalation
    this.set_approval_timeout(approval_request);

    // Send notifications
    await this.notification_service.send_approval_notification({
      type: 'approval_request',
      approval_request,
      context,
      urgent: this.is_urgent_approval(approval_request.type)
    });

    logger.info('Approval request created and notifications sent', {
      approval_id: approval_request.id,
      type: approval_request.type,
      approvers_count: approval_request.approvers.length
    });

    return approval_request;
  }

  /**
   * Process approval response from human
   */
  public async process_approval_response(
    approval_id: string,
    decision: 'approved' | 'rejected',
    respondent: string,
    feedback?: string
  ): Promise<ApprovalRequest> {
    const approval_request = this.approval_requests.get(approval_id);
    
    if (!approval_request) {
      throw new Error(`Approval request ${approval_id} not found`);
    }

    if (approval_request.status !== 'pending') {
      throw new Error(`Approval request ${approval_id} is no longer pending`);
    }

    logger.info('Processing approval response', {
      approval_id,
      decision,
      respondent
    });

    // Update approval request
    approval_request.status = decision === 'approved' ? 'approved' : 'rejected';
    approval_request.responded_at = new Date();
    approval_request.response = {
      decision,
      respondent,
      feedback,
      timestamp: new Date()
    };

    // Clear timeout
    const timeout = this.approval_timeouts.get(approval_id);
    if (timeout) {
      clearTimeout(timeout);
      this.approval_timeouts.delete(approval_id);
    }

    // Send response notification
    await this.notification_service.send_approval_notification({
      type: 'approval_response',
      approval_request,
      context: { workflow_id: approval_request.workflow_id, task: {} as AgentTask, metadata: approval_request.metadata },
      urgent: false
    });

    logger.info('Approval response processed', {
      approval_id,
      final_status: approval_request.status,
      response_time: format_duration(Date.now() - approval_request.created_at.getTime())
    });

    return approval_request;
  }

  /**
   * Get approval request status
   */
  public get_approval_status(approval_id: string): ApprovalRequest | undefined {
    return this.approval_requests.get(approval_id);
  }

  /**
   * List pending approval requests
   */
  public list_pending_approvals(approver?: string): ApprovalRequest[] {
    const pending = Array.from(this.approval_requests.values())
      .filter(req => req.status === 'pending');

    if (approver) {
      return pending.filter(req => req.approvers.includes(approver));
    }

    return pending;
  }

  /**
   * Cancel approval request
   */
  public async cancel_approval_request(approval_id: string, reason: string): Promise<void> {
    const approval_request = this.approval_requests.get(approval_id);
    
    if (!approval_request) {
      throw new Error(`Approval request ${approval_id} not found`);
    }

    approval_request.status = 'cancelled';
    approval_request.responded_at = new Date();

    // Clear timeout
    const timeout = this.approval_timeouts.get(approval_id);
    if (timeout) {
      clearTimeout(timeout);
      this.approval_timeouts.delete(approval_id);
    }

    logger.info('Approval request cancelled', { approval_id, reason });
  }

  // ============================================================================
  // Private Helper Methods
  // ============================================================================

  /**
   * Check if approval should be automatically granted
   */
  private async should_auto_approve(context: ApprovalContext): Promise<boolean> {
    const { auto_approval } = this.config;
    
    // Check if patch changes are auto-approved
    if (auto_approval.patch_changes && context.task.payload.semver_impact === 'patch') {
      return true;
    }

    // Check if requester is in trusted users list
    const requester = context.task.payload.triggered_by as string;
    if (requester && auto_approval.trusted_users.includes(requester)) {
      return true;
    }

    // Check for low-risk patterns
    const changed_files = context.metadata.files_changed || [];
    const is_low_risk = changed_files.every(file => 
      auto_approval.low_risk_patterns.some(pattern => 
        new RegExp(pattern).test(file)
      )
    );

    if (is_low_risk && changed_files.length <= 3) {
      return true;
    }

    return false;
  }

  /**
   * Create auto-approved approval request
   */
  private create_auto_approved_request(context: ApprovalContext): ApprovalRequest {
    const approval_request: ApprovalRequest = {
      id: generate_uuid(),
      workflow_id: context.workflow_id,
      type: this.determine_approval_type(context.task),
      title: this.generate_approval_title(context),
      description: 'Auto-approved based on system policies',
      metadata: context.metadata,
      requester: 'sentient_design_system',
      approvers: ['auto_approval_system'],
      status: 'approved',
      created_at: new Date(),
      responded_at: new Date(),
      response: {
        decision: 'approved',
        respondent: 'auto_approval_system',
        feedback: 'Automatically approved based on low-risk criteria',
        timestamp: new Date()
      }
    };

    this.approval_requests.set(approval_request.id, approval_request);
    
    logger.info('Approval request auto-approved', {
      approval_id: approval_request.id,
      type: approval_request.type
    });

    return approval_request;
  }

  /**
   * Determine approval type based on task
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
   * Generate human-readable approval title
   */
  private generate_approval_title(context: ApprovalContext): string {
    const { task, metadata } = context;
    
    switch (task.type) {
      case 'create_pull_request':
        const component_count = metadata.component_names?.length || 0;
        return `Code Review: ${component_count} component${component_count === 1 ? '' : 's'} updated`;
        
      case 'update_figma_library':
        return `Design Review: Figma library sync required`;
        
      case 'detect_breaking_changes':
        const breaking_count = metadata.breaking_changes?.length || 0;
        return `Breaking Changes: ${breaking_count} breaking change${breaking_count === 1 ? '' : 's'} detected`;
        
      case 'escalate_to_human':
        return `Conflict Resolution: Manual intervention required`;
        
      default:
        return `Approval Required: ${task.type}`;
    }
  }

  /**
   * Generate detailed approval description
   */
  private generate_approval_description(context: ApprovalContext): string {
    const { task, metadata } = context;
    
    let description = `Task: ${task.type}\n`;
    description += `Priority: ${task.priority}\n`;
    
    if (metadata.component_names?.length) {
      description += `Components: ${metadata.component_names.join(', ')}\n`;
    }
    
    if (metadata.files_changed?.length) {
      description += `Files changed: ${metadata.files_changed.length}\n`;
    }
    
    if (metadata.breaking_changes?.length) {
      description += `⚠️ Breaking changes:\n`;
      metadata.breaking_changes.forEach(change => {
        description += `- ${change}\n`;
      });
    }
    
    return description.trim();
  }

  /**
   * Determine who should approve the request
   */
  private determine_approvers(context: ApprovalContext): string[] {
    const { task } = context;
    
    switch (task.type) {
      case 'create_pull_request':
        return ['frontend_lead', 'senior_developer'];
        
      case 'update_figma_library':
        return ['design_lead', 'design_systems_lead'];
        
      case 'detect_breaking_changes':
        return ['frontend_lead', 'design_systems_lead', 'engineering_manager'];
        
      case 'escalate_to_human':
        return ['design_systems_council'];
        
      default:
        return ['design_systems_council'];
    }
  }

  /**
   * Check if approval is urgent
   */
  private is_urgent_approval(type: ApprovalType): boolean {
    return type === 'breaking_change_approval' || type === 'conflict_resolution';
  }

  /**
   * Set timeout for approval escalation
   */
  private set_approval_timeout(approval_request: ApprovalRequest): void {
    const timeout_hours = this.get_timeout_hours(approval_request.type);
    const timeout_ms = timeout_hours * 60 * 60 * 1000;

    const timeout = setTimeout(async () => {
      await this.handle_approval_timeout(approval_request.id);
    }, timeout_ms);

    this.approval_timeouts.set(approval_request.id, timeout);
  }

  /**
   * Get timeout hours for approval type
   */
  private get_timeout_hours(type: ApprovalType): number {
    switch (type) {
      case 'code_review':
        return this.config.approval_timeouts.code_review_hours;
      case 'design_review':
        return this.config.approval_timeouts.design_review_hours;
      case 'breaking_change_approval':
        return this.config.approval_timeouts.breaking_change_hours;
      case 'conflict_resolution':
        return this.config.approval_timeouts.conflict_resolution_hours;
      default:
        return 24;
    }
  }

  /**
   * Handle approval timeout and escalation
   */
  private async handle_approval_timeout(approval_id: string): Promise<void> {
    const approval_request = this.approval_requests.get(approval_id);
    
    if (!approval_request || approval_request.status !== 'pending') {
      return;
    }

    logger.warn('Approval request timed out', {
      approval_id,
      type: approval_request.type,
      age_hours: (Date.now() - approval_request.created_at.getTime()) / (1000 * 60 * 60)
    });

    if (this.config.escalation.enabled) {
      // Escalate to higher level approvers
      approval_request.approvers = this.config.escalation.escalation_recipients;
      
      await this.notification_service.send_approval_notification({
        type: 'escalation',
        approval_request,
        context: { 
          workflow_id: approval_request.workflow_id, 
          task: {} as AgentTask, 
          metadata: approval_request.metadata 
        },
        urgent: true
      });
    } else {
      // Auto-reject if no escalation is configured
      await this.process_approval_response(
        approval_id,
        'rejected',
        'timeout_system',
        'Automatically rejected due to timeout'
      );
    }
  }

  /**
   * Get system health status
   */
  public get_health_status(): {
    pending_approvals: number;
    total_approvals: number;
    average_response_time_hours?: number;
    timeouts_count: number;
  } {
    const all_requests = Array.from(this.approval_requests.values());
    const completed_requests = all_requests.filter(req => req.responded_at);
    
    let average_response_time_hours: number | undefined;
    
    if (completed_requests.length > 0) {
      const total_response_time = completed_requests.reduce((sum, req) => {
        return sum + (req.responded_at!.getTime() - req.created_at.getTime());
      }, 0);
      
      average_response_time_hours = (total_response_time / completed_requests.length) / (1000 * 60 * 60);
    }

    return {
      pending_approvals: all_requests.filter(req => req.status === 'pending').length,
      total_approvals: all_requests.length,
      average_response_time_hours,
      timeouts_count: this.approval_timeouts.size
    };
  }
}
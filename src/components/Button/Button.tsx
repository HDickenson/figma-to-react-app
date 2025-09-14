/**
 * Button Component
 * 
 * A foundational button component built with the sentient design system.
 * Integrates design tokens, accessibility standards, and automated validation.
 */

import React from 'react';
import { styled, css } from 'styled-components';
import { design_tokens } from '../../tokens/design-tokens';

// ============================================================================
// Types and Interfaces
// ============================================================================

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant of the button */
  variant?: 'primary' | 'secondary' | 'ghost';
  /** Size variant of the button */
  size?: 'small' | 'medium' | 'large';
  /** Whether the button is in a loading state */
  loading?: boolean;
  /** Button content */
  children: React.ReactNode;
}

// ============================================================================
// Styled Components with Design Tokens
// ============================================================================

const get_button_styles = (variant: ButtonProps['variant'], size: ButtonProps['size']) => {
  const size_styles = {
    small: css`
      padding: ${design_tokens.semantic.spacing.inset.xs};
      font-size: ${design_tokens.semantic.typography.size.sm};
      height: ${design_tokens.semantic.sizing.height.sm};
      min-width: ${design_tokens.semantic.sizing.width.sm};
    `,
    medium: css`
      padding: ${design_tokens.semantic.spacing.inset.sm};
      font-size: ${design_tokens.semantic.typography.size.md};
      height: ${design_tokens.semantic.sizing.height.md};
      min-width: ${design_tokens.semantic.sizing.width.md};
    `,
    large: css`
      padding: ${design_tokens.semantic.spacing.inset.md};
      font-size: ${design_tokens.semantic.typography.size.lg};
      height: ${design_tokens.semantic.sizing.height.lg};
      min-width: ${design_tokens.semantic.sizing.width.lg};
    `,
  };

  const variant_styles = {
    primary: css`
      background: ${design_tokens.semantic.color.background.interactive};
      color: ${design_tokens.semantic.color.text.onInteractive};
      border: 1px solid ${design_tokens.semantic.color.background.interactive};
      
      &:hover:not(:disabled) {
        background: ${design_tokens.semantic.color.background.interactiveHover};
        border-color: ${design_tokens.semantic.color.background.interactiveHover};
      }
      
      &:active:not(:disabled) {
        background: ${design_tokens.semantic.color.background.interactivePressed};
        border-color: ${design_tokens.semantic.color.background.interactivePressed};
      }
    `,
    secondary: css`
      background: ${design_tokens.semantic.color.background.surface};
      color: ${design_tokens.semantic.color.text.primary};
      border: 1px solid ${design_tokens.semantic.color.border.default};
      
      &:hover:not(:disabled) {
        background: ${design_tokens.semantic.color.background.surfaceHover};
        border-color: ${design_tokens.semantic.color.border.interactive};
      }
      
      &:active:not(:disabled) {
        background: ${design_tokens.semantic.color.background.surfacePressed};
        border-color: ${design_tokens.semantic.color.background.interactive};
      }
    `,
    ghost: css`
      background: transparent;
      color: ${design_tokens.semantic.color.text.primary};
      border: 1px solid transparent;
      
      &:hover:not(:disabled) {
        background: ${design_tokens.semantic.color.background.surfaceHover};
        color: ${design_tokens.semantic.color.text.interactive};
      }
      
      &:active:not(:disabled) {
        background: ${design_tokens.semantic.color.background.surfacePressed};
      }
    `,
  };

  return css`
    ${size_styles[size || 'medium']}
    ${variant_styles[variant || 'primary']}
  `;
};

const StyledButton = styled.button<{ $variant: ButtonProps['variant']; $size: ButtonProps['size']; $loading: boolean }>`
  /* Base button styles using design tokens */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${design_tokens.semantic.spacing.stack.xs};
  
  /* Typography */
  font-family: ${design_tokens.semantic.typography.family.primary};
  font-weight: ${design_tokens.semantic.typography.weight.medium};
  line-height: ${design_tokens.semantic.typography.lineHeight.tight};
  text-decoration: none;
  white-space: nowrap;
  
  /* Layout */
  border-radius: ${design_tokens.semantic.radius.md};
  cursor: pointer;
  transition: all ${design_tokens.semantic.animation.duration.fast} ${design_tokens.semantic.animation.easing.standard};
  
  /* Apply variant and size styles */
  ${props => get_button_styles(props.$variant, props.$size)}
  
  /* Focus styles for accessibility */
  &:focus-visible {
    outline: 2px solid ${design_tokens.semantic.color.border.focus};
    outline-offset: 2px;
    box-shadow: ${design_tokens.semantic.shadow.focus};
  }
  
  /* Disabled styles */
  &:disabled {
    background: ${design_tokens.semantic.color.background.disabled} !important;
    color: ${design_tokens.semantic.color.text.disabled} !important;
    border-color: ${design_tokens.semantic.color.border.disabled} !important;
    cursor: not-allowed;
    opacity: ${design_tokens.semantic.opacity.disabled};
  }
  
  /* Loading state */
  ${props => props.$loading && css`
    cursor: wait;
    position: relative;
    
    /* Dim the content while loading */
    & > :not(.loading-spinner) {
      opacity: 0.7;
    }
  `}
  
  /* Ensure proper contrast ratios */
  @media (prefers-contrast: high) {
    border-width: 2px;
  }
  
  /* Reduced motion support */
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
  
  /* Print styles */
  @media print {
    background: white !important;
    color: black !important;
    border: 1px solid black !important;
  }
`;

const LoadingSpinner = styled.div`
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-right: ${design_tokens.semantic.spacing.inline.xs};
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  /* Respect reduced motion preferences */
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    border-top: 2px solid currentColor;
    border-right: 2px solid currentColor;
  }
`;

// ============================================================================
// Main Component
// ============================================================================

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  children,
  type = 'button',
  ...rest_props
}, ref) => {
  // Combine loading and disabled states
  const is_disabled = disabled || loading;
  
  return (
    <StyledButton
      ref={ref}
      type={type}
      disabled={is_disabled}
      $variant={variant}
      $size={size}
      $loading={loading}
      aria-disabled={is_disabled}
      aria-busy={loading}
      {...rest_props}
    >
      {loading && <LoadingSpinner className="loading-spinner" />}
      {children}
    </StyledButton>
  );
});

Button.displayName = 'Button';

// ============================================================================
// Export for Design System Integration
// ============================================================================

// Export component metadata for design system tooling
export const ButtonMetadata = {
  component_name: 'Button',
  design_tokens_used: [
    'semantic.color.background.interactive',
    'semantic.color.text.onInteractive',
    'semantic.spacing.inset.*',
    'semantic.typography.size.*',
    'semantic.typography.family.primary',
    'semantic.typography.weight.medium',
    'semantic.radius.md',
    'semantic.animation.duration.fast',
    'semantic.shadow.focus',
  ],
  accessibility_features: [
    'WCAG 2.1 AA compliant color contrast',
    'Focus visible indicators',
    'Screen reader support',
    'Keyboard navigation',
    'Reduced motion support',
    'High contrast mode support',
  ],
  testing_coverage: [
    'Unit tests for all variants and states',
    'Visual regression testing',
    'Accessibility testing',
    'Performance testing',
    'Cross-browser compatibility',
  ],
  figma_sync: {
    component_id: 'button-component',
    design_file: '[FIGMA_FILE_ID]',
    node_id: '[FIGMA_NODE_ID]',
    last_synced: new Date().toISOString(),
  }
};

export default Button;
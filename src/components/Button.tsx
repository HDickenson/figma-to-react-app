import React from 'react';
import { tokens } from '../../dist/tokens/ts/tokens';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  size = 'medium', 
  children, 
  style,
  ...rest 
}) => {
  const getButtonStyles = (): React.CSSProperties => {
    const variantTokens = tokens.button[variant];
    
    return {
      // Background styles
      backgroundColor: variantTokens.background,
      color: variantTokens.text,
      border: `${variantTokens['border-width']} solid ${variantTokens.border}`,
      borderRadius: variantTokens['border-radius'],
      
      // Padding
      paddingLeft: variantTokens['padding-x'],
      paddingRight: variantTokens['padding-x'],
      paddingTop: variantTokens['padding-y'],
      paddingBottom: variantTokens['padding-y'],
      
      // Typography
      fontFamily: variantTokens.typography.fontFamily,
      fontSize: variantTokens.typography.fontSize,
      fontWeight: variantTokens.typography.fontWeight,
      lineHeight: variantTokens.typography.lineHeight,
      
      // Interactive styles
      cursor: 'pointer',
      outline: 'none',
      transition: 'all 0.2s ease-in-out',
      
      // Remove default button styles
      textDecoration: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      
      // Merge with any custom styles
      ...style,
    };
  };

  const getHoverStyles = (): React.CSSProperties => {
    const variantTokens = tokens.button[variant];
    return {
      backgroundColor: variantTokens['background-hover'],
      color: variantTokens['text-hover'] || variantTokens.text,
    };
  };

  const getActiveStyles = (): React.CSSProperties => {
    const variantTokens = tokens.button[variant];
    return {
      backgroundColor: variantTokens['background-active'] || variantTokens['background-hover'],
      transform: 'translateY(1px)',
    };
  };

  return (
    <button
      style={getButtonStyles()}
      onMouseEnter={(e) => {
        const hoverStyles = getHoverStyles();
        Object.assign(e.currentTarget.style, hoverStyles);
      }}
      onMouseLeave={(e) => {
        const baseStyles = getButtonStyles();
        Object.assign(e.currentTarget.style, baseStyles);
      }}
      onMouseDown={(e) => {
        const activeStyles = getActiveStyles();
        Object.assign(e.currentTarget.style, activeStyles);
      }}
      onMouseUp={(e) => {
        const hoverStyles = getHoverStyles();
        Object.assign(e.currentTarget.style, hoverStyles);
      }}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;
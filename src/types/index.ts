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
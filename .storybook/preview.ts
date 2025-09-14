import type { Preview } from '@storybook/react';
import { ThemeProvider } from 'styled-components';
import { design_tokens } from '../src/tokens/design-tokens';

// Global CSS imports
import '../src/styles/global.css';

// Custom theme for styled-components integration
const theme = {
  tokens: design_tokens,
  // Add any additional theme properties
};

// Global decorators
export const decorators = [
  // Theme provider decorator
  (Story) => (
    <ThemeProvider theme={theme}>
      <div style={{ 
        fontFamily: design_tokens.semantic.typography.family.primary,
        color: design_tokens.semantic.color.text.primary,
      }}>
        <Story />
      </div>
    </ThemeProvider>
  ),
  
  // Container decorator for consistent spacing
  (Story) => (
    <div style={{ padding: '1rem' }}>
      <Story />
    </div>
  ),
];

// Global parameters
const preview: Preview = {
  parameters: {
    // Layout settings
    layout: 'centered',
    
    // Actions addon configuration
    actions: { 
      argTypesRegex: '^on[A-Z].*',
      handles: ['mouseover', 'click', 'focus', 'blur'],
    },
    
    // Controls addon configuration
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
      expanded: true,
      sort: 'requiredFirst',
    },
    
    // Docs addon configuration
    docs: {
      theme: {
        base: 'light',
        colorPrimary: design_tokens.semantic.color.background.interactive,
        colorSecondary: design_tokens.semantic.color.text.secondary,
        fontBase: design_tokens.semantic.typography.family.primary,
      },
      source: {
        type: 'code',
      },
      canvas: {
        sourceState: 'shown',
      },
    },
    
    // Viewport addon configuration
    viewport: {
      viewports: {
        mobile: {
          name: 'Mobile',
          styles: {
            width: '375px',
            height: '667px',
          },
        },
        tablet: {
          name: 'Tablet',
          styles: {
            width: '768px',
            height: '1024px',
          },
        },
        desktop: {
          name: 'Desktop',
          styles: {
            width: '1200px',
            height: '800px',
          },
        },
        '4k': {
          name: '4K',
          styles: {
            width: '2560px',
            height: '1440px',
          },
        },
      },
      defaultViewport: 'desktop',
    },
    
    // Background addon configuration
    backgrounds: {
      default: 'light',
      values: [
        {
          name: 'light',
          value: '#ffffff',
        },
        {
          name: 'dark',
          value: '#1a1a1a',
        },
        {
          name: 'surface',
          value: design_tokens.semantic.color.background.surface,
        },
        {
          name: 'interactive',
          value: design_tokens.semantic.color.background.interactive,
        },
      ],
    },
    
    // Accessibility addon configuration
    a11y: {
      config: {
        rules: [
          {
            id: 'color-contrast',
            enabled: true,
          },
          {
            id: 'keyboard',
            enabled: true,
          },
          {
            id: 'focus-visible',
            enabled: true,
          },
          {
            id: 'aria-roles',
            enabled: true,
          },
        ],
      },
      options: {
        checks: { 
          'color-contrast': { options: { noScroll: true } },
        },
        restoreScroll: true,
      },
      manual: false,
    },
    
    // Design tokens addon configuration
    designTokens: {
      tokens: design_tokens,
      options: {
        hideMatchingHardCodedValues: true,
        styleInjection: true,
      },
    },
    
    // Figma addon configuration
    design: {
      type: 'figma',
      allowFullscreen: true,
    },
    
    // Chromatic configuration for visual regression testing
    chromatic: {
      modes: {
        desktop: {
          viewport: 'desktop',
          background: 'light',
        },
        mobile: {
          viewport: 'mobile',
          background: 'light',
        },
        'dark-mode': {
          viewport: 'desktop',
          background: 'dark',
        },
        'high-contrast': {
          viewport: 'desktop',
          background: 'light',
          // Custom CSS for high contrast mode
          styles: {
            filter: 'contrast(2)',
          },
        },
      },
      // Disable animations for consistent screenshots
      disableSnapshot: false,
      delay: 300,
    },
    
    // Performance addon configuration
    performance: {
      allowedGroups: ['default'],
      interactions: true,
      render: true,
    },
    
    // Measure and outline addons
    measure: {
      showMeasure: false,
    },
    outline: {
      showOutline: false,
    },
    
    // Options panel configuration
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          'Introduction',
          'Design System',
          ['Tokens', 'Colors', 'Typography', 'Spacing', 'Components'],
          'Components',
          ['Button', 'Input', 'Card', '*'],
          'Templates',
          'Pages',
          '*',
        ],
        includeNames: true,
      },
      showPanel: true,
      panelPosition: 'right',
    },
    
    // Custom toolbar items
    toolbar: {
      'design-tokens': {
        title: 'Design Tokens',
        icon: 'paintbrush',
        items: [
          { value: 'light', title: 'Light Theme' },
          { value: 'dark', title: 'Dark Theme' },
          { value: 'high-contrast', title: 'High Contrast' },
        ],
        dynamicTitle: true,
      },
      'figma-sync': {
        title: 'Figma Sync Status',
        icon: 'sync',
        items: [
          { value: 'synced', title: 'Synced' },
          { value: 'pending', title: 'Pending' },
          { value: 'error', title: 'Error' },
        ],
      },
    },
    
    // Testing configuration
    test: {
      clearMocks: true,
      dangerouslyIgnoreUnhandledErrors: false,
    },
  },
  
  // Global arg types
  argTypes: {
    // Common props that appear across components
    className: {
      control: { type: 'text' },
      description: 'Additional CSS classes to apply',
      table: { category: 'Styling' },
    },
    'data-testid': {
      control: { type: 'text' },
      description: 'Test identifier for automated testing',
      table: { category: 'Testing' },
    },
    'aria-label': {
      control: { type: 'text' },
      description: 'Accessible label for screen readers',
      table: { category: 'Accessibility' },
    },
    'aria-describedby': {
      control: { type: 'text' },
      description: 'References to elements that describe this component',
      table: { category: 'Accessibility' },
    },
  },
  
  // Global args (default values)
  args: {
    // Default values for common props
  },
  
  // Tags for stories
  tags: ['autodocs'],
  
  // Globals for theme switching and other global state
  globals: {
    theme: 'light',
    figmaSync: 'synced',
    designTokens: true,
  },
  
  // Initialize global state
  initialGlobals: {
    theme: 'light',
    viewport: 'desktop',
    backgrounds: { value: 'light' },
  },
};

export default preview;
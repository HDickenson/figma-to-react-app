import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  // Story file patterns
  stories: [
    '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)',
    '../src/**/*.story.@(js|jsx|mjs|ts|tsx)',
  ],
  
  // Core addons for functionality
  addons: [
    '@storybook/addon-essentials',
    '@storybook/addon-interactions',
    '@storybook/addon-links',
    '@storybook/addon-docs',
    '@storybook/addon-controls',
    '@storybook/addon-viewport',
    '@storybook/addon-backgrounds',
    '@storybook/addon-toolbars',
    '@storybook/addon-measure',
    '@storybook/addon-outline',
    
    // Design system integration
    '@storybook/addon-design-tokens',
    'storybook-addon-figma',
    
    // Accessibility and testing
    '@storybook/addon-a11y',
    'chromatic',
    
    // Performance monitoring
    '@storybook/addon-performance',
  ],
  
  // Framework configuration
  framework: {
    name: '@storybook/react-vite',
    options: {}
  },
  
  // TypeScript configuration
  typescript: {
    check: false,
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      propFilter: (prop) => (prop.parent ? !/node_modules/.test(prop.parent.fileName) : true),
    },
  },
  
  // Build and development settings
  core: {
    disableTelemetry: true,
  },
  
  // Documentation settings
  docs: {
    autodocs: 'tag',
    defaultName: 'Documentation',
  },
  
  // Feature flags for modern Storybook features
  features: {
    interactionsDebugger: true,
    buildStoriesJson: true,
    storyStoreV7: true,
  },
  
  // Environment variables available in stories
  env: (config) => ({
    ...config,
    STORYBOOK_FIGMA_ACCESS_TOKEN: process.env.FIGMA_ACCESS_TOKEN,
    STORYBOOK_CHROMATIC_PROJECT_TOKEN: process.env.CHROMATIC_PROJECT_TOKEN,
  }),
  
  // Vite configuration
  viteFinal: async (config) => {
    // Ensure TypeScript path resolution works
    if (config.resolve?.alias) {
      config.resolve.alias = {
        ...config.resolve.alias,
        '@': '/src',
        '@/components': '/src/components',
        '@/tokens': '/src/tokens',
        '@/utils': '/src/utils',
      };
    }
    
    // Enable design token CSS variables
    if (config.css?.preprocessorOptions?.scss) {
      config.css.preprocessorOptions.scss.additionalData = `
        @import "src/tokens/design-tokens.scss";
      `;
    }
    
    return config;
  },
  
  // Static assets
  staticDirs: ['../public', '../src/assets'],
  
  // Refs to other Storybooks (for design system composition)
  refs: {
    // Example: Reference to a shared design system
    // 'design-system': {
    //   title: 'Shared Design System',
    //   url: 'https://design-system-storybook.example.com',
    // },
  },
};

export default config;
# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is a **Figma-to-React conversion project** built with **Create React App**, **TypeScript**, and **React 19**. The project is designed to transform Figma designs into functional React applications with a focus on component reusability and TypeScript safety.

## Architecture

### Core Structure
- **Create React App**: Standard CRA setup with TypeScript template
- **React 19.1.1** with latest features and React.StrictMode enabled
- **TypeScript 4.9.5** with strict mode enabled for type safety
- **Component-based architecture** following the planned directory structure from README

### Planned Architecture (from README)
The project is structured to support a typical Figma-to-React conversion workflow:

```
src/
├── components/     # Reusable React components (planned)
├── assets/        # Images, icons, and static assets (planned) 
├── utils/         # Utility functions and helpers (planned)
├── hooks/         # Custom React hooks (planned)
├── types/         # TypeScript type definitions (planned)
├── App.tsx        # Main application component
└── index.tsx      # Application entry point
```

**Current State**: Project is in initial CRA template state - the planned directory structure from README hasn't been implemented yet.

### TypeScript Configuration
- **Target**: ES5 for broad compatibility
- **JSX**: react-jsx (new React 19 transform)
- **Strict mode**: Enabled with comprehensive type checking
- **Module resolution**: Node.js style

### Testing Setup  
- **Testing Library**: React Testing Library with Jest DOM
- **Test runner**: Jest (via react-scripts)
- **Coverage**: Available via `npm test -- --coverage`

## Development Commands

### Core Development
```bash
# Start development server (localhost:3000)
npm start

# Build for production 
npm run build

# Run tests in watch mode
npm test

# Run tests with coverage
npm test -- --coverage

# Run single test file  
npm test -- ComponentName.test.tsx

# Run tests without watch mode
npm test -- --watchAll=false
```

### TypeScript
```bash
# Type checking
npx tsc --noEmit

# Type checking in watch mode
npx tsc --noEmit --watch
```

## Figma-to-React Conversion Workflow

When converting Figma designs, follow this established process:

1. **Design Analysis**: Review Figma design for components, layouts, and interactions
2. **Component Structure**: Break down the design into reusable React components
3. **Styling**: Implement CSS/styled-components based on Figma specifications  
4. **Responsive Design**: Ensure the app works across different screen sizes
5. **Interactions**: Add user interactions and state management as needed

### Component Development Guidelines
- Create components in the `src/components/` directory (to be created)
- Use TypeScript interfaces for props in `src/types/` (to be created)
- Extract reusable logic into custom hooks in `src/hooks/` (to be created)
- Place utility functions in `src/utils/` (to be created)
- Store assets in `src/assets/` (to be created)

### Styling Approach
- Standard CSS files are currently used (App.css, index.css)
- Consider implementing CSS modules or styled-components for component-scoped styling
- Maintain responsive design principles for multi-device compatibility

## Key Files and Configurations

### Essential Files
- **`src/App.tsx`**: Main application component (currently template)
- **`src/index.tsx`**: Application entry point with React 19 root API
- **`tsconfig.json`**: TypeScript configuration with strict mode
- **`package.json`**: Dependencies and scripts
- **`.gitignore`**: Standard CRA ignore patterns

### Dependencies
- **React 19.1.1**: Latest React with concurrent features
- **TypeScript 4.9.5**: Type safety and modern JavaScript features  
- **Testing Library**: Comprehensive testing utilities
- **Web Vitals**: Performance monitoring

### Development Environment
- **Node.js**: v14+ required
- **Package Manager**: npm (package-lock.json present)
- **Browser Support**: Modern browsers (specified in browserslist)

## Notes for Development

- Project uses **React.StrictMode** - expect double-rendering in development
- **ESLint**: Configured with react-app preset
- **TypeScript strict mode**: All type errors must be resolved
- **Performance**: Web Vitals integrated for performance measurement
- **Build output**: Static files generated in `build/` directory
- **Hot reload**: Available in development mode via react-scripts
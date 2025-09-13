# Contributing to Sentient Design System

Welcome to the Sentient Design System project! This guide will help you understand our development practices, coding standards, and contribution process.

## Table of Contents

- [Getting Started](#getting-started)
- [Development Environment](#development-environment)
- [Coding Standards](#coding-standards)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Testing Requirements](#testing-requirements)
- [Documentation Standards](#documentation-standards)
- [Pull Request Process](#pull-request-process)
- [Code Review Guidelines](#code-review-guidelines)
- [Release Process](#release-process)

## Getting Started

### Prerequisites

Before contributing to this project, ensure you have:

- **Node.js** (v18 or higher)
- **npm** (v8 or higher)
- **Git** (v2.28 or higher)
- **TypeScript** knowledge
- **React 19** familiarity
- **Figma** desktop application (for MCP server testing)

### Initial Setup

1. **Fork the repository**
   ```bash
   # Fork the repo on GitHub, then clone your fork
   git clone https://github.com/YOUR_USERNAME/figma-to-react-app.git
   cd figma-to-react-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your API keys and configuration
   ```

4. **Run the development environment**
   ```bash
   npm start
   ```

5. **Verify setup**
   ```bash
   npm test
   npm run lint
   npm run type-check
   ```

## Development Environment

### Required Tools

- **VS Code** (recommended) with these extensions:
  - TypeScript and JavaScript Language Features
  - ESLint
  - Prettier
  - GitLens
  - Thunder Client (for API testing)

### Optional Tools

- **Figma Desktop App** (for MCP server development)
- **Docker** (for containerized development)
- **Postman** or **Insomnia** (for API testing)

### Environment Configuration

Create a `.env.local` file with the following variables:

```bash
# Figma Configuration
FIGMA_ACCESS_TOKEN=your_figma_token
FIGMA_FILE_ID=your_test_file_id

# GitHub Configuration  
GITHUB_TOKEN=your_github_token
GITHUB_REPO_OWNER=your_username
GITHUB_REPO_NAME=figma-to-react-app

# Development Settings
NODE_ENV=development
LOG_LEVEL=debug
```

## Coding Standards

Our project follows strict TypeScript coding standards based on industry best practices and the established rules for Agent OS projects.

### General Principles

1. **Code should be self-documenting** - Use clear, descriptive names
2. **Favor composition over inheritance** - Build with small, focused components
3. **Write code for humans first** - Prioritize readability and maintainability
4. **Fail fast and fail clearly** - Use explicit error handling and validation
5. **Follow the principle of least surprise** - Use established patterns and conventions

### TypeScript Guidelines

#### Naming Conventions

```typescript
// ✅ Variables and Functions: snake_case
const user_profile = getUserProfile();
const calculate_total_price = (items: Item[]) => { /* ... */ };

// ✅ Classes and Interfaces: PascalCase
class ComponentGenerator {
  // ...
}

interface UserProfile {
  // ...
}

// ✅ Constants: UPPER_SNAKE_CASE
const MAX_RETRY_COUNT = 3;
const DEFAULT_TIMEOUT = 5000;

// ✅ Type Aliases: PascalCase
type ComponentState = 'loading' | 'ready' | 'error';
type UserPermissions = Record<string, boolean>;

// ✅ Enums: PascalCase for enum, UPPER_SNAKE_CASE for values
enum WorkflowStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}
```

#### Type Safety

```typescript
// ✅ Always specify return types for public functions
function process_component_data(data: ComponentData): ProcessedComponent {
  return {
    id: data.id,
    name: sanitize_component_name(data.name),
    variants: process_variants(data.variants)
  };
}

// ✅ Use interfaces for object shapes
interface ComponentData {
  readonly id: string;
  readonly name: string;
  readonly variants: ComponentVariant[];
  readonly created_at: Date;
}

// ✅ Use type aliases for unions and primitives
type ComponentType = 'button' | 'input' | 'card' | 'modal';
type ComponentId = string;

// ✅ Handle null/undefined explicitly
function get_component_name(component: Component | null): string {
  return component?.name ?? 'Unknown Component';
}
```

#### Function Guidelines

```typescript
// ✅ Arrow functions for simple operations
const is_valid_component = (component: Component): boolean => 
  component.name.length > 0 && component.variants.length > 0;

// ✅ Regular functions for complex logic
function generate_component_code(analysis: ComponentAnalysis): GeneratedCode {
  // Complex generation logic here
  const template = select_template(analysis.component_type);
  const code = apply_template(template, analysis);
  const validated_code = validate_syntax(code);
  
  return {
    code: validated_code,
    dependencies: extract_dependencies(validated_code),
    exports: extract_exports(validated_code)
  };
}

// ✅ Use readonly for immutable parameters
function process_readonly_data(items: readonly Item[]): ProcessedItem[] {
  // Cannot modify items array
  return items.map(item => ({ ...item, processed: true }));
}
```

#### Error Handling

```typescript
// ✅ Custom error types
class ValidationError extends Error {
  constructor(
    message: string,
    public readonly field: string,
    public readonly value: unknown
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly endpoint: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ✅ Proper async error handling
async function fetch_component_data(component_id: string): Promise<ComponentData> {
  try {
    const response = await fetch(`/api/components/${component_id}`);
    
    if (!response.ok) {
      throw new ApiError(
        `Failed to fetch component: ${response.statusText}`,
        response.status,
        `/api/components/${component_id}`
      );
    }
    
    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    
    throw new Error(`Unexpected error fetching component: ${error.message}`);
  }
}
```

### React Component Guidelines

```typescript
// ✅ Component interface definition
interface ComponentGeneratorProps {
  readonly figma_node: FigmaNode;
  readonly on_generation_complete: (result: GenerationResult) => void;
  readonly on_error: (error: Error) => void;
  readonly className?: string;
}

// ✅ Functional component with proper typing
export const ComponentGenerator: React.FC<ComponentGeneratorProps> = ({
  figma_node,
  on_generation_complete,
  on_error,
  className
}) => {
  const [generation_state, set_generation_state] = useState<GenerationState>('idle');
  const [generated_code, set_generated_code] = useState<string>('');
  
  // ✅ Custom hooks for complex logic
  const { generate_component, is_generating } = use_component_generator({
    on_success: on_generation_complete,
    on_error
  });
  
  // ✅ Event handlers with proper typing
  const handle_generate_click = useCallback(async () => {
    try {
      set_generation_state('generating');
      await generate_component(figma_node);
    } catch (error) {
      set_generation_state('error');
      on_error(error as Error);
    }
  }, [figma_node, generate_component, on_error]);
  
  return (
    <div className={clsx('component-generator', className)}>
      <button 
        onClick={handle_generate_click}
        disabled={is_generating}
        type="button"
      >
        {is_generating ? 'Generating...' : 'Generate Component'}
      </button>
      
      {generated_code && (
        <CodeBlock language="typescript" code={generated_code} />
      )}
    </div>
  );
};
```

### File Organization

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Basic UI primitives
│   ├── forms/          # Form-related components
│   └── layout/         # Layout components
├── agents/             # AI agent implementations
│   ├── orchestrator/   # Central orchestration
│   ├── figma/          # Figma-related agents
│   └── validation/     # Validation agents
├── services/           # API services and integrations
│   ├── figma/          # Figma API service
│   ├── github/         # GitHub API service
│   └── tokens/         # Token management service
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
│   ├── figma.ts        # Figma-related types
│   ├── agents.ts       # Agent system types
│   └── workflow.ts     # Workflow types
├── tokens/             # Design token definitions
└── __tests__/          # Test files (mirror src structure)
```

## Project Structure

### Core Directories

- **`/src/components`** - Reusable React components
- **`/src/agents`** - Multi-agent system implementations
- **`/src/services`** - External API integrations
- **`/src/hooks`** - Custom React hooks
- **`/src/utils`** - Pure utility functions
- **`/src/types`** - TypeScript type definitions
- **`/tokens`** - Design token source files
- **`/docs`** - Project documentation
- **`/__tests__`** - Test files and test utilities

### File Naming Conventions

- **Components**: `PascalCase.tsx` (e.g., `ComponentGenerator.tsx`)
- **Hooks**: `snake_case.ts` (e.g., `use_component_generator.ts`)
- **Services**: `snake_case.ts` (e.g., `figma_service.ts`)
- **Utilities**: `snake_case.ts` (e.g., `string_utils.ts`)
- **Types**: `snake_case.ts` (e.g., `workflow_types.ts`)
- **Tests**: `*.test.ts` or `*.test.tsx`

## Development Workflow

### Branch Strategy

We use a simplified Git flow with feature branches:

```bash
main                    # Production-ready code
├── develop            # Integration branch
├── feature/xyz        # Feature development
├── bugfix/abc         # Bug fixes
└── hotfix/urgent      # Critical production fixes
```

### Creating a Feature Branch

```bash
# Start from the latest develop branch
git checkout develop
git pull origin develop

# Create your feature branch
git checkout -b feature/add-code-generation-agent

# Make your changes and commit
git add .
git commit -m "feat: implement code generation agent with MCP server integration"

# Push your branch
git push origin feature/add-code-generation-agent
```

### Commit Message Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```bash
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

**Types:**
- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, missing semi-colons, etc.)
- `refactor`: Code refactoring without feature changes
- `test`: Adding or updating tests
- `chore`: Maintenance tasks (deps, build config, etc.)

**Examples:**
```bash
feat(agents): add design-to-code agent with MCP server integration

fix(tokens): resolve token reference resolution in nested objects

docs(api): update MCP server integration documentation

test(components): add visual regression tests for ComponentGenerator

refactor(utils): extract common string manipulation functions
```

## Testing Requirements

### Test Coverage Requirements

- **Minimum 90% overall coverage**
- **100% coverage for critical paths** (agent orchestration, token transformation)
- **All public APIs must have tests**
- **All error conditions must be tested**

### Test Types

#### Unit Tests
```typescript
// src/utils/__tests__/string_utils.test.ts
import { sanitize_component_name } from '../string_utils';

describe('sanitize_component_name', () => {
  it('should convert spaces to hyphens', () => {
    expect(sanitize_component_name('My Component')).toBe('my-component');
  });
  
  it('should remove special characters', () => {
    expect(sanitize_component_name('Button@#$%')).toBe('button');
  });
  
  it('should handle empty string', () => {
    expect(sanitize_component_name('')).toBe('untitled-component');
  });
});
```

#### Integration Tests
```typescript
// src/agents/__tests__/orchestrator.integration.test.ts
import { OrchestratorAgent } from '../orchestrator_agent';
import { TestDataFactory } from '../../__tests__/test_data_factory';

describe('OrchestratorAgent Integration', () => {
  let orchestrator: OrchestratorAgent;
  
  beforeEach(() => {
    orchestrator = new OrchestratorAgent({
      logger: createTestLogger(),
      agents: createTestAgents()
    });
  });
  
  it('should orchestrate design-to-code workflow end-to-end', async () => {
    const figma_change = TestDataFactory.createFigmaChange();
    const result = await orchestrator.processDesignChange(figma_change);
    
    expect(result.success).toBe(true);
    expect(result.generated_code).toBeDefined();
    expect(result.pull_request_url).toMatch(/^https:\/\/github\.com/);
  });
});
```

#### Component Tests
```typescript
// src/components/__tests__/ComponentGenerator.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { ComponentGenerator } from '../ComponentGenerator';
import { TestDataFactory } from '../../__tests__/test_data_factory';

describe('ComponentGenerator', () => {
  it('should render generate button', () => {
    const figma_node = TestDataFactory.createFigmaNode();
    const on_complete = jest.fn();
    const on_error = jest.fn();
    
    render(
      <ComponentGenerator
        figma_node={figma_node}
        on_generation_complete={on_complete}
        on_error={on_error}
      />
    );
    
    expect(screen.getByRole('button', { name: 'Generate Component' })).toBeInTheDocument();
  });
  
  it('should call on_generation_complete when generation succeeds', async () => {
    // Test implementation
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- ComponentGenerator.test.tsx

# Run tests matching pattern
npm test -- --testNamePattern="should handle errors"
```

## Documentation Standards

### Code Documentation

```typescript
/**
 * Generates React component code from Figma design specifications.
 * 
 * This function takes a Figma node analysis and produces production-ready
 * React component code with TypeScript, including proper accessibility
 * attributes and design token usage.
 * 
 * @param analysis - The analyzed Figma component structure
 * @param options - Generation options and preferences
 * @returns Promise resolving to generated component code and metadata
 * 
 * @throws {ValidationError} When the analysis contains invalid component data
 * @throws {GenerationError} When code generation fails due to template issues
 * 
 * @example
 * ```typescript
 * const analysis = await analyze_figma_component(figma_node);
 * const result = await generate_component_code(analysis, {
 *   framework: 'react',
 *   styling: 'tailwind',
 *   accessibility: true
 * });
 * console.log(result.code);
 * ```
 */
async function generate_component_code(
  analysis: ComponentAnalysis,
  options: GenerationOptions = {}
): Promise<GeneratedComponent> {
  // Implementation
}
```

### README Updates

When adding new features, update the relevant README sections:

- **Installation instructions** for new dependencies
- **Usage examples** for new APIs
- **Configuration options** for new settings
- **Troubleshooting** for known issues

### API Documentation

Use JSDoc comments for all public APIs and generate documentation:

```bash
npm run docs:generate
```

## Pull Request Process

### Before Creating a PR

1. **Ensure all tests pass**
   ```bash
   npm test
   npm run lint
   npm run type-check
   npm run build
   ```

2. **Update documentation**
   - Add/update JSDoc comments
   - Update README if needed
   - Add/update tests

3. **Check your changes**
   ```bash
   git diff origin/develop...HEAD
   ```

### Creating a Pull Request

1. **Use the PR template**
   - Fill out all sections completely
   - Link to related issues
   - Include screenshots for UI changes

2. **PR Title Format**
   ```
   feat(scope): brief description of changes
   ```

3. **PR Description Template**
   ```markdown
   ## Description
   Brief description of what this PR does.

   ## Changes
   - [ ] Added new feature X
   - [ ] Fixed bug Y
   - [ ] Updated documentation for Z

   ## Testing
   - [ ] Unit tests added/updated
   - [ ] Integration tests added/updated
   - [ ] Manual testing completed

   ## Screenshots (if applicable)
   [Include screenshots for UI changes]

   ## Breaking Changes
   None / [Describe any breaking changes]

   ## Related Issues
   Closes #123
   Related to #456
   ```

### PR Requirements

- [ ] **All CI checks must pass**
- [ ] **At least one approval from a team member**
- [ ] **No merge conflicts with target branch**
- [ ] **All conversations resolved**
- [ ] **Documentation updated** (if applicable)
- [ ] **Tests added/updated** (if applicable)

## Code Review Guidelines

### For Authors

1. **Self-review your code** before requesting review
2. **Keep PRs focused** - one feature/fix per PR
3. **Provide context** - explain complex decisions
4. **Be responsive** to feedback and questions
5. **Update your PR** based on review comments

### For Reviewers

1. **Review promptly** - aim for 24-48 hour turnaround
2. **Be constructive** - suggest improvements, don't just point out problems
3. **Ask questions** if something is unclear
4. **Test the changes** locally if significant
5. **Approve only when confident** in the quality

### Review Checklist

#### Code Quality
- [ ] Code follows established patterns and conventions
- [ ] Functions are small and focused on single responsibilities
- [ ] Error handling is comprehensive and appropriate
- [ ] No obvious security vulnerabilities
- [ ] Performance considerations are addressed

#### TypeScript Specific
- [ ] All types are properly defined and used
- [ ] No `any` types without justification
- [ ] Interfaces used for object shapes, type aliases for unions
- [ ] Return types explicitly defined for public functions
- [ ] Proper null/undefined handling

#### Testing
- [ ] Adequate test coverage for new/changed code
- [ ] Tests are meaningful and test behavior, not implementation
- [ ] Edge cases and error conditions are tested
- [ ] Integration tests added for significant features

#### Documentation
- [ ] JSDoc comments for public APIs
- [ ] README updated if necessary
- [ ] Inline comments explain complex logic
- [ ] Architecture decisions documented

## Release Process

### Versioning Strategy

We follow [Semantic Versioning](https://semver.org/):

- **PATCH** (1.0.1): Bug fixes, small improvements
- **MINOR** (1.1.0): New features, backwards-compatible changes
- **MAJOR** (2.0.0): Breaking changes

### Release Checklist

1. **Pre-release**
   - [ ] All tests passing
   - [ ] Documentation updated
   - [ ] Changelog updated
   - [ ] Version bumped in `package.json`

2. **Release**
   - [ ] Create release branch
   - [ ] Final testing
   - [ ] Merge to main
   - [ ] Create GitHub release
   - [ ] Deploy to production

3. **Post-release**
   - [ ] Monitor for issues
   - [ ] Update documentation site
   - [ ] Communicate changes to team

### Creating a Release

```bash
# Bump version and create changelog
npm run release:prepare

# Review and commit changes
git add .
git commit -m "chore: prepare release v1.2.0"

# Create release branch
git checkout -b release/v1.2.0
git push origin release/v1.2.0

# Create GitHub release after testing
npm run release:publish
```

## Getting Help

### Resources

- **Project Documentation**: [docs/](./docs/)
- **API Documentation**: [Generated docs](./docs/api/)
- **Architecture Decisions**: [ADR docs](./docs/adr/)
- **Troubleshooting**: [docs/troubleshooting.md](./docs/troubleshooting.md)

### Communication

- **GitHub Issues**: For bugs and feature requests
- **GitHub Discussions**: For questions and general discussion
- **Team Slack**: #sentient-design-system (internal)

### Getting Unstuck

1. **Check existing issues** on GitHub
2. **Search the documentation** and ADRs
3. **Ask in team chat** for quick questions
4. **Create a GitHub issue** for complex problems
5. **Schedule office hours** with maintainers

## Code of Conduct

This project adheres to a code of conduct that we expect all contributors to follow:

- **Be respectful** and inclusive in all interactions
- **Be patient** with newcomers and those learning
- **Focus on constructive feedback** rather than criticism
- **Assume good intentions** from other contributors
- **Help create a positive environment** for everyone

Thank you for contributing to the Sentient Design System! 🎨✨

---

*This contributing guide is a living document. If you notice areas for improvement or have suggestions, please open an issue or submit a PR.*
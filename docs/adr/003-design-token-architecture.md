# ADR-003: Design Token Architecture

## Status
**Accepted** - 2025-01-13

## Context

The bi-directional Figma-to-code synchronization system requires a unified source of truth for design decisions. Design tokens serve as the atomic variables that establish this shared language between design and code systems. We need to define the token architecture, hierarchy, and transformation pipeline.

## Decision

We will implement a **three-tier design token architecture** using W3C Design Tokens Community Group specification with automated CI/CD transformation and distribution.

## Architecture Design

### Token Hierarchy

#### Tier 1: Reference/Primitive Tokens
- **Purpose**: Raw, context-agnostic values that define the available design palette
- **Access**: Private to design system team, not for direct consumption
- **Examples**:
  ```json
  {
    "color": {
      "blue": {
        "50": { "value": "#eff6ff", "type": "color" },
        "500": { "value": "#3b82f6", "type": "color" },
        "900": { "value": "#1e3a8a", "type": "color" }
      }
    },
    "spacing": {
      "xs": { "value": "4px", "type": "dimension" },
      "sm": { "value": "8px", "type": "dimension" },
      "md": { "value": "16px", "type": "dimension" }
    }
  }
  ```

#### Tier 2: System/Semantic Tokens
- **Purpose**: Assign intent and context to primitive values
- **Access**: Primary API for designers and developers
- **Examples**:
  ```json
  {
    "color": {
      "background": {
        "primary": { "value": "{color.blue.50}", "type": "color" },
        "interactive": { "value": "{color.blue.500}", "type": "color" },
        "accent": { "value": "{color.blue.900}", "type": "color" }
      }
    },
    "spacing": {
      "component": {
        "padding": { "value": "{spacing.md}", "type": "dimension" },
        "margin": { "value": "{spacing.sm}", "type": "dimension" }
      }
    }
  }
  ```

#### Tier 3: Component Tokens
- **Purpose**: Component-specific overrides and contextual adjustments
- **Access**: Used sparingly for granular control
- **Examples**:
  ```json
  {
    "button": {
      "primary": {
        "background": { "value": "{color.background.interactive}", "type": "color" },
        "padding": { "value": "{spacing.component.padding}", "type": "dimension" }
      }
    }
  }
  ```

### Token Categories

#### Color Tokens
- **Primitive Colors**: Full spectrum palette (50-900 scale)
- **Semantic Colors**: Background, text, border, interactive states
- **Component Colors**: Button, input, card specific colors
- **Theme Support**: Light/dark mode variants

#### Typography Tokens
- **Font Families**: Primary, secondary, monospace stacks
- **Font Weights**: Numeric values (400, 500, 600, 700)
- **Font Sizes**: Modular scale for consistent typography
- **Line Heights**: Relative values for vertical rhythm

#### Spacing Tokens
- **Base Units**: 4px base grid system
- **Scale**: Geometric progression (4, 8, 12, 16, 24, 32, 48, 64px)
- **Semantic Spacing**: Component-specific spacing patterns
- **Layout Spacing**: Grid gaps, container padding

#### Border & Radius Tokens
- **Border Widths**: 1px, 2px, 4px for different contexts
- **Border Radius**: 0, 2px, 4px, 8px, 16px, full circle
- **Component Radii**: Button, card, input specific values

#### Shadow & Elevation Tokens
- **Shadow Levels**: 6-level elevation system
- **Shadow Colors**: Contextual shadow colors
- **Component Shadows**: Specific shadow applications

## Transformation Pipeline

### Source Format
- **Format**: W3C Design Tokens JSON specification
- **Storage**: Version-controlled JSON files in dedicated repository
- **Structure**: Nested object hierarchy with metadata

### Build Pipeline (Style Dictionary)
```yaml
# tokens.config.js
module.exports = {
  source: ['tokens/**/*.json'],
  platforms: {
    web: {
      transformGroup: 'web',
      buildPath: 'dist/web/',
      files: [
        {
          destination: 'tokens.css',
          format: 'css/variables',
        },
        {
          destination: 'tokens.scss',
          format: 'scss/variables',
        },
        {
          destination: 'tokens.ts',
          format: 'typescript/es6-declarations',
        }
      ]
    },
    mobile: {
      transformGroup: 'react-native',
      buildPath: 'dist/mobile/',
      files: [
        {
          destination: 'tokens.js',
          format: 'javascript/es6',
        }
      ]
    }
  }
}
```

### Output Formats

#### CSS Custom Properties
```css
:root {
  --color-background-primary: #eff6ff;
  --color-background-interactive: #3b82f6;
  --spacing-component-padding: 16px;
  --button-primary-background: var(--color-background-interactive);
}
```

#### TypeScript Declarations
```typescript
export const tokens = {
  color: {
    background: {
      primary: '#eff6ff',
      interactive: '#3b82f6',
    }
  },
  spacing: {
    component: {
      padding: '16px',
    }
  }
} as const;

export type TokenPath = 
  | 'color.background.primary'
  | 'color.background.interactive'
  | 'spacing.component.padding';
```

#### SCSS Variables
```scss
$color-background-primary: #eff6ff;
$color-background-interactive: #3b82f6;
$spacing-component-padding: 16px;
$button-primary-background: $color-background-interactive;
```

## CI/CD Integration

### Automated Pipeline
```yaml
# .github/workflows/tokens.yml
name: Design Tokens CI/CD

on:
  push:
    paths: ['tokens/**/*.json']
  pull_request:
    paths: ['tokens/**/*.json']

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Validate Token Schema
        run: npm run tokens:validate
      
  build:
    runs-on: ubuntu-latest
    needs: validate
    steps:
      - uses: actions/checkout@v3
      - name: Build Token Artifacts
        run: npm run tokens:build
      
  test:
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Test Color Contrast
        run: npm run tokens:test:contrast
      - name: Test Token References
        run: npm run tokens:test:references
      
  publish:
    runs-on: ubuntu-latest
    needs: [build, test]
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Publish to NPM
        run: npm publish --access public
```

### Distribution Strategy
- **NPM Package**: Primary distribution for JavaScript/TypeScript projects
- **CDN Distribution**: Direct access for prototyping and external tools
- **GitHub Packages**: Enterprise-specific distribution
- **API Endpoint**: Real-time token access for integrations

## Figma Integration

### Variable Mapping
```json
{
  "figmaVariables": {
    "collections": {
      "primitives": {
        "modes": ["light", "dark"],
        "variables": {
          "color-blue-500": {
            "light": "#3b82f6",
            "dark": "#60a5fa"
          }
        }
      }
    }
  }
}
```

### Synchronization Strategy
- **Figma to Tokens**: Extract variables during design-to-code pipeline
- **Tokens to Figma**: Update Figma variables during token updates
- **Conflict Resolution**: Token changes take precedence over Figma modifications
- **Version Alignment**: Maintain semantic versioning across both systems

## Governance Model

### Token Council
- **Members**: Design system lead, senior designer, lead developer
- **Responsibilities**: Token approval, breaking change decisions, governance policies
- **Meeting Cadence**: Weekly for active development, monthly for maintenance

### Change Management
- **Minor Changes**: Color adjustments, new tokens (patch version)
- **Major Changes**: Token removal, semantic changes (major version)
- **Approval Process**: Pull request review for minor, council approval for major
- **Communication**: Automated changelog generation, Slack notifications

### Documentation Requirements
- **Token Purpose**: Clear description of intended usage
- **Usage Examples**: Code snippets showing proper implementation
- **Migration Guides**: Instructions for breaking changes
- **Design Guidelines**: Visual examples of token applications

## Validation Framework

### Schema Validation
```json
{
  "$schema": "https://tr.designtokens.org/format/",
  "type": "object",
  "properties": {
    "value": { "type": ["string", "number"] },
    "type": { 
      "enum": ["color", "dimension", "fontFamily", "fontWeight", "duration"] 
    },
    "description": { "type": "string" }
  },
  "required": ["value", "type"]
}
```

### Quality Checks
- **Color Contrast**: WCAG AA compliance for text/background combinations
- **Token References**: Validate all token aliases resolve correctly
- **Naming Conventions**: Enforce consistent token naming patterns
- **Usage Analysis**: Track token adoption and identify unused tokens

### Automated Testing
```typescript
describe('Design Tokens', () => {
  it('should have valid color contrast ratios', () => {
    const textColor = tokens.color.text.primary;
    const backgroundColor = tokens.color.background.primary;
    expect(getContrastRatio(textColor, backgroundColor)).toBeGreaterThan(4.5);
  });
  
  it('should resolve all token references', () => {
    const processedTokens = resolveTokenReferences(tokens);
    expect(processedTokens).not.toHaveAliases();
  });
});
```

## Migration Strategy

### Phase 1: Token Definition (Week 1-2)
- Define primitive token palette
- Establish semantic token mappings
- Set up validation and build pipeline
- Create initial documentation

### Phase 2: System Integration (Week 3-4)  
- Integrate tokens into existing components
- Update Figma variables to match token structure
- Establish CI/CD pipeline
- Begin team training

### Phase 3: Adoption (Week 5-8)
- Migrate existing hardcoded values to tokens
- Enforce token usage in code review process
- Gather feedback and iterate on token structure
- Establish governance processes

### Phase 4: Optimization (Week 9-12)
- Optimize token structure based on usage patterns
- Implement advanced features (theming, contextual tokens)
- Establish long-term maintenance procedures
- Document lessons learned

## Consequences

### Positive Consequences
- **Consistency**: Single source of truth eliminates design/code drift
- **Maintainability**: Centralized design decisions simplify updates
- **Scalability**: Token system grows with design system complexity
- **Automation**: Reduces manual work in maintaining design consistency
- **Flexibility**: Supports theming, customization, and brand variations

### Negative Consequences
- **Initial Overhead**: Significant setup and migration effort required
- **Learning Curve**: Team needs to understand token concepts and usage
- **Abstraction Complexity**: Three-tier hierarchy may be complex for simple cases
- **Tool Dependencies**: Reliance on build tools and CI/CD infrastructure
- **Governance Burden**: Ongoing maintenance and decision-making required

### Mitigation Strategies
- **Gradual Migration**: Incremental adoption to minimize disruption
- **Comprehensive Training**: Education on token concepts and best practices
- **Simple Defaults**: Provide sensible defaults for common use cases
- **Tooling Investment**: Robust build pipeline and validation tools
- **Clear Ownership**: Dedicated team members responsible for token maintenance

## Related Decisions
- ADR-001: Implementation Approach Selection
- ADR-002: Multi-Agent System Architecture
- ADR-004: Validation Framework Selection

## References
- [W3C Design Tokens Community Group](https://www.w3.org/community/design-tokens/)
- [Style Dictionary Documentation](https://amzn.github.io/style-dictionary/)
- [Design Tokens Handbook](https://designtokens.dev/)
- [Research: The Sentient Design System](../../notebooks/dUAl6WBfOsFKBnC6mtIhqn.md)
# Sentient Design System

> A bi-directional Figma-to-code synchronization system with AI orchestration for pixel-perfect design-development workflows.

[![CI/CD](https://github.com/harold/figma-to-react-app/workflows/CI/badge.svg)](https://github.com/harold/figma-to-react-app/actions)
[![Coverage](https://codecov.io/gh/harold/figma-to-react-app/branch/main/graph/badge.svg)](https://codecov.io/gh/harold/figma-to-react-app)
[![TypeScript](https://badgen.net/badge/TypeScript/4.9.5/blue)](https://www.typescriptlang.org/)
[![React](https://badgen.net/badge/React/19.1.1/blue)](https://reactjs.org/)

## 🎯 Overview

The Sentient Design System eliminates the traditional design-to-development handoff friction through automated, bi-directional synchronization between Figma designs and production React code. Using AI orchestration and multi-agent workflows, it ensures pixel-perfect accuracy while maintaining design system consistency.

### ✨ Key Features

- **🔄 Bi-directional Sync**: Automatic synchronization between Figma designs and React components
- **🤖 AI Orchestration**: Multi-agent system for intelligent workflow management
- **🎨 Design Token Architecture**: W3C-compliant, three-tier token system
- **⚡ Real-time Updates**: Webhook-driven change detection and propagation
- **🛡️ Quality Assurance**: Automated visual regression testing and validation
- **📊 Human-in-the-Loop**: Strategic approval checkpoints for critical changes

## 🏗️ Architecture

The system is built on four foundational layers:

1. **Foundational Layer**: Design tokens, version control, and governance
2. **Twin Pipelines**: Design-to-code and code-to-design synchronization
3. **AI Orchestration**: Multi-agent system for workflow automation
4. **Validation Framework**: Quality assurance and trust-building mechanisms

```mermaid
graph TB
    subgraph "Design Layer"
        Figma[Figma Files]
        MCP[MCP Server]
    end
    
    subgraph "Orchestration"
        Agents[AI Agents]
        Langflow[Langflow]
    end
    
    subgraph "Code Layer"
        React[React Components]
        Storybook[Storybook]
        Tokens[Design Tokens]
    end
    
    Figma --> MCP
    MCP --> Agents
    Agents --> React
    React --> Storybook
    Storybook --> Figma
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18+ and npm v8+
- **Figma Desktop App** (for MCP server)
- **TypeScript** knowledge
- **React 19** familiarity

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/harold/figma-to-react-app.git
   cd figma-to-react-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your API keys
   ```

4. **Start development**
   ```bash
   npm start          # React development server
   npm run storybook  # Storybook component development
   ```

### Environment Configuration

Create a `.env.local` file:

```bash
# Figma Integration
FIGMA_ACCESS_TOKEN=your_figma_personal_access_token
FIGMA_FILE_ID=your_figma_file_id

# GitHub Integration
GITHUB_TOKEN=your_github_personal_access_token

# Third-party Services
CHROMATIC_PROJECT_TOKEN=your_chromatic_token
ANIMA_TOKEN=your_anima_token
```

## 📁 Project Structure

```
├── src/
│   ├── components/          # Reusable React components
│   │   ├── ui/             # Basic UI primitives
│   │   ├── forms/          # Form-related components
│   │   └── layout/         # Layout components
│   ├── agents/             # AI agent implementations
│   │   ├── orchestrator/   # Central orchestration
│   │   ├── figma/          # Figma-related agents
│   │   └── validation/     # Validation agents
│   ├── services/           # API services and integrations
│   ├── hooks/              # Custom React hooks
│   ├── utils/              # Utility functions
│   └── types/              # TypeScript type definitions
├── tokens/                 # Design token source files
├── docs/                   # Project documentation
│   ├── adr/               # Architecture Decision Records
│   └── api/               # Generated API documentation
├── .storybook/            # Storybook configuration
└── scripts/               # Build and utility scripts
```

## 🔧 Development Workflow

### Core Commands

```bash
# Development
npm start                    # Start React dev server
npm run storybook           # Start Storybook
npm run type-check          # TypeScript type checking

# Testing
npm test                    # Run tests
npm run test:coverage       # Run tests with coverage
npm run chromatic           # Visual regression testing

# Code Quality
npm run lint                # ESLint
npm run format              # Prettier formatting
npm run type-check          # TypeScript checking

# Design Tokens
npm run tokens:build        # Build design tokens
npm run tokens:validate     # Validate token structure

# Documentation
npm run docs:generate       # Generate API documentation
```

### Design Token Workflow

1. **Edit tokens** in `tokens/` directory
2. **Build tokens** with `npm run tokens:build`
3. **Validate** with `npm run tokens:validate`
4. **Review changes** in generated CSS/TypeScript files
5. **Commit and push** to trigger CI/CD pipeline

### Component Development

1. **Create component** in `src/components/`
2. **Add Storybook story** with comprehensive args
3. **Write tests** with good coverage
4. **Document with JSDoc** comments
5. **Generate code** from Figma using MCP server

## 🤖 AI Agent System

The Multi-Agent System (MAS) orchestrates complex workflows:

### Agent Roles

- **Orchestrator Agent**: Central coordination and task decomposition
- **Figma Perception Agent**: Design change monitoring and interpretation
- **Code Analysis Agent**: Repository monitoring and impact analysis
- **Design-to-Code Agent**: AI-powered code generation
- **Code-to-Design Agent**: Library synchronization management
- **Validation Agent**: Quality assurance and testing
- **Conflict Resolution Agent**: Automated conflict detection and escalation

### Workflow Examples

**Design-to-Code Flow**:
1. Designer updates Figma component
2. Figma Perception Agent detects change
3. Orchestrator Agent triggers Design-to-Code Agent
4. Code generation using MCP server
5. Validation Agent runs quality checks
6. Pull request created for human review

**Code-to-Design Flow**:
1. Developer merges component changes
2. Code Analysis Agent detects update
3. Orchestrator Agent triggers Code-to-Design Agent
4. Storybook build and Figma library sync
5. Validation Agent verifies synchronization
6. Designers notified of available updates

## 🧪 Testing Strategy

### Test Types

- **Unit Tests**: Component logic and utility functions
- **Integration Tests**: Agent workflows and API integrations
- **Visual Regression Tests**: Component appearance consistency
- **End-to-End Tests**: Complete workflow validation

### Coverage Requirements

- **90%** minimum overall coverage
- **100%** coverage for critical paths (agents, token transformation)
- **All public APIs** must have tests
- **All error conditions** must be tested

## 📚 Documentation

- **[Specification](./SPEC.md)**: Complete system specification
- **[Requirements](./REQUIREMENTS.md)**: Functional and non-functional requirements
- **[Technical Design](./DESIGN.md)**: Architecture and API specifications
- **[Roadmap](./ROADMAP.md)**: Implementation phases and timeline
- **[Contributing](./CONTRIBUTING.md)**: Development guidelines and standards
- **[ADR Directory](./docs/adr/)**: Architecture Decision Records

## 🔄 Release Process

We follow [Semantic Versioning](https://semver.org/):

- **PATCH** (0.1.1): Bug fixes and small improvements
- **MINOR** (0.2.0): New features, backwards-compatible
- **MAJOR** (1.0.0): Breaking changes

### Current Status

- **Version**: 0.1.0 (Alpha)
- **Phase**: Foundation Development
- **Next Milestone**: Design Token Architecture (v0.2.0)

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](./CONTRIBUTING.md) for:

- Development environment setup
- Coding standards and conventions
- Testing requirements
- Pull request process
- Code review guidelines

### Getting Help

- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: Questions and general discussion
- **Documentation**: Comprehensive guides and API docs

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 🙏 Acknowledgments

- **Figma Dev Mode MCP Server** for semantic design-code integration
- **Langflow** for visual AI workflow orchestration
- **Storybook** for component development and documentation
- **Chromatic** for visual regression testing
- **The open-source community** for foundational tools and inspiration

---

**Built with ❤️ by the Design Systems team**

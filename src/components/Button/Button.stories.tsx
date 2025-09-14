/**
 * Button Component Stories
 * 
 * Comprehensive Storybook stories for the Button component demonstrating
 * the integration with the sentient design system's token architecture,
 * validation framework, and automated testing.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
The Button component is a foundational element of our design system, 
built with design tokens and validated through our automated testing pipeline.

## Integration Features
- 🎨 **Design Token Integration**: Uses semantic tokens for consistent styling
- 🔍 **Visual Regression Testing**: Automatically tested with Chromatic
- ♿ **Accessibility Compliance**: WCAG 2.1 AA compliant with automated validation
- 🤖 **AI Code Generation**: Generated from Figma designs via MCP server
- ✅ **HITL Validation**: Human-approved through our approval workflow

## Design System Context
This component is part of our bi-directional sync system between Figma and code.
Changes to the Figma component automatically generate code updates, while
code changes are reflected back to the design library.
        `
      }
    }
  },
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['primary', 'secondary', 'ghost'],
      description: 'Button visual variant'
    },
    size: {
      control: { type: 'select' },
      options: ['small', 'medium', 'large'],
      description: 'Button size'
    },
    disabled: {
      control: { type: 'boolean' },
      description: 'Whether the button is disabled'
    },
    loading: {
      control: { type: 'boolean' },
      description: 'Whether the button shows loading state'
    },
    children: {
      control: { type: 'text' },
      description: 'Button text content'
    },
    onClick: {
      action: 'clicked',
      description: 'Click event handler'
    }
  }
};

export default meta;
type Story = StoryObj<typeof meta>;

// ============================================================================
// Primary Stories - Core Component Variants
// ============================================================================

export const Primary: Story = {
  args: {
    variant: 'primary',
    children: 'Primary Button',
  },
  parameters: {
    docs: {
      description: {
        story: 'The primary button uses the interactive background token and is used for main call-to-action elements.'
      }
    }
  }
};

export const Secondary: Story = {
  args: {
    variant: 'secondary',
    children: 'Secondary Button',
  },
  parameters: {
    docs: {
      description: {
        story: 'The secondary button uses border styling and is used for secondary actions.'
      }
    }
  }
};

export const Ghost: Story = {
  args: {
    variant: 'ghost',
    children: 'Ghost Button',
  },
  parameters: {
    docs: {
      description: {
        story: 'The ghost button has minimal styling and is used for tertiary actions.'
      }
    }
  }
};

// ============================================================================
// Size Variants
// ============================================================================

export const Small: Story = {
  args: {
    variant: 'primary',
    size: 'small',
    children: 'Small Button',
  }
};

export const Medium: Story = {
  args: {
    variant: 'primary',
    size: 'medium',
    children: 'Medium Button',
  }
};

export const Large: Story = {
  args: {
    variant: 'primary',
    size: 'large',
    children: 'Large Button',
  }
};

// ============================================================================
// State Stories - Interactive States
// ============================================================================

export const Disabled: Story = {
  args: {
    variant: 'primary',
    disabled: true,
    children: 'Disabled Button',
  },
  parameters: {
    docs: {
      description: {
        story: 'Disabled state uses the disabled token values and removes interactivity.'
      }
    }
  }
};

export const Loading: Story = {
  args: {
    variant: 'primary',
    loading: true,
    children: 'Loading...',
  },
  parameters: {
    docs: {
      description: {
        story: 'Loading state shows a spinner and disables interaction while preserving layout.'
      }
    }
  }
};

// ============================================================================
// Accessibility Stories - Focus and Keyboard Navigation
// ============================================================================

export const WithFocus: Story = {
  args: {
    variant: 'primary',
    children: 'Focused Button',
  },
  parameters: {
    pseudo: { focus: true },
    docs: {
      description: {
        story: 'Focus state uses the focus shadow token and meets WCAG focus indicator requirements.'
      }
    }
  }
};

export const WithHover: Story = {
  args: {
    variant: 'primary',
    children: 'Hovered Button',
  },
  parameters: {
    pseudo: { hover: true },
    docs: {
      description: {
        story: 'Hover state uses the interactive-hover background token.'
      }
    }
  }
};

// ============================================================================
// Content Variations
// ============================================================================

export const WithIcon: Story = {
  args: {
    variant: 'primary',
    children: '🚀 Launch App',
  },
  parameters: {
    docs: {
      description: {
        story: 'Buttons can include icons alongside text content.'
      }
    }
  }
};

export const IconOnly: Story = {
  args: {
    variant: 'primary',
    children: '✨',
    'aria-label': 'Magic action',
  },
  parameters: {
    docs: {
      description: {
        story: 'Icon-only buttons require aria-label for accessibility.'
      }
    }
  }
};

export const LongText: Story = {
  args: {
    variant: 'primary',
    children: 'This is a very long button text that tests wrapping behavior',
  },
  parameters: {
    docs: {
      description: {
        story: 'Buttons handle long text content gracefully with proper text wrapping.'
      }
    }
  }
};

// ============================================================================
// Design System Integration Stories
// ============================================================================

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'All button variants displayed together for comparison and visual regression testing.'
      }
    }
  }
};

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
      <Button variant="primary" size="small">Small</Button>
      <Button variant="primary" size="medium">Medium</Button>
      <Button variant="primary" size="large">Large</Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'All button sizes displayed together for size consistency validation.'
      }
    }
  }
};

export const ResponsiveLayout: Story = {
  render: () => (
    <div style={{ width: '100%', maxWidth: '400px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <Button variant="primary" size="small">Action 1</Button>
        <Button variant="secondary" size="small">Action 2</Button>
      </div>
      <Button variant="primary" style={{ width: '100%' }}>Full Width Action</Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Responsive button layout demonstrating grid and full-width usage patterns.'
      }
    },
    viewport: {
      viewports: {
        mobile: { name: 'Mobile', styles: { width: '375px', height: '667px' } },
        tablet: { name: 'Tablet', styles: { width: '768px', height: '1024px' } },
        desktop: { name: 'Desktop', styles: { width: '1200px', height: '800px' } }
      }
    }
  }
};

// ============================================================================
// Validation and Testing Stories
// ============================================================================

export const VisualRegressionTest: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', padding: '24px' }}>
      {/* All combinations for comprehensive visual testing */}
      <Button variant="primary" size="small">Primary Small</Button>
      <Button variant="primary" size="medium">Primary Medium</Button>
      <Button variant="primary" size="large">Primary Large</Button>
      <Button variant="secondary" size="small">Secondary Small</Button>
      <Button variant="secondary" size="medium">Secondary Medium</Button>
      <Button variant="secondary" size="large">Secondary Large</Button>
      <Button variant="ghost" size="small">Ghost Small</Button>
      <Button variant="ghost" size="medium">Ghost Medium</Button>
      <Button variant="ghost" size="large">Ghost Large</Button>
      <Button variant="primary" disabled>Primary Disabled</Button>
      <Button variant="secondary" disabled>Secondary Disabled</Button>
      <Button variant="ghost" disabled>Ghost Disabled</Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Comprehensive visual regression test matrix covering all variant and size combinations.'
      }
    },
    chromatic: {
      // Force this story to be captured by Chromatic
      modes: {
        desktop: { viewport: 'desktop' },
        mobile: { viewport: 'mobile' }
      }
    }
  }
};

export const AccessibilityTest: Story = {
  args: {
    variant: 'primary',
    children: 'Accessibility Test Button',
  },
  parameters: {
    docs: {
      description: {
        story: 'This story is specifically designed for accessibility testing with automated tools.'
      }
    },
    a11y: {
      config: {
        rules: [
          {
            id: 'color-contrast',
            enabled: true
          },
          {
            id: 'keyboard',
            enabled: true
          },
          {
            id: 'focus-visible',
            enabled: true
          }
        ]
      }
    }
  }
};

// ============================================================================
// Performance Test Story
// ============================================================================

export const PerformanceTest: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '8px' }}>
      {/* Render many buttons to test performance */}
      {Array.from({ length: 100 }, (_, i) => (
        <Button 
          key={i} 
          variant={i % 3 === 0 ? 'primary' : i % 3 === 1 ? 'secondary' : 'ghost'}
          size="small"
        >
          {i + 1}
        </Button>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Performance test with 100 button instances to validate rendering efficiency.'
      }
    }
  }
};

// ============================================================================
// Figma Integration Story
// ============================================================================

export const FigmaSync: Story = {
  args: {
    variant: 'primary',
    children: 'Figma Synced',
  },
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/file/[FILE_ID]/Design-System?node-id=123%3A456',
      allowFullscreen: true
    },
    docs: {
      description: {
        story: `
This story demonstrates the bi-directional sync with Figma. The component design 
is automatically synchronized between this code implementation and the Figma design file.

**Integration Features:**
- 🔄 Auto-sync from Figma design changes
- 📏 Pixel-perfect accuracy validation  
- 🎨 Design token consistency checks
- 👥 Human approval workflow for breaking changes
        `
      }
    }
  }
};
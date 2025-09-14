import React from 'react';
import { Button } from './components';
import { tokens } from '../dist/tokens/ts/tokens';
import './App.css';

function App() {
  return (
    <div className="App" style={{ 
      fontFamily: tokens.typography['font-family'].primary,
      backgroundColor: tokens.color.background.primary,
      color: tokens.color.text.primary,
      minHeight: '100vh',
      padding: tokens.spacing.layout['container-padding']
    }}>
      <header style={{
        textAlign: 'center',
        marginBottom: tokens.spacing.layout['section-margin']
      }}>
        <h1 style={{
          fontFamily: tokens.typography.heading.h1.fontFamily,
          fontSize: tokens.typography.heading.h1.fontSize,
          fontWeight: tokens.typography.heading.h1.fontWeight,
          lineHeight: tokens.typography.heading.h1.lineHeight,
          color: tokens.color.text.primary,
          marginBottom: tokens.spacing.md
        }}>
          Sentient Design System
        </h1>
        <p style={{
          fontFamily: tokens.typography.body.primary.fontFamily,
          fontSize: tokens.typography.body.primary.fontSize,
          fontWeight: tokens.typography.body.primary.fontWeight,
          lineHeight: tokens.typography.body.primary.lineHeight,
          color: tokens.color.text.secondary,
          marginBottom: tokens.spacing.lg
        }}>
          AI-Orchestrated Bi-directional Figma-to-Code Synchronization
        </p>
      </header>
      
      <main style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: tokens.spacing.md
      }}>
        <section style={{
          backgroundColor: tokens.color.background.secondary,
          border: `${tokens.border.card.width} solid ${tokens.card.border}`,
          borderRadius: tokens.border.card.radius,
          padding: tokens.card.padding,
          marginBottom: tokens.spacing.lg,
          maxWidth: '600px'
        }}>
          <h2 style={{
            fontFamily: tokens.typography.heading.h2.fontFamily,
            fontSize: tokens.typography.heading.h2.fontSize,
            fontWeight: tokens.typography.heading.h2.fontWeight,
            lineHeight: tokens.typography.heading.h2.lineHeight,
            color: tokens.color.text.primary,
            marginBottom: tokens.spacing.sm
          }}>
            Design Token Showcase
          </h2>
          <p style={{
            fontFamily: tokens.typography.body.primary.fontFamily,
            fontSize: tokens.typography.body.primary.fontSize,
            fontWeight: tokens.typography.body.primary.fontWeight,
            lineHeight: tokens.typography.body.primary.lineHeight,
            color: tokens.color.text.secondary,
            marginBottom: tokens.spacing.md
          }}>
            This page demonstrates our W3C-compliant design tokens in action. 
            All colors, spacing, typography, and component styles are driven by our token system.
          </p>
        </section>
        
        <section style={{
          display: 'flex',
          gap: tokens.spacing.md,
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          <Button variant="primary" onClick={() => alert('Primary button clicked!')}>
            Primary Action
          </Button>
          
          <Button variant="secondary" onClick={() => alert('Secondary button clicked!')}>
            Secondary Action
          </Button>
          
          <Button variant="ghost" onClick={() => alert('Ghost button clicked!')}>
            Ghost Action
          </Button>
        </section>
        
        <section style={{
          marginTop: tokens.spacing.lg,
          textAlign: 'center'
        }}>
          <h3 style={{
            fontFamily: tokens.typography.heading.h3.fontFamily,
            fontSize: tokens.typography.heading.h3.fontSize,
            fontWeight: tokens.typography.heading.h3.fontWeight,
            lineHeight: tokens.typography.heading.h3.lineHeight,
            color: tokens.color.text.primary,
            marginBottom: tokens.spacing.sm
          }}>
            Token-Driven Components
          </h3>
          <p style={{
            fontFamily: tokens.typography.body.secondary.fontFamily,
            fontSize: tokens.typography.body.secondary.fontSize,
            fontWeight: tokens.typography.body.secondary.fontWeight,
            lineHeight: tokens.typography.body.secondary.lineHeight,
            color: tokens.color.text.tertiary
          }}>
            All components automatically inherit design decisions from our centralized token system.
          </p>
        </section>
      </main>
    </div>
  );
}

export default App;

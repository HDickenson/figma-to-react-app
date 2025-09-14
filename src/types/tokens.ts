/**
 * Design Token type definitions following W3C Design Tokens Community Group specification
 */

// Base Token Interface
export interface DesignToken {
  readonly value: TokenValue;
  readonly type: TokenType;
  readonly description?: string;
  readonly deprecated?: boolean;
  readonly alias?: string;
  readonly metadata?: TokenMetadata;
}

export type TokenValue = string | number | boolean | Color | Gradient | Shadow | Typography | Dimension;

export enum TokenType {
  COLOR = 'color',
  DIMENSION = 'dimension',
  FONT_FAMILY = 'fontFamily',
  FONT_WEIGHT = 'fontWeight',
  FONT_SIZE = 'fontSize',
  DURATION = 'duration',
  CUBIC_BEZIER = 'cubicBezier',
  NUMBER = 'number',
  SHADOW = 'shadow',
  GRADIENT = 'gradient',
  TYPOGRAPHY = 'typography',
  TRANSITION = 'transition',
  BORDER = 'border'
}

export interface TokenMetadata {
  readonly source?: string;
  readonly category?: string;
  readonly tags?: string[];
  readonly figmaVariableId?: string;
  readonly lastModified?: Date;
}

// Color Tokens
export interface Color {
  readonly r: number;
  readonly g: number; 
  readonly b: number;
  readonly a?: number;
}

export interface Gradient {
  readonly type: 'linear' | 'radial' | 'conic';
  readonly angle?: number;
  readonly stops: GradientStop[];
}

export interface GradientStop {
  readonly position: number;
  readonly color: Color;
}

// Typography Tokens
export interface Typography {
  readonly fontFamily: string | string[];
  readonly fontSize: Dimension;
  readonly fontWeight: FontWeight;
  readonly lineHeight?: Dimension | number;
  readonly letterSpacing?: Dimension;
  readonly fontStyle?: FontStyle;
  readonly textDecoration?: TextDecoration;
  readonly textTransform?: TextTransform;
}

export type FontWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;
export type FontStyle = 'normal' | 'italic' | 'oblique';
export type TextDecoration = 'none' | 'underline' | 'overline' | 'line-through';
export type TextTransform = 'none' | 'capitalize' | 'uppercase' | 'lowercase';

// Dimension Tokens
export type Dimension = string; // e.g., "16px", "1rem", "2em"

// Shadow Tokens
export interface Shadow {
  readonly offsetX: Dimension;
  readonly offsetY: Dimension;
  readonly blur: Dimension;
  readonly spread?: Dimension;
  readonly color: Color;
  readonly inset?: boolean;
}

// Token Collections
export interface TokenCollection {
  readonly $schema?: string;
  readonly $description?: string;
  readonly [key: string]: DesignToken | TokenCollection | string | undefined;
}

// Three-Tier Token Architecture
export interface PrimitiveTokens extends TokenCollection {
  readonly color: ColorPrimitiveTokens;
  readonly spacing: SpacingPrimitiveTokens;
  readonly typography: TypographyPrimitiveTokens;
  readonly border: BorderPrimitiveTokens;
  readonly shadow: ShadowPrimitiveTokens;
}

export interface SemanticTokens extends TokenCollection {
  readonly color: ColorSemanticTokens;
  readonly spacing: SpacingSemanticTokens;
  readonly typography: TypographySemanticTokens;
  readonly border: BorderSemanticTokens;
  readonly shadow: ShadowSemanticTokens;
}

export interface ComponentTokens extends TokenCollection {
  readonly button: ComponentButtonTokens;
  readonly input: ComponentInputTokens;
  readonly card: ComponentCardTokens;
  readonly modal: ComponentModalTokens;
}

// Color Token Categories
export interface ColorPrimitiveTokens {
  readonly blue: Record<string, DesignToken>; // 50, 100, 200, ..., 900
  readonly gray: Record<string, DesignToken>;
  readonly red: Record<string, DesignToken>;
  readonly green: Record<string, DesignToken>;
  readonly yellow: Record<string, DesignToken>;
  readonly purple: Record<string, DesignToken>;
  readonly white: DesignToken;
  readonly black: DesignToken;
}

export interface ColorSemanticTokens {
  readonly background: {
    readonly primary: DesignToken;
    readonly secondary: DesignToken;
    readonly tertiary: DesignToken;
    readonly interactive: DesignToken;
    readonly disabled: DesignToken;
    readonly error: DesignToken;
    readonly warning: DesignToken;
    readonly success: DesignToken;
  };
  readonly text: {
    readonly primary: DesignToken;
    readonly secondary: DesignToken;
    readonly tertiary: DesignToken;
    readonly interactive: DesignToken;
    readonly disabled: DesignToken;
    readonly error: DesignToken;
    readonly warning: DesignToken;
    readonly success: DesignToken;
  };
  readonly border: {
    readonly primary: DesignToken;
    readonly secondary: DesignToken;
    readonly interactive: DesignToken;
    readonly disabled: DesignToken;
    readonly error: DesignToken;
    readonly warning: DesignToken;
    readonly success: DesignToken;
  };
}

// Spacing Token Categories
export interface SpacingPrimitiveTokens {
  readonly xs: DesignToken;   // 4px
  readonly sm: DesignToken;   // 8px
  readonly md: DesignToken;   // 16px
  readonly lg: DesignToken;   // 24px
  readonly xl: DesignToken;   // 32px
  readonly '2xl': DesignToken; // 48px
  readonly '3xl': DesignToken; // 64px
}

export interface SpacingSemanticTokens {
  readonly component: {
    readonly padding: DesignToken;
    readonly margin: DesignToken;
    readonly gap: DesignToken;
  };
  readonly layout: {
    readonly containerPadding: DesignToken;
    readonly sectionMargin: DesignToken;
    readonly gridGap: DesignToken;
  };
}

// Typography Token Categories
export interface TypographyPrimitiveTokens {
  readonly fontFamily: {
    readonly primary: DesignToken;
    readonly secondary: DesignToken;
    readonly mono: DesignToken;
  };
  readonly fontWeight: {
    readonly regular: DesignToken; // 400
    readonly medium: DesignToken;  // 500
    readonly semibold: DesignToken; // 600
    readonly bold: DesignToken;    // 700
  };
  readonly fontSize: {
    readonly xs: DesignToken;   // 12px
    readonly sm: DesignToken;   // 14px
    readonly base: DesignToken; // 16px
    readonly lg: DesignToken;   // 18px
    readonly xl: DesignToken;   // 20px
    readonly '2xl': DesignToken; // 24px
    readonly '3xl': DesignToken; // 32px
  };
  readonly lineHeight: {
    readonly tight: DesignToken;  // 1.25
    readonly normal: DesignToken; // 1.5
    readonly relaxed: DesignToken; // 1.75
  };
}

export interface TypographySemanticTokens {
  readonly heading: {
    readonly h1: DesignToken;
    readonly h2: DesignToken;
    readonly h3: DesignToken;
    readonly h4: DesignToken;
  };
  readonly body: {
    readonly primary: DesignToken;
    readonly secondary: DesignToken;
    readonly small: DesignToken;
  };
  readonly code: {
    readonly inline: DesignToken;
    readonly block: DesignToken;
  };
}

// Border Token Categories
export interface BorderPrimitiveTokens {
  readonly width: {
    readonly thin: DesignToken;   // 1px
    readonly medium: DesignToken; // 2px
    readonly thick: DesignToken;  // 4px
  };
  readonly radius: {
    readonly none: DesignToken;   // 0
    readonly sm: DesignToken;     // 2px
    readonly md: DesignToken;     // 4px
    readonly lg: DesignToken;     // 8px
    readonly xl: DesignToken;     // 16px
    readonly full: DesignToken;   // 9999px
  };
}

export interface BorderSemanticTokens {
  readonly interactive: {
    readonly width: DesignToken;
    readonly radius: DesignToken;
  };
  readonly card: {
    readonly width: DesignToken;
    readonly radius: DesignToken;
  };
}

// Shadow Token Categories
export interface ShadowPrimitiveTokens {
  readonly sm: DesignToken;
  readonly md: DesignToken;
  readonly lg: DesignToken;
  readonly xl: DesignToken;
  readonly '2xl': DesignToken;
}

export interface ShadowSemanticTokens {
  readonly elevation: {
    readonly low: DesignToken;
    readonly medium: DesignToken;
    readonly high: DesignToken;
  };
  readonly focus: DesignToken;
  readonly error: DesignToken;
}

// Component-Specific Tokens
export interface ComponentButtonTokens {
  readonly primary: {
    readonly background: DesignToken;
    readonly backgroundHover: DesignToken;
    readonly backgroundActive: DesignToken;
    readonly backgroundDisabled: DesignToken;
    readonly text: DesignToken;
    readonly textDisabled: DesignToken;
    readonly border: DesignToken;
    readonly borderRadius: DesignToken;
    readonly padding: DesignToken;
    readonly fontSize: DesignToken;
    readonly fontWeight: DesignToken;
    readonly shadow: DesignToken;
  };
  readonly secondary: {
    readonly background: DesignToken;
    readonly backgroundHover: DesignToken;
    readonly backgroundActive: DesignToken;
    readonly backgroundDisabled: DesignToken;
    readonly text: DesignToken;
    readonly textDisabled: DesignToken;
    readonly border: DesignToken;
    readonly borderRadius: DesignToken;
    readonly padding: DesignToken;
    readonly fontSize: DesignToken;
    readonly fontWeight: DesignToken;
    readonly shadow: DesignToken;
  };
}

export interface ComponentInputTokens {
  readonly background: DesignToken;
  readonly backgroundFocus: DesignToken;
  readonly backgroundDisabled: DesignToken;
  readonly text: DesignToken;
  readonly textPlaceholder: DesignToken;
  readonly textDisabled: DesignToken;
  readonly border: DesignToken;
  readonly borderFocus: DesignToken;
  readonly borderError: DesignToken;
  readonly borderRadius: DesignToken;
  readonly padding: DesignToken;
  readonly fontSize: DesignToken;
  readonly shadow: DesignToken;
  readonly shadowFocus: DesignToken;
}

export interface ComponentCardTokens {
  readonly background: DesignToken;
  readonly border: DesignToken;
  readonly borderRadius: DesignToken;
  readonly padding: DesignToken;
  readonly shadow: DesignToken;
}

export interface ComponentModalTokens {
  readonly background: DesignToken;
  readonly backdrop: DesignToken;
  readonly border: DesignToken;
  readonly borderRadius: DesignToken;
  readonly padding: DesignToken;
  readonly shadow: DesignToken;
}

// Token Transformation
export interface TokenTransformationConfig {
  readonly source: string[];
  readonly platforms: Record<string, PlatformConfig>;
}

export interface PlatformConfig {
  readonly transformGroup: string;
  readonly buildPath: string;
  readonly files: FileConfig[];
}

export interface FileConfig {
  readonly destination: string;
  readonly format: OutputFormat;
  readonly filter?: TokenFilter;
}

export type OutputFormat = 
  | 'css/variables'
  | 'scss/variables' 
  | 'javascript/es6'
  | 'typescript/es6-declarations'
  | 'android/resources'
  | 'ios/swift.enum'
  | 'json/flat';

export interface TokenFilter {
  readonly attributes?: Record<string, string>;
  readonly matcher?: (token: DesignToken) => boolean;
}

// Token Usage and Analysis
export interface TokenUsageReport {
  readonly totalTokens: number;
  readonly usedTokens: number;
  readonly unusedTokens: TokenReference[];
  readonly duplicateValues: TokenDuplicate[];
  readonly brokenReferences: TokenReference[];
}

export interface TokenReference {
  readonly path: string;
  readonly token: DesignToken;
  readonly usageCount: number;
  readonly locations: TokenUsageLocation[];
}

export interface TokenUsageLocation {
  readonly file: string;
  readonly line: number;
  readonly column: number;
  readonly context: string;
}

export interface TokenDuplicate {
  readonly value: TokenValue;
  readonly tokens: TokenReference[];
}

// Token Validation
export interface TokenValidationResult {
  readonly valid: boolean;
  readonly errors: TokenValidationError[];
  readonly warnings: TokenValidationWarning[];
}

export interface TokenValidationError {
  readonly path: string;
  readonly message: string;
  readonly rule: string;
  readonly severity: 'error' | 'warning' | 'info';
}

export interface TokenValidationWarning extends TokenValidationError {
  readonly suggestion?: string;
}

// Contrast and Accessibility
export interface ContrastResult {
  readonly foreground: Color;
  readonly background: Color;
  readonly ratio: number;
  readonly level: 'AAA' | 'AA' | 'FAIL';
  readonly passes: {
    readonly normalText: boolean;
    readonly largeText: boolean;
    readonly uiComponent: boolean;
  };
}
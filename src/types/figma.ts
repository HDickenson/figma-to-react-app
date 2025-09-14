/**
 * Figma API and MCP Server type definitions
 */

// Figma Node Types
export interface FigmaNode {
  readonly id: string;
  readonly type: FigmaNodeType;
  readonly name: string;
  readonly visible?: boolean;
  readonly locked?: boolean;
  readonly children?: FigmaNode[];
  readonly absoluteBoundingBox?: Rectangle;
  readonly constraints?: LayoutConstraint;
  readonly fills?: Paint[];
  readonly strokes?: Paint[];
  readonly strokeWeight?: number;
  readonly effects?: Effect[];
  readonly characters?: string;
  readonly style?: TypeStyle;
  readonly componentPropertyDefinitions?: Record<string, ComponentPropertyDefinition>;
  readonly componentProperties?: Record<string, ComponentProperty>;
}

export type FigmaNodeType =
  | 'DOCUMENT'
  | 'CANVAS' 
  | 'FRAME'
  | 'GROUP'
  | 'VECTOR'
  | 'BOOLEAN_OPERATION'
  | 'STAR'
  | 'LINE'
  | 'ELLIPSE'
  | 'REGULAR_POLYGON'
  | 'RECTANGLE'
  | 'TEXT'
  | 'SLICE'
  | 'COMPONENT'
  | 'COMPONENT_SET'
  | 'INSTANCE'
  | 'STICKY'
  | 'CONNECTOR';

export interface Rectangle {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface LayoutConstraint {
  readonly vertical: 'TOP' | 'BOTTOM' | 'CENTER' | 'TOP_BOTTOM' | 'SCALE';
  readonly horizontal: 'LEFT' | 'RIGHT' | 'CENTER' | 'LEFT_RIGHT' | 'SCALE';
}

export interface Paint {
  readonly type: 'SOLID' | 'GRADIENT_LINEAR' | 'GRADIENT_RADIAL' | 'GRADIENT_ANGULAR' | 'GRADIENT_DIAMOND' | 'IMAGE';
  readonly visible?: boolean;
  readonly opacity?: number;
  readonly color?: Color;
  readonly gradientHandlePositions?: Vector[];
  readonly gradientStops?: ColorStop[];
}

export interface Color {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

export interface Vector {
  readonly x: number;
  readonly y: number;
}

export interface ColorStop {
  readonly position: number;
  readonly color: Color;
}

export interface Effect {
  readonly type: 'INNER_SHADOW' | 'DROP_SHADOW' | 'LAYER_BLUR' | 'BACKGROUND_BLUR';
  readonly visible?: boolean;
  readonly radius: number;
  readonly color?: Color;
  readonly offset?: Vector;
}

export interface TypeStyle {
  readonly fontFamily: string;
  readonly fontPostScriptName?: string;
  readonly fontWeight: number;
  readonly fontSize: number;
  readonly lineHeightPx?: number;
  readonly letterSpacing?: number;
  readonly textAlignHorizontal?: 'LEFT' | 'RIGHT' | 'CENTER' | 'JUSTIFIED';
  readonly textAlignVertical?: 'TOP' | 'CENTER' | 'BOTTOM';
}

export interface ComponentPropertyDefinition {
  readonly type: 'BOOLEAN' | 'TEXT' | 'INSTANCE_SWAP' | 'VARIANT';
  readonly defaultValue: boolean | string;
  readonly variantOptions?: string[];
}

export interface ComponentProperty {
  readonly type: 'BOOLEAN' | 'TEXT' | 'INSTANCE_SWAP' | 'VARIANT';
  readonly value: boolean | string;
}

// Figma Variable Types
export interface FigmaVariable {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly remote: boolean;
  readonly key: string;
  readonly variableCollectionId: string;
  readonly resolvedType: VariableResolvedDataType;
  readonly valuesByMode: Record<string, VariableValue>;
  readonly scopes: VariableScope[];
}

export type VariableResolvedDataType = 'BOOLEAN' | 'COLOR' | 'FLOAT' | 'STRING';

export type VariableValue = boolean | string | number | Color | VariableAlias;

export interface VariableAlias {
  readonly type: 'VARIABLE_ALIAS';
  readonly id: string;
}

export type VariableScope = 
  | 'ALL_SCOPES'
  | 'TEXT_CONTENT' 
  | 'WIDTH_HEIGHT'
  | 'GAP'
  | 'ALL_FILLS'
  | 'FRAME_FILL'
  | 'SHAPE_FILL'
  | 'TEXT_FILL'
  | 'STROKE_COLOR'
  | 'EFFECT_COLOR'
  | 'CORNER_RADIUS'
  | 'STROKE_WEIGHT'
  | 'OPACITY';

export interface VariableCollection {
  readonly id: string;
  readonly name: string;
  readonly remote: boolean;
  readonly key: string;
  readonly modes: VariableCollectionMode[];
  readonly defaultModeId: string;
  readonly hiddenFromPublishing: boolean;
}

export interface VariableCollectionMode {
  readonly modeId: string;
  readonly name: string;
}

// MCP Server Types
export interface McpServerTools {
  get_code(params: GetCodeParams): Promise<CodeResponse>;
  get_variable_defs(params: GetVariableParams): Promise<VariableResponse>;
  get_metadata(params: MetadataParams): Promise<MetadataResponse>;
  get_screenshot(params: ScreenshotParams): Promise<ScreenshotResponse>;
}

export interface GetCodeParams {
  readonly nodeId?: string;
  readonly dirForAssetWrites: string;
  readonly forceCode?: boolean;
  readonly clientFrameworks: string;
  readonly clientLanguages: string;
}

export interface CodeResponse {
  readonly code: string;
  readonly framework: string;
  readonly language: string;
  readonly assets: Asset[];
  readonly dependencies: string[];
  readonly metadata: CodeMetadata;
}

export interface Asset {
  readonly name: string;
  readonly type: 'IMAGE' | 'VECTOR' | 'VIDEO';
  readonly path: string;
  readonly url?: string;
}

export interface CodeMetadata {
  readonly componentName: string;
  readonly componentType: string;
  readonly tokensUsed: string[];
  readonly accessibility: AccessibilityMetadata;
  readonly responsive: ResponsiveMetadata;
}

export interface AccessibilityMetadata {
  readonly role?: string;
  readonly ariaLabel?: string;
  readonly ariaDescribedBy?: string;
  readonly tabIndex?: number;
  readonly hasKeyboardSupport: boolean;
  readonly contrastRatio?: number;
}

export interface ResponsiveMetadata {
  readonly breakpoints: string[];
  readonly flexDirection?: 'row' | 'column';
  readonly justifyContent?: string;
  readonly alignItems?: string;
  readonly gap?: string;
}

export interface GetVariableParams {
  readonly nodeId?: string;
  readonly includeAliases?: boolean;
}

export interface VariableResponse {
  readonly variables: Record<string, FigmaVariable>;
  readonly collections: Record<string, VariableCollection>;
}

export interface MetadataParams {
  readonly nodeId?: string;
  readonly includeChildren?: boolean;
}

export interface MetadataResponse {
  readonly nodes: FigmaNodeMetadata[];
  readonly fileMetadata: FileMetadata;
}

export interface FigmaNodeMetadata {
  readonly id: string;
  readonly name: string;
  readonly type: FigmaNodeType;
  readonly componentInfo?: ComponentInfo;
  readonly variantInfo?: VariantInfo;
  readonly parentId?: string;
  readonly childrenIds: string[];
}

export interface ComponentInfo {
  readonly key: string;
  readonly name: string;
  readonly description?: string;
  readonly remote: boolean;
  readonly componentSetId?: string;
}

export interface VariantInfo {
  readonly properties: Record<string, string>;
  readonly componentSetId: string;
}

export interface FileMetadata {
  readonly name: string;
  readonly key: string;
  readonly lastModified: string;
  readonly thumbnailUrl?: string;
  readonly version: string;
}

export interface ScreenshotParams {
  readonly nodeId?: string;
  readonly scale?: number;
  readonly format?: 'PNG' | 'JPG' | 'SVG';
}

export interface ScreenshotResponse {
  readonly url: string;
  readonly width: number;
  readonly height: number;
  readonly format: string;
}
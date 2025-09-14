/**
 * Style Dictionary configuration for design token transformation
 * Transforms W3C Design Tokens into platform-specific formats
 */

const StyleDictionary = require('style-dictionary');
const path = require('path');

// Custom transforms
StyleDictionary.registerTransform({
  name: 'size/px',
  type: 'value',
  matcher: function(token) {
    return token.type === 'dimension' && typeof token.value === 'string' && token.value.includes('px');
  },
  transformer: function(token) {
    return parseFloat(token.value) + 'px';
  }
});

StyleDictionary.registerTransform({
  name: 'color/css',
  type: 'value',
  matcher: function(token) {
    return token.type === 'color';
  },
  transformer: function(token) {
    if (typeof token.value === 'string' && token.value.startsWith('#')) {
      return token.value;
    }
    if (typeof token.value === 'object' && token.value.r !== undefined) {
      const { r, g, b, a = 1 } = token.value;
      if (a < 1) {
        return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a})`;
      }
      return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
    }
    return token.value;
  }
});

StyleDictionary.registerTransform({
  name: 'name/cti/kebab',
  type: 'name',
  transformer: function(token) {
    return token.path
      .join('-')
      .replace(/([A-Z])/g, '-$1')
      .replace(/^-/, '')
      .toLowerCase();
  }
});

// Custom formats
StyleDictionary.registerFormat({
  name: 'css/variables',
  formatter: function({ dictionary, options }) {
    const { selector = ':root' } = options;
    const tokens = dictionary.allTokens;
    
    const tokenDeclarations = tokens
      .map(token => `  --${token.name}: ${token.value};`)
      .join('\n');
    
    return `${selector} {\n${tokenDeclarations}\n}`;
  }
});

StyleDictionary.registerFormat({
  name: 'typescript/es6-declarations',
  formatter: function({ dictionary }) {
    const tokens = dictionary.allTokens;
    
    const tokenObject = tokens.reduce((acc, token) => {
      const path = token.path;
      let current = acc;
      
      for (let i = 0; i < path.length - 1; i++) {
        const key = path[i];
        if (!current[key]) {
          current[key] = {};
        }
        current = current[key];
      }
      
      current[path[path.length - 1]] = token.value;
      return acc;
    }, {});
    
    const typeDefinitions = tokens
      .map(token => `  | '${token.path.join('.')}'`)
      .join('\n');
    
    return `export const tokens = ${JSON.stringify(tokenObject, null, 2)} as const;

export type TokenPath = \n${typeDefinitions};

export function getTokenValue(path: TokenPath): string {
  const pathArray = path.split('.');
  let current: any = tokens;
  
  for (const segment of pathArray) {
    current = current[segment];
    if (current === undefined) {
      throw new Error(\`Token path '\${path}' not found\`);
    }
  }
  
  return current;
}`;
  }
});

// Configuration
module.exports = {
  source: ['tokens/**/*.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      transforms: ['attribute/cti', 'name/cti/kebab', 'time/seconds', 'content/icon', 'size/px', 'color/css'],
      buildPath: 'dist/tokens/css/',
      files: [
        {
          destination: 'variables.css',
          format: 'css/variables',
          options: {
            selector: ':root',
            showFileHeader: true
          }
        }
      ]
    },
    scss: {
      transformGroup: 'scss',
      transforms: ['attribute/cti', 'name/cti/kebab', 'time/seconds', 'content/icon', 'size/px', 'color/css'],
      buildPath: 'dist/tokens/scss/',
      files: [
        {
          destination: '_variables.scss',
          format: 'scss/variables',
          options: {
            showFileHeader: true
          }
        }
      ]
    },
    js: {
      transformGroup: 'js',
      transforms: ['attribute/cti', 'name/cti/camel', 'size/px', 'color/css'],
      buildPath: 'dist/tokens/js/',
      files: [
        {
          destination: 'tokens.js',
          format: 'javascript/es6',
          options: {
            showFileHeader: true
          }
        }
      ]
    },
    ts: {
      transformGroup: 'js',
      transforms: ['attribute/cti', 'name/cti/camel', 'size/px', 'color/css'],
      buildPath: 'dist/tokens/ts/',
      files: [
        {
          destination: 'tokens.ts',
          format: 'typescript/es6-declarations',
          options: {
            showFileHeader: true
          }
        }
      ]
    },
    json: {
      transformGroup: 'js',
      transforms: ['attribute/cti', 'name/cti/camel', 'size/px', 'color/css'],
      buildPath: 'dist/tokens/json/',
      files: [
        {
          destination: 'tokens.json',
          format: 'json/flat',
          options: {
            showFileHeader: true
          }
        }
      ]
    }
  }
};
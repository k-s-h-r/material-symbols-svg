import fs from 'node:fs';
import path from 'node:path';
import { dirnameFromImportMeta } from '../utils/module-path.ts';

// --- 定数 ---
export const WEIGHTS = [100, 200, 300, 400, 500, 600, 700] as const;
const SCRIPT_DIR = dirnameFromImportMeta(import.meta.url);
const SVG_PACKAGE_DIR = path.join(SCRIPT_DIR, '../../node_modules/@material-symbols');
export type IconWeight = (typeof WEIGHTS)[number];

type WeightPathMap = Record<IconWeight, string | undefined>;

export type IconPathsResult = {
  regular: WeightPathMap;
  filled: WeightPathMap;
  previews: {
    regular: WeightPathMap;
    filled: WeightPathMap;
  };
  hasFilledVariant: boolean;
  hasActualFilledFile: boolean;
  name?: string;
  removed?: boolean;
  removedVersion?: string;
};

type IconMetadata = {
  name: string;
  componentName: string;
  style: string;
  category: string;
  weights: readonly IconWeight[];
};

/**
 * Convert kebab-case to PascalCase and ensure valid JavaScript identifier
 */
export function toPascalCase(str: string): string {
  let result = str
    .split(/[-_]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
  
  // If the name starts with a number, prefix with 'Icon'
  if (/^\d/.test(result)) {
    result = 'Icon' + result;
  }
  
  return result;
}

function svgPreviewUrl(svgContents: string): string {
  const svg = svgContents
    .replace('<svg', '<svg style="background:white"')
    .replace('width="48"', 'width="24"')
    .replace('height="48"', 'height="24"')
    .replace('fill="currentColor"', 'fill="#000"')
    .trim()
    .replace(/"/g, "'")
    .replace(/(?<=\d) +(?=[-.\d])/g, ',');

  const encoded = encodeURI(svg).replace(/[#()*]/g, (char: string) =>
    '%' + char.charCodeAt(0).toString(16).toUpperCase(),
  );
  return `data:image/svg+xml,${encoded}`;
}

function readSvg(file: string): string | undefined {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (error) {
    const { code } = error as NodeJS.ErrnoException;
    if (code !== 'ENOENT' && code !== 'ENOTDIR') {
      throw error;
    }
  }
}

/**
 * Get icon paths and metadata for all weights
 */
export function getIconPaths(iconName: string, style: string): IconPathsResult {
  const paths: { regular: WeightPathMap; filled: WeightPathMap } = {
    regular: {} as WeightPathMap,
    filled: {} as WeightPathMap,
  };
  const previews: { regular: WeightPathMap; filled: WeightPathMap } = {
    regular: {} as WeightPathMap,
    filled: {} as WeightPathMap,
  };
  let hasFilledVariant = false;
  let hasActualFilledFile = false;
  const regularFile = `${iconName}.svg`;
  const filledFile = `${iconName}-fill.svg`;

  for (const weight of WEIGHTS) {
    const basePath = path.join(SVG_PACKAGE_DIR, `svg-${weight}`, style);
    const regularSvg = readSvg(path.join(basePath, regularFile));
    const filledSvg = readSvg(path.join(basePath, filledFile));

    if (regularSvg !== undefined) {
      paths.regular[weight] = regularSvg.match(/ d="(.*?)"/)?.[1];
      previews.regular[weight] = svgPreviewUrl(regularSvg);
    }

    if (filledSvg !== undefined) {
      paths.filled[weight] = filledSvg.match(/ d="(.*?)"/)?.[1];
      previews.filled[weight] = svgPreviewUrl(filledSvg);
      hasFilledVariant = true;
      hasActualFilledFile = true;
    } else {
      // Always create filled data (fallback to regular for individual package files)
      paths.filled[weight] = paths.regular[weight];
      previews.filled[weight] = previews.regular[weight];
      hasFilledVariant = true; // Material Symbols conceptually always has fill variants
    }
  }
  return { ...paths, previews, hasFilledVariant, hasActualFilledFile, name: iconName };
}

export function createEmptyIconPaths(iconName: string, removedVersion?: string): IconPathsResult {
  const regular = {} as WeightPathMap;
  const filled = {} as WeightPathMap;
  const regularPreviews = {} as WeightPathMap;
  const filledPreviews = {} as WeightPathMap;

  for (const weight of WEIGHTS) {
    regular[weight] = '';
    filled[weight] = '';
    regularPreviews[weight] = '';
    filledPreviews[weight] = '';
  }

  return {
    regular,
    filled,
    previews: {
      regular: regularPreviews,
      filled: filledPreviews,
    },
    hasFilledVariant: true,
    hasActualFilledFile: false,
    name: iconName,
    removed: true,
    removedVersion,
  };
}

/**
 * Check if regular and filled paths are identical
 */
export function arePathsIdentical(paths: IconPathsResult): boolean {
  for (const weight of WEIGHTS) {
    if (paths.regular[weight] !== paths.filled[weight]) {
      return false;
    }
  }
  return true;
}

function removalNotice(version?: string): string {
  const release = version ? ` in v${version}` : '';
  return `Removed from Material Symbols${release}. This icon renders empty. Please use another icon.`;
}

function generateRemovalWarning(componentName: string, version: string | undefined, createIconPath: string): string {
  const message = `[material-symbols-svg] ${componentName}: ${removalNotice(version)}`;
  return `import { warnedRemovedIcons, withRemovalWarning } from '${createIconPath}';

declare const process: { env: { NODE_ENV?: string } };

function warnOnce(): void {
  if (warnedRemovedIcons.has('${componentName}')) return;
  warnedRemovedIcons.add('${componentName}');
  console.warn(${JSON.stringify(message)});
}

function getIconFactory(): typeof createMaterialIcon {
  try {
    if (process.env.NODE_ENV === 'development') {
      return (name, path) => withRemovalWarning(createMaterialIcon(name, path), warnOnce);
    }
  } catch {
    // Native browser modules may have no process global.
  }
  return createMaterialIcon;
}

const createRemovedIcon = /*#__PURE__*/ getIconFactory();

`;
}

function generateIconJSDoc(paths: IconPathsResult, preview: string | undefined): string {
  if (!paths.removed) {
    return preview ? ` * @preview ![img](${preview})\n` : '';
  }

  return ` * @deprecated ${removalNotice(paths.removedVersion)}
 * @removed
`;
}

/**
 * Generate common metadata for an icon
 */
function generateIconMetadata(iconName: string, style: string): IconMetadata {
  const componentName = toPascalCase(iconName);
  
  return {
    name: iconName,
    componentName: componentName,
    style: style,
    category: iconName.includes('arrow') ? 'navigation' : 
              iconName.includes('home') ? 'places' : 
              iconName.includes('person') || iconName.includes('account') ? 'social' : 'action',
    weights: WEIGHTS
  };
}

export function generateIconBody(
  iconName: string,
  style: string,
  paths: IconPathsResult,
  isIdentical: boolean,
  createIconPath: string,
): string {
  const componentName = toPascalCase(iconName);
  const warning = paths.removed ? generateRemovalWarning(componentName, paths.removedVersion, createIconPath) : '';
  const factory = paths.removed ? 'createRemovedIcon' : 'createMaterialIcon';
  const metadata = generateIconMetadata(paths.name || componentName.toLowerCase(), style);
  const styleLabel = style.charAt(0).toUpperCase() + style.slice(1);
  const sharedWeights = WEIGHTS.filter(weight => paths.regular[weight] === paths.filled[weight]);
  const sharedPaths = sharedWeights.map(weight =>
    `const pathW${weight} = ${JSON.stringify(paths.regular[weight])};`
  );

  function variantExports(variant: 'regular' | 'filled'): string {
    const filled = variant === 'filled';
    const name = filled ? `${componentName}Fill` : componentName;
    const previews = paths.previews[isIdentical ? 'regular' : variant];

    return WEIGHTS.map(weight => {
      const path = sharedWeights.includes(weight)
        ? `pathW${weight}`
        : JSON.stringify(paths[variant][weight]);

      return `/**
 * ${name} (Weight: ${weight}) - ${styleLabel} style${filled ? ' (Filled)' : ''}
${generateIconJSDoc(paths, previews[weight])} */
export const ${name}W${weight} = /*#__PURE__*/ ${factory}('${iconName}', ${path});`;
    }).join('\n\n');
  }

  return `${warning}const metadata = ${JSON.stringify({
    ...metadata,
    hasFilledVariant: paths.hasFilledVariant,
    ...(paths.removed ? { removed: true } : {})
  }, null, 2)};
${sharedPaths.join('\n')}

${variantExports('regular')}

${variantExports('filled')}

export { ${componentName}W400 as ${componentName}, ${componentName}FillW400 as ${componentName}Fill };
export const ${componentName}Metadata = metadata;
`;
}

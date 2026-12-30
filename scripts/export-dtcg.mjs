// Exports resolved DTCG 2025.10 documents without changing the web token format.
function color(value) {
  if (!/^#[a-f\d]{6}([a-f\d]{2})?$/i.test(value)) throw new Error(`Invalid sRGB color: ${value}`);
  const [red, green, blue, alpha] = value
    .slice(1)
    .match(/../g)
    .map((part) => parseInt(part, 16) / 255);
  return {
    colorSpace: 'srgb',
    components: [red, green, blue],
    ...(alpha === undefined ? {} : { alpha }),
    hex: value.slice(0, 7),
  };
}

function measurement(value, units) {
  const match = /^(-?(?:\d+(?:\.\d+)?|\.\d+))([a-z]+)$/.exec(value);
  if (!match || !units.includes(match[2])) throw new Error(`Invalid measurement: ${value}`);
  return { value: Number(match[1]), unit: match[2] };
}

const dimension = (value) => measurement(value, ['px', 'rem']);

function convert(token) {
  const value = token.$value;
  switch (token.$type) {
    case 'color':
      return color(value);
    case 'dimension':
      return dimension(
        value.startsWith('clamp(') ? value.slice(value.lastIndexOf(', ') + 2, -1) : value,
      );
    case 'duration':
      return measurement(value, ['ms', 's']);
    case 'cubicBezier': {
      const match = /^cubic-bezier\(([^)]+)\)$/.exec(value);
      const points = match?.[1].split(',').map(Number);
      if (
        points?.length !== 4 ||
        points.some((point) => !Number.isFinite(point)) ||
        [points[0], points[2]].some((point) => point < 0 || point > 1)
      ) {
        throw new Error(`Invalid cubic Bézier: ${value}`);
      }
      return points;
    }
    case 'fontFamily':
      return value.split(',').map((family) => family.trim().replace(/^(['"])(.*)\1$/, '$2'));
    case 'number':
      if (typeof value === 'string' && /^-?(?:\d+\.?\d*|\.\d+)em$/.test(value)) {
        return Number(value.slice(0, -2));
      }
      if (!Number.isFinite(value)) throw new Error(`Invalid number: ${value}`);
      return value;
    case 'fontWeight':
      if (!Number.isFinite(value) || value < 1 || value > 1000)
        throw new Error(`Invalid font weight: ${value}`);
      return value;
    case 'strokeStyle':
      if (
        !['solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'outset', 'inset'].includes(
          value,
        )
      ) {
        throw new Error(`Invalid stroke style: ${value}`);
      }
      return value;
    case 'shadow': {
      const [x, y, blur, spread, hex] = value.split(/\s+/);
      return {
        color: color(hex),
        offsetX: dimension(x),
        offsetY: dimension(y),
        blur: dimension(blur),
        spread: dimension(spread),
      };
    }
    default:
      throw new Error(`Unsupported DTCG value type: ${token.$type}`);
  }
}

export function exportDtcg(tokens) {
  const document = {};
  for (const token of tokens) {
    const group = token.path.slice(0, -1).reduce((parent, name) => (parent[name] ??= {}), document);
    try {
      const value = convert(token);
      const leaf = {
        $type: token.$type,
        $value: value,
        ...(token.$description ? { $description: token.$description } : {}),
      };
      if (
        typeof token.$value === 'string' &&
        (token.$value.startsWith('clamp(') || typeof value === 'number')
      ) {
        leaf.$extensions = { 'com.lafronzt.web': { cssValue: token.$value } };
      }
      group[token.path.at(-1)] = leaf;
    } catch (error) {
      throw new Error(`Cannot export ${token.path.join('.')}: ${error.message}`, { cause: error });
    }
  }
  return document;
}

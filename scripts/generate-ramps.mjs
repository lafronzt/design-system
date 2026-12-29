// One-off authoring helper: derives tonal ramps from the brand primitives and writes
// tokens/primitive/color.json. The JSON is the source of truth; re-run only when
// changing anchors, then review the diff. Requires `culori`.
import { interpolate, formatHex, parse } from 'culori';
import { writeFileSync } from 'node:fs';

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const LIGHT_END = '#FBF8F2';
const DARK_END = '#151213';

const mix = (a, b, t) => formatHex(interpolate([parse(a), parse(b)], 'oklab')(t));

function ramp(
  anchorHex,
  anchorStep,
  { light = LIGHT_END, dark = DARK_END, lightMax = 0.9, darkMax = 0.82 } = {},
) {
  const idx = STEPS.indexOf(anchorStep);
  const out = {};
  STEPS.forEach((s, i) => {
    if (i === idx) out[s] = anchorHex.toUpperCase();
    else if (i < idx) out[s] = mix(anchorHex, light, lightMax * ((idx - i) / idx)).toUpperCase();
    else
      out[s] = mix(anchorHex, dark, darkMax * ((i - idx) / (STEPS.length - 1 - idx))).toUpperCase();
  });
  return out;
}

// Neutral: piecewise through the brand parchment / stone / carbon anchors.
function neutral() {
  const o = {};
  o[50] = '#FBF8F2';
  o[100] = '#F6F0E5'; // Parchment
  o[200] = mix('#F6F0E5', '#D9CCB8', 0.5).toUpperCase();
  o[300] = '#D9CCB8'; // Warm Stone
  const dk = (t) => mix('#D9CCB8', '#231F20', t).toUpperCase();
  o[400] = dk(0.3);
  o[500] = dk(0.5);
  o[600] = dk(0.68);
  o[700] = dk(0.8);
  o[800] = dk(0.9);
  o[900] = '#231F20'; // Carbon
  o[950] = '#151213';
  return o;
}

const families = {
  neutral: neutral(),
  fronz: ramp('#740000', 700), // La Fronz Red: canonical signature brand colour
  oxblood: ramp('#681F2D', 700),
  brass: ramp('#B58A4B', 500),
  olive: ramp('#4D573A', 700),
  petrol: ramp('#253C47', 800),
  walnut: ramp('#2F271F', 900),
  // Status + dataviz-only hues (derived, not brand primitives)
  success: ramp('#2E6B3F', 700),
  warning: ramp('#7A5200', 700),
  danger: ramp('#A3231F', 700),
  info: ramp('#1F5E7A', 700),
  plum: ramp('#6B3B63', 700),
  terracotta: ramp('#B2542D', 600),
};

const doc = {
  $description:
    'Primitive color ramps. Brand anchors are exact; all other steps derive via OKLab mixing (scripts/generate-ramps.mjs).',
  color: Object.fromEntries(
    Object.entries(families).map(([name, steps]) => [
      name,
      {
        $type: 'color',
        ...Object.fromEntries(Object.entries(steps).map(([k, v]) => [k, { $value: v }])),
      },
    ]),
  ),
};
writeFileSync('tokens/primitive/color.json', JSON.stringify(doc, null, 2) + '\n');
console.log('wrote tokens/primitive/color.json');

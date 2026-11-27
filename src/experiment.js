export const FLAG = 'signup_form_length';
export const CONVERSION = 'signup_completed';
export const VARIANTS = {
  control: { name: 'Original', fields: 6, label: 'Six-field form' },
  short: { name: 'Simplified', fields: 3, label: 'Three-field form' },
};
// Preview assignment only. Live assignment must always come from Flagsmith.
export function previewVariant(identity) {
  let hash = 2166136261;
  for (const character of identity) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return (hash >>> 0) % 2 === 0 ? 'control' : 'short';
}
export function resolveVariant(flag) {
  if (!flag?.enabled) throw new Error('The signup experiment flag is disabled or missing.');
  if (flag.variant === 'short' || flag.value === 'short') return 'short';
  if (flag.variant === 'control' || flag.value === 'control') return 'control';
  throw new Error('Unknown experiment variant. Expected control or short.');
}
export function summarise(events) {
  const groups = Object.fromEntries(Object.keys(VARIANTS).map(key => [key, { exposures: new Set(), conversions: new Set() }]));
  for (const event of events) {
    const group = groups[event.variant];
    if (!group || !event.identity) continue;
    if (event.type === 'exposure') group.exposures.add(event.identity);
    if (event.type === 'conversion') group.conversions.add(event.identity);
  }
  return Object.fromEntries(Object.entries(groups).map(([key, group]) => {
    const exposed = group.exposures.size;
    const converted = [...group.conversions].filter(id => group.exposures.has(id)).length;
    return [key, { exposed, converted, rate: exposed ? converted / exposed : null }];
  }));
}
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => { state += 0x6D2B79F5; let x = state; x = Math.imul(x ^ x >>> 15, x | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}
export function syntheticEvents({ count = 500, seed = 42, controlRate = 0.36, shortRate = 0.48 } = {}) {
  const random = seededRandom(seed);
  const events = [];
  for (let i = 0; i < count; i++) {
    const identity = `synthetic-${seed}-${i}`;
    const variant = previewVariant(identity);
    events.push({ identity, variant, type: 'exposure', source: 'synthetic' });
    if (random() < (variant === 'short' ? shortRate : controlRate)) events.push({ identity, variant, type: 'conversion', source: 'synthetic' });
  }
  return events;
}

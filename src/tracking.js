import flagsmith from '@flagsmith/flagsmith';
import { FLAG, CONVERSION, previewVariant, resolveVariant } from './experiment.js';

export const configured = Boolean(import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_ID);
export const experimentUrl = import.meta.env.VITE_FLAGSMITH_EXPERIMENT_URL || '';
const ID_KEY = 'signuplab.identity.v1';
const EVENTS_KEY = `signuplab.events.v1.${import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_ID || 'preview'}`;
let currentIdentity;
let currentVariant;
let enrolled = false;
let clientReady = false;
export function identity() {
  if (!currentIdentity) {
    currentIdentity = localStorage.getItem(ID_KEY) || `visitor-${crypto.randomUUID()}`;
    localStorage.setItem(ID_KEY, currentIdentity);
  }
  return currentIdentity;
}
export function events() {
  try { const value = JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; }
}
function saveEvent(type, variant) {
  const saved = events();
  const id = identity();
  if (saved.some(event => event.type === type && event.identity === id && event.variant === variant)) return;
  saved.push({ type, variant, identity: id, source: configured ? 'flagsmith' : 'preview', at: new Date().toISOString() });
  localStorage.setItem(EVENTS_KEY, JSON.stringify(saved));
}
export async function assign(previewOverride) {
  const id = identity();
  if (!configured) { currentVariant = previewOverride || previewVariant(id); enrolled = false; return currentVariant; }
  if (!clientReady) {
    const options = {
      environmentID: import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_ID,
      identity: id, enableEvents: true,
      api: import.meta.env.VITE_FLAGSMITH_API_URL || 'https://edge.api.flagsmith.com/api/v1/',
    };
    if (import.meta.env.VITE_FLAGSMITH_EVENTS_URL) options.eventProcessorConfig = { eventsApiUrl: import.meta.env.VITE_FLAGSMITH_EVENTS_URL };
    await flagsmith.init(options);
    clientReady = true;
  }
  const flag = flagsmith.getAllFlags()[FLAG];
  currentVariant = resolveVariant(flag);
  enrolled = flag?.experiment?.inExperiment === true;
  return currentVariant;
}
export async function expose() {
  if (!currentVariant) throw new Error('No form has been assigned.');
  if (configured) {
    // Resolve only after the form is actually inserted into the document.
    if (enrolled) flagsmith.getExperimentFlag(FLAG);
    if (enrolled) saveEvent('exposure', currentVariant);
  } else saveEvent('exposure', currentVariant);
}
export async function convert() {
  if (!currentVariant) throw new Error('No form has been assigned.');
  if (configured && !enrolled) throw new Error('This visitor is not enrolled in a running experiment.');
  if (events().some(event => event.identity === identity() && event.type === 'conversion' && event.variant === currentVariant)) return;
  if (configured) {
    flagsmith.trackEvent(CONVERSION);
    await flagsmith.flushEvents();
  }
  saveEvent('conversion', currentVariant);
}
export function isEnrolled() { return enrolled; }
export function clearLocal() { localStorage.removeItem(EVENTS_KEY); }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && clientReady) flagsmith.flushEvents().catch(() => {});
});

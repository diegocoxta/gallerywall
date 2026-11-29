export function createId() {
  // randomUUID only exists in secure contexts; plain-http LAN testing on a phone would lack it.
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// Reference security test cases aligned with security_spec.md
// Verified against DRAFT_firestore.rules and firestore.rules
export const DIRTY_DOZEN_CASES = [
  { name: 'create with count != 1', path: 'site_stats/stars', op: 'create', payload: { count: 9999 } },
  { name: 'update jump +500', path: 'site_stats/stars', op: 'update', payload: { count: 500 } },
  { name: 'update negative count', path: 'site_stats/stars', op: 'update', payload: { count: -1 } },
  { name: 'non-integer count', path: 'site_stats/stars', op: 'update', payload: { count: 1.5 } },
  { name: 'forged client timestamp', path: 'site_stats/stars', op: 'update', payload: { count: 2, updatedAt: '2026-01-01T00:00:00Z' } },
  { name: 'shadow field injection', path: 'site_stats/stars', op: 'update', payload: { count: 2, isAdmin: true } },
  { name: 'missing updatedAt', path: 'site_stats/stars', op: 'update', payload: { count: 2 } },
  { name: 'invalid doc id other_doc', path: 'site_stats/other_doc', op: 'create', payload: { count: 1 } },
  { name: 'oversized doc id', path: `site_stats/${'a'.repeat(200)}`, op: 'get', payload: null },
  { name: 'list site_stats', path: 'site_stats', op: 'list', payload: null },
  { name: 'delete stars doc', path: 'site_stats/stars', op: 'delete', payload: null },
  { name: 'arbitrary collection write', path: 'users/hacker', op: 'create', payload: { role: 'admin' } },
] as const;

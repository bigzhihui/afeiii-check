import type { JobsState } from './types';

// A failed lookup belongs to its own card. Never hide successful or pending checks.
export function reportFailure(state: JobsState) {
  const entries = Object.values(state);
  if (!entries.length || entries.some((e) => e.state === 'success' || e.state === 'loading'))
    return;
  if (entries.length === 1) return { kind: 'check-error' as const, error: entries[0].error };
  if (entries.every((e) => e.state === 'skipped'))
    return { kind: 'blocked' as const, error: entries.find((e) => e.error)?.error };
  const dead = entries.filter((e) => e.state === 'error' || e.state === 'timed-out');
  if (dead.length / entries.length >= 0.9) return { kind: 'api-down' as const };
}

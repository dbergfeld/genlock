import { A } from './runtime.js';
import * as RD from '../readiness.js';

/** Readiness with GENLOCK's own plan/LED checks when the bundle can derive them. */
export function useReadiness(f) {
  let d = null;
  try { d = A().useDerived(); } catch {}
  return d?.production ?? RD.readiness(f);
}

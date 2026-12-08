import { dimIndex, type DimensionState, type Profile } from './model';

export type Interval = [number, number];

/** Sorted values of the selected discrete options. */
export function selectedValues(d: DimensionState): number[] {
  return d.options
    .filter((o) => o.selected)
    .map((o) => o.value)
    .sort((a, b) => a - b);
}

/**
 * The range a dimension covers, ignoring time.
 * Discrete answers use the hull of the selected values.
 * Returns null when the dimension has no answer.
 */
export function rangeOf(d: DimensionState): Interval | null {
  if (!d.answered) return null;
  if (d.mode === 'discrete') {
    const v = selectedValues(d);
    return v.length ? [v[0], v[v.length - 1]] : null;
  }
  return [Math.min(d.lo, d.hi), Math.max(d.lo, d.hi)];
}

/** Position of a fluid sweep in [0, 1] at time t (seconds). Starts at 0. */
export function sweep(t: number, period: number): number {
  return (1 - Math.cos((2 * Math.PI * t) / Math.max(period, 0.1))) / 2;
}

/**
 * What a dimension looks like at time t:
 * - static → its whole range
 * - fluid  → a single moving point (snapped to the selected values when discrete)
 */
export function valueAt(d: DimensionState, t: number): Interval | null {
  const r = rangeOf(d);
  if (!r) return null;
  if (!d.fluid) return r;
  const x = r[0] + (r[1] - r[0]) * sweep(t, d.period);
  if (d.mode === 'discrete') {
    const v = selectedValues(d);
    const nearest = v.reduce((best, y) => (Math.abs(y - x) < Math.abs(best - x) ? y : best), v[0]);
    return [nearest, nearest];
  }
  return [x, x];
}

export const midpoint = (i: Interval): number => (i[0] + i[1]) / 2;

/** Hausdorff distance between two intervals in [0, 1]. Works for points too. */
export function hausdorff(a: Interval, b: Interval): number {
  return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
}

const mean = (xs: number[]): number | null =>
  xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null;

const known = (xs: (number | null)[]): number[] => xs.filter((x): x is number => x !== null);

export interface SimilarityResult {
  total: number | null;
  /** one score per dimension, null when either person left it blank */
  perDimension: (number | null)[];
}

/** How alike two people are: mean of 1 − Hausdorff distance over all dimensions. */
export function similarity(a: Profile, b: Profile): SimilarityResult {
  const perDimension = a.map((da, i) => {
    const ra = rangeOf(da);
    const rb = rangeOf(b[i]);
    return ra && rb ? 1 - hausdorff(ra, rb) : null;
  });
  return { total: mean(known(perDimension)), perDimension };
}

export const ATTRACTIONS = ['sexualAttraction', 'romanticAttraction'] as const;
export type AttractionId = (typeof ATTRACTIONS)[number];
export const TRAITS = ['identity', 'expression', 'sex'] as const;
export type TraitId = (typeof TRAITS)[number];

/**
 * How much A's attraction (to femininity / masculinity) fits what B has in one trait.
 * Each of B's poles is weighted by how much of it B has:
 *   (attF·tF + attM·tM) / (tF + tM)
 * When B has neither pole (tF + tM ≈ 0), the mean attraction is used.
 * Intervals are summarized by their midpoints.
 */
export function traitMatch(
  a: Profile,
  b: Profile,
  attraction: AttractionId,
  trait: TraitId,
): number | null {
  const attF = rangeOf(a[dimIndex(attraction, 'f')]);
  const attM = rangeOf(a[dimIndex(attraction, 'm')]);
  const tF = rangeOf(b[dimIndex(trait, 'f')]);
  const tM = rangeOf(b[dimIndex(trait, 'm')]);
  if (!attF || !attM || !tF || !tM) return null;
  const [af, am, f, m] = [attF, attM, tF, tM].map(midpoint);
  const weight = f + m;
  if (weight < 1e-6) return (af + am) / 2;
  return (af * f + am * m) / weight;
}

export interface MatchResult {
  total: number | null;
  byAttraction: Record<AttractionId, number | null>;
  byTrait: Record<TraitId, number | null>;
  cells: Record<AttractionId, Record<TraitId, number | null>>;
}

/** How much of what A is attracted to B is, across identity, expression and sex. */
export function match(a: Profile, b: Profile): MatchResult {
  const cells = {} as MatchResult['cells'];
  for (const att of ATTRACTIONS) {
    cells[att] = {} as Record<TraitId, number | null>;
    for (const tr of TRAITS) cells[att][tr] = traitMatch(a, b, att, tr);
  }
  const byAttraction = Object.fromEntries(
    ATTRACTIONS.map((att) => [att, mean(known(TRAITS.map((tr) => cells[att][tr])))]),
  ) as MatchResult['byAttraction'];
  const byTrait = Object.fromEntries(
    TRAITS.map((tr) => [tr, mean(known(ATTRACTIONS.map((att) => cells[att][tr])))]),
  ) as MatchResult['byTrait'];
  const total = mean(known(ATTRACTIONS.flatMap((att) => TRAITS.map((tr) => cells[att][tr]))));
  return { total, byAttraction, byTrait, cells };
}

/** Mutual match: geometric mean of A→B and B→A. */
export function mutualMatch(ab: number | null, ba: number | null): number | null {
  return ab === null || ba === null ? null : Math.sqrt(ab * ba);
}

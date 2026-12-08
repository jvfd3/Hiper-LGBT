/** Data model: 5 aspects × 2 poles = 10 dimensions, every value in [0, 1]. */

export const ASPECTS = [
  'identity',
  'expression',
  'sex',
  'sexualAttraction',
  'romanticAttraction',
] as const;
export type AspectId = (typeof ASPECTS)[number];

export const POLES = ['f', 'm'] as const;
export type Pole = (typeof POLES)[number];

export interface DimensionDef {
  id: string;
  aspect: AspectId;
  pole: Pole;
}

export const DIMENSIONS: DimensionDef[] = ASPECTS.flatMap((aspect) =>
  POLES.map((pole) => ({ id: `${aspect}.${pole}`, aspect, pole })),
);

export function dimIndex(aspect: AspectId, pole: Pole): number {
  return ASPECTS.indexOf(aspect) * POLES.length + POLES.indexOf(pole);
}

export interface DiscreteOption {
  value: number;
  label: string;
  selected: boolean;
}

export interface DimensionState {
  /** false until the person touches this dimension */
  answered: boolean;
  mode: 'continuous' | 'discrete';
  /** continuous answer: interval [lo, hi] (a point when lo === hi) */
  lo: number;
  hi: number;
  /** fluid: the value sweeps its interval over time instead of filling it */
  fluid: boolean;
  /** seconds for a full sweep (there and back) */
  period: number;
  /** discrete answer: (value, label) pairs, some of them selected */
  options: DiscreteOption[];
}

export type Profile = DimensionState[];

/** Different default periods so fluid dimensions don't move in lockstep. */
export function defaultPeriod(index: number): number {
  return Math.round((4 + index * 0.7) * 10) / 10;
}

export function emptyDimension(index: number): DimensionState {
  return {
    answered: false,
    mode: 'continuous',
    lo: 0,
    hi: 0,
    fluid: false,
    period: defaultPeriod(index),
    options: [],
  };
}

export function emptyProfile(): Profile {
  return DIMENSIONS.map((_, i) => emptyDimension(i));
}

export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/**
 * Discrete value rules:
 * - 1 option  → value 1
 * - 2 options → the smaller becomes 0, the larger 1
 * - 3 or more → values are free (kept as they are)
 */
export function normalizeOptions(options: DiscreteOption[]): DiscreteOption[] {
  if (options.length === 1) return [{ ...options[0], value: 1 }];
  if (options.length === 2) {
    const [a, b] = options;
    const aIsSmaller = a.value <= b.value;
    return [
      { ...a, value: aIsSmaller ? 0 : 1 },
      { ...b, value: aIsSmaller ? 1 : 0 },
    ];
  }
  return options.map((o) => ({ ...o, value: clamp01(o.value) }));
}

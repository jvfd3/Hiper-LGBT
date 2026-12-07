import { describe, expect, it } from 'vitest';
import { decodeProfile, encodeProfile, tryDecode } from './codec';
import { hausdorff, match, mutualMatch, rangeOf, similarity, sweep, valueAt } from './math';
import { dimIndex, emptyProfile, normalizeOptions, type AspectId, type Profile } from './model';

/** Build a profile from point answers: { identity: [f, m], ... } */
function profile(points: Partial<Record<AspectId, readonly [number, number]>>): Profile {
  const p = emptyProfile();
  for (const [aspect, [f, m]] of Object.entries(points) as [AspectId, readonly [number, number]][]) {
    Object.assign(p[dimIndex(aspect, 'f')], { answered: true, lo: f, hi: f });
    Object.assign(p[dimIndex(aspect, 'm')], { answered: true, lo: m, hi: m });
  }
  return p;
}

const woman = { identity: [1, 0], expression: [1, 0], sex: [1, 0] } as const;
const man = { identity: [0, 1], expression: [0, 1], sex: [0, 1] } as const;

describe('intervals', () => {
  it('hausdorff handles points and intervals', () => {
    expect(hausdorff([0.2, 0.2], [0.5, 0.5])).toBeCloseTo(0.3);
    expect(hausdorff([0, 1], [0, 1])).toBe(0);
    expect(hausdorff([0, 0.5], [0.25, 1])).toBeCloseTo(0.5);
  });

  it('unanswered dimensions have no range', () => {
    expect(rangeOf(emptyProfile()[0])).toBeNull();
  });

  it('fluid dimensions sweep their interval', () => {
    const d = { ...emptyProfile()[0], answered: true, lo: 0.2, hi: 0.8, fluid: true, period: 4 };
    expect(sweep(0, 4)).toBeCloseTo(0);
    expect(sweep(2, 4)).toBeCloseTo(1);
    expect(valueAt(d, 0)).toEqual([0.2, 0.2]);
    expect(valueAt(d, 2)![0]).toBeCloseTo(0.8);
    expect(valueAt({ ...d, fluid: false }, 1)).toEqual([0.2, 0.8]);
  });

  it('discrete fluid snaps to selected values', () => {
    const d = {
      ...emptyProfile()[0],
      answered: true,
      mode: 'discrete' as const,
      fluid: true,
      period: 4,
      options: [
        { value: 0, label: 'a', selected: true },
        { value: 0.5, label: 'b', selected: false },
        { value: 1, label: 'c', selected: true },
      ],
    };
    expect(rangeOf(d)).toEqual([0, 1]);
    expect(valueAt(d, 0.9)).toEqual([0, 0]);
    expect(valueAt(d, 2)).toEqual([1, 1]);
  });
});

describe('discrete options', () => {
  it('follows the 1 / 2 / many rules', () => {
    expect(normalizeOptions([{ value: 0.3, label: 'x', selected: true }])[0].value).toBe(1);
    const two = normalizeOptions([
      { value: 0.9, label: 'x', selected: true },
      { value: 0.1, label: 'y', selected: false },
    ]);
    expect(two.map((o) => o.value)).toEqual([1, 0]);
    const three = normalizeOptions([
      { value: 0, label: 'x', selected: true },
      { value: 0.4, label: 'y', selected: false },
      { value: 1, label: 'z', selected: false },
    ]);
    expect(three.map((o) => o.value)).toEqual([0, 0.4, 1]);
  });
});

describe('similarity', () => {
  it('is 1 for identical people and 0 for opposites', () => {
    expect(similarity(profile(woman), profile(woman)).total).toBe(1);
    expect(similarity(profile(woman), profile(man)).total).toBe(0);
  });

  it('ignores dimensions either person left blank', () => {
    const r = similarity(profile({ identity: [1, 0] }), profile(woman));
    expect(r.total).toBe(1);
    expect(r.perDimension.filter((x) => x !== null)).toHaveLength(2);
  });
});

describe('match', () => {
  const straightMan = profile({ ...man, sexualAttraction: [1, 0], romanticAttraction: [1, 0] });
  const straightWoman = profile({ ...woman, sexualAttraction: [0, 1], romanticAttraction: [0, 1] });
  const biPerson = profile({ ...woman, sexualAttraction: [1, 1], romanticAttraction: [1, 1] });
  const acePerson = profile({ ...man, sexualAttraction: [0, 0], romanticAttraction: [0, 0] });

  it('is 100% when identity, expression and sex are all liked', () => {
    expect(match(straightMan, straightWoman).total).toBe(1);
    expect(match(straightWoman, straightMan).total).toBe(1);
  });

  it('is 0% when nothing is liked', () => {
    expect(match(straightMan, profile(man)).total).toBe(0);
    expect(match(acePerson, straightWoman).total).toBe(0);
  });

  it('bi attraction fits everyone', () => {
    expect(match(biPerson, straightMan).total).toBe(1);
    expect(match(biPerson, straightWoman).total).toBe(1);
  });

  it('weights each pole by how much of it the other person has', () => {
    const androgynous = profile({ identity: [1, 1], expression: [1, 1], sex: [1, 1] });
    expect(match(straightMan, androgynous).total).toBeCloseTo(0.5);
  });

  it('mutual match is the geometric mean', () => {
    expect(mutualMatch(1, 0.25)).toBeCloseTo(0.5);
    expect(mutualMatch(null, 1)).toBeNull();
  });
});

describe('codec', () => {
  it('round-trips a profile, labels included', () => {
    const p = profile({ ...woman, sexualAttraction: [0.3, 0.7] });
    Object.assign(p[dimIndex('sex', 'f')], {
      mode: 'discrete',
      fluid: true,
      period: 7.5,
      options: [
        { value: 0, label: 'Fêmea', selected: true },
        { value: 0.5, label: 'Intersexo ⚧', selected: true },
        { value: 1, label: 'Macho', selected: false },
      ],
    });
    expect(decodeProfile(encodeProfile(p))).toEqual(p);
  });

  it('accepts full links and rejects garbage', () => {
    const code = encodeProfile(profile(woman));
    expect(tryDecode(`https://example.org/#${code}`)).not.toBeNull();
    expect(tryDecode('hello')).toBeNull();
    expect(tryDecode('v1.!!!')).toBeNull();
  });
});

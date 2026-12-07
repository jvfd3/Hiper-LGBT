import { DIMENSIONS, clamp01, emptyProfile, type Profile } from './model';

/**
 * Export code: "v1." + base64url(JSON). Each dimension is
 * [answered, mode, lo, hi, fluid, period×10, [[value, label, selected], ...]]
 * with values stored as integers in 0..100.
 */
const PREFIX = 'v1.';

type Packed = [number, number, number, number, number, number, [number, string, number][]];

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(code: string): string {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

const pct = (x: number) => Math.round(clamp01(x) * 100);
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);

export function encodeProfile(p: Profile): string {
  const packed: Packed[] = p.map((d) => [
    d.answered ? 1 : 0,
    d.mode === 'discrete' ? 1 : 0,
    pct(d.lo),
    pct(d.hi),
    d.fluid ? 1 : 0,
    Math.round(d.period * 10),
    d.options.map((o) => [pct(o.value), o.label, o.selected ? 1 : 0]),
  ]);
  return PREFIX + toBase64Url(JSON.stringify(packed));
}

/** Accepts a bare code or a full link containing "#v1.…". Throws on invalid input. */
export function decodeProfile(input: string): Profile {
  const hash = input.trim().split('#').pop() ?? '';
  if (!hash.startsWith(PREFIX)) throw new Error('bad prefix');
  const data: unknown = JSON.parse(fromBase64Url(hash.slice(PREFIX.length)));
  if (!Array.isArray(data) || data.length !== DIMENSIONS.length) throw new Error('bad length');
  const profile = emptyProfile();
  data.forEach((raw: unknown, i: number) => {
    if (!Array.isArray(raw) || raw.length < 7) throw new Error('bad dimension');
    const [answered, mode, lo, hi, fluid, period, options] = raw as Packed;
    profile[i] = {
      answered: !!answered,
      mode: mode ? 'discrete' : 'continuous',
      lo: clamp01(num(lo) / 100),
      hi: clamp01(num(hi) / 100),
      fluid: !!fluid,
      period: Math.min(60, Math.max(0.5, num(period) / 10 || profile[i].period)),
      options: (Array.isArray(options) ? options : []).slice(0, 20).map((o) => ({
        value: clamp01(num(o?.[0]) / 100),
        label: String(o?.[1] ?? '').slice(0, 40),
        selected: !!o?.[2],
      })),
    };
  });
  return profile;
}

export function tryDecode(input: string): Profile | null {
  try {
    return decodeProfile(input);
  } catch {
    return null;
  }
}

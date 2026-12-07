import { encodeProfile, tryDecode } from './codec';
import { emptyProfile, type DimensionState, type Profile } from './model';

type Listener = (p: Profile) => void;

let profile: Profile = tryDecode(location.hash) ?? emptyProfile();
const listeners = new Set<Listener>();

export const getProfile = (): Profile => profile;

export function onChange(fn: Listener): void {
  listeners.add(fn);
}

function notify(): void {
  // Keep the answers in the URL fragment: shareable, and never sent to a server.
  history.replaceState(null, '', `#${encodeProfile(profile)}`);
  listeners.forEach((fn) => fn(profile));
}

export function setProfile(next: Profile): void {
  profile = next;
  notify();
}

export function updateDimension(index: number, patch: Partial<DimensionState>): void {
  profile = profile.map((d, i) => (i === index ? { ...d, ...patch } : d));
  notify();
}

export const currentCode = (): string => encodeProfile(profile);

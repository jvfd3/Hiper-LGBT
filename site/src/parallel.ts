import { dimShort } from './i18n';
import { rangeOf, valueAt } from './math';
import { ASPECTS, DIMENSIONS, type Profile } from './model';

export interface Series {
  profile: Profile;
  /** CSS color */
  color: string;
  /** animation time in seconds; fluid dimensions show their current value */
  t: number;
}

const W = 600;
const TOP = 14;
const BOTTOM = 170;
const LEFT = 36;
const RIGHT = 20;
const step = (W - LEFT - RIGHT) / (DIMENSIONS.length - 1);
const ax = (i: number) => LEFT + i * step;
const ay = (v: number) => BOTTOM - v * (BOTTOM - TOP);

/** Parallel-coordinates chart with all 10 dimensions at once. */
export function renderParallel(svg: SVGSVGElement, series: Series[]): void {
  const parts: string[] = [];

  // Background bands pairing the two poles of each aspect.
  ASPECTS.forEach((_, a) => {
    if (a % 2) return;
    parts.push(
      `<rect x="${ax(a * 2) - step / 2}" y="${TOP - 10}" width="${step * 2}" height="${BOTTOM - TOP + 46}" class="pc-band"/>`,
    );
  });
  [0, 0.5, 1].forEach((v) => {
    parts.push(`<line x1="${LEFT - 8}" x2="${W - RIGHT + 8}" y1="${ay(v)}" y2="${ay(v)}" class="pc-grid"/>`);
    parts.push(`<text x="${LEFT - 12}" y="${ay(v) + 4}" class="pc-tick" text-anchor="end">${v}</text>`);
  });
  DIMENSIONS.forEach((d, i) => {
    const [aspect, pole] = dimShort(d.aspect, d.pole);
    parts.push(`<line x1="${ax(i)}" x2="${ax(i)}" y1="${TOP}" y2="${BOTTOM}" class="pc-axis"/>`);
    parts.push(
      `<text x="${ax(i)}" y="${BOTTOM + 18}" class="pc-label" text-anchor="middle">${aspect}</text>` +
        `<text x="${ax(i)}" y="${BOTTOM + 32}" class="pc-label pc-pole" text-anchor="middle">${pole}</text>`,
    );
  });

  series.forEach(({ profile, color, t }, s) => {
    const offset = series.length > 1 ? (s - (series.length - 1) / 2) * 8 : 0;
    const points: string[] = [];
    profile.forEach((d, i) => {
      const range = rangeOf(d);
      const now = valueAt(d, t);
      if (!range || !now) return;
      const x = ax(i) + offset;
      parts.push(
        `<rect x="${x - 5}" y="${ay(range[1]) - 2}" width="10" height="${ay(range[0]) - ay(range[1]) + 4}" rx="4" fill="${color}" opacity="0.22"/>`,
      );
      parts.push(
        `<rect x="${x - 5}" y="${ay(now[1]) - 2}" width="10" height="${ay(now[0]) - ay(now[1]) + 4}" rx="4" fill="${color}"/>`,
      );
      points.push(`${x},${ay((now[0] + now[1]) / 2)}`);
    });
    if (points.length > 1) {
      parts.push(`<polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="2" opacity="0.7"/>`);
    }
  });

  svg.setAttribute('viewBox', `0 0 ${W} ${BOTTOM + 44}`);
  svg.innerHTML = parts.join('');
}

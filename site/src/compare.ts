import { tryDecode } from './codec';
import { dimLabel, t, type Key } from './i18n';
import { ATTRACTIONS, TRAITS, match, mutualMatch, similarity, type MatchResult } from './math';
import { DIMENSIONS, type Profile } from './model';

const pct = (x: number | null) => (x === null ? t('cmp.na') : `${Math.round(x * 100)}%`);

function scoreCard(label: string, value: number | null, hint: string): string {
  return `<div class="score">
    <div class="label">${label}</div>
    <div class="value">${pct(value)}</div>
    <div class="bar"><span style="width:${(value ?? 0) * 100}%"></span></div>
    <p class="hint">${hint}</p>
  </div>`;
}

function breakdownTable(title: string, m: MatchResult): string {
  const head = TRAITS.map((tr) => `<th class="num">${t(`aspect.${tr}` as Key)}</th>`).join('');
  const rows = ATTRACTIONS.map(
    (att) =>
      `<tr><th>${t(`aspect.${att}` as Key)}</th>${TRAITS.map(
        (tr) => `<td class="num">${pct(m.cells[att][tr])}</td>`,
      ).join('')}<td class="num"><strong>${pct(m.byAttraction[att])}</strong></td></tr>`,
  ).join('');
  return `<div><h3>${title}</h3><table>
    <thead><tr><th></th>${head}<th class="num">Σ</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>`;
}

export interface CompareState {
  a: Profile | null;
  b: Profile | null;
}

export function readCompareInputs(): CompareState {
  const read = (id: string) => {
    const value = (document.getElementById(id) as HTMLTextAreaElement).value;
    return value.trim() ? tryDecode(value) : null;
  };
  return { a: read('code-a'), b: read('code-b') };
}

export function renderCompare(state: CompareState): void {
  const out = document.getElementById('compare-results')!;
  const chart = document.getElementById('compare-chart-panel')!;
  const { a, b } = state;
  chart.hidden = !a && !b;
  if (!a || !b) {
    out.innerHTML = `<div class="panel"><p class="hint" style="margin:0">${t('cmp.waiting')}</p></div>`;
    return;
  }
  const sim = similarity(a, b);
  const ab = match(a, b);
  const ba = match(b, a);

  const bars = sim.perDimension
    .map((s, i) => {
      const d = DIMENSIONS[i];
      return `<div class="dim-bar"><span>${dimLabel(d.aspect, d.pole)}</span>
        <div class="bar"><span style="width:${(s ?? 0) * 100}%"></span></div>
        <span class="num">${pct(s)}</span></div>`;
    })
    .join('');

  out.innerHTML = `
    <div class="scores">
      ${scoreCard(t('cmp.similarity'), sim.total, t('cmp.similarityHint'))}
      ${scoreCard(t('cmp.matchAB'), ab.total, t('cmp.matchHint'))}
      ${scoreCard(t('cmp.matchBA'), ba.total, t('cmp.matchHint'))}
      ${scoreCard(t('cmp.mutual'), mutualMatch(ab.total, ba.total), t('cmp.mutualHint'))}
    </div>
    <div class="panel">
      <h2>${t('cmp.breakdown')}</h2>
      <div class="breakdown">
        ${breakdownTable(t('cmp.matchAB'), ab)}
        ${breakdownTable(t('cmp.matchBA'), ba)}
      </div>
    </div>
    <div class="panel">
      <h2>${t('cmp.perDimension')}</h2>
      <div class="dim-bars">${bars}</div>
    </div>`;
}

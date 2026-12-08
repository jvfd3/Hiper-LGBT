import cookieUrl from '../../Gender Cookie.jpg';
import { tryDecode } from './codec';
import { readCompareInputs, renderCompare, type CompareState } from './compare';
import { applyStatic, dimLabel, dimShort, getLang, setLang, t, type Lang } from './i18n';
import { valueAt } from './math';
import { DIMENSIONS, dimIndex, emptyProfile } from './model';
import { renderParallel } from './parallel';
import { renderQuestionnaire } from './questionnaire';
import { CHANNELS, PolytopeView, type Channel, type Mapping } from './scene';
import { currentCode, getProfile, onChange, setProfile } from './state';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

document.querySelectorAll<HTMLImageElement>('img.cookie').forEach((img) => (img.src = cookieUrl));

// ---------- Tabs ----------

type Tab = 'me' | 'compare' | 'about';
let tab: Tab = 'me';

function showTab(next: Tab): void {
  tab = next;
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => {
    b.setAttribute('aria-selected', String(b.dataset.tab === next));
  });
  (['me', 'compare', 'about'] as Tab[]).forEach((id) => ($(`tab-${id}`).hidden = id !== next));
}
document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) =>
  b.addEventListener('click', () => showTab(b.dataset.tab as Tab)),
);

// ---------- Channel mapping ----------

const mapping: Mapping = {
  x: dimIndex('identity', 'f'),
  y: dimIndex('identity', 'm'),
  z: dimIndex('expression', 'f'),
  r: dimIndex('identity', 'm'),
  g: dimIndex('identity', 'f'),
  b: null,
};

function renderMapping(): void {
  const box = $('mapping');
  box.replaceChildren(
    ...CHANNELS.map((c: Channel) => {
      const label = document.createElement('label');
      const chip = document.createElement('span');
      chip.className = `chip chip-${c}`;
      chip.textContent = c.toUpperCase();
      const select = document.createElement('select');
      select.setAttribute('aria-label', c.toUpperCase());
      select.append(new Option(t('viz.none'), ''));
      DIMENSIONS.forEach((d, i) => select.append(new Option(dimLabel(d.aspect, d.pole), String(i))));
      select.value = mapping[c] === null ? '' : String(mapping[c]);
      select.addEventListener('change', () => {
        mapping[c] = select.value === '' ? null : Number(select.value);
      });
      label.append(chip, select);
      return label;
    }),
  );
}

// ---------- Playback ----------

let playing = true;
let speed = 1;
let time = 0;

function renderPlay(): void {
  $('play').textContent = playing ? `❚❚ ${t('viz.play')}` : `▶ ${t('viz.pause')}`;
}
$('play').addEventListener('click', () => {
  playing = !playing;
  renderPlay();
});
$<HTMLInputElement>('speed').addEventListener('input', (e) => {
  speed = Number((e.target as HTMLInputElement).value);
});

// ---------- Export / import ----------

function renderCode(): void {
  $<HTMLInputElement>('code').value = currentCode();
}

async function copy(text: string, button: HTMLElement, key: 'export.copyCode' | 'export.copyLink') {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = t('export.copied');
  } catch {
    $<HTMLInputElement>('code').select();
  }
  setTimeout(() => (button.textContent = t(key)), 1500);
}
$('copy-code').addEventListener('click', (e) => copy(currentCode(), e.currentTarget as HTMLElement, 'export.copyCode'));
$('copy-link').addEventListener('click', (e) => copy(location.href, e.currentTarget as HTMLElement, 'export.copyLink'));
$('load').addEventListener('click', () => {
  const profile = tryDecode($<HTMLInputElement>('load-input').value);
  $('load-error').hidden = !!profile;
  if (!profile) return;
  setProfile(profile);
  $<HTMLInputElement>('load-input').value = '';
  renderQuestionnaire($('questionnaire'));
});
$('reset').addEventListener('click', () => {
  if (!confirm(t('export.resetConfirm'))) return;
  setProfile(emptyProfile());
  renderQuestionnaire($('questionnaire'));
});

// ---------- Compare ----------

let compareState: CompareState = { a: null, b: null };
function refreshCompare(): void {
  compareState = readCompareInputs();
  renderCompare(compareState);
}
['code-a', 'code-b'].forEach((id) => $(id).addEventListener('input', refreshCompare));
document.querySelectorAll<HTMLButtonElement>('[data-use-mine]').forEach((b) =>
  b.addEventListener('click', (e) => {
    e.preventDefault();
    $<HTMLTextAreaElement>(`code-${b.dataset.useMine}`).value = currentCode();
    refreshCompare();
  }),
);

// ---------- Language ----------

function renderAll(): void {
  applyStatic();
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) =>
    b.classList.toggle('active', b.dataset.lang === getLang()),
  );
  renderQuestionnaire($('questionnaire'));
  renderMapping();
  renderPlay();
  renderCompare(compareState);
}
document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) =>
  b.addEventListener('click', () => {
    setLang(b.dataset.lang as Lang);
    renderAll();
  }),
);

// ---------- Render loop ----------

const view = new PolytopeView($('scene'));
onChange(renderCode);

const axisName = (i: number | null) => {
  if (i === null) return t('viz.none');
  const d = DIMENSIONS[i];
  return dimShort(d.aspect, d.pole).join(' ');
};

let last = performance.now();
function frame(now: number): void {
  if (playing) time += ((now - last) / 1000) * speed;
  last = now;
  const profile = getProfile();
  if (tab === 'me') {
    const values = profile.map((d) => valueAt(d, time));
    view.update(values, mapping, { x: axisName(mapping.x), y: axisName(mapping.y), z: axisName(mapping.z) });
    view.render();
    renderParallel($('parallel') as unknown as SVGSVGElement, [{ profile, color: cssVar('--accent'), t: time }]);
  } else if (tab === 'compare' && (compareState.a || compareState.b)) {
    const series = [
      compareState.a && { profile: compareState.a, color: cssVar('--a'), t: time },
      compareState.b && { profile: compareState.b, color: cssVar('--b'), t: time },
    ].filter((s) => !!s);
    renderParallel($('parallel-compare') as unknown as SVGSVGElement, series);
  }
  requestAnimationFrame(frame);
}

renderAll();
renderCode();
showTab('me');
requestAnimationFrame(frame);

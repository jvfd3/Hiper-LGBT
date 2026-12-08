import { dimLabel, poleLabel, t, type Key } from './i18n';
import {
  ASPECTS,
  DIMENSIONS,
  POLES,
  dimIndex,
  emptyDimension,
  normalizeOptions,
  type DimensionState,
} from './model';
import { getProfile, updateDimension } from './state';

const fmt = (x: number) => x.toFixed(2);

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> & { className?: string } = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/** Two overlaid range inputs acting as one interval slider. */
function intervalSlider(index: number, d: DimensionState): HTMLElement {
  const wrap = el('div', { className: 'range2' });
  const out = el('output', { className: 'range-value' });
  const lo = el('input', { type: 'range', min: '0', max: '100', step: '1', className: 'lo' });
  const hi = el('input', { type: 'range', min: '0', max: '100', step: '1', className: 'hi' });
  const label = dimLabel(DIMENSIONS[index].aspect, DIMENSIONS[index].pole);
  lo.setAttribute('aria-label', `${label} (min)`);
  hi.setAttribute('aria-label', `${label} (max)`);

  const paint = (a: number, b: number, answered: boolean) => {
    wrap.style.setProperty('--lo', `${a * 100}%`);
    wrap.style.setProperty('--hi', `${b * 100}%`);
    wrap.classList.toggle('unanswered', !answered);
    out.textContent = !answered ? t('q.unanswered') : a === b ? fmt(a) : `${fmt(a)} – ${fmt(b)}`;
  };
  lo.value = String(Math.round(d.lo * 100));
  hi.value = String(Math.round(d.hi * 100));
  paint(d.lo, d.hi, d.answered);

  const onInput = (moved: 'lo' | 'hi') => () => {
    let a = Number(lo.value) / 100;
    let b = Number(hi.value) / 100;
    if (a > b) {
      // Push the other handle along instead of crossing over.
      if (moved === 'lo') b = a;
      else a = b;
      lo.value = String(Math.round(a * 100));
      hi.value = String(Math.round(b * 100));
    }
    paint(a, b, true);
    updateDimension(index, { answered: true, lo: a, hi: b });
  };
  lo.addEventListener('input', onInput('lo'));
  hi.addEventListener('input', onInput('hi'));

  wrap.append(el('div', { className: 'track' }, el('div', { className: 'fill' })), lo, hi);
  return el('div', { className: 'range-row' }, wrap, out);
}

function discreteEditor(index: number, d: DimensionState, rerender: () => void): HTMLElement {
  const list = el('div', { className: 'options' });
  const setOptions = (options: DimensionState['options']) => {
    updateDimension(index, { answered: true, options: normalizeOptions(options) });
    rerender();
  };
  const free = d.options.length > 2;
  // Always read the latest options: `d` is a snapshot from render time.
  const current = () => getProfile()[index].options;

  d.options.forEach((o, k) => {
    const check = el('input', { type: 'checkbox', checked: o.selected });
    check.setAttribute('aria-label', o.label || t('q.newPoint'));
    check.addEventListener('change', () =>
      updateDimension(index, {
        answered: true,
        options: current().map((x, j) => (j === k ? { ...x, selected: check.checked } : x)),
      }),
    );
    const label = el('input', {
      type: 'text',
      value: o.label,
      maxLength: 40,
      placeholder: t('q.labelPlaceholder'),
      className: 'opt-label',
    });
    label.addEventListener('input', () => {
      updateDimension(index, {
        options: current().map((x, j) => (j === k ? { ...x, label: label.value } : x)),
      });
    });
    const value = el('input', {
      type: 'number',
      min: '0',
      max: '1',
      step: '0.01',
      value: fmt(o.value),
      disabled: !free,
      className: 'opt-value',
    });
    value.setAttribute('aria-label', 'valor / value');
    value.addEventListener('change', () =>
      setOptions(current().map((x, j) => (j === k ? { ...x, value: Number(value.value) || 0 } : x))),
    );
    const remove = el('button', { type: 'button', className: 'icon-btn', title: t('q.remove'), textContent: '×' });
    remove.setAttribute('aria-label', t('q.remove'));
    remove.addEventListener('click', () => setOptions(current().filter((_, j) => j !== k)));
    list.append(el('div', { className: 'option' }, check, label, value, remove));
  });

  const add = el('button', { type: 'button', className: 'link-btn', textContent: t('q.addPoint') });
  add.addEventListener('click', () =>
    setOptions([
      ...current(),
      // The 2nd point lands above the 1st (0 → 1); later points start in the middle.
      { value: current().length < 2 ? 1 : 0.5, label: `${t('q.newPoint')} ${current().length + 1}`, selected: true },
    ]),
  );
  return el('div', { className: 'discrete' }, el('p', { className: 'hint', textContent: t('q.discreteHint') }), list, add);
}

function dimensionRow(index: number, rerender: () => void): HTMLElement {
  const d = getProfile()[index];
  const { aspect, pole } = DIMENSIONS[index];
  const row = el('div', { className: 'dimension' });

  const head = el('div', { className: 'dim-head' });
  head.append(el('span', { className: 'dim-name', textContent: poleLabel(aspect, pole) }));

  const mode = el('div', { className: 'segmented' });
  (['continuous', 'discrete'] as const).forEach((m) => {
    const b = el('button', {
      type: 'button',
      textContent: t(`q.${m}` as Key),
      className: d.mode === m ? 'active' : '',
    });
    b.setAttribute('aria-pressed', String(d.mode === m));
    b.addEventListener('click', () => {
      if (d.mode === m) return;
      updateDimension(index, { mode: m, answered: m === 'discrete' ? true : d.answered });
      rerender();
    });
    mode.append(b);
  });

  const clear = el('button', { type: 'button', className: 'link-btn', textContent: t('q.clear') });
  clear.addEventListener('click', () => {
    updateDimension(index, emptyDimension(index));
    rerender();
  });
  head.append(mode, clear);
  row.append(head);

  row.append(d.mode === 'continuous' ? intervalSlider(index, d) : discreteEditor(index, d, rerender));

  const fluid = el('input', { type: 'checkbox', checked: d.fluid });
  const period = el('input', { type: 'range', min: '0.5', max: '20', step: '0.5', value: String(d.period) });
  period.setAttribute('aria-label', t('q.period'));
  const periodOut = el('output', { textContent: `${d.period}${t('q.seconds')}` });
  const periodWrap = el('label', { className: 'period' }, t('q.period'), period, periodOut);
  periodWrap.hidden = !d.fluid;
  fluid.addEventListener('change', () => {
    periodWrap.hidden = !fluid.checked;
    updateDimension(index, { fluid: fluid.checked });
  });
  period.addEventListener('input', () => {
    periodOut.textContent = `${period.value}${t('q.seconds')}`;
    updateDimension(index, { period: Number(period.value) });
  });
  row.append(el('div', { className: 'fluid-row' }, el('label', { className: 'check' }, fluid, t('q.fluid')), periodWrap));
  return row;
}

export function renderQuestionnaire(container: HTMLElement): void {
  const rerender = () => renderQuestionnaire(container);
  container.replaceChildren(
    ...ASPECTS.map((aspect) =>
      el(
        'fieldset',
        { className: `aspect aspect-${aspect}` },
        el('legend', { textContent: t(`aspect.${aspect}` as Key) }),
        el('p', { className: 'hint', textContent: t(`aspectHint.${aspect}` as Key) }),
        ...POLES.map((pole) => dimensionRow(dimIndex(aspect, pole), rerender)),
      ),
    ),
  );
}

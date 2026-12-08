import type { AspectId, Pole } from './model';

export type Lang = 'pt' | 'en';

const pt = {
  tagline: 'Cada pessoa é uma forma num espaço de muitas dimensões.',
  'tab.me': 'Meu politopo',
  'tab.compare': 'Comparar',
  'tab.about': 'Sobre',
  'q.title': 'Questionário',
  'q.intro':
    'Cada aspecto tem duas réguas, de 0 a 1. Marque um intervalo em cada uma: quanto mais largo, mais você se sente em toda aquela faixa. Marque “fluido” se o valor varia com o tempo.',
  'q.reference': 'Baseado no Biscoito do Gênero',
  'q.continuous': 'Contínuo',
  'q.discrete': 'Discreto',
  'q.fluid': 'Fluido',
  'q.period': 'Ciclo',
  'q.seconds': 's',
  'q.clear': 'Limpar',
  'q.unanswered': 'sem resposta',
  'q.addPoint': '+ Adicionar ponto',
  'q.newPoint': 'Ponto',
  'q.remove': 'Remover',
  'q.discreteHint': 'Marque os pontos que valem para você. Com 1 ponto o valor é 1; com 2, 0 e 1; com 3 ou mais, os valores são livres.',
  'q.labelPlaceholder': 'rótulo',
  'viz.title': 'Visualização',
  'viz.mapping': 'Qual dimensão vai para cada canal?',
  'viz.none': '—',
  'viz.play': 'Pausar',
  'viz.pause': 'Animar',
  'viz.speed': 'Velocidade',
  'viz.hint': 'Arraste para girar · role para aproximar',
  'viz.parallel': 'Todas as dimensões',
  'viz.parallelHint': 'Faixa clara: o intervalo marcado. Traço forte: o valor agora.',
  'export.title': 'Exportar e carregar',
  'export.intro': 'Este código guarda todas as suas respostas. Nada sai do seu navegador.',
  'export.copyCode': 'Copiar código',
  'export.copyLink': 'Copiar link',
  'export.copied': 'Copiado!',
  'export.load': 'Carregar',
  'export.paste': 'Cole um código ou link aqui',
  'export.invalid': 'Código inválido.',
  'export.reset': 'Começar do zero',
  'export.resetConfirm': 'Apagar todas as respostas?',
  'cmp.title': 'Comparar duas pessoas',
  'cmp.intro': 'Cole o código de duas pessoas. A comparação acontece só no seu navegador.',
  'cmp.a': 'Pessoa A',
  'cmp.b': 'Pessoa B',
  'cmp.useMine': 'Usar o meu',
  'cmp.similarity': 'Similaridade',
  'cmp.similarityHint': 'Quão parecido A e B se sentem e se atraem pelas mesmas características.',
  'cmp.matchAB': 'Match A → B',
  'cmp.matchBA': 'Match B → A',
  'cmp.matchHint': 'Quanto do que uma pessoa procura a outra é: identidade, expressão e sexo.',
  'cmp.mutual': 'Match mútuo',
  'cmp.mutualHint': 'Média geométrica dos dois sentidos.',
  'cmp.waiting': 'Cole dois códigos válidos para ver o resultado.',
  'cmp.perDimension': 'Similaridade por dimensão',
  'cmp.breakdown': 'Detalhe do match',
  'cmp.na': 'n/d',
  'about.title': 'Sobre o Hiper-LGBT',
  'about.body': `<p>O Hiper-LGBT descreve identidade de gênero, expressão, sexo e atração como um <strong>politopo</strong>: uma região num espaço de 10 dimensões. Cada aspecto do Biscoito do Gênero vira duas réguas (feminilidade e masculinidade), e cada resposta é um intervalo, não um ponto.</p>
<p>Uma dimensão <strong>fluida</strong> percorre o próprio intervalo com o tempo. Num eixo espacial, ela vira um ponto em movimento; num canal de cor, a cor pulsa. Cada dimensão fluida tem o próprio ciclo, então os canais variam em velocidades diferentes.</p>
<p>A <strong>orientação</strong> é medida como atração por características. Rótulos como bissexual, lésbica ou assexual surgem do cruzamento entre atração e identidade.</p>
<h3>Como a comparação funciona</h3>
<p><strong>Similaridade:</strong> para cada dimensão, 1 menos a distância de Hausdorff entre os intervalos, max(|a₁ − a₂|, |b₁ − b₂|). O total é a média.</p>
<p><strong>Match A → B:</strong> para cada atração de A (sexual e romântica) e cada traço de B (identidade, expressão e sexo), a atração de A por cada polo é ponderada pelo quanto B tem daquele polo: (atrF·F + atrM·M) / (F + M). O total é a média das seis combinações. Se B não tem nenhum dos dois polos, usa-se a média das atrações. O match mútuo é √(A→B · B→A).</p>
<h3>Privacidade</h3>
<p>Nada é enviado nem armazenado. As respostas ficam no endereço da página, depois do <code>#</code>, parte que o navegador nunca envia ao servidor.</p>`,
  'about.cookieCredit':
    'Biscoito do Gênero: tradução da faberhaus play para o Genderbread Person, de Sam Killermann (It’s Pronounced Metrosexual).',
  'about.source': 'Código-fonte no GitHub',
  'aspect.identity': 'Identidade de gênero',
  'aspect.expression': 'Expressão de gênero',
  'aspect.sex': 'Sexo',
  'aspect.sexualAttraction': 'Atração sexual',
  'aspect.romanticAttraction': 'Atração romântica',
  'aspectHint.identity': 'Como você se sente por dentro.',
  'aspectHint.expression': 'Como você se apresenta: roupa, jeito, voz.',
  'aspectHint.sex': 'Suas características físicas.',
  'aspectHint.sexualAttraction': 'Por quais características você sente atração sexual.',
  'aspectHint.romanticAttraction': 'Por quais características você sente atração romântica.',
  'pole.trait.f': 'Feminilidade',
  'pole.trait.m': 'Masculinidade',
  'pole.expression.f': 'Feminina',
  'pole.expression.m': 'Masculina',
  'pole.attraction.f': 'Por feminilidade',
  'pole.attraction.m': 'Por masculinidade',
  'short.identity': 'Ident.',
  'short.expression': 'Expr.',
  'short.sex': 'Sexo',
  'short.sexualAttraction': 'Atr. sex.',
  'short.romanticAttraction': 'Atr. rom.',
  'short.f': 'F',
  'short.m': 'M',
};

type Dict = Record<keyof typeof pt, string>;

const en: Dict = {
  tagline: 'Every person is a shape in a space of many dimensions.',
  'tab.me': 'My polytope',
  'tab.compare': 'Compare',
  'tab.about': 'About',
  'q.title': 'Questionnaire',
  'q.intro':
    'Each aspect has two sliders, from 0 to 1. Mark an interval on each one: the wider it is, the more you feel the whole range. Tick “fluid” if the value changes over time.',
  'q.reference': 'Based on the Genderbread Person',
  'q.continuous': 'Continuous',
  'q.discrete': 'Discrete',
  'q.fluid': 'Fluid',
  'q.period': 'Cycle',
  'q.seconds': 's',
  'q.clear': 'Clear',
  'q.unanswered': 'no answer',
  'q.addPoint': '+ Add point',
  'q.newPoint': 'Point',
  'q.remove': 'Remove',
  'q.discreteHint': 'Tick the points that apply to you. With 1 point the value is 1; with 2, 0 and 1; with 3 or more, values are free.',
  'q.labelPlaceholder': 'label',
  'viz.title': 'Visualization',
  'viz.mapping': 'Which dimension goes to each channel?',
  'viz.none': '—',
  'viz.play': 'Pause',
  'viz.pause': 'Animate',
  'viz.speed': 'Speed',
  'viz.hint': 'Drag to rotate · scroll to zoom',
  'viz.parallel': 'All dimensions',
  'viz.parallelHint': 'Light band: the marked interval. Bold mark: the value right now.',
  'export.title': 'Export and load',
  'export.intro': 'This code holds all your answers. Nothing leaves your browser.',
  'export.copyCode': 'Copy code',
  'export.copyLink': 'Copy link',
  'export.copied': 'Copied!',
  'export.load': 'Load',
  'export.paste': 'Paste a code or link here',
  'export.invalid': 'Invalid code.',
  'export.reset': 'Start over',
  'export.resetConfirm': 'Erase all answers?',
  'cmp.title': 'Compare two people',
  'cmp.intro': 'Paste two people’s codes. The comparison runs only in your browser.',
  'cmp.a': 'Person A',
  'cmp.b': 'Person B',
  'cmp.useMine': 'Use mine',
  'cmp.similarity': 'Similarity',
  'cmp.similarityHint': 'How alike A and B feel, and whether they are attracted to the same characteristics.',
  'cmp.matchAB': 'Match A → B',
  'cmp.matchBA': 'Match B → A',
  'cmp.matchHint': 'How much of what one person looks for the other is: identity, expression and sex.',
  'cmp.mutual': 'Mutual match',
  'cmp.mutualHint': 'Geometric mean of both directions.',
  'cmp.waiting': 'Paste two valid codes to see the result.',
  'cmp.perDimension': 'Similarity per dimension',
  'cmp.breakdown': 'Match breakdown',
  'cmp.na': 'n/a',
  'about.title': 'About Hiper-LGBT',
  'about.body': `<p>Hiper-LGBT describes gender identity, expression, sex and attraction as a <strong>polytope</strong>: a region in a 10-dimensional space. Each aspect of the Genderbread Person becomes two sliders (femininity and masculinity), and every answer is an interval, not a point.</p>
<p>A <strong>fluid</strong> dimension sweeps its interval over time. On a spatial axis it becomes a moving point; on a color channel, the color pulses. Each fluid dimension has its own cycle, so channels change at different speeds.</p>
<p><strong>Orientation</strong> is measured as attraction to characteristics. Labels such as bisexual, lesbian or asexual emerge from crossing attraction with identity.</p>
<h3>How the comparison works</h3>
<p><strong>Similarity:</strong> for each dimension, 1 minus the Hausdorff distance between the intervals, max(|a₁ − a₂|, |b₁ − b₂|). The total is the mean.</p>
<p><strong>Match A → B:</strong> for each of A’s attractions (sexual and romantic) and each of B’s traits (identity, expression and sex), A’s attraction to each pole is weighted by how much of that pole B has: (attF·F + attM·M) / (F + M). The total is the mean of the six combinations. If B has neither pole, the mean attraction is used. Mutual match is √(A→B · B→A).</p>
<h3>Privacy</h3>
<p>Nothing is sent or stored. Answers live in the page address, after the <code>#</code>, the part browsers never send to the server.</p>`,
  'about.cookieCredit':
    'Biscoito do Gênero: faberhaus play’s Portuguese translation of the Genderbread Person by Sam Killermann (It’s Pronounced Metrosexual).',
  'about.source': 'Source code on GitHub',
  'aspect.identity': 'Gender identity',
  'aspect.expression': 'Gender expression',
  'aspect.sex': 'Sex',
  'aspect.sexualAttraction': 'Sexual attraction',
  'aspect.romanticAttraction': 'Romantic attraction',
  'aspectHint.identity': 'How you feel inside.',
  'aspectHint.expression': 'How you present yourself: clothes, manner, voice.',
  'aspectHint.sex': 'Your physical characteristics.',
  'aspectHint.sexualAttraction': 'Which characteristics you feel sexually attracted to.',
  'aspectHint.romanticAttraction': 'Which characteristics you feel romantically attracted to.',
  'pole.trait.f': 'Femininity',
  'pole.trait.m': 'Masculinity',
  'pole.expression.f': 'Feminine',
  'pole.expression.m': 'Masculine',
  'pole.attraction.f': 'To femininity',
  'pole.attraction.m': 'To masculinity',
  'short.identity': 'Ident.',
  'short.expression': 'Expr.',
  'short.sex': 'Sex',
  'short.sexualAttraction': 'Sex. att.',
  'short.romanticAttraction': 'Rom. att.',
  'short.f': 'F',
  'short.m': 'M',
};

export type Key = keyof typeof pt;
const dicts: Record<Lang, Dict> = { pt, en };

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem('hiper-lgbt.lang');
    if (saved === 'pt' || saved === 'en') return saved;
  } catch {
    /* storage unavailable */
  }
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

let lang: Lang = initialLang();

export const getLang = (): Lang => lang;

export function setLang(next: Lang): void {
  lang = next;
  try {
    localStorage.setItem('hiper-lgbt.lang', next);
  } catch {
    /* storage unavailable */
  }
}

export const t = (key: Key): string => dicts[lang][key];

export function poleLabel(aspect: AspectId, pole: Pole): string {
  const group =
    aspect === 'expression' ? 'expression' : aspect.endsWith('Attraction') ? 'attraction' : 'trait';
  return t(`pole.${group}.${pole}` as Key);
}

export const dimLabel = (aspect: AspectId, pole: Pole): string =>
  `${t(`aspect.${aspect}` as Key)} · ${poleLabel(aspect, pole)}`;

export const dimShort = (aspect: AspectId, pole: Pole): [string, string] => [
  t(`short.${aspect}` as Key),
  t(`short.${pole}` as Key),
];

/** Fill every element carrying data-i18n / data-i18n-html / data-i18n-placeholder. */
export function applyStatic(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n as Key);
  });
  root.querySelectorAll<HTMLElement>('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml as Key);
  });
  root.querySelectorAll<HTMLInputElement>('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder as Key);
  });
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
}

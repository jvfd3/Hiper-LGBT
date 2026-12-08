# Hiper-LGBT

[🇧🇷 Português](README.md) · 🇺🇸 English

> Every person is a shape in a space of many dimensions.

Hiper-LGBT is an experiment in describing gender identity, expression, attraction and
sex mathematically and visually. Instead of fitting into an acronym or a single slider,
each person becomes a **polytope**: a region in an N-dimensional space where every
dimension is one aspect of who they are.

Nothing is stored. Answers stay in your browser and can be exported as a code to reload
later or to compare with someone else.

## The idea

The *Genderbread Person* already splits identity, attraction, sex and expression into
independent sliders. Hiper-LGBT starts from it and goes one step further:

- **Every slider is an axis.** Each aspect has two sliders, femininity and masculinity,
  both from 0 to 1. So "neither" (0, 0) is different from "fully both" (1, 1).
- **Every answer is an interval, not a point.** Nobody has to be "exactly 0.7".
  If you feel somewhere between 0.4 and 0.8, you mark that interval.
- **The set of intervals forms a polytope**: each person's own shape.
- **Fluid identities change over time.** A fluid aspect sweeps its interval
  continuously, and the polytope pulses.

## Dimensions

5 aspects with 2 sliders each, that is, **10 dimensions** in the hypercube $[0,1]^{10}$.

| Aspect              | Sliders                          |
|---------------------|----------------------------------|
| Gender identity     | femininity, masculinity          |
| Gender expression   | feminine, masculine              |
| Sex                 | femininity, masculinity          |
| Sexual attraction   | to femininity, to masculinity    |
| Romantic attraction | to femininity, to masculinity    |

Orientation is measured as **attraction to characteristics**, not as "straight ↔ gay".
Labels such as bisexual, lesbian or asexual emerge from crossing attraction with
identity, without having to be picked upfront.

### Continuous and discrete dimensions

- **Continuous:** an interval $[a, b] \subseteq [0, 1]$ (a point when $a = b$),
  which can be marked as **fluid**.
- **Discrete:** every dimension is continuous by default, but can become a list of
  *(value, label)* pairs, values always in $[0, 1]$:
  - 1 option: value 1;
  - 2 options: values 0 and 1;
  - more than 2: free values, and you can add your own *(value, label)* pairs.

## Visualization

Nobody can see 10 dimensions, so the site lets you **choose which dimension goes to
each visual channel**:

| Channel | Static dimension                       | Fluid dimension                           |
|---------|----------------------------------------|-------------------------------------------|
| X, Y, Z | the polytope extends over the interval | a point moving along the axis, linked to the rest by edges |
| R, G, B | fixed color (the interval's midpoint)  | the channel pulses between the interval's ends across the whole polytope |

Each fluid dimension has **its own cycle** (in seconds), so different channels change at
different speeds. Example: a fluid identity with masculinity from 0 to 1 on **R**,
femininity from 0 to 1 on **G** and a static dimension on **B** makes R and G pulse each
at its own pace while B stays still.

As you answer the questionnaire, the shape is built on screen.

## Export, compare and match

Your answers become a short **code** kept in the page address (after the `#`, the part
that is never sent to any server). With it you can:

- **Reload** your answers later.
- **Similarity:** compare two people across all 10 dimensions. How alike do they feel,
  and are they attracted to the same characteristics?
- **Match:** compare one person's attraction with what the other person is, both ways.
  How much of what A looks for is B, and vice versa?

### Formulas

- **Similarity:** for each dimension, $1 - d_H$, where $d_H$ is the Hausdorff distance
  between the intervals, $\max(|a_1 - a_2|, |b_1 - b_2|)$. The total is the mean over the
  dimensions both people answered.
- **Match A → B:** A's attraction (sexual and romantic) is compared with **all** of B's
  traits: identity, expression and sex. For each pair, A's attraction to each pole is
  weighted by how much of that pole B has:
  $\dfrac{att_F \cdot F + att_M \cdot M}{F + M}$. The total is the mean of the 6 pairs, so
  it only reaches 100% when A likes B's identity, expression **and** sex. Intervals are
  summarized by their midpoints.
- **Mutual match:** $\sqrt{(A \to B) \cdot (B \to A)}$.

## Development

The site lives in [`site/`](site/) (TypeScript + [Three.js](https://threejs.org/), built
with [Vite](https://vite.dev/)).

```bash
cd site
npm install
npm run dev     # local server
npm test        # math tests
npm run build   # outputs site/dist
```

Every push to `main` runs the tests, builds the site and publishes it to GitHub Pages
through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The first time,
enable *Settings → Pages → Source: GitHub Actions*.

The story of how the idea came up is in [docs/origem.md](docs/origem.md) (Portuguese).

## References

- *The Genderbread Person*, by Sam Killermann ([It's Pronounced Metrosexual](https://www.itspronouncedmetrosexual.com/))
- *Biscoito do Gênero*, Portuguese translation by faberhaus play

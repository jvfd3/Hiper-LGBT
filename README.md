# Hiper-LGBT

🇧🇷 Português · [🇺🇸 English](README.en.md)

> Cada pessoa é uma forma num espaço de muitas dimensões.

O Hiper-LGBT é um experimento que tenta descrever identidade de gênero, expressão,
atração e sexo de forma matemática e visual. Em vez de caber numa sigla ou numa única
régua, cada pessoa vira um **politopo**: uma região num espaço N-dimensional, em que
cada dimensão é um aspecto de quem ela é.

Nada é armazenado. As respostas ficam só no seu navegador e podem ser exportadas como
um código para recarregar depois ou comparar com outra pessoa.

## A ideia

O *Biscoito do Gênero* (*Genderbread Person*) já separa identidade, atração, sexo e
expressão em réguas independentes. O Hiper-LGBT parte dele e vai um passo além:

- **Cada régua é um eixo.** Cada aspecto tem duas réguas, feminilidade e
  masculinidade, ambas de 0 a 1. Assim, "nenhum dos dois" (0, 0) é diferente de
  "os dois por completo" (1, 1).
- **Cada resposta é um intervalo, não um ponto.** Ninguém precisa ser "exatamente 0,7".
  Quem se sente entre 0,4 e 0,8 marca esse intervalo.
- **O conjunto dos intervalos forma um politopo**: a forma pessoal de cada um.
- **Identidades fluidas variam no tempo.** Um aspecto fluido percorre o próprio
  intervalo continuamente, e o politopo pulsa.

## Dimensões

São 5 aspectos com 2 réguas cada, ou seja, **10 dimensões** no hipercubo $[0,1]^{10}$.

| Aspecto              | Réguas                      |
|----------------------|-----------------------------|
| Identidade de gênero | feminilidade, masculinidade |
| Expressão de gênero  | feminina, masculina         |
| Sexo                 | feminilidade, masculinidade |
| Atração sexual       | por feminilidade, por masculinidade |
| Atração romântica    | por feminilidade, por masculinidade |

A orientação é medida pela **atração por características**, não como "hétero ↔ homo".
Rótulos como bissexual, lésbica ou assexual surgem do cruzamento entre atração e
identidade, sem precisar ser escolhidos de antemão.

### Dimensões contínuas e discretas

- **Contínua:** um intervalo $[a, b] \subseteq [0, 1]$ (um ponto quando $a = b$),
  que pode ser marcado como **fluido**.
- **Discreta:** toda dimensão é contínua por padrão, mas pode virar uma lista de pares
  *(valor, rótulo)*, com valores sempre em $[0, 1]$:
  - 1 opção: valor 1;
  - 2 opções: valores 0 e 1;
  - mais de 2: valores livres, e a pessoa pode adicionar pares *(valor, rótulo)*.

## Visualização

Ninguém enxerga em 10 dimensões, então o site deixa você **escolher qual dimensão vai
para cada canal visual**:

| Canal       | Dimensão estática                    | Dimensão fluida                          |
|-------------|--------------------------------------|------------------------------------------|
| X, Y, Z     | o politopo se estende pelo intervalo | um ponto que percorre o eixo, ligado aos demais por arestas |
| R, G, B     | cor fixa (o meio do intervalo)       | o canal pulsa entre os extremos do intervalo em todo o politopo |

Cada dimensão fluida tem o **próprio ciclo** (em segundos), então canais diferentes
variam em velocidades diferentes. Exemplo: identidade fluida com masculinidade de 0 a 1
em **R**, feminilidade de 0 a 1 em **G** e uma dimensão estática em **B** faz R e G
pulsarem cada um no seu ritmo, enquanto B fica parado.

Conforme você responde ao questionário, a forma vai sendo construída na tela.

## Exportar, comparar e dar match

As respostas viram um **código** curto, que fica no endereço da página (depois do `#`,
parte que nunca é enviada a servidor nenhum). Com ele, é possível:

- **Recarregar** as próprias respostas depois.
- **Similaridade:** comparar duas pessoas nas 10 dimensões. Quão parecido elas se
  sentem e se atraem pelas mesmas características?
- **Match:** comparar a atração de uma com o que a outra é, nos dois sentidos.
  Quanto do que A procura B é, e vice-versa?

### Fórmulas

- **Similaridade:** em cada dimensão, $1 - d_H$, onde $d_H$ é a distância de Hausdorff
  entre os intervalos, $\max(|a_1 - a_2|, |b_1 - b_2|)$. O total é a média das dimensões
  que as duas pessoas responderam.
- **Match A → B:** a atração de A (sexual e romântica) é comparada com **todos** os traços
  de B: identidade, expressão e sexo. Para cada par, a atração de A por cada polo é
  ponderada pelo quanto B tem daquele polo:
  $\dfrac{atr_F \cdot F + atr_M \cdot M}{F + M}$. O total é a média dos 6 pares, então só
  dá 100% quando A gosta da identidade, da expressão **e** do sexo de B. Os intervalos
  entram pelo ponto médio.
- **Match mútuo:** $\sqrt{(A \to B) \cdot (B \to A)}$.

## Desenvolvimento

O site fica em [`site/`](site/) (TypeScript + [Three.js](https://threejs.org/), com build
pelo [Vite](https://vite.dev/)).

```bash
cd site
npm install
npm run dev     # servidor local
npm test        # testes da parte matemática
npm run build   # gera site/dist
```

Cada push na `main` roda os testes, gera o site e publica no GitHub Pages pelo workflow
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Na primeira vez, ative
em *Settings → Pages → Source: GitHub Actions*.

A história de como a ideia surgiu está em [docs/origem.md](docs/origem.md).

## Referências

- *The Genderbread Person*, de Sam Killermann ([It's Pronounced Metrosexual](https://www.itspronouncedmetrosexual.com/))
- *Biscoito do Gênero*, tradução da faberhaus play

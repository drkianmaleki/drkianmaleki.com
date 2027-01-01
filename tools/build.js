// drkianmaleki.com — regenerate the typeset equations and the SVG figure (Figure 1) in index.html.
//
//   cd tools && npm install && node build.js
//
// index.html keeps the generated SVG inline between markers such as
//   <!-- generated:EQ1 --> ... <!-- /generated:EQ1 -->
// This script re-renders every marked block from the definitions below and writes
// index.html back. The live site needs no build step: commit the regenerated index.html.
//
// To change an equation, edit its TeX string in EQ. Then run the command above.
const fs = require('fs');
const path = require('path');
const INDEX = path.join(__dirname, '..', 'index.html');

const EQ = {
  // numbered equations, all from the PRB paper (main.tex)
  EQ1: { tex: String.raw`\mathcal{H} \;=\; \mathcal{H}_d + \mathcal{H}_e + \mathcal{H}_{ext} \;=\; \sum_{\langle i,j\rangle}\Big\{ D\,\big(3\,(\mathbf{S}_i\!\cdot\!\hat{r})(\mathbf{S}_j\!\cdot\!\hat{r})\big) - D\,\mathbf{S}_i\!\cdot\!\mathbf{S}_j - J_o\,\mathbf{S}_i\!\cdot\!\mathbf{S}_j \Big\} \;-\; \sum_i \frac{g_L\,\mu_B}{\hbar}\,\mathbf{S}_i\!\cdot\!\mathbf{B}_{ext}`,
         alt: 'The Hamiltonian equals the dipolar, exchange and external-field terms: a sum over neighbor pairs of D times 3 (S_i dot r hat)(S_j dot r hat) minus D S_i dot S_j minus J_o S_i dot S_j, minus a sum over sites of g_L mu_B over h-bar times S_i dot B_ext' },
  EQ2: { tex: String.raw`i\,\frac{d}{dt}\,b \;=\; H_{11}\,b + H_{12}\,b^{\dagger}, \qquad i\,\frac{d}{dt}\,b^{\dagger} \;=\; -H_{21}\,b - H_{22}\,b^{\dagger}`,
         alt: 'i d b over dt equals H_11 b plus H_12 b dagger; i d b dagger over dt equals minus H_21 b minus H_22 b dagger' },
  EQ3: { tex: String.raw`\left|\, H - \omega\,\mathcal{I}_{-} \right| \;=\; 0, \qquad \mathcal{I}_{-} = \begin{pmatrix} \mathcal{I} & 0 \\ 0 & -\mathcal{I} \end{pmatrix}`,
         alt: 'the determinant of H minus omega I-minus equals zero, where I-minus is the block-diagonal matrix of identity and minus identity' },
};

function fmt(n) { return Number(n.toFixed(2)); }

// Figure 1: schematic two-branch magnon dispersion across the first Brillouin zone.
function dispersionSVG() {
  const W = 380, H = 270, L = 44, R = 16, T = 18, B = 44;
  const pw = W - L - R, ph = H - T - B;
  const kmin = -Math.PI, kmax = Math.PI, wmax = 2.0;
  const X = k => L + (k - kmin) / (kmax - kmin) * pw;
  const Y = w => T + ph - (w / wmax) * ph;
  const w1 = k => Math.sqrt(0.3 ** 2 + 1.2 ** 2 * Math.sin(k / 2) ** 2);
  const w2 = k => Math.sqrt(1.7 ** 2 - 0.9 ** 2 * Math.sin(k / 2) ** 2);
  const pathOf = f => {
    let d = '';
    for (let i = 0; i <= 160; i++) {
      const k = kmin + (kmax - kmin) * i / 160;
      d += (i ? ' L' : 'M') + fmt(X(k)) + ' ' + fmt(Y(f(k)));
    }
    return d;
  };
  const grid = [0.5, 1.0, 1.5].map(w =>
    `<line x1="${L}" x2="${L + pw}" y1="${fmt(Y(w))}" y2="${fmt(Y(w))}" stroke="var(--rule)" stroke-width="1"/>`).join('');
  const zone = [kmin, kmax].map(k =>
    `<line x1="${fmt(X(k))}" x2="${fmt(X(k))}" y1="${T}" y2="${T + ph}" stroke="currentColor" stroke-width="1" stroke-dasharray="3 4" opacity=".55"/>`).join('');
  const gapY1 = Y(0), gapY2 = Y(w1(0));
  return `<svg class="plot plot--disp" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic magnon dispersion: two branches across the Brillouin zone with a gap at k equals zero">
  ${grid}${zone}
  <line x1="${L}" x2="${L + pw}" y1="${T + ph}" y2="${T + ph}" stroke="currentColor" stroke-width="1"/>
  <line x1="${L}" x2="${L}" y1="${T}" y2="${T + ph}" stroke="currentColor" stroke-width="1"/>
  <path d="${pathOf(w1)}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="${pathOf(w2)}" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linejoin="round"/>
  <line x1="${fmt(X(0))}" x2="${fmt(X(0))}" y1="${fmt(gapY1)}" y2="${fmt(gapY2)}" stroke="var(--accent)" stroke-width="1"/>
  <line x1="${fmt(X(0) - 4)}" x2="${fmt(X(0) + 4)}" y1="${fmt(gapY2)}" y2="${fmt(gapY2)}" stroke="var(--accent)" stroke-width="1"/>
  <text x="${fmt(X(0) + 7)}" y="${fmt((gapY1 + gapY2) / 2 + 4)}" fill="var(--accent)">Δ</text>
  <circle cx="${fmt(X(kmax))}" cy="${fmt(Y(w1(kmax)))}" r="2.6" fill="currentColor"/>
  <circle cx="${fmt(X(kmax))}" cy="${fmt(Y(w2(kmax)))}" r="2.6" fill="var(--accent)"/>
  <text x="${fmt(X(kmin))}" y="${H - 22}" text-anchor="middle">−π/a</text>
  <text x="${fmt(X(0))}" y="${H - 22}" text-anchor="middle">0</text>
  <text x="${fmt(X(kmax))}" y="${H - 22}" text-anchor="middle">π/a</text>
  <text x="${fmt(L + pw / 2)}" y="${H - 6}" text-anchor="middle">k</text>
  <text x="${L - 10}" y="${T + 8}" text-anchor="end" font-style="italic">ħω</text>
  <text x="${L - 10}" y="${T + ph + 4}" text-anchor="end">0</text>
  <text x="${fmt(X(1.4))}" y="${fmt(Y(w1(1.4)) + 18)}" font-size="12.5" opacity=".85">ω₁(k)</text>
  <text x="${fmt(X(1.4))}" y="${fmt(Y(w2(1.4)) - 9)}" font-size="12.5" fill="var(--accent)">ω₂(k)</text>
</svg>`;
}

function replaceBlock(html, key, inner) {
  const open = `<!-- generated:${key} -->`, close = `<!-- /generated:${key} -->`;
  const a = html.indexOf(open), b = html.indexOf(close);
  if (a < 0 || b < a) throw new Error(`index.html has no block for ${key}`);
  if (html.indexOf(open, a + 1) >= 0) throw new Error(`index.html has more than one block for ${key}`);
  return html.slice(0, a + open.length) + inner + html.slice(b);
}

require('mathjax').init({
  loader: { load: ['input/tex', 'output/svg'] },
  tex: { packages: ['base', 'ams'] },
  svg: { fontCache: 'local' },
}).then(MathJax => {
  const adaptor = MathJax.startup.adaptor;
  let html = fs.readFileSync(INDEX, 'utf8');
  for (const [key, { tex, alt }] of Object.entries(EQ)) {
    const node = MathJax.tex2svg(tex, { display: true });
    let svg = adaptor.outerHTML(node).match(/<svg[\s\S]*<\/svg>/)[0];
    svg = svg.replace(/<svg /, alt ? `<svg aria-label="${alt.replace(/"/g, '&quot;')}" ` : '<svg aria-hidden="true" ');
    html = replaceBlock(html, key, svg);
  }
  html = replaceBlock(html, 'FIG_DISPERSION', dispersionSVG());
  fs.writeFileSync(INDEX, html);
  console.log('index.html regenerated:', Object.keys(EQ).length, 'equations, 1 figure');
}).catch(err => { console.error(err); process.exit(1); });

// Paisagens ilustradas do design Routines (Foco, Pausa curta e Pausa longa),
// portadas sem alterações do componente Cenário do design system. As formas
// são geometria gerada; as cores vêm das variáveis --c-* da classe r-modo-*.
import { createElement as h, type CSSProperties, type ReactNode } from "react"

export type Modo = "foco" | "curta" | "longa"

export interface CenaSVGProps {
  modo: Modo
  uid: string
  astro?: boolean
  grao?: boolean
  ajuste?: string
  className?: string
}

function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}

// Gerador pseudoaleatório determinístico: a mesma cena no servidor e no cliente.
function rnd(seed: number) {
  let s = seed
  return function () {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const v = (n: string) => 'var(--c-' + n + ')'
const fill = (n: string, extra?: CSSProperties): CSSProperties => Object.assign({ fill: v(n) }, extra || {})
function P(d: string, n: string, extra?: CSSProperties) { return h('path', { d: d, style: fill(n, extra), key: d.slice(0, 24) + n }); }

function camada(n: number, filhos: ReactNode[]) { return h('g', { key: 'prof' + n, className: 'r-prof r-prof--' + n }, filhos); }
function atraso(n: number, ciclo: number) { return -((n * 0.73) % ciclo).toFixed(2) + 's' }
function mover(classe: string, key: string, filho: ReactNode, n: number, ciclo: number) { return h('g', { key: key, className: classe, style: { animationDelay: atraso(n, ciclo) } }, filho); }

function nuvem(x: number, y: number, s: number, o: number, key: string) {
  return mover('r-nuvem', key, h('path', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')', style: fill('nuvem', { opacity: o }),
    d: 'M0 40C10 22 34 20 48 28C52 6 86 -4 106 14C118 -6 160 -2 166 24C186 14 212 22 214 36C238 30 262 36 276 46C200 54 70 54 -40 46C-30 40 -14 36 0 40Z' }), x, 28);
}
function grou(x: number, y: number, s: number, key: string) {
  return mover('r-grou', key, h('path', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')', style: fill('brilho', { opacity: 0.9 }),
    d: 'M0 8C10 -2 20 0 26 9C34 -4 46 -6 58 0C46 1 36 6 31 14L38 17L27 17L22 15C17 9 9 6 0 8Z' }), x, 14);
}
function junco(seed: number, x0: number, x1: number, n: number, hmin: number, hmax: number, key: string) {
  const r = rnd(seed), out: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), hh = hmin + r() * (hmax - hmin), lean = (r() - 0.35) * 70, w = 3 + r() * 5;
    out.push(h('path', { key: i, style: fill(r() > 0.82 ? 'serra-3' : 'frente'), d: 'M' + (x - w) + ' 905Q' + (x - w / 2) + ' ' + (900 - hh * 0.6) + ' ' + (x + lean) + ' ' + (900 - hh) + 'Q' + (x + w) + ' ' + (900 - hh * 0.55) + ' ' + (x + w) + ' 905Z' }));
  }
  return h('g', { key: key, className: 'r-junco', style: { animationDelay: atraso(seed, 7) } }, out);
}
function pinheiro(x: number, y: number, s: number, key: string) {
  return h('path', { key: key, transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')', style: fill('frente'),
    d: 'M0 -190L26 -132L12 -136L40 -84L20 -90L52 -36L26 -44L64 8L6 -4L8 20L-8 20L-6 -4L-64 8L-26 -44L-52 -36L-20 -90L-40 -84L-12 -136L-26 -132Z' });
}
function reflexos(seed: number, x0: number, x1: number, y0: number, y1: number, n: number, cx0: number | null, key: string) {
  const r = rnd(seed), out: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const y = y0 + r() * (y1 - y0), spread = 40 + (y - y0) * 1.6;
    const x = cx0 != null ? cx0 + (r() - 0.5) * spread * 2.2 : x0 + r() * (x1 - x0), w = 18 + r() * 110;
    out.push(h('rect', { key: i, x: x - w / 2, y: y, width: w, height: 2 + r() * 2.5, rx: 2, className: i % 2 ? undefined : 'r-brilha', style: fill('brilho', { opacity: 0.18 + r() * 0.5, animationDelay: atraso(i, 4) }) }));
  }
  return h('g', { key: key }, out);
}
function lotus(x: number, y: number, s: number, key: string) {
  return h('g', { key: key, transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' },
    h('g', { className: 'r-boia', style: { animationDelay: atraso(x, 6) } }, h('ellipse', { cx: 0, cy: 12, rx: 46, ry: 9, style: fill('frente', { opacity: 0.8 }) }),
    ['M0 10C-12 -6 -10 -22 0 -34C10 -22 12 -6 0 10Z', 'M0 10C-24 6 -34 -8 -34 -22C-16 -18 -6 -6 0 10Z', 'M0 10C24 6 34 -8 34 -22C16 -18 6 -6 0 10Z', 'M0 11C-26 16 -42 6 -48 -4C-28 -6 -12 0 0 11Z', 'M0 11C26 16 42 6 48 -4C28 -6 12 0 0 11Z'].map(function (d: string, i: number) {
      return h('path', { key: i, d: d, style: fill(i === 0 ? 'astro' : 'nuvem', { opacity: i > 2 ? 0.75 : 0.95 }) });
    })));
}

function cenaFoco(sol: boolean, uid: string) {
  return [
    camada(1, [
    sol ? h('g', { key: 'sol' }, h('circle', { cx: 1010, cy: 520, r: 190, style: fill('astro', { opacity: 0.14 }) }), h('circle', { cx: 1010, cy: 520, r: 104, style: fill('astro') })) : null,
    nuvem(90, 330, 1.5, 0.28, 'n1'), nuvem(1180, 250, 1.15, 0.45, 'n2'), nuvem(640, 400, 0.9, 0.35, 'n3'),
    grou(1380, 318, 0.8, 'g1'), grou(1448, 352, 0.6, 'g2'), grou(1330, 366, 0.45, 'g3')
    ]),
    camada(2, [
    h('path', { key: 'distante', fill: 'url(#' + uid + 'l)', d: 'M0 590C120 560 190 488 300 500C390 510 430 575 540 556C640 540 690 420 800 440C860 452 890 530 970 548C1070 570 1150 400 1250 350C1285 332 1305 372 1340 362C1410 372 1450 482 1600 452V900H0Z' }),
    P('M800 440C860 452 890 530 970 548C910 556 850 612 765 650C815 570 770 505 800 440ZM1250 350C1285 332 1305 372 1340 362C1410 372 1450 482 1600 452V515C1500 540 1430 470 1385 455C1400 510 1360 540 1300 575C1340 480 1270 420 1250 350Z', 'astro', { opacity: 0.34 }),
    P('M0 600C110 590 200 640 330 628C480 614 560 540 690 566C820 592 880 668 1040 660C1190 652 1260 560 1390 552C1480 548 1540 590 1600 578V900H0Z', 'serra-2'),
    h('rect', { key: 'nevoa', x: 0, y: 636, width: 1600, height: 46, style: fill('nuvem', { opacity: 0.22 }) }),
    h('rect', { key: 'agua', x: 0, y: 680, width: 1600, height: 220, style: fill('agua') }),
    reflexos(11, 100, 1500, 690, 860, 46, 1010, 'r1'), reflexos(29, 0, 1600, 690, 840, 22, null, 'r2'),
    P('M0 560C90 552 170 604 260 650C330 686 420 690 520 700C380 722 180 716 0 726Z', 'serra-3'),
    P('M1600 600C1500 606 1440 660 1330 684C1250 700 1180 696 1090 710C1230 736 1430 728 1600 742Z', 'serra-3'),
    /* casa de chá: o refúgio da marca */
    h('g', { key: 'casa', transform: 'translate(1352 686)' },
      h('path', { d: 'M-70 -42Q-34 -50 0 -88Q34 -50 70 -42Q40 -36 0 -40Q-40 -36 -70 -42Z', style: fill('frente') }),
      h('rect', { x: -40, y: -40, width: 80, height: 40, style: fill('frente') }),
      h('rect', { x: -24, y: -30, width: 14, height: 22, style: fill('astro') }), h('rect', { x: 8, y: -30, width: 14, height: 22, style: fill('astro') }),
      h('rect', { x: -18, y: 18, width: 6, height: 40, style: fill('astro', { opacity: 0.35 }) }), h('rect', { x: 14, y: 14, width: 6, height: 54, style: fill('astro', { opacity: 0.3 }) })),
    pinheiro(1500, 706, 0.9, 'p1'), pinheiro(1445, 710, 0.55, 'p2'), pinheiro(92, 690, 0.75, 'p3'), pinheiro(152, 702, 0.45, 'p4')
    ]),
    camada(3, [
    P('M0 800C130 772 250 826 400 858C520 884 640 880 760 900H0Z', 'frente'), P('M1600 780C1470 796 1380 852 1230 876C1160 888 1080 892 1030 900H1600Z', 'frente'),
    junco(5, -10, 330, 70, 60, 210, 'j1'), junco(9, 1270, 1610, 60, 50, 180, 'j2')
    ])
  ];
}

function cenaCurta(sol: boolean) {
  const r = rnd(71), veios: ReactNode[] = [];
  for (let i = 0; i < 62; i++) {
    const x = 930 + r() * 250, y = 250 + r() * 130, len = 170 + r() * 330;
    veios.push(h('rect', { key: i, x: x, y: y, width: 2 + r() * 7, height: Math.min(len, 700 - y), rx: 4, className: 'r-veio', style: fill(r() > 0.75 ? 'astro' : 'brilho', { opacity: 0.12 + r() * 0.45, animationDelay: atraso(i, 2.8), animationDuration: (1.8 + (i % 5) * 0.35) + 's' }) }));
  }
  return [
    camada(1, [
    sol ? h('circle', { key: 'sol', cx: 430, cy: 230, r: 62, style: fill('astro', { opacity: 0.9 }) }) : null,
    nuvem(220, 300, 1.2, 0.18, 'n1')
    ]),
    camada(2, [
    P('M0 520C150 470 260 540 400 500C520 466 600 520 720 500C900 470 1000 520 1180 490C1350 460 1480 500 1600 480V900H0Z', 'serra-1'),
    P('M700 900C720 620 780 520 790 420C800 330 870 300 930 262C960 244 1000 250 1030 256V900Z', 'serra-2'),
    P('M1090 250C1160 236 1200 206 1290 222C1350 150 1470 190 1600 120V900H1090Z', 'serra-2'),
    h('path', { key: 'queda', d: 'M928 262Q1060 236 1182 250L1210 700H920Z', style: fill('brilho', { opacity: 0.3 }) }),
    h('g', { key: 'veios' }, veios),
    P('M1180 330C1230 300 1300 340 1330 420C1420 430 1470 520 1460 610C1540 620 1580 690 1600 700V900H1170C1150 760 1220 640 1180 560C1230 500 1150 420 1180 330Z', 'serra-3'),
    P('M940 420C900 470 950 520 880 580C830 620 850 700 800 760H640C700 690 690 600 760 560C770 480 860 400 940 420Z', 'serra-3'),
    P('M1330 420C1420 430 1470 520 1460 610C1420 560 1350 540 1300 548C1340 500 1350 460 1330 420ZM940 420C900 470 950 520 880 580C890 510 860 470 800 470C840 430 890 410 940 420Z', 'nuvem', { opacity: 0.28 }),
    h('rect', { key: 'agua', x: 0, y: 690, width: 1600, height: 210, style: fill('agua') }),
    nuvem(860, 654, 1.5, 0.55, 'e1'), nuvem(1040, 668, 0.9, 0.7, 'e2'),
    reflexos(41, 200, 1500, 730, 880, 60, 1050, 'r1'),
    P('M300 780C320 730 400 716 450 748C490 770 480 792 440 800C390 808 320 804 300 780ZM1260 812C1290 748 1400 736 1450 790C1470 820 1430 836 1370 838C1310 838 1270 832 1260 812Z', 'serra-3'),
    lotus(570, 800, 1, 'l1'), lotus(690, 850, 0.65, 'l2'), lotus(1180, 790, 0.7, 'l3')
    ]),
    camada(3, [
    P('M0 560C60 600 40 680 140 712C230 740 220 830 340 900H0Z', 'frente'), P('M1600 640C1520 690 1560 760 1470 800C1420 824 1440 870 1400 900H1600Z', 'frente'),
    ['M120 790C180 690 270 660 350 668C280 696 200 740 150 820Z', 'M100 800C110 690 170 620 240 590C200 660 160 720 140 820Z', 'M90 820C60 720 70 650 20 590C110 640 140 720 130 830Z', 'M1480 830C1430 740 1360 718 1290 724C1360 750 1420 790 1450 860Z', 'M1520 820C1500 720 1530 650 1580 610C1580 690 1570 760 1560 840Z'].map(function (d: string) { return P(d, 'frente'); }),
    junco(13, -10, 260, 34, 40, 150, 'j1'), junco(17, 1380, 1610, 34, 40, 150, 'j2')
    ])
  ];
}

function cenaLonga(sol: boolean) {
  const r = rnd(101), estrelas: ReactNode[] = [], vaga: ReactNode[] = [], lant: ReactNode[] = [];
  for (let i = 0; i < 110; i++) estrelas.push(h('circle', { key: i, cx: r() * 1600, cy: r() * 430, r: 0.8 + r() * 1.8, className: i % 3 ? undefined : 'r-estrela', style: fill('astro', { opacity: 0.25 + r() * 0.7, animationDelay: atraso(i, 4) }) }));
  [[260, 744, 1], [430, 792, 1.25], [640, 730, 0.7], [820, 806, 1.1], [1010, 748, 0.8], [1150, 826, 1.3], [1360, 762, 0.85], [560, 842, 0.9]].forEach(function (l: number[], i: number) {
    const x = l[0], y = l[1], s = l[2];
    lant.push(h('g', { key: 'f' + i, transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' }, h('g', { className: 'r-boia', style: { animationDelay: atraso(i * 3, 6) } },
      h('circle', { cy: -14, r: 40, style: fill('brilho', { opacity: 0.13 }) }),
      h('path', { d: 'M-14 0L-18 -30Q0 -38 18 -30L14 0Z', style: fill('brilho') }),
      h('rect', { x: -22, y: 0, width: 44, height: 5, style: fill('frente') }),
      h('rect', { x: -10, y: 12, width: 20, height: 3, style: fill('brilho', { opacity: 0.6 }) }), h('rect', { x: -16, y: 22, width: 32, height: 2.500, style: fill('brilho', { opacity: 0.35 }) }))));
  });
  [[860, 360, 0.7], [952, 262, 0.45], [1130, 400, 0.55], [1240, 300, 0.35], [780, 190, 0.3]].forEach(function (l: number[], i: number) {
    lant.push(h('g', { key: 'c' + i, transform: 'translate(' + l[0] + ' ' + l[1] + ') scale(' + l[2] + ')' }, h('g', { className: 'r-sobe', style: { animationDelay: atraso(i * 5, 12) } },
      h('circle', { r: 54, style: fill('brilho', { opacity: 0.14 }) }), h('path', { d: 'M-16 24L-24 -18Q0 -42 24 -18L16 24Z', style: fill('brilho') }))));
  });
  for (let j = 0; j < 38; j++) { const fx = j % 2 ? r() * 420 : 1180 + r() * 420; vaga.push(h('circle', { key: j, cx: fx, cy: 620 + r() * 250, r: 1.5 + r() * 2.5, className: 'r-vaga', style: fill('brilho', { opacity: 0.35 + r() * 0.6, animationDelay: atraso(j, 5) }) })); }
  return [
    camada(1, [
    h('g', { key: 'est' }, estrelas),
    sol ? h('g', { key: 'lua' }, h('circle', { cx: 1080, cy: 220, r: 150, style: fill('astro', { opacity: 0.07 }) }), h('path', { d: 'M1112 148A78 78 0 1 0 1154 262A66 66 0 0 1 1112 148Z', style: fill('astro') })) : null,
    nuvem(760, 300, 1.4, 0.2, 'n1'), nuvem(60, 430, 1.1, 0.25, 'n2')
    ]),
    camada(2, [
    P('M0 560C140 540 240 450 360 466C470 480 520 560 650 548C780 536 880 420 1000 438C1120 458 1160 560 1290 552C1420 544 1500 480 1600 490V900H0Z', 'serra-1'),
    P('M0 630C150 600 230 650 380 636C520 622 640 566 790 590C930 612 1020 660 1180 640C1340 620 1450 570 1600 590V900H0Z', 'serra-2'),
    P('M0 672C180 650 300 690 470 684C660 676 760 650 940 668C1120 686 1280 690 1600 650V710H0Z', 'serra-3'),
    h('rect', { key: 'agua', x: 0, y: 692, width: 1600, height: 208, style: fill('agua') }),
    reflexos(53, 0, 1600, 704, 870, 34, null, 'r1'),
    h('g', { key: 'lant' }, lant)
    ]),
    camada(3, [
    P('M0 780C110 764 190 822 300 860C380 888 460 890 540 900H0Z', 'frente'), P('M1600 744C1500 760 1440 830 1320 866C1240 890 1180 892 1120 900H1600Z', 'frente'),
    pinheiro(110, 790, 1.5, 'p1'), pinheiro(220, 836, 0.8, 'p2'), pinheiro(1510, 770, 1.2, 'p3'),
    junco(23, -10, 420, 54, 30, 140, 'j1'), junco(31, 1230, 1610, 50, 30, 140, 'j2'),
    h('g', { key: 'vaga' }, vaga)
    ])
  ];
}

const CENAS: Record<Modo, (sol: boolean, uid: string) => ReactNode[]> = { foco: cenaFoco, curta: cenaCurta, longa: cenaLonga }
const DESC: Record<Modo, string> = { foco: 'Vale ao entardecer com lago e casa de chá', curta: 'Cascata com pedras e flores de lótus', longa: 'Lago à noite com lanternas flutuantes' };

export function CenaSVG(p: CenaSVGProps) {
  const modo = p.modo, id = p.uid;
  return h('svg', { className: cx('r-cena__svg', p.className), viewBox: '0 0 1600 900', preserveAspectRatio: p.ajuste || 'xMidYMax slice', role: 'img', 'aria-label': DESC[modo], xmlns: 'http://www.w3.org/2000/svg' },
    h('defs', null,
      h('linearGradient', { id: id + 'c', x1: 0, y1: 0, x2: 0, y2: 1 },
        h('stop', { offset: '0', style: { stopColor: v('ceu-alto') } }), h('stop', { offset: modo === 'foco' ? '0.34' : '0.42', style: { stopColor: v('ceu-meio') } }), h('stop', { offset: modo === 'foco' ? '0.64' : '0.74', style: { stopColor: v('ceu-baixo') } })),
      h('linearGradient', { id: id + 'l', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 350, x2: 0, y2: 640 },
        h('stop', { offset: '0', style: { stopColor: v('astro') } }), h('stop', { offset: '0.4', style: { stopColor: v('ceu-baixo') } }), h('stop', { offset: '1', style: { stopColor: v('serra-1') } })),
      h('filter', { id: id + 'g', x: '0', y: '0', width: '100%', height: '100%' },
        h('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.8', numOctaves: 2, seed: 4, stitchTiles: 'stitch' }),
        h('feColorMatrix', { type: 'saturate', values: '0' }))),
    h('rect', { width: 1600, height: 900, fill: 'url(#' + id + 'c)' }),
    CENAS[modo](p.astro !== false, id),
    p.grao === false ? null : h('rect', { width: 1600, height: 900, filter: 'url(#' + id + 'g)', style: { opacity: 0.16, mixBlendMode: 'soft-light' } }));
}

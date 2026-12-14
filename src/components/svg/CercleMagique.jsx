// React
import { useId } from "react";

// Style
import '@/css/connexion/cercleMagique.css';


const C = 272; // centre du viewBox 544x544

/* Point polaire autour d'un centre quelconque (0° = haut, sens horaire) */
const polarDe = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
};
const fmt = (n) => Math.round(n * 100) / 100;

/* Couleurs néon de la roue */
const NEON = "#E6CCFF";      // trait lumineux
const NEON_DOUX = "#C084FC"; // traits secondaires
const SOMBRE = "#0D0626";    // fond des médaillons
const COULEUR_INTERIEUR = "#E35C98"; // rose : traits à l'intérieur de la bande (étoile, anneau, cœur)

/* Étoile polygonale {n/k} : n sommets sur un cercle, reliés de k en k */
const etoilePolygone = (cx, cy, r, n, k, depart = 0) => {
  const pts = Array.from({ length: n }, (_, i) => polarDe(cx, cy, r, depart + (i * 360) / n));
  let d = "";
  let i = 0;
  // Si n et k ont un diviseur commun, l'étoile est faite de plusieurs boucles
  const boucles = n % k === 0 ? k : 1;
  for (let b = 0; b < boucles; b++) {
    i = b;
    for (let s = 0; s <= n / boucles; s++) {
      const [x, y] = pts[i % n];
      d += `${s === 0 ? "M" : "L"}${fmt(x)} ${fmt(y)}`;
      i += k;
    }
    d += "Z";
  }
  return d;
};

/* Anneau quadrillé (losanges) entre deux rayons, comme sur les médaillons */
const treillis = (cx, cy, r1, r2, n) => {
  let d = "";
  const pas = 360 / n;
  for (let i = 0; i < n; i++) {
    const a = i * pas;
    const [x1, y1] = polarDe(cx, cy, r1, a);
    const [x2, y2] = polarDe(cx, cy, r2, a + pas);
    const [x3, y3] = polarDe(cx, cy, r2, a - pas);
    d += `M${fmt(x1)} ${fmt(y1)}L${fmt(x2)} ${fmt(y2)}M${fmt(x1)} ${fmt(y1)}L${fmt(x3)} ${fmt(y3)}`;
  }
  return d;
};

/* 5 médaillons posés sur la bande de runes, chacun avec sa rune (repère local centré) */
/* Symboles des 5 médaillons (repère local centré, environ ±11).
   « plein » = forme remplie, sinon simple trait. */
const SYMBOLES_MEDAILLON = [
  {
    nom: "eau", // triangle pointe en bas + vague
    traits: [
      { d: "M-11 -8H11L0 11Z" },
      { d: "M-5.5 -3Q-2.75 -6 0 -3T5.5 -3" },
    ],
  },
  {
    nom: "feu", // triangle pointe en haut + flamme
    traits: [
      { d: "M0 -11L11 8H-11Z" },
      { d: "M0 5.5C-3.2 3.5 -2.6 0 0 -3.5C0.4 -0.8 2.8 0.6 2.4 3C2.2 4.4 1.2 5.2 0 5.5Z", plein: true },
    ],
  },
  {
    nom: "prestige", // couronne
    traits: [
      { d: "M-10 6V-6L-5 0L0 -9L5 0L10 -6V6Z" },
      { d: "M-10 10H10" },
    ],
  },
  {
    nom: "sanctuaire", // temple : fronton, colonnes, socle
    traits: [
      { d: "M-11 -4L0 -11L11 -4Z" },
      { d: "M-7 -1V7M0 -1V7M7 -1V7" },
      { d: "M-11 10H11" },
    ],
  },
  {
    nom: "magie noire", // croissant de lune + étoile
    traits: [
      { d: "M1 -9.54A10 10 0 1 0 1 9.54A11 11 0 0 1 1 -9.54Z" },
      { d: "M6.5 -3.5L7.3 -0.8L10 0L7.3 0.8L6.5 3.5L5.7 0.8L3 0L5.7 -0.8Z", plein: true },
    ],
  },
];
const R_MEDAILLON = 226;
const MEDAILLONS = SYMBOLES_MEDAILLON.map((symbole, i) => {
  const [x, y] = polarDe(C, C, R_MEDAILLON, i * 72);
  return { x: fmt(x), y: fmt(y), symbole, treillis: treillis(x, y, 20, 30, 18) };
});

/* 40 runes autour de l'anneau extérieur (fill: true = tracé converti en forme pleine) */
const RUNES = [
  { d: "M272 37.6267V45.7867M274.448 40.0747L272 37.6267L269.552 40.0747" },
  { d: "M306.215 40.1046L304.938 48.1642L311.051 40.8705L309.774 48.9301L306.215 40.1046Z" },
  { d: "M342.105 48.3125L344.24 57.5861M346.762 49.8254L339.584 56.0731" },
  { d: "M378.391 63.1861L374.687 70.4567M375.469 63.5288L376.539 66.8214L379.831 65.7516" },
  { d: "M409.764 82.3792L409.346 87.1189L404.967 88.9808L405.385 84.2411L409.764 82.3792Z" },
  { d: "M430.798 110.894L436.568 105.124L437.434 108.874L433.683 108.009L433.106 113.202" },
  { d: "M460.481 134.056L456.881 134.654L455.199 137.893M461.44 135.376L459.759 138.615L456.159 139.213" },
  { d: "M472.432 167.132L479.702 163.428L478.29 169.643M481.925 167.79L474.654 171.495L476.067 165.28" },
  { d: "M494.427 198.014L486.666 200.535M492.099 198.77L491.555 202.379L488.994 199.779" },
  { d: "M503.512 235.367L495.453 236.644M500.033 234.266L498.932 237.745" },
  { d: "M506.373 270.368H498.213L500.253 273.632L502.293 270.368L504.333 273.632L506.373 270.368Z" },
  { fill: true, d: "M495.826 305.003C495.416 304.938 495.031 305.218 494.966 305.627C494.901 306.037 495.18 306.422 495.59 306.487L495.708 305.745L495.826 305.003ZM503.768 307.021L504.344 307.504C504.517 307.296 504.566 307.011 504.471 306.758C504.377 306.504 504.153 306.321 503.885 306.279L503.768 307.021ZM500.135 310.185C499.869 310.503 499.91 310.977 500.228 311.244C500.547 311.51 501.021 311.469 501.287 311.151L500.711 310.668L500.135 310.185ZM501.12 306.993C501.386 306.675 501.345 306.201 501.026 305.935C500.708 305.668 500.234 305.71 499.968 306.028L500.544 306.511L501.12 306.993ZM496.911 309.675C496.645 309.993 496.687 310.467 497.005 310.733C497.323 311 497.797 310.958 498.063 310.64L497.487 310.157L496.911 309.675ZM495.708 305.745L495.59 306.487L503.65 307.763L503.768 307.021L503.885 306.279L495.826 305.003L495.708 305.745ZM503.768 307.021L503.192 306.538L500.135 310.185L500.711 310.668L501.287 311.151L504.344 307.504L503.768 307.021ZM500.544 306.511L499.968 306.028L496.911 309.675L497.487 310.157L498.063 310.64L501.12 306.993L500.544 306.511Z" },
  { fill: true, d: "M487.907 339.646C487.512 339.518 487.088 339.734 486.96 340.129C486.832 340.523 487.048 340.947 487.443 341.076L487.675 340.361L487.907 339.646ZM495.436 342.882L495.919 343.458C496.128 343.282 496.225 343.007 496.173 342.739C496.121 342.471 495.928 342.252 495.668 342.167L495.436 342.882ZM492.487 345.356L491.757 345.538C491.82 345.789 492.008 345.991 492.254 346.071C492.501 346.151 492.771 346.098 492.97 345.932L492.487 345.356ZM492.284 341.44C492.184 341.037 491.776 340.792 491.373 340.892C490.971 340.993 490.726 341.401 490.826 341.803L491.555 341.622L492.284 341.44ZM487.675 340.361L487.443 341.076L495.203 343.597L495.436 342.882L495.668 342.167L487.907 339.646L487.675 340.361ZM495.436 342.882L494.953 342.306L492.004 344.78L492.487 345.356L492.97 345.932L495.919 343.458L495.436 342.882ZM492.487 345.356L493.216 345.174L492.284 341.44L491.555 341.622L490.826 341.803L491.757 345.538L492.487 345.356Z" },
  { fill: true, d: "M481.787 377.651C482.182 377.523 482.398 377.099 482.269 376.705C482.141 376.31 481.717 376.094 481.322 376.222L481.555 376.937L481.787 377.651ZM477.164 378.363L476.413 378.358C476.411 378.599 476.526 378.827 476.72 378.97C476.915 379.112 477.167 379.153 477.397 379.078L477.164 378.363ZM477.192 374.714L477.944 374.72C477.946 374.478 477.831 374.251 477.636 374.108C477.441 373.965 477.19 373.925 476.96 373.999L477.192 374.714ZM472.57 375.426C472.175 375.554 471.959 375.978 472.087 376.373C472.216 376.768 472.639 376.984 473.034 376.855L472.802 376.141L472.57 375.426ZM481.555 376.937L481.322 376.222L476.932 377.649L477.164 378.363L477.397 379.078L481.787 377.651L481.555 376.937ZM477.164 378.363L477.916 378.369L477.944 374.72L477.192 374.714L476.441 374.708L476.413 378.358L477.164 378.363ZM477.192 374.714L476.96 373.999L472.57 375.426L472.802 376.141L473.034 376.855L477.424 375.429L477.192 374.714Z" },
  { fill: true, d: "M457.2 402.869C457.135 402.459 456.75 402.18 456.34 402.244C455.93 402.309 455.651 402.694 455.716 403.104L456.458 402.987L457.2 402.869ZM457.361 408.686L456.618 408.803C456.669 409.123 456.918 409.374 457.237 409.427L457.361 408.686ZM460.96 409.284L460.837 410.025C461.118 410.072 461.401 409.956 461.568 409.726C461.736 409.495 461.759 409.19 461.627 408.938L460.96 409.284ZM459.279 406.045L459.946 405.699C459.797 405.412 459.481 405.252 459.162 405.303L459.279 406.045ZM453.463 406.205C453.053 406.27 452.773 406.655 452.838 407.065C452.903 407.475 453.288 407.755 453.698 407.69L453.58 406.948L453.463 406.205ZM456.458 402.987L455.716 403.104L456.618 408.803L457.361 408.686L458.103 408.568L457.2 402.869L456.458 402.987ZM457.361 408.686L457.237 409.427L460.837 410.025L460.96 409.284L461.084 408.542L457.484 407.944L457.361 408.686ZM460.96 409.284L461.627 408.938L459.946 405.699L459.279 406.045L458.612 406.391L460.293 409.63L460.96 409.284ZM459.279 406.045L459.162 405.303L453.463 406.205L453.58 406.948L453.698 407.69L459.397 406.787L459.279 406.045Z" },
  { d: "M436.568 438.876L435.991 433.683L430.798 433.106" },
  { fill: true, d: "M411.084 460.661L411.207 461.403C411.464 461.36 411.681 461.187 411.779 460.946C411.878 460.705 411.845 460.43 411.692 460.22L411.084 460.661ZM406.288 454.06L406.896 453.618C406.742 453.408 406.491 453.291 406.231 453.311C405.972 453.33 405.741 453.483 405.621 453.714L406.288 454.06ZM407.361 460.518C406.951 460.586 406.675 460.973 406.743 461.383C406.811 461.792 407.198 462.069 407.607 462.001L407.484 461.26L407.361 460.518ZM403.939 456.953C403.748 457.321 403.892 457.775 404.26 457.966C404.628 458.157 405.082 458.013 405.273 457.645L404.606 457.299L403.939 456.953ZM411.084 460.661L411.692 460.22L406.896 453.618L406.288 454.06L405.68 454.502L410.476 461.103L411.084 460.661ZM411.084 460.661L410.961 459.92L407.361 460.518L407.484 461.26L407.607 462.001L411.207 461.403L411.084 460.661ZM406.288 454.06L405.621 453.714L403.939 456.953L404.606 457.299L405.273 457.645L406.955 454.406L406.288 454.06Z" },
  { fill: true, d: "M376.81 472.461C376.621 472.092 376.169 471.945 375.799 472.133C375.429 472.321 375.282 472.774 375.47 473.144L376.14 472.803L376.81 472.461ZM379.845 480.073L379.716 480.813C379.996 480.862 380.28 480.748 380.449 480.519C380.618 480.29 380.644 479.986 380.514 479.732L379.845 480.073ZM375.954 478.633C375.545 478.562 375.156 478.836 375.085 479.245C375.013 479.654 375.287 480.043 375.696 480.114L375.825 479.374L375.954 478.633ZM376.14 472.803L375.47 473.144L379.175 480.414L379.845 480.073L380.514 479.732L376.81 472.461L376.14 472.803ZM379.845 480.073L379.974 479.333L375.954 478.633L375.825 479.374L375.696 480.114L379.716 480.813L379.845 480.073Z" },
  { fill: true, d: "M344.179 486.434C344.051 486.039 343.627 485.823 343.232 485.952C342.837 486.08 342.621 486.504 342.75 486.898L343.464 486.666L344.179 486.434ZM345.272 494.659C345.4 495.054 345.824 495.27 346.219 495.141C346.613 495.013 346.829 494.589 346.701 494.195L345.986 494.427L345.272 494.659ZM345.37 493.618C345.78 493.68 346.163 493.397 346.225 492.987C346.287 492.576 346.004 492.193 345.594 492.132L345.482 492.875L345.37 493.618ZM341.985 491.588C341.575 491.526 341.192 491.809 341.13 492.219C341.068 492.629 341.351 493.012 341.761 493.074L341.873 492.331L341.985 491.588ZM344.613 491.29C345.024 491.351 345.407 491.069 345.468 490.658C345.53 490.248 345.248 489.865 344.837 489.803L344.725 490.547L344.613 491.29ZM341.228 489.26C340.818 489.198 340.435 489.481 340.373 489.891C340.312 490.301 340.594 490.684 341.005 490.746L341.117 490.003L341.228 489.26ZM343.464 486.666L342.75 486.898L345.272 494.659L345.986 494.427L346.701 494.195L344.179 486.434L343.464 486.666ZM345.482 492.875L345.594 492.132L341.985 491.588L341.873 492.331L341.761 493.074L345.37 493.618L345.482 492.875ZM344.725 490.547L344.837 489.803L341.228 489.26L341.117 490.003L341.005 490.746L344.613 491.29L344.725 490.547Z" },
  { d: "M308.633 503.512L307.356 495.453" },
  { d: "M274.448 498.213V506.373L272 503.925L269.552 506.373V498.213" },
  { d: "M239.062 495.836L237.785 503.895L233.332 500.712L234.226 495.07" },
  { d: "M201.118 495.435L203.64 487.675M198.014 494.427L200.535 486.666M202.127 492.331L199.527 489.77" },
  { d: "M165.609 480.814L169.313 473.543M164.539 477.521L165.609 480.814L168.901 479.744" },
  { d: "M136.217 463.06L141.013 456.458L132.256 460.182L137.052 453.58L136.217 463.06Z" },
  { d: "M108.009 439.453L110.317 430.221M104.547 435.991L113.779 433.683" },
  { d: "M82.3795 409.763L88.981 404.967M85.1387 410.785L85.6803 407.365L82.2609 406.824" },
  { d: "M63.1865 378.391L65.7104 374.357L70.4571 374.686L67.9332 378.72L63.1865 378.391Z" },
  { d: "M57.3339 343.465L49.5732 345.986L50.5048 342.252L53.4536 344.726L56.3252 340.361" },
  { d: "M41.4215 309.311L44.9006 310.412L47.8691 308.29M41.1662 307.699L44.1347 305.577L47.6138 306.678" },
  { d: "M45.787 274.448H37.627L41.707 269.552M37.627 269.552H45.787L41.707 274.448" },
  { fill: true, d: "M40.35 236.237C39.9401 236.172 39.5551 236.452 39.4902 236.861C39.4252 237.271 39.7049 237.656 40.1148 237.721L40.2324 236.979L40.35 236.237ZM48.1744 238.997C48.5844 239.062 48.9693 238.783 49.0343 238.373C49.0992 237.963 48.8196 237.578 48.4096 237.513L48.292 238.255L48.1744 238.997ZM42.039 236.925C41.7976 237.262 41.8756 237.732 42.2132 237.973C42.5508 238.215 43.0202 238.137 43.2616 237.799L42.6503 237.362L42.039 236.925ZM44.773 234.393L45.4895 234.166C45.4036 233.895 45.1717 233.696 44.8906 233.651C44.6095 233.606 44.3273 233.725 44.1617 233.956L44.773 234.393ZM45.1577 238.099C45.2829 238.495 45.7052 238.714 46.1009 238.589C46.4966 238.463 46.7159 238.041 46.5906 237.645L45.8741 237.872L45.1577 238.099ZM40.2324 236.979L40.1148 237.721L48.1744 238.997L48.292 238.255L48.4096 237.513L40.35 236.237L40.2324 236.979ZM42.6503 237.362L43.2616 237.799L45.3843 234.83L44.773 234.393L44.1617 233.956L42.039 236.925L42.6503 237.362ZM44.773 234.393L44.0565 234.62L45.1577 238.099L45.8741 237.872L46.5906 237.645L45.4895 234.166L44.773 234.393Z" },
  { fill: true, d: "M49.3011 198.851C48.9064 198.723 48.4824 198.939 48.3541 199.334C48.2258 199.728 48.4419 200.152 48.8366 200.281L49.0689 199.566L49.3011 198.851ZM56.5974 202.802C56.9921 202.93 57.4161 202.714 57.5444 202.319C57.6726 201.925 57.4566 201.501 57.0619 201.372L56.8296 202.087L56.5974 202.802ZM51.1334 201.599C50.8421 201.895 50.8457 202.371 51.1414 202.662C51.4371 202.953 51.9129 202.949 52.2042 202.654L51.6688 202.126L51.1334 201.599ZM54.7651 200.054C55.0564 199.758 55.0528 199.282 54.7571 198.991C54.4614 198.7 53.9856 198.704 53.6943 198.999L54.2297 199.527L54.7651 200.054ZM49.0689 199.566L48.8366 200.281L56.5974 202.802L56.8296 202.087L57.0619 201.372L49.3011 198.851L49.0689 199.566ZM51.6688 202.126L52.2042 202.654L54.7651 200.054L54.2297 199.527L53.6943 198.999L51.1334 201.599L51.6688 202.126Z" },
  { d: "M62.4453 167.063L69.7161 170.767L69.3803 166.933L66.0807 168.915L65.7449 165.081L62.4453 167.063Z" },
  { fill: true, d: "M87.5798 140.961C87.9156 141.205 88.3856 141.131 88.6295 140.795C88.8735 140.459 88.7991 139.989 88.4633 139.745L88.0216 140.353L87.5798 140.961ZM81.4199 135.557L81.1258 134.865C80.8767 134.971 80.7038 135.203 80.6732 135.472C80.6427 135.741 80.7592 136.006 80.9782 136.165L81.4199 135.557ZM86.0927 134.387C86.4746 134.224 86.6526 133.783 86.4902 133.401C86.3278 133.019 85.8865 132.841 85.5045 133.003L85.7986 133.695L86.0927 134.387ZM83.7665 136.784C83.3846 136.946 83.2066 137.388 83.369 137.769C83.5314 138.151 83.9727 138.329 84.3546 138.167L84.0606 137.475L83.7665 136.784ZM88.7333 136.305C89.1153 136.143 89.2933 135.701 89.1309 135.319C88.9684 134.937 88.5271 134.76 88.1452 134.922L88.4393 135.613L88.7333 136.305ZM88.0216 140.353L88.4633 139.745L81.8616 134.949L81.4199 135.557L80.9782 136.165L87.5798 140.961L88.0216 140.353ZM81.4199 135.557L81.714 136.248L86.0927 134.387L85.7986 133.695L85.5045 133.003L81.1258 134.865L81.4199 135.557ZM84.0606 137.475L84.3546 138.167L88.7333 136.305L88.4393 135.613L88.1452 134.922L83.7665 136.784L84.0606 137.475Z" },
  { d: "M110.894 113.202L105.124 107.432L108.875 106.566L108.009 110.317" },
  { fill: true, d: "M133.034 82.5963C132.624 82.5313 132.239 82.811 132.174 83.2209C132.109 83.6309 132.389 84.0158 132.798 84.0807L132.916 83.3385L133.034 82.5963ZM137.475 84.0606L138.142 84.4069C138.254 84.1925 138.255 83.9376 138.146 83.722C138.037 83.5063 137.831 83.3562 137.593 83.3184L137.475 84.0606ZM135.794 87.2994L135.127 86.9532C135.016 87.1676 135.014 87.4224 135.123 87.638C135.232 87.8537 135.438 88.0039 135.676 88.0417L135.794 87.2994ZM140.236 88.7638C140.645 88.8287 141.03 88.549 141.095 88.1391C141.16 87.7292 140.881 87.3442 140.471 87.2793L140.353 88.0215L140.236 88.7638ZM132.916 83.3385L132.798 84.0807L137.358 84.8028L137.475 84.0606L137.593 83.3184L133.034 82.5963L132.916 83.3385ZM137.475 84.0606L136.808 83.7144L135.127 86.9532L135.794 87.2994L136.461 87.6457L138.142 84.4069L137.475 84.0606ZM135.794 87.2994L135.676 88.0417L140.236 88.7638L140.353 88.0215L140.471 87.2793L135.911 86.5572L135.794 87.2994Z" },
  { fill: true, d: "M166.417 71.3357C166.289 71.7304 166.505 72.1544 166.9 72.2826C167.295 72.4109 167.719 72.1949 167.847 71.8002L167.132 71.5679L166.417 71.3357ZM168.915 66.0806L169.63 66.3128C169.73 66.0052 169.622 65.6681 169.362 65.476L168.915 66.0806ZM165.979 63.9133L166.425 63.3087C166.196 63.1396 165.892 63.1145 165.638 63.2437C165.384 63.3729 165.225 63.6343 165.228 63.9189L165.979 63.9133ZM166.007 67.5623L165.255 67.568C165.258 67.8914 165.467 68.177 165.775 68.277L166.007 67.5623ZM171.262 70.0601C171.657 70.1883 172.081 69.9723 172.209 69.5776C172.338 69.1829 172.122 68.759 171.727 68.6307L171.495 69.3454L171.262 70.0601ZM167.132 71.5679L167.847 71.8002L169.63 66.3128L168.915 66.0806L168.2 65.8484L166.417 71.3357L167.132 71.5679ZM168.915 66.0806L169.362 65.476L166.425 63.3087L165.979 63.9133L165.533 64.5178L168.469 66.6852L168.915 66.0806ZM165.979 63.9133L165.228 63.9189L165.255 67.568L166.007 67.5623L166.758 67.5566L166.731 63.9076L165.979 63.9133ZM166.007 67.5623L165.775 68.277L171.262 70.0601L171.495 69.3454L171.727 68.6307L166.239 66.8476L166.007 67.5623Z" },
  { fill: true, d: "M201.821 48.8301C201.968 48.4418 201.771 48.0082 201.383 47.8618C200.995 47.7153 200.561 47.9114 200.415 48.2997L201.118 48.5649L201.821 48.8301ZM199.275 53.4536L198.571 53.1884C198.447 53.5173 198.568 53.8882 198.862 54.0814L199.275 53.4536ZM203.227 56.9532C203.574 57.1813 204.04 57.0851 204.268 56.7384C204.496 56.3917 204.4 55.9257 204.053 55.6976L203.64 56.3254L203.227 56.9532ZM201.118 48.5649L200.415 48.2997L198.571 53.1884L199.275 53.4536L199.978 53.7188L201.821 48.8301L201.118 48.5649ZM199.275 53.4536L198.862 54.0814L203.227 56.9532L203.64 56.3254L204.053 55.6976L199.688 52.8258L199.275 53.4536Z" },
  { fill: true, d: "M233.755 40.743L233.982 40.0266C233.733 39.948 233.462 40.0035 233.265 40.1734C233.067 40.3433 232.972 40.6033 233.013 40.8606L233.755 40.743ZM235.032 48.8025L234.29 48.92C234.33 49.1773 234.501 49.3951 234.742 49.4957C234.982 49.5963 235.257 49.5653 235.469 49.4138L235.032 48.8025ZM237.007 42.5609C237.403 42.6862 237.825 42.467 237.951 42.0713C238.076 41.6757 237.857 41.2533 237.461 41.1281L237.234 41.8445L237.007 42.5609ZM238.437 47.2915C238.775 47.0501 238.853 46.5808 238.612 46.2431C238.37 45.9055 237.901 45.8275 237.563 46.0689L238 46.6802L238.437 47.2915ZM233.755 40.743L233.013 40.8606L234.29 48.92L235.032 48.8025L235.774 48.685L234.497 40.6255L233.755 40.743ZM233.755 40.743L233.528 41.4595L237.007 42.5609L237.234 41.8445L237.461 41.1281L233.982 40.0266L233.755 40.743ZM235.032 48.8025L235.469 49.4138L238.437 47.2915L238 46.6802L237.563 46.0689L234.595 48.1912L235.032 48.8025Z" },
];

/* ── Zone de dessin ──────────────────────────────────────────────────────────
   La roue garde ses coordonnées d'origine (centre 272,272). On l'entoure d'une
   marge (DX, DY) pour laisser de la place aux traînées, à la lueur et au
   cercle au sol, sans rien couper au bord du SVG. */
const DX = 90;
const DY = 70;
const VB_W = 544 + DX * 2; // 724
const VB_H = 800;
const SOL_Y = 628;          // centre de l'orbe d'énergie sous la roue
const R_ORBE = 82;          // rayon de l'orbe (avant mise à plat)
const ORBE_LARGEUR = 2.8;   // élargissement : ~ la taille de l'ancien cercle au sol
const ORBE_APLATI = 0.22;   // écrasement vertical (1 = vue de face, 0.2 = vue rasante)

/* Traînées magiques : chaque traînée suit une ellipse inclinée autour du halo.
   rx/ry = taille de l'orbite, tilt = inclinaison (°), dir = sens de rotation. */
const TRAINEES = [
  { rx: 300, ry: 126, tilt: -24, dur: 9, dir: 1, couleur: "#A855F7", tete: "#F1E2FF", delai: 0 },
  { rx: 288, ry: 100, tilt: 26, dur: 11, dir: -1, couleur: "#78EEFB", tete: "#E9FDFF", delai: -4 },
  { rx: 268, ry: 60, tilt: 82, dur: 14, dir: 1, couleur: "#E35C98", tete: "#FFE1EE", delai: -7 },
];
const PART_TRAINEE = 0.24; // portion de l'orbite occupée par la traînée

/* Générateur pseudo-aléatoire déterministe : mêmes valeurs côté serveur et client */
const alea = (() => {
  let s = 7;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
})();
const arrondi = (n) => Math.round(n * 100) / 100;

/* Petites particules qui flottent autour de la roue */
const PARTICULES = Array.from({ length: 22 }, () => {
  const a = alea() * Math.PI * 2;
  const r = 170 + alea() * 140;
  const dur = 4 + alea() * 5;
  return {
    x: arrondi(C + r * Math.cos(a)),
    y: arrondi(C + r * Math.sin(a) * 0.8),
    r: arrondi(0.8 + alea() * 1.6),
    dur: arrondi(dur),
    delai: arrondi(-alea() * dur),
    couleur: ["#78EEFB", "#C084FC", "#E35C98", "#F8F7F4"][Math.floor(alea() * 4)],
  };
});

/* Fines stries lumineuses qui partent du cœur de l'orbe */
const STRIES = Array.from({ length: 64 }, (_, i) => {
  const a = ((i * 360) / 64 + alea() * 4) * (Math.PI / 180);
  const r2 = 26 + alea() * 50;
  return {
    x1: arrondi(6 * Math.cos(a)),
    y1: arrondi(6 * Math.sin(a)),
    x2: arrondi(r2 * Math.cos(a)),
    y2: arrondi(r2 * Math.sin(a)),
    w: arrondi(0.5 + alea() * 0.8),
    o: arrondi(0.3 + alea() * 0.45),
  };
});

export default function CercleMagique({ className = "", ...props }) {
  // useId contient des ":" -> on les retire pour que url(#...) reste valide
  const uid = useId().replace(/:/g, "");
  const id = (name) => `${name}-${uid}`;
  const ref = (name) => `url(#${id(name)})`;

  /* Une traînée = un arc de cercle (dans un repère écrasé pour faire l'ellipse)
     qui tourne. Elle est dessinée deux fois : la moitié « arrière » derrière la
     roue (atténuée) et la moitié « avant » par-dessus, pour donner du relief. */
  const trainee = (t, i, cote) => (
    <g key={`${cote}-${i}`} className={cote === "avant" ? "cm-orbite" : undefined} transform={`translate(${C} ${C}) rotate(${t.tilt}) scale(1 ${arrondi(t.ry / t.rx)})`}>
      <g mask={ref(cote === "avant" ? "masqueAvant" : "masqueArriere")} opacity={cote === "avant" ? 1 : 0.45}>
        <g
          className="cm-trainee"
          style={{
            animationDuration: `${t.dur}s`,
            animationDelay: `${t.delai}s`,
            animationDirection: t.dir === 1 ? "normal" : "reverse",
          }}
        >
          <circle r={t.rx} stroke={ref(`trainee${i}`)} strokeWidth="10" pathLength="100"
            strokeDasharray={`${PART_TRAINEE * 100} 100`} strokeLinecap="round" filter={ref("flou")} opacity="0.55" />
          <circle r={t.rx} stroke={ref(`trainee${i}`)} strokeWidth="1.8" pathLength="100"
            strokeDasharray={`${PART_TRAINEE * 100} 100`} strokeLinecap="round" />
          {/* Étincelle en tête de traînée */}
          {(() => {
            const a = t.dir === 1 ? PART_TRAINEE * Math.PI * 2 : 0;
            return <circle cx={arrondi(t.rx * Math.cos(a))} cy={arrondi(t.rx * Math.sin(a))} r="3" fill={t.tete} filter={ref("lueur")} className={cote === "avant" ? "cm-tete" : undefined} />;
          })()}
        </g>
      </g>
    </g>
  );

  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`cercle-magique ${className}`}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <defs>
        {/* Lueur derrière la roue */}
        <radialGradient id={id("halo")} cx={C} cy={C} r="310" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8A38F5" stopOpacity="0.45" />
          <stop offset="0.55" stopColor="#5B21B6" stopOpacity="0.18" />
          <stop offset="1" stopColor="#161650" stopOpacity="0" />
        </radialGradient>

        {/* ── Orbe d'énergie sous la roue (repère de l'orbe, centre 0,0) ── */}
        {/* Lueur violette autour de l'orbe */}
        <radialGradient id={id("orbeHalo")} cx="0" cy="0" r="140" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A855F7" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#7C3AED" stopOpacity="0.25" />
          <stop offset="1" stopColor="#4C1D95" stopOpacity="0" />
        </radialGradient>
        {/* Forme de base du plasma : opaque au centre, fondue sur les bords */}
        <radialGradient id={id("orbeForme")} cx="0" cy="0" r={R_ORBE} gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="0.7" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        {/* Cœur blanc éblouissant */}
        <radialGradient id={id("orbeCoeur")} cx="0" cy="0" r="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="0.3" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="0.6" stopColor="#E9D5FF" stopOpacity="0.45" />
          <stop offset="1" stopColor="#A855F7" stopOpacity="0" />
        </radialGradient>

        {/* Plasma : bords déchirés (déformation par du bruit), matière violette
            avec des trous sombres, et veines lumineuses par-dessus */}
        <filter id={id("plasma")} x="-45%" y="-45%" width="190%" height="190%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="4" result="bruit" />
          <feDisplacementMap in="SourceGraphic" in2="bruit" scale="48" xChannelSelector="R" yChannelSelector="G" result="forme" />
          <feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="2" seed="12" result="taches" />
          <feColorMatrix in="taches" type="matrix" values="0 0 0 0 0.56  0 0 0 0 0.25  0 0 0 0 0.96  3.2 0 0 0 -1" result="matiere" />
          <feComposite in="matiere" in2="forme" operator="in" result="plasma" />
          <feTurbulence type="turbulence" baseFrequency="0.045" numOctaves="2" seed="7" result="rides" />
          <feColorMatrix in="rides" type="matrix" values="0 0 0 0 0.94  0 0 0 0 0.85  0 0 0 0 1  -7 0 0 0 1.25" result="veines" />
          <feComposite in="veines" in2="forme" operator="in" result="veinesOrbe" />
          <feGaussianBlur in="veinesOrbe" stdDeviation="1.8" result="veinesFlou" />
          <feMerge>
            <feMergeNode in="plasma" />
            <feMergeNode in="veinesFlou" />
            <feMergeNode in="veinesOrbe" />
          </feMerge>
        </filter>
        {/* Éclairs : deuxième réseau de veines, plus fin, qui tourne en sens inverse */}
        <filter id={id("eclairs")} x="-45%" y="-45%" width="190%" height="190%">
          <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="2" seed="21" result="bruit" />
          <feDisplacementMap in="SourceGraphic" in2="bruit" scale="40" xChannelSelector="R" yChannelSelector="G" result="forme" />
          <feTurbulence type="turbulence" baseFrequency="0.035" numOctaves="3" seed="33" result="rides" />
          <feColorMatrix in="rides" type="matrix" values="0 0 0 0 1  0 0 0 0 0.92  0 0 0 0 1  -9 0 0 0 1.2" result="veines" />
          <feComposite in="veines" in2="forme" operator="in" result="veinesOrbe" />
          <feGaussianBlur in="veinesOrbe" stdDeviation="2.2" result="veinesFlou" />
          <feMerge>
            <feMergeNode in="veinesFlou" />
            <feMergeNode in="veinesOrbe" />
          </feMerge>
        </filter>

        {/* Fond assombri derrière la roue : fait ressortir les traits néon */}
        <radialGradient id={id("fondSombre")} cx={C} cy={C} r="290" gradientUnits="userSpaceOnUse">
          <stop stopColor="#07051A" stopOpacity="0.8" />
          <stop offset="0.75" stopColor="#07051A" stopOpacity="0.7" />
          <stop offset="0.88" stopColor="#07051A" stopOpacity="0.35" />
          <stop offset="1" stopColor="#07051A" stopOpacity="0" />
        </radialGradient>

        {/* Forte lumière au centre de la roue */}
        <radialGradient id={id("haloCoeur")} cx={C} cy={C} r="150" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="0.18" stopColor="#E6CCFF" stopOpacity="0.6" />
          <stop offset="0.5" stopColor="#A855F7" stopOpacity="0.28" />
          <stop offset="1" stopColor="#7E22CE" stopOpacity="0" />
        </radialGradient>

        {/* Faisceau qui monte du sol vers la roue */}
        <linearGradient id={id("faisceau")} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#A855F7" stopOpacity="0" />
          <stop offset="1" stopColor="#E35C98" stopOpacity="0.45" />
        </linearGradient>

        {/* Dégradés des traînées : transparent à la queue, lumineux à la tête */}
        {TRAINEES.map((t, i) => {
          const a = PART_TRAINEE * Math.PI * 2;
          const queue = [t.rx, 0];
          const tete = [arrondi(t.rx * Math.cos(a)), arrondi(t.rx * Math.sin(a))];
          const [p1, p2] = t.dir === 1 ? [queue, tete] : [tete, queue];
          return (
            <linearGradient key={i} id={id(`trainee${i}`)} gradientUnits="userSpaceOnUse" x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]}>
              <stop stopColor={t.couleur} stopOpacity="0" />
              <stop offset="0.7" stopColor={t.couleur} stopOpacity="0.8" />
              <stop offset="1" stopColor={t.tete} />
            </linearGradient>
          );
        })}

        {/* Masques avant / arrière des traînées (repère de l'ellipse : y > 0 = devant) */}
        <linearGradient id={id("fonduAvant")} gradientUnits="userSpaceOnUse" x1="0" y1="-30" x2="0" y2="30">
          <stop stopColor="black" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
        <linearGradient id={id("fonduArriere")} gradientUnits="userSpaceOnUse" x1="0" y1="-30" x2="0" y2="30">
          <stop stopColor="white" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <mask id={id("masqueAvant")} maskUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="800">
          <rect x="-400" y="-400" width="800" height="800" fill={ref("fonduAvant")} />
        </mask>
        <mask id={id("masqueArriere")} maskUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="800">
          <rect x="-400" y="-400" width="800" height="800" fill={ref("fonduArriere")} />
        </mask>

        {/* Flous */}
        <filter id={id("flou")} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id={id("lueur")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={id("lueurDouce")} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={id("flouFort")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>

      </defs>

      <g transform={`translate(${DX} ${DY})`}>
        {/* ── Lueur derrière la roue ── */}
        <circle className="cm-halo" cx={C} cy={C} r="310" fill={ref("halo")} />
        {/* Fond assombri derrière la roue (pour le contraste) */}
        <circle cx={C} cy={C} r="290" fill={ref("fondSombre")} />

        {/* ── Traînées : moitié arrière ── */}
        {TRAINEES.map((t, i) => trainee(t, i, "arriere"))}

        {/* ── Faisceau + orbe d'énergie sous la roue ── */}
        <path className="cm-faisceau" d={`M${C - 34} 500L${C + 34} 500L${C + 150} ${SOL_Y}L${C - 150} ${SOL_Y}Z`} fill={ref("faisceau")} filter={ref("flouFort")} />

        {/* Couchée à plat comme l'ancien cercle au sol : élargie puis écrasée (perspective) */}
        <g className="cm-orbe" transform={`translate(${C} ${SOL_Y}) scale(${ORBE_LARGEUR} ${ORBE_LARGEUR * ORBE_APLATI})`}>
          <circle className="cm-orbe-halo" r="120" fill={ref("orbeHalo")} />
          <g className="cm-orbe-plasma">
            <circle r={R_ORBE} fill={ref("orbeForme")} filter={ref("plasma")} />
          </g>
          <g className="cm-orbe-eclairs">
            <circle r={R_ORBE - 6} fill={ref("orbeForme")} filter={ref("eclairs")} />
          </g>
          <g className="cm-orbe-stries">
            {STRIES.map((t, i) => (
              <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="#F5EEFF" strokeWidth={t.w} strokeLinecap="round" opacity={t.o} />
            ))}
          </g>
          <circle className="cm-orbe-coeur" r="54" fill={ref("orbeCoeur")} />
        </g>

        {/* ── Roue (style cercle d'invocation néon) ── */}
        <g className="cm-roue">
          {/* Lumière forte au centre */}
          <circle className="cm-halo-coeur" cx={C} cy={C} r="150" fill={ref("haloCoeur")} />

          {/* Grande étoile à 7 branches (tourne dans l'autre sens).
              Dessinée avant la bande : les médaillons passent par-dessus. */}
          <g className="cm-etoile7">
            {/* {7/3} en trait épais */}
            <path d={etoilePolygone(C, C, 205, 7, 3)} stroke={COULEUR_INTERIEUR} strokeWidth="4" strokeLinejoin="miter" />
            {/* {7/2} en trait simple */}
            <path d={etoilePolygone(C, C, 205, 7, 2)} stroke={COULEUR_INTERIEUR} strokeWidth="1.6" strokeLinejoin="round" />
          </g>

          {/* Bande extérieure : anneaux + runes + médaillons (tourne lentement) */}
          <g className="cm-bande">
            <circle cx={C} cy={C} r="250" stroke={NEON} strokeWidth="3.5" />
            <circle cx={C} cy={C} r="243" stroke={NEON_DOUX} strokeWidth="1.2" />
            <circle cx={C} cy={C} r="214" stroke={NEON_DOUX} strokeWidth="1.2" />
            <circle cx={C} cy={C} r="207" stroke={NEON} strokeWidth="3" />

            <g className="cm-runes">
              {RUNES.map((rune, i) =>
                rune.fill ? (
                  <path key={i} className="cm-rune" d={rune.d} fill={NEON} />
                ) : (
                  <path
                    key={i}
                    className="cm-rune"
                    d={rune.d}
                    stroke={NEON}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )
              )}
            </g>

            {MEDAILLONS.map((m, i) => (
              <g key={i} className="cm-medaillon">
                {/* Fond sombre : cache les runes et les anneaux qui passent dessous */}
                <circle cx={m.x} cy={m.y} r="31" fill={SOMBRE} stroke={NEON} strokeWidth="2.8" />
                <circle cx={m.x} cy={m.y} r="20" stroke={NEON} strokeWidth="1.8" />
                <path d={m.treillis} stroke={NEON_DOUX} strokeWidth="1" opacity="0.9" />
                {/* Le symbole reste droit par rapport au centre de la roue */}
                <g
                  className="cm-rune-medaillon"
                  style={{ animationDelay: `${i * 0.6}s` }}
                  transform={`translate(${m.x} ${m.y}) rotate(${i * 72})`}
                >
                  <title>{m.symbole.nom}</title>
                  {m.symbole.traits.map((t, j) => (
                    <path
                      key={j}
                      d={t.d}
                      fill={t.plein ? NEON : "none"}
                      stroke={NEON}
                      strokeWidth={t.plein ? 1 : 2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                </g>
              </g>
            ))}
          </g>

          {/* Anneau intermédiaire */}
          <circle cx={C} cy={C} r="150" stroke={COULEUR_INTERIEUR} strokeWidth="1.2" opacity="0.8" />

          {/* Cœur : anneau quadrillé, carrés croisés, inscription, petite étoile */}
          <g className="cm-centre">
            <circle cx={C} cy={C} r="84" fill={SOMBRE} fillOpacity="0.35" stroke={COULEUR_INTERIEUR} strokeWidth="3" />
            <circle cx={C} cy={C} r="74" stroke={COULEUR_INTERIEUR} strokeWidth="1.5" />
            <path d={treillis(C, C, 74, 84, 36)} stroke={COULEUR_INTERIEUR} strokeWidth="0.9" opacity="0.85" />

            <path d={etoilePolygone(C, C, 74, 4, 1, 0)} stroke={COULEUR_INTERIEUR} strokeWidth="1.6" />
            <path d={etoilePolygone(C, C, 74, 4, 1, 45)} stroke={COULEUR_INTERIEUR} strokeWidth="1.6" />

            {/* Fausse inscription : tirets irréguliers sur un cercle */}
            <circle
              cx={C}
              cy={C}
              r="56"
              stroke={COULEUR_INTERIEUR}
              strokeWidth="5"
              strokeDasharray="2 2 5 2 1.5 3 4 2 2 4 6 2 1.5 2 3 5"
              opacity="0.9"
            />
            <circle cx={C} cy={C} r="47" stroke={COULEUR_INTERIEUR} strokeWidth="1" />
          </g>

          {/* Petite étoile centrale à 7 branches */}
          <g className="cm-coeur">
            <path d={etoilePolygone(C, C, 30, 7, 3)} fill={NEON} fillOpacity="0.25" stroke={COULEUR_INTERIEUR} strokeWidth="1.6" strokeLinejoin="round" />
            <path d={etoilePolygone(C, C, 30, 7, 2)} stroke={COULEUR_INTERIEUR} strokeWidth="1" strokeLinejoin="round" />
            <circle cx={C} cy={C} r="5" fill="#FFFFFF" />
          </g>

        </g>

        {/* ── Traînées : moitié avant ── */}
        {TRAINEES.map((t, i) => trainee(t, i, "avant"))}

        {/* ── Particules ── */}
        <g className="cm-particules">
          {PARTICULES.map((p, i) => (
            <circle
              key={i}
              className="cm-particule"
              cx={p.x}
              cy={p.y}
              r={p.r}
              fill={p.couleur}
              style={{ animationDuration: `${p.dur}s`, animationDelay: `${p.delai}s` }}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}

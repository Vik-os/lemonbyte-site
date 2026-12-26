// Écrit les pages traduites à partir des pages françaises, qui restent écrites à la main.
//   node outils/traduire.mjs
// Une phrase française changée ou ajoutée doit l'être aussi dans `textes.mjs` : le script s'arrête
// et dit laquelle manque. Il remplit aussi, dans les pages françaises, ce qui est entre
// <!--versions--> et <!--langues-->.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

import { INCHANGES, LANGUES, TEXTES } from './textes.mjs';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://lemonbyte.fr/';
const PAGES = [
  'index.html',
  'mentions-legales.html',
  'renovcalc/index.html',
  'renovcalc/assistance.html',
  'renovcalc/confidentialite.html',
];
const CODES = Object.keys(LANGUES);
const TRADUITES = CODES.filter((x) => x !== 'fr');
const LOCALES = {
  fr: 'fr_FR',
  en: 'en_GB',
  es: 'es_ES',
  de: 'de_DE',
  it: 'it_IT',
  pt: 'pt_PT',
  ro: 'ro_RO',
};

/** L'adresse d'une page dans une langue, depuis la racine du site. */
function versLangue(chemin, langue) {
  if (langue === 'fr') return chemin;
  if (PAGES.includes(chemin))
    return posix.join(posix.dirname(chemin), langue, posix.basename(chemin));
  // Une capture dans la langue de la page, si `captures.mjs` en a fait une.
  const capture = chemin.replace(/^images\//, `images/${langue}/`);
  if (capture !== chemin && existsSync(join(RACINE, capture))) return capture;
  return chemin.replace(/^(garanzo|pagemyday)\/fr\//, `$1/${langue}/`);
}
const adresse = (page, langue) =>
  SITE + versLangue(page, langue).replace(/^((?:..\/)?)index\.html$/, '$1');

const manquants = new Set();
const servis = new Set();
function traduire(texte, langue) {
  const phrase = texte.trim();
  if (!/\p{L}/u.test(phrase) || INCHANGES.includes(phrase)) return texte;
  if (phrase.endsWith(' Thème sombre.')) {
    return `${traduire(phrase.slice(0, -14), langue)} ${traduire('Thème sombre.', langue)}`;
  }
  // Les espaces insécables de la page française ne comptent pas.
  const cle = phrase.replace(/\s/g, ' ');
  const traduit = TEXTES[cle]?.[TRADUITES.indexOf(langue)];
  if (!traduit) manquants.add(cle);
  servis.add(cle);
  return texte.replace(phrase, () => traduit ?? phrase);
}

/** Un lien de la page française, tel qu'il doit être dans la page traduite. */
function lien(url, page, langue) {
  if (url.startsWith(SITE)) return adresse(url.slice(SITE.length) || 'index.html', langue);
  if (/^([a-z]+:|#)/.test(url)) return url;
  const [, chemin, suite] = url.match(/^([^?#]*)(.*)$/);
  const cible = versLangue(posix.join(posix.dirname(page), chemin), langue);
  return posix.relative(posix.dirname(versLangue(page, langue)), cible) + suite;
}

function balise(tag, page, langue) {
  tag = tag.replace(
    / (href|src|srcset)="([^"]*)"/g,
    (_, nom, url) => ` ${nom}="${lien(url, page, langue)}"`,
  );
  tag = tag.replace(
    / (alt|aria-label|title)="([^"]*)"/g,
    (_, nom, t) => ` ${nom}="${traduire(t, langue)}"`,
  );
  if (/^<html/.test(tag)) return tag.replace('lang="fr"', `lang="${langue}"`);
  if (!/^<meta/.test(tag)) return tag.replace(' data-suivre', '');
  if (/"(description|og:title|og:description)"/.test(tag)) {
    return tag.replace(/content="([^"]*)"/, (_, t) => `content="${traduire(t, langue)}"`);
  }
  if (tag.includes('og:locale')) return tag.replace('fr_FR', LOCALES[langue]);
  if (tag.includes('og:url'))
    return tag.replace(/content="([^"]*)"/, (_, u) => `content="${lien(u, page, langue)}"`);
  return tag;
}

function pageTraduite(source, page, langue) {
  return source
    .replace(/(<!--(?:versions|langues)-->)[^]*?(?=<!--\/)/g, '$1')
    .split(
      /(<script type="application\/ld\+json">[^]*?<\/script>|<svg[^]*?<\/svg>|<!--[^]*?-->|<[^>]+>)/,
    )
    .map((morceau, i) => {
      if (i % 2 === 0) return traduire(morceau, langue);
      if (morceau.startsWith('<svg') || /^<!--\/?(versions|langues)-->/.test(morceau))
        return morceau;
      if (morceau.startsWith('<!--')) return '';
      if (morceau.startsWith('<script type')) {
        return morceau
          .replace('"inLanguage": "fr"', `"inLanguage": "${langue}"`)
          .replace(/("description": ")([^"]*)/, (_, debut, t) => debut + traduire(t, langue));
      }
      return balise(morceau, page, langue);
    })
    .join('')
    .replace(
      '<html',
      '<!-- Page produite par outils/traduire.mjs : ne pas la modifier à la main. -->\n<html',
    );
}

/** Les adresses des autres versions pour les moteurs de recherche, et la liste des langues. */
function remplir(html, page, langue) {
  const versions = CODES.map(
    (x) => `<link rel="alternate" hreflang="${x}" href="${adresse(page, x)}">`,
  );
  const ici = posix.dirname(versLangue(page, langue));
  const liens = CODES.map((x) => {
    const href = posix.relative(ici, versLangue(page, x));
    const courante = x === langue ? ' aria-current="true"' : '';
    return `<li><a href="${href}" hreflang="${x}" lang="${x}"${courante}>${LANGUES[x]}</a></li>`;
  });
  const mettre = (nom, contenu) => {
    const entre = new RegExp(`(<!--${nom}-->)[^]*?(<!--/${nom}-->)`);
    if (!entre.test(html)) throw new Error(`${page} : il manque <!--${nom}-->`);
    html = html.replace(entre, `$1\n${contenu}\n$2`);
  };
  mettre('versions', versions.join('\n'));
  mettre('langues', `<ul class="langues">\n${liens.join('\n')}\n</ul>`);
  return html.replace(/(<summary[^>]*>)[^<]*/, `$1${LANGUES[langue]}`);
}

const sorties = [];
for (const page of PAGES) {
  const source = readFileSync(join(RACINE, page), 'utf8');
  sorties.push([page, remplir(source, page, 'fr')]);
  for (const langue of TRADUITES) {
    sorties.push([
      versLangue(page, langue),
      remplir(pageTraduite(source, page, langue), page, langue),
    ]);
  }
}
if (manquants.size) {
  console.error(
    `À traduire dans outils/textes.mjs :\n${[...manquants].map((x) => `- ${x}`).join('\n')}`,
  );
  process.exit(1);
}
for (const x of Object.keys(TEXTES)) if (!servis.has(x)) console.warn(`Ne sert plus : ${x}`);
for (const [chemin, html] of sorties) {
  mkdirSync(join(RACINE, dirname(chemin)), { recursive: true });
  writeFileSync(join(RACINE, chemin), html);
}
console.log(`${sorties.length} pages écrites.`);

// Refait les captures des apps pour le site, dans chaque langue, en clair et en sombre.
//   node outils/captures.mjs garanzo ../garanto [fr en …]
//   node outils/captures.mjs pagemyday ../page-my-day [fr en …]
//   node outils/captures.mjs renovcalc ../renovcalc [fr en …]
// Il faut `npm ci` dans le dépôt de l'app, et Playwright. L'app tourne dans un navigateur, avec les
// exemples ci-dessous : jamais de vraies données. Le dépôt de l'app n'est pas modifié.
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { LANGUES } from './textes.mjs';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const JOUR = '2026-12-25T10:00:00';
const LOCALES = {
  fr: 'fr-FR',
  en: 'en-GB',
  es: 'es-ES',
  de: 'de-DE',
  it: 'it-IT',
  pt: 'pt-PT',
  ro: 'ro-RO',
};
const sql = (x) => (typeof x === 'number' ? x : `'${String(x).replaceAll("'", "''")}'`);

/** Cinq achats, de celui dont la garantie finit en premier à celui qui en a le plus. */
const ACHATS = {
  fr: ['Machine à café', 'Aspirateur', 'Lave-linge', 'Casque audio', 'Vélo'],
  en: ['Coffee machine', 'Vacuum cleaner', 'Washing machine', 'Headphones', 'Bicycle'],
  es: ['Cafetera', 'Aspiradora', 'Lavadora', 'Auriculares', 'Bicicleta'],
  de: ['Kaffeemaschine', 'Staubsauger', 'Waschmaschine', 'Kopfhörer', 'Fahrrad'],
  it: ['Macchina da caffè', 'Aspirapolvere', 'Lavatrice', 'Cuffie', 'Bicicletta'],
  pt: ['Máquina de café', 'Aspirador', 'Máquina de lavar', 'Auscultadores', 'Bicicleta'],
  ro: ['Aparat de cafea', 'Aspirator', 'Mașină de spălat', 'Căști audio', 'Bicicletă'],
};
const FINS = ['2027-04-12', '2027-10-03', '2028-02-21', '2028-07-08', '2028-11-14'];
/** La durée de la garantie légale, en années, dans le pays de chaque langue (`pays.ts` de Garanzo). */
const ANNEES = { fr: 2, en: 5, es: 3, de: 2, it: 2, pt: 3, ro: 2 };

const garanzo = (langue) =>
  ACHATS[langue].map((produit, i) => {
    const achat = `${Number(FINS[i].slice(0, 4)) - ANNEES[langue]}${FINS[i].slice(4)}`;
    return `INSERT INTO achat (produit, marque, magasin, date_achat, origine) VALUES (${sql(produit)}, '', '', '${achat}', 'neuf')`;
  });

const [PERSO, TRAVAIL, ECOLE, , , FAMILLE] = ['#5BD44A', '#5B7CF5', '#F2A21E', '', '', '#FF7E8A'];
/** Le nom des calendriers, puis celui des événements, dans l'ordre d'`EVENEMENTS`. */
const AGENDA = {
  fr: [
    ['École', 'Famille', 'Travail'],
    [
      'Point d’équipe',
      'Yoga',
      'Chorale',
      'Marché',
      'Dentiste',
      'Salon du livre',
      'Cinéma',
      'Anniversaire',
      'Randonnée',
      'Livraison',
      'Montagne',
      'Repas',
      'Balade',
      'Brunch',
      'Séjour à Nantes',
      'Réveillon',
    ],
  ],
  en: [
    ['School', 'Family', 'Work'],
    [
      'Team call',
      'Yoga',
      'Choir',
      'Market',
      'Dentist',
      'Book fair',
      'Cinema',
      'Birthday',
      'Hike',
      'Delivery',
      'Mountains',
      'Dinner',
      'Walk',
      'Brunch',
      'Trip to Bath',
      'Party',
    ],
  ],
  es: [
    ['Escuela', 'Familia', 'Trabajo'],
    [
      'Reunión',
      'Yoga',
      'Coro',
      'Súper',
      'Dentista',
      'Feria del libro',
      'Cine',
      'Cumple',
      'Ruta',
      'Entrega',
      'Montaña',
      'Cena',
      'Paseo',
      'Brunch',
      'Viaje a Cádiz',
      'Fiesta',
    ],
  ],
  de: [
    ['Schule', 'Familie', 'Arbeit'],
    [
      'Team',
      'Yoga',
      'Chor',
      'Markt',
      'Zahnarzt',
      'Buchmesse',
      'Kino',
      'Feier',
      'Ausflug',
      'Paket',
      'Berge',
      'Essen',
      'Gassi',
      'Brunch',
      'Reise nach Bonn',
      'Party',
    ],
  ],
  it: [
    ['Scuola', 'Famiglia', 'Lavoro'],
    [
      'Riunione',
      'Yoga',
      'Coro',
      'Spesa',
      'Dentista',
      'Fiera del libro',
      'Cinema',
      'Festa',
      'Gita',
      'Pacco',
      'Montagna',
      'Cena',
      'Giro',
      'Brunch',
      'Viaggio a Lucca',
      'Veglione',
    ],
  ],
  pt: [
    ['Escola', 'Família', 'Trabalho'],
    [
      'Reunião',
      'Ioga',
      'Coro',
      'Feira',
      'Dentista',
      'Feira do livro',
      'Cinema',
      'Festa',
      'Trilho',
      'Entrega',
      'Montanha',
      'Jantar',
      'Passeio',
      'Brunch',
      'Viagem a Évora',
      'Festa',
    ],
  ],
  ro: [
    ['Școală', 'Familie', 'Serviciu'],
    [
      'Ședință',
      'Yoga',
      'Cor',
      'Piață',
      'Dentist',
      'Târg de carte',
      'Film',
      'Petrecere',
      'Drumeție',
      'Livrare',
      'La munte',
      'Cină',
      'Plimbare',
      'Brunch',
      'Excursie la Sibiu',
      'Revelion',
    ],
  ],
};
/** Calendrier, début, fin, heure (vide pour la journée entière), et chaque semaine ou non. */
const EVENEMENTS = [
  ['travail', '2026-11-30', '2026-11-30', '09:30', true],
  ['perso', '2026-12-01', '2026-12-01', '18:30', true],
  ['ecole', '2026-12-03', '2026-12-03', '19:00', true],
  ['perso', '2026-12-05', '2026-12-05', '10:00', true],
  ['perso', '2026-12-02', '2026-12-02', '14:00'],
  ['ecole', '2026-12-04', '2026-12-06', ''],
  ['perso', '2026-12-09', '2026-12-09', '20:30'],
  ['famille', '2026-12-12', '2026-12-12', ''],
  ['perso', '2026-12-13', '2026-12-13', '09:00'],
  ['travail', '2026-12-16', '2026-12-16', '11:00'],
  ['perso', '2026-12-18', '2026-12-22', ''],
  ['perso', '2026-12-23', '2026-12-23', '12:30'],
  ['perso', '2026-12-25', '2026-12-25', '10:30'],
  ['famille', '2026-12-25', '2026-12-25', '12:00'],
  ['famille', '2026-12-27', '2026-12-30', ''],
  ['famille', '2026-12-31', '2026-12-31', '20:00'],
];
const COULEURS = { perso: PERSO, travail: TRAVAIL, ecole: ECOLE, famille: FAMILLE };

function pagemyday(langue) {
  const [noms, titres] = AGENDA[langue];
  return [
    ...['ecole', 'famille', 'travail'].map(
      (id, i) =>
        `INSERT INTO calendrier (id, nom, couleur, cree, modifie) VALUES ('${id}', ${sql(noms[i])}, '${COULEURS[id]}', ${i + 1}, 1)`,
    ),
    ...EVENEMENTS.map(([calendrier, debut, fin, heure, semaine], i) => {
      const jours = [new Date(`${debut}T12:00:00Z`).getUTCDay()];
      const valeurs = [
        `e${i}`,
        titres[i],
        heure ? 0 : 1,
        debut,
        heure || '09:00',
        fin,
        heure ? `${Number(heure.slice(0, 2)) + 1}`.padStart(2, '0') + heure.slice(2) : '10:00',
        '',
        '',
        calendrier,
        COULEURS[calendrier],
      ];
      const regle = semaine
        ? sql(JSON.stringify({ frequence: 'semaine', intervalle: 1, jours }))
        : 'NULL';
      return `INSERT INTO evenement (id, titre, journee, debut, heure_debut, fin, heure_fin, lieu, details, calendrier, couleur, recurrence, rappels, exceptions, modifie) VALUES (${valeurs.map(sql).join(', ')}, ${regle}, '[]', '[]', 1)`;
    }),
  ];
}

/** Les ordres qui rangent les exemples dans la base, puis ce que l'app doit encore retenir. */
const APPS = {
  garanzo: {
    exemples: garanzo,
    importer: "import { listerEmpreintes, noterSauvegarde } from '../base/depot.ts';",
    // Sans ça, un bandeau proposerait de sauvegarder.
    ensuite: 'await noterSauvegarde(db, await listerEmpreintes(db));',
  },
  pagemyday: {
    exemples: pagemyday,
    importer: "import Storage from 'expo-sqlite/kv-store';",
    // Un peu d'air au-dessus du titre, comme sous l'encoche.
    marge: 12,
    ensuite: `await Storage.setItem('preferences', '{"theme":"auto","melange":"corail","rappelSauvegarde":false}');`,
  },
  // RenovCalc a son propre exemple, qui s'ouvre depuis l'accueil.
  renovcalc: {},
};

/** Une copie de l'app qui range les exemples dans sa base au premier démarrage. */
function construire(nom, depot) {
  const dossier = mkdtempSync(join(tmpdir(), 'captures-'));
  const app = join(dossier, 'app');
  const suivis = execFileSync('git', ['ls-files', '-z'], { cwd: depot, encoding: 'utf8' }).split(
    '\0',
  );
  for (const f of suivis.filter(Boolean)) cpSync(join(depot, f), join(app, f), { recursive: true });
  cpSync(join(depot, 'node_modules'), join(app, 'node_modules'), {
    recursive: true,
    verbatimSymlinks: true,
  });
  if (APPS[nom].exemples) semerExemples(nom, join(app, 'src/app/_layout.tsx'));
  const sortie = join(dossier, 'web');
  execFileSync('npx', ['expo', 'export', '-p', 'web', '--output-dir', sortie], {
    cwd: app,
    env: { ...process.env, CI: '1' },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  return sortie;
}

function semerExemples(nom, racine) {
  const code = readFileSync(racine, 'utf8');
  const semer = `await preparerBase(db);
  if (!localStorage.getItem('exemples')) {
    for (const ordre of (globalThis as any).EXEMPLES) await db.execAsync(ordre);
    ${APPS[nom].ensuite}
    localStorage.setItem('exemples', 'oui');
  }`;
  if (!code.includes('await preparerBase(db);')) throw new Error(`${racine} a changé de forme.`);
  writeFileSync(
    racine,
    `${APPS[nom].importer}\n${code.replace('await preparerBase(db);', () => semer)}`,
  );
}

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.wasm': 'application/wasm',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
};

/** Un texte qui n'est à l'écran qu'une fois l'exemple affiché. */
async function attendre(nom, page, langue, depot) {
  if (nom !== 'renovcalc') {
    const repere = nom === 'garanzo' ? ACHATS[langue][4] : AGENDA[langue][1][15];
    return page.getByText(repere).first().waitFor();
  }
  const textes = (await import(pathToFileURL(join(depot, `src/textes/${langue}.ts`)).href))[langue];
  await page.getByText(textes.accueil.essayer, { exact: true }).click();
  await page.getByText(textes.exemple.parquet, { exact: true }).waitFor();
}

async function photographier(nom, web, langues, depot) {
  const { exemples, marge = 0 } = APPS[nom];
  const serveur = createServer((demande, reponse) => {
    const voulu = join(web, decodeURIComponent(demande.url.split('?')[0]));
    const fichier = existsSync(voulu) && statSync(voulu).isFile() ? voulu : join(web, 'index.html');
    reponse.writeHead(200, {
      'content-type': TYPES[extname(fichier)] ?? 'application/octet-stream',
      'Cross-Origin-Embedder-Policy': 'credentialless',
      'Cross-Origin-Opener-Policy': 'same-origin',
    });
    reponse.end(readFileSync(fichier));
  });
  await new Promise((pret) => serveur.listen(0, pret));
  const { chromium } = createRequire(import.meta.url)('playwright');
  const navigateur = await chromium.launch();
  for (const langue of langues) {
    for (const theme of ['light', 'dark']) {
      const contexte = await navigateur.newContext({
        viewport: { width: 390, height: 800 },
        deviceScaleFactor: 2,
        locale: LOCALES[langue],
        timezoneId: 'Europe/Paris',
        colorScheme: theme,
      });
      const page = await contexte.newPage();
      await page.clock.setFixedTime(new Date(JOUR));
      if (exemples) await page.addInitScript((x) => (globalThis.EXEMPLES = x), exemples(langue));
      await page.goto(`http://localhost:${serveur.address().port}/`);
      await attendre(nom, page, langue, depot);
      await page.evaluate((haut) => {
        const racine = document.getElementById('root');
        let dessous = document.elementFromPoint(innerWidth / 2, 1);
        const fond = (x) => getComputedStyle(x).backgroundColor;
        while (dessous !== racine && fond(dessous) === 'rgba(0, 0, 0, 0)') {
          dessous = dessous.parentElement;
        }
        racine.style.cssText = `box-sizing:border-box;padding-top:${haut}px;background:${fond(dessous)}`;
        return document.fonts.ready;
      }, marge);
      await page.waitForTimeout(500);
      const image = (await page.screenshot()).toString('base64');
      const webp = await page.evaluate(async (donnees) => {
        const png = await fetch(`data:image/png;base64,${donnees}`);
        const source = await createImageBitmap(await png.blob());
        const { width, height } = source;
        const toile = Object.assign(document.createElement('canvas'), { width, height });
        toile.getContext('2d').drawImage(source, 0, 0);
        return toile.toDataURL('image/webp', 0.88).split(',')[1];
      }, image);
      const sortie = join(RACINE, 'images', langue === 'fr' ? '' : langue);
      mkdirSync(sortie, { recursive: true });
      writeFileSync(
        join(sortie, `${nom}${theme === 'dark' ? '-sombre' : ''}.webp`),
        Buffer.from(webp, 'base64'),
      );
      await contexte.close();
    }
    console.log(`${nom} : ${langue}`);
  }
  await navigateur.close();
  serveur.close();
}

const [, , nom, depot, ...langues] = process.argv;
if (!APPS[nom] || !depot) {
  console.error('Usage : node outils/captures.mjs garanzo|pagemyday|renovcalc <dépôt de l’app> [langues]');
  process.exit(1);
}
await photographier(
  nom,
  construire(nom, resolve(depot)),
  langues.length ? langues : Object.keys(LANGUES),
  resolve(depot),
);

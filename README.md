# Site des applications

Site public qui liste toutes les applications, avec pour chacune son lien App Store, son
assistance et sa politique de confidentialité. Publié avec GitHub Pages, sur le nom de domaine
de l'éditeur (fichier `CNAME`).

- Le site est en 7 langues. L'accueil, les mentions légales et RenovCalc s'écrivent à la main **en
  français seulement**. Leurs traductions (`en/`, `es/`, `renovcalc/en/`…) sont produites, ne pas les
  modifier. Après un changement, traduire la phrase dans `outils/textes.mjs`, puis :

  ```sh
  node outils/traduire.mjs
  ```

- Chaque page mène aux pages de sa langue. `langue.js` retient aussi la langue choisie dans le
  navigateur du visiteur, pour les adresses qui ne la disent pas, comme `lemonbyte.fr`.
- `index.html` : la présentation et la vitrine des apps. Écrit à la main. Le commentaire en haut
  de la vitrine dit comment ajouter une app ou mettre son lien App Store.
- `mentions-legales.html` : obligatoire pour un site professionnel. Écrit à la main. Il reste à
  y mettre le nom de l'entrepreneur (suivi de « EI »), l'adresse et le téléphone.
- `apps.css` : le style des pages de chaque application, un grand aplat de sa couleur et un motif à
  elle. Commun à Garanzo, RenovCalc et Page My Day.
- Chaque page, sauf l'accueil, a un grand bouton « Retour à l'accueil » (`.retour`) en haut. Les pages
  des apps l'ont aussi en bas. En mettre un sur toute nouvelle page.
- Chaque page se termine par « Cette page n'a ni cookie ni traceur. », dans sa langue. À retirer si un
  outil de statistiques est ajouté un jour.
- `renovcalc/index.html` : la présentation. Écrit à la main.
- `renovcalc/assistance.html` : contact et questions courantes. Écrit à la main.
- `renovcalc/confidentialite.html` : mêmes textes que `src/textes/` dans le dépôt de
  RenovCalc, dans chaque langue. Les changer ensemble.
- `sitemap.xml` et `robots.txt` : pour les moteurs de recherche. Ajouter chaque nouvelle page à
  `sitemap.xml`.
- `images/` : captures des apps, avec des achats, des prix et des événements d'exemple. Chaque app
  en a deux par langue, du même écran : `nom.webp` (thème clair) et `nom-sombre.webp` (thème sombre),
  montrée quand l'interrupteur « Thème sombre » de cette app est allumé, et sur la page de l'app
  si l'appareil du visiteur est en sombre. Le français est dans `images/`, les autres langues dans
  `images/en/`, `images/es/`… Une page traduite prend la capture de sa langue si elle existe, sinon la
  française. `soleil.svg` et `lune.svg` sont les dessins de l'interrupteur.
- `outils/captures.mjs` refait ces captures, avec Playwright. Il ouvre l'app dans un navigateur, avec
  des exemples écrits dans le script :

  ```sh
  node outils/captures.mjs garanzo ../garanto
  node outils/captures.mjs pagemyday ../page-my-day
  node outils/captures.mjs renovcalc ../renovcalc
  ```

- `polices/` : Bricolage Grotesque (licence SIL OFL), servie par le site, sans Google Fonts.
- `garanzo/` : les pages de Garanzo. **Ne pas modifier à la main** : elles sont produites par
  `site/generer.ts` dans le dépôt de l'application, à partir des mêmes textes que l'app :

  ```sh
  node site/generer.ts ../garanto-site/garanzo /garanzo/
  ```

Adresses à donner à Apple pour Garanzo : `https://lemonbyte.fr/garanzo/confidentialite.html` et
`https://lemonbyte.fr/garanzo/assistance.html` (elles choisissent la langue du navigateur).

- `pagemyday/` : les pages de Page My Day. **Ne pas modifier à la main** : elles sont produites
  dans le dépôt de l'application, à partir des mêmes textes que l'app :

  ```sh
  npm run site -- ../lemonbyte-site/pagemyday
  ```

Adresses à donner à Apple pour Page My Day : `https://lemonbyte.fr/pagemyday/confidentialite.html`
et `https://lemonbyte.fr/pagemyday/assistance.html`.

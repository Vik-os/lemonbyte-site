# Site des applications

Site public qui liste toutes les applications, avec pour chacune son lien App Store, son
assistance et sa politique de confidentialité. Publié avec GitHub Pages, sur le nom de domaine
de l'éditeur (fichier `CNAME`).

- `index.html` : la liste des apps. Écrit à la main. Le commentaire en haut de la liste dit
  comment ajouter une app ou mettre son lien App Store.
- `mentions-legales.html` : obligatoire pour un site professionnel. Écrit à la main.
- `garanto/` : les pages de Garanto. **Ne pas modifier à la main** : elles sont produites par
  `site/generer.ts` dans le dépôt de l'application, à partir des mêmes textes que l'app :

  ```sh
  node site/generer.ts ../garanto-site/garanto /garanto/
  ```

Adresses à donner à Apple pour Garanto : `https://lemonbyte.fr/garanto/confidentialite.html` et
`https://lemonbyte.fr/garanto/assistance.html` (elles choisissent la langue du navigateur).

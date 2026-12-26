/* La langue choisie par le visiteur, gardée dans son navigateur seulement : rien n'est envoyé.
   Chaque page mène aux pages de sa propre langue. Ce fichier sert quand l'adresse ne dit pas la
   langue, par exemple lemonbyte.fr : on retrouve alors la dernière choisie. */
(function () {
  var CLE = 'langue';
  // Un navigateur peut refuser le stockage : le site marche quand même.
  window.langueChoisie = function () {
    try {
      return localStorage.getItem(CLE);
    } catch (e) {
      return null;
    }
  };

  // « data-suivre » : une page en français dont l'adresse ne dit pas la langue.
  if (document.currentScript.hasAttribute('data-suivre')) {
    var choix = window.langueChoisie();
    var page =
      /^[a-z]{2}$/.test(choix || '') && document.documentElement.lang !== choix
        ? document.querySelector('link[hreflang="' + choix + '"]')
        : null;
    if (page) location.replace(new URL(page.href).pathname + location.hash);
  }

  document.addEventListener('click', function (e) {
    var lien = e.target.closest('.langues a[lang]');
    if (lien) {
      try {
        localStorage.setItem(CLE, lien.lang);
      } catch (e) {}
    }
    // Un clic ailleurs referme la liste des langues de l'accueil.
    var liste = document.querySelector('.choix-langue[open]');
    if (liste && !liste.contains(e.target)) liste.open = false;
  });
})();

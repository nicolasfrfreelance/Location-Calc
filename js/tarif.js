/* ============================================
   TARIF.JS
   Gestion de l'onglet Tarif (loyer + revenus)
   ============================================ */

const Tarif = {

  /**
   * Initialise les écouteurs d'événements
   */
  init() {
    const inputs = [
      "loyer-mensuel",
      "vacance-locative",
      "revalorisation"
    ];
    inputs.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", () => this.update());
      }
    });

    // Calcul initial
    this.update();
  },

  /**
   * Récupère les données saisies
   */
  getData() {
    return {
      loyerMensuel: Format.getNumber("loyer-mensuel", 0),
      vacanceLocative: Format.getNumber("vacance-locative", 0),
      revalorisation: Format.getNumber("revalorisation", 0)
    };
  },

  /**
   * Applique des données (lors d'un chargement)
   */
  setData(data) {
    if (!data) return;
    document.getElementById("loyer-mensuel").value = data.loyerMensuel ?? 0;
    document.getElementById("vacance-locative").value = data.vacanceLocative ?? 0;
    document.getElementById("revalorisation").value = data.revalorisation ?? 0;
    this.update();
  },

  /**
   * Calcule les revenus annuels
   */
  calculate() {
    const d = this.getData();

    const loyerAnnuelBrut = d.loyerMensuel * 12;
    const loyerAnnuelReel = loyerAnnuelBrut * (1 - d.vacanceLocative / 100);
    const loyerMensuelMoyen = loyerAnnuelReel / 12;

    return {
      loyerAnnuelBrut,
      loyerAnnuelReel,
      loyerMensuelMoyen,
      loyerMensuel: d.loyerMensuel,
      vacanceLocative: d.vacanceLocative,
      revalorisation: d.revalorisation
    };
  },

  /**
   * Met à jour l'affichage
   */
  update() {
    const r = this.calculate();

    const elBrut = document.getElementById("loyer-annuel-brut");
    const elReel = document.getElementById("loyer-annuel-reel");
    const elMoyen = document.getElementById("loyer-mensuel-moyen");

    if (elBrut) elBrut.textContent = Format.euro(r.loyerAnnuelBrut);
    if (elReel) elReel.textContent = Format.euro(r.loyerAnnuelReel);
    if (elMoyen) elMoyen.textContent = Format.euro(r.loyerMensuelMoyen);

    // Notifie le récapitulatif
    if (typeof Recapitulatif !== "undefined" && Recapitulatif.update) {
      Recapitulatif.update();
    }
  }
};

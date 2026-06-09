/* ============================================
   RECAPITULATIF.JS
   Synthèse globale + indicateurs de rentabilité
   ============================================ */

const Recapitulatif = {

  calculate() {
    const tarif = Tarif.calculate();
    const charges = Charges.calculate();
    const financement = Financement.calculate();

    // Revenus annuels RÉELS (avec vacance locative)
    const revenuAnnuel = tarif.loyerAnnuelReel;
    const chargesAnnuelles = charges.totalAnnuel;
    const remboursementAnnuel = financement.mensualiteAnnuelle;

    // Cashflow
    const cashflowAnnuel = revenuAnnuel - chargesAnnuelles - remboursementAnnuel;
    const cashflowMensuel = cashflowAnnuel / 12;

    // Rentabilités (basées sur le loyer brut, convention du marché)
    const coutTotal = financement.coutTotal;
    const loyerAnnuelBrut = tarif.loyerAnnuelBrut;

    const rentabiliteBrute = coutTotal > 0
      ? (loyerAnnuelBrut / coutTotal) * 100
      : 0;

    const rentabiliteNette = coutTotal > 0
      ? ((loyerAnnuelBrut - chargesAnnuelles) / coutTotal) * 100
      : 0;

    // Point mort : loyer mensuel minimal pour cashflow = 0
    // loyerMin*12*(1-vac) = charges + remboursement
    const vac = tarif.vacanceLocative / 100;
    const pointMortMensuel = (1 - vac) > 0
      ? (chargesAnnuelles + remboursementAnnuel) / (12 * (1 - vac))
      : 0;

    // Prix d'achat max pour cashflow ≥ 0
    // On garde apport, taux, durée, assurance constants → on cherche le coût total max
    // Approche : (revenu - charges) doit couvrir mensualité annuelle
    // Mensualité annuelle dispo = revenu - charges
    const mensualiteDispoAnnuelle = revenuAnnuel - chargesAnnuelles;
    const prixMax = this._estimatePrixMax(mensualiteDispoAnnuelle, financement);

    return {
      revenuAnnuel,
      chargesAnnuelles,
      remboursementAnnuel,
      cashflowAnnuel,
      cashflowMensuel,
      coutTotal,
      rentabiliteBrute,
      rentabiliteNette,
      pointMortMensuel,
      prixMax
    };
  },

  /**
   * Estime le prix d'achat max permettant un cashflow ≥ 0
   * en gardant : apport, taux, durée, assurance, frais notaire 8%
   */
  _estimatePrixMax(mensualiteDispoAnnuelle, fin) {
    if (mensualiteDispoAnnuelle <= 0) return 0;

    const f = Financement.getData();
    const tauxMensuel = (f.taux / 100) / 12;
    const nbMois = f.duree * 12;
    const tauxAssuranceMensuel = (f.assurance / 100) / 12;
    const mensualiteDispo = mensualiteDispoAnnuelle / 12;

    if (nbMois <= 0) return 0;

    // mensualite(E) = E * [tauxMensuel/(1-(1+t)^-n) + tauxAssuranceMensuel]
    let coefMensualite;
    if (tauxMensuel === 0) {
      coefMensualite = 1 / nbMois + tauxAssuranceMensuel;
    } else {
      coefMensualite =
        tauxMensuel / (1 - Math.pow(1 + tauxMensuel, -nbMois)) +
        tauxAssuranceMensuel;
    }

    if (coefMensualite <= 0) return 0;

    // Capital empruntable max
    const empruntMax = mensualiteDispo / coefMensualite;

    // Coût total max = apport + emprunt
    const coutTotalMax = empruntMax + f.apport;

    // Coût total = prix * 1.08 + ameublement + travaux
    // → prix max = (coutTotalMax - ameublement - travaux) / 1.08
    const prixMax = (coutTotalMax - f.ameublement - f.travaux) / 1.08;

    return Math.max(0, prixMax);
  },

  update() {
    const r = this.calculate();

    const set = (id, val, className = null) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = val;
      if (className !== null) {
        el.classList.remove("positive", "negative");
        if (className) el.classList.add(className);
      }
    };

    // Revenus / charges / crédit
    set("recap-revenus", Format.euro(r.revenuAnnuel));
    set("recap-charges", Format.euro(r.chargesAnnuelles));
    set("recap-credit", Format.euro(r.remboursementAnnuel));

    // Cashflow (avec couleur)
    const cashflowClass = r.cashflowAnnuel >= 0 ? "positive" : "negative";
    set("recap-cashflow-annuel", Format.euro(r.cashflowAnnuel), cashflowClass);
    set("recap-cashflow-mensuel", Format.euro(r.cashflowMensuel), cashflowClass);

    // Rentabilités
    set("recap-rent-brute", Format.percent(r.rentabiliteBrute));
    set("recap-rent-nette", Format.percent(r.rentabiliteNette));

    // Points d'équilibre
    set("recap-point-mort", Format.euro(r.pointMortMensuel));
    set("recap-prix-max", Format.euro(r.prixMax));
  },

  init() {
    this.update();
  }
};

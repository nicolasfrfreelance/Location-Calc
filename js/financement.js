/* ============================================
   FINANCEMENT.JS
   Gestion de l'emprunt immobilier
   ============================================ */

const Financement = {

  init() {
    const inputs = [
      "prix-bien",
      "apport",
      "ameublement",
      "travaux",
      "taux-pret",
      "duree-pret",
      "taux-assurance"
    ];
    inputs.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", () => this.update());
      }
    });

    this.update();
  },

  getData() {
    const prixBien = Format.getNumber("prix-bien", 0);
    return {
      prixBien,
      fraisNotaire: prixBien * 0.08, // 8% auto
      ameublement: Format.getNumber("ameublement", 0),
      travaux: Format.getNumber("travaux", 0),
      apport: Format.getNumber("apport", 0),
      taux: Format.getNumber("taux-pret", 0),
      duree: Format.getNumber("duree-pret", 20),
      assurance: Format.getNumber("taux-assurance", 0)
    };
  },

  setData(data) {
    if (!data) return;
    document.getElementById("prix-bien").value = data.prixBien ?? 0;
    document.getElementById("ameublement").value = data.ameublement ?? 0;
    document.getElementById("travaux").value = data.travaux ?? 0;
    document.getElementById("apport").value = data.apport ?? 0;
    document.getElementById("taux-pret").value = data.taux ?? 0;
    document.getElementById("duree-pret").value = data.duree ?? 20;
    document.getElementById("taux-assurance").value = data.assurance ?? 0;
    this.update();
  },

  calculate() {
    const d = this.getData();

    const coutTotal = d.prixBien + d.fraisNotaire + d.ameublement + d.travaux;
    const montantEmprunte = Math.max(0, coutTotal - d.apport);

    const tauxMensuel = (d.taux / 100) / 12;
    const nbMois = d.duree * 12;

    let mensualiteHorsAssurance = 0;
    if (montantEmprunte > 0 && nbMois > 0) {
      if (tauxMensuel === 0) {
        mensualiteHorsAssurance = montantEmprunte / nbMois;
      } else {
        mensualiteHorsAssurance =
          (montantEmprunte * tauxMensuel) /
          (1 - Math.pow(1 + tauxMensuel, -nbMois));
      }
    }

    const mensualiteAssurance = (montantEmprunte * (d.assurance / 100)) / 12;
    const mensualiteTotale = mensualiteHorsAssurance + mensualiteAssurance;
    const coutTotalCredit = mensualiteTotale * nbMois;
    const coutInterets = coutTotalCredit - montantEmprunte;

    return {
      coutTotal,
      fraisNotaire: d.fraisNotaire,
      montantEmprunte,
      mensualiteHorsAssurance,
      mensualiteAssurance,
      mensualiteTotale,
      mensualiteAnnuelle: mensualiteTotale * 12,
      coutTotalCredit,
      coutInterets,
      nbMois,
      duree: d.duree
    };
  },

  update() {
    const r = this.calculate();

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    // Met à jour le champ frais de notaire (readonly)
    const elNotaire = document.getElementById("frais-notaire");
    if (elNotaire) elNotaire.value = Math.round(r.fraisNotaire);

    set("cout-total",          Format.euro(r.coutTotal));
    set("montant-emprunte",    Format.euro(r.montantEmprunte));
    set("mensualite-credit",   Format.euro(r.mensualiteHorsAssurance));
    set("mensualite-assurance",Format.euro(r.mensualiteAssurance));
    set("mensualite-totale",   Format.euro(r.mensualiteTotale));
    set("cout-credit",         Format.euro(r.coutTotalCredit));

    if (typeof Recapitulatif !== "undefined" && Recapitulatif.update) {
      Recapitulatif.update();
    }
  }
};

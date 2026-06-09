/* ============================================
   CHARGES.JS
   Gestion des charges (taxes, assurances, etc.)
   ============================================ */

const Charges = {

  /**
   * Liste des charges (en mémoire)
   * Chaque charge : { id, label, montant, frequence }
   * frequence : "mensuel" | "annuel" | "trimestriel"
   */
  items: [],

  /**
   * Charges par défaut proposées au démarrage
   */
  defaults: [
    { label: "Taxe foncière", montant: 1200, frequence: "annuel" },
    { label: "Assurance PNO", montant: 200, frequence: "annuel" },
    { label: "Charges copropriété", montant: 80, frequence: "mensuel" },
    { label: "Frais de gestion locative", montant: 0, frequence: "mensuel" },
    { label: "Entretien / réparations", montant: 500, frequence: "annuel" }
  ],

  /**
   * Initialise l'onglet
   */
  init() {
    // Bouton "Ajouter une charge"
    const btnAdd = document.getElementById("btn-add-charge");
    if (btnAdd) {
      btnAdd.addEventListener("click", () => this.addCharge());
    }

    // Charge les défauts si vide
    if (this.items.length === 0) {
      this.items = this.defaults.map(c => ({
        ...c,
        id: this._generateId()
      }));
    }

    this.render();
  },

  /**
   * Récupère les données
   */
  getData() {
    return this.items;
  },

  /**
   * Applique des données chargées
   */
  setData(data) {
    if (!Array.isArray(data)) return;
    this.items = data.map(c => ({
      id: c.id || this._generateId(),
      label: c.label || "",
      montant: c.montant || 0,
      frequence: c.frequence || "annuel"
    }));
    this.render();
  },

  /**
   * Ajoute une charge vide
   */
  addCharge(label = "", montant = 0, frequence = "annuel") {
    this.items.push({
      id: this._generateId(),
      label,
      montant,
      frequence
    });
    this.render();
  },

  /**
   * Supprime une charge
   */
  removeCharge(id) {
    this.items = this.items.filter(c => c.id !== id);
    this.render();
    this.update();
  },

  /**
   * Met à jour une charge
   */
  updateCharge(id, field, value) {
    const charge = this.items.find(c => c.id === id);
    if (!charge) return;
    if (field === "montant") {
      charge[field] = parseFloat(value) || 0;
    } else {
      charge[field] = value;
    }
    this.update();
  },

  /**
   * Calcule le total annuel des charges
   * @returns {Object} { totalAnnuel, totalMensuel, detail }
   */
  calculate() {
    let totalAnnuel = 0;
    const detail = [];

    this.items.forEach(c => {
      let annuel = 0;
      switch (c.frequence) {
        case "mensuel":
          annuel = c.montant * 12;
          break;
        case "trimestriel":
          annuel = c.montant * 4;
          break;
        case "annuel":
        default:
          annuel = c.montant;
          break;
      }
      totalAnnuel += annuel;
      detail.push({ ...c, annuel });
    });

    return {
      totalAnnuel,
      totalMensuel: totalAnnuel / 12,
      detail
    };
  },

  /**
   * Affiche la liste des charges dans le DOM
   */
  render() {
    const container = document.getElementById("charges-list");
    if (!container) return;

    container.innerHTML = "";

    this.items.forEach(c => {
      const row = document.createElement("div");
      row.className = "charge-item";
      row.innerHTML = `
        <input type="text" class="charge-label" value="${this._escape(c.label)}" placeholder="Nom de la charge" />
        <input type="number" class="charge-montant" value="${c.montant}" min="0" step="10" />
        <select class="charge-frequence">
          <option value="mensuel" ${c.frequence === "mensuel" ? "selected" : ""}>Mensuel</option>
          <option value="trimestriel" ${c.frequence === "trimestriel" ? "selected" : ""}>Trimestriel</option>
          <option value="annuel" ${c.frequence === "annuel" ? "selected" : ""}>Annuel</option>
        </select>
        <button class="btn-delete" title="Supprimer">🗑️</button>
      `;

      // Listeners
      row.querySelector(".charge-label").addEventListener("input", e =>
        this.updateCharge(c.id, "label", e.target.value)
      );
      row.querySelector(".charge-montant").addEventListener("input", e =>
        this.updateCharge(c.id, "montant", e.target.value)
      );
      row.querySelector(".charge-frequence").addEventListener("change", e =>
        this.updateCharge(c.id, "frequence", e.target.value)
      );
      row.querySelector(".btn-delete").addEventListener("click", () =>
        this.removeCharge(c.id)
      );

      container.appendChild(row);
    });

    this.update();
  },

  /**
   * Met à jour l'affichage du total
   */
  update() {
    const r = this.calculate();

    const elTotalAnnuel = document.getElementById("total-charges-annuel");
    const elTotalMensuel = document.getElementById("total-charges-mensuel");

    if (elTotalAnnuel) elTotalAnnuel.textContent = Format.euro(r.totalAnnuel);
    if (elTotalMensuel) elTotalMensuel.textContent = Format.euro(r.totalMensuel);

    // Notifie le récapitulatif
    if (typeof Recapitulatif !== "undefined" && Recapitulatif.update) {
      Recapitulatif.update();
    }
  },

  /* ===== Privé ===== */

  _generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  },

  _escape(str) {
    return String(str).replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
};

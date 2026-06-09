/* ============================================
   STORAGE.JS
   Gestion de la sauvegarde / chargement
   via localStorage
   ============================================ */

const STORAGE_KEY = "simulateur-location-longue-saves";

/* ============================================
   STRUCTURE D'UNE SAUVEGARDE
   {
     id: "unique-id",
     name: "Nom de la simulation",
     date: "2025-01-15T10:30:00",
     data: {
       tarif: { ... },
       charges: [ ... ],
       financement: { ... }
     }
   }
   ============================================ */

const Storage = {

  /**
   * Récupère toutes les sauvegardes depuis localStorage
   * @returns {Array} Liste des sauvegardes
   */
  getAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Erreur lecture localStorage:", e);
      return [];
    }
  },

  /**
   * Récupère une sauvegarde par son ID
   * @param {string} id
   * @returns {Object|null}
   */
  getById(id) {
    const saves = this.getAll();
    return saves.find(s => s.id === id) || null;
  },

  /**
   * Crée une nouvelle sauvegarde
   * @param {string} name - Nom de la simulation
   * @param {Object} data - Données à sauvegarder
   * @returns {Object} La sauvegarde créée
   */
  create(name, data) {
    const saves = this.getAll();
    const newSave = {
      id: this._generateId(),
      name: name.trim() || "Simulation sans nom",
      date: new Date().toISOString(),
      data: data
    };
    saves.push(newSave);
    this._persist(saves);
    return newSave;
  },

  /**
   * Met à jour une sauvegarde existante
   * @param {string} id
   * @param {Object} data
   * @returns {boolean} true si succès
   */
  update(id, data) {
    const saves = this.getAll();
    const index = saves.findIndex(s => s.id === id);
    if (index === -1) return false;
    saves[index].data = data;
    saves[index].date = new Date().toISOString();
    this._persist(saves);
    return true;
  },

  /**
   * Renomme une sauvegarde
   * @param {string} id
   * @param {string} newName
   */
  rename(id, newName) {
    const saves = this.getAll();
    const index = saves.findIndex(s => s.id === id);
    if (index === -1) return false;
    saves[index].name = newName.trim() || "Simulation sans nom";
    this._persist(saves);
    return true;
  },

  /**
   * Supprime une sauvegarde
   * @param {string} id
   * @returns {boolean}
   */
  delete(id) {
    const saves = this.getAll();
    const filtered = saves.filter(s => s.id !== id);
    if (filtered.length === saves.length) return false;
    this._persist(filtered);
    return true;
  },

  /**
   * Supprime TOUTES les sauvegardes (avec confirmation à faire côté UI)
   */
  clearAll() {
    localStorage.removeItem(STORAGE_KEY);
  },

  /* ===== Méthodes privées ===== */

  _persist(saves) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saves));
    } catch (e) {
      console.error("Erreur écriture localStorage:", e);
      Toast.show("Erreur lors de la sauvegarde", "error");
    }
  },

  _generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
};

/* ============================================
   TOAST - Notifications visuelles
   ============================================ */
const Toast = {
  show(message, type = "info", duration = 3000) {
    // Supprime les toasts existants
    document.querySelectorAll(".toast").forEach(t => t.remove());

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.3s";
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
};

/* ============================================
   UTILITAIRES DE FORMATAGE
   ============================================ */
const Format = {
  /**
   * Formate un nombre en euros
   * @param {number} value
   * @param {number} decimals
   */
  euro(value, decimals = 0) {
    if (isNaN(value) || value === null) return "0 €";
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  },

  /**
   * Formate un pourcentage
   * @param {number} value
   * @param {number} decimals
   */
  percent(value, decimals = 2) {
    if (isNaN(value) || value === null) return "0 %";
    return `${value.toFixed(decimals)} %`;
  },

  /**
   * Formate une date ISO en format français
   * @param {string} isoDate
   */
  date(isoDate) {
    try {
      const d = new Date(isoDate);
      return d.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return "Date inconnue";
    }
  },

  /**
   * Récupère la valeur d'un input number en toute sécurité
   * @param {string} id - ID de l'input
   * @param {number} defaultValue
   */
  getNumber(id, defaultValue = 0) {
    const el = document.getElementById(id);
    if (!el) return defaultValue;
    const val = parseFloat(el.value);
    return isNaN(val) ? defaultValue : val;
  }
};

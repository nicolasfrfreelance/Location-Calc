/* ============================================
   APP.JS — Point d'entrée principal
   ============================================ */

document.addEventListener("DOMContentLoaded", () => {

  /* ============================================
     1. NAVIGATION ONGLETS
     ============================================ */
  const tabs = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-content");

  tabs.forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;

      tabs.forEach(t => t.classList.remove("active"));
      panels.forEach(p => p.classList.remove("active"));

      btn.classList.add("active");
      const panel = document.getElementById(`tab-${target}`);
      if (panel) panel.classList.add("active");

      // Rafraîchit le récap quand on l'ouvre
      if (target === "recapitulatif" && typeof Recapitulatif !== "undefined") {
        Recapitulatif.update();
      }
    });
  });

  /* ============================================
     2. INITIALISATION DES MODULES
     ============================================ */
  if (typeof Tarif !== "undefined") Tarif.init();
  if (typeof Charges !== "undefined") Charges.init();
  if (typeof Financement !== "undefined") Financement.init();
  if (typeof Recapitulatif !== "undefined") Recapitulatif.init();

 /* ============================================
     3. DARK MODE
     ============================================ */
  const toggleDark = document.getElementById("btn-theme");

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    if (toggleDark) toggleDark.textContent = "☀️";
  }

  if (toggleDark) {
    toggleDark.addEventListener("click", () => {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      if (isDark) {
        document.documentElement.removeAttribute("data-theme");
        toggleDark.textContent = "🌙";
        localStorage.setItem("theme", "light");
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
        toggleDark.textContent = "☀️";
        localStorage.setItem("theme", "dark");
      }
    });
  }

   /* ============================================
     4. SAUVEGARDE
     ============================================ */
  const btnSave = document.getElementById("btn-save");
  if (btnSave) {
    btnSave.addEventListener("click", () => {
      const nom = prompt("Nom de la simulation :", "Simulation " + new Date().toLocaleDateString());
      if (!nom) return;

      Storage.create(nom, {
        tarif: Tarif.getData(),
        charges: Charges.getData(),
        financement: Financement.getData()
      });

      Toast.show("✅ Simulation sauvegardée : " + nom, "success");
    });
  }

  /* ============================================
     5. CHARGEMENT
     ============================================ */
  const btnLoad = document.getElementById("btn-load");
  if (btnLoad) {
    btnLoad.addEventListener("click", () => {
      const sims = Storage.getAll();
      if (sims.length === 0) {
        Toast.show("Aucune simulation sauvegardée", "info");
        return;
      }

      let msg = "Choisis une simulation :\n\n";
      sims.forEach((s, i) => {
        msg += `${i + 1}. ${s.name} (${Format.date(s.date)})\n`;
      });

      const choix = prompt(msg + "\nEntre le numéro :");
      const idx = parseInt(choix, 10) - 1;
      if (isNaN(idx) || idx < 0 || idx >= sims.length) return;

      const sim = sims[idx];
      if (sim.data.tarif) Tarif.setData(sim.data.tarif);
      if (sim.data.charges) Charges.setData(sim.data.charges);
      if (sim.data.financement) Financement.setData(sim.data.financement);

      Recapitulatif.update();
      Toast.show("✅ Simulation chargée : " + sim.name, "success");
    });
  }

  /* ============================================
     6. PREMIER CALCUL AU CHARGEMENT
     ============================================ */
  if (typeof Recapitulatif !== "undefined") {
    Recapitulatif.update();
  }

});

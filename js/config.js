/* ============================================================
   RÉGLAGES ANKEDI SHOP
   C'est le seul fichier à modifier pour vos infos.
   Une ligne laissée vide ("" ou null) n'apparaît pas sur le site.
   ============================================================ */
window.ANKEDI = {
  /* Numéro qui reçoit les commandes, au format international,
     sans + ni espaces. Exemple : "213550123456" */
  whatsapp: "",

  telephone: "",   // Exemple : "0550 12 34 56"
  email: "",
  adresse: "",
  instagram: "",   // Lien complet : "https://instagram.com/..."
  facebook: "",    // Lien complet : "https://facebook.com/..."

  devise: "DA",

  produits: {
    blanc: {
      prix: null,  // Prix d'un rouleau, en chiffres. Exemple : 450
      fiche: {
        "Largeur": "",              // Exemple : "48 mm"
        "Longueur du rouleau": "",  // Exemple : "66 m"
        "Quantité minimum": "",
        "Délai": ""
      }
    },
    transparent: {
      prix: null,
      fiche: {
        "Largeur": "",
        "Longueur du rouleau": "",
        "Quantité minimum": "",
        "Délai": ""
      }
    }
  },

  /* Couleurs d'impression proposées. Supprimez celles que vous ne faites pas. */
  encres: [
    { nom: "Bleu",  code: "#14208a" },
    { nom: "Noir",  code: "#1d1a1a" },
    { nom: "Rouge", code: "#b3181e" },
    { nom: "Vert",  code: "#0e5a3a" }
  ],

  /* Raccourcis de quantité (en rouleaux) dans le formulaire */
  quantites: [12, 36, 72, 144]
};

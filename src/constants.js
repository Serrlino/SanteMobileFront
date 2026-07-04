/** Clé de persistance localStorage */
export const DB_KEY = "santemobile_db_v1";

/** Spécialités médicales disponibles */
export const SPECIALITES = [
  "Médecine générale",
  "Pédiatrie",
  "Cardiologie",
  "Gynécologie",
  "Dermatologie",
  "Ophtalmologie",
  "Neurologie",
];

/** Labels des rôles à afficher dans l'interface */
export const ROLE_LABELS = { patient:"Patient", medecin:"Médecin", admin:"Administrateur", comptable:"Comptable", superadmin:"Super Admin" };

/** Navigation disponible par rôle */
export const NAV_ITEMS = {
  patient:[{id:"dashboard",label:"Tableau de bord"},{id:"reserver",label:"Réserver"},{id:"consultations",label:"Mes consultations"},{id:"carnet",label:"Carnet médical"},{id:"biometrie",label:"Données biométriques"},{id:"abonnement",label:"Abonnement"},{id:"pharmacies",label:"Pharmacies"}],
  medecin:[{id:"agenda",label:"Agenda"},{id:"patients",label:"Dossiers patients"},{id:"biometrie",label:"Suivi biométrique"}],
  admin: [
    { id: "espaces", label: "Mon espace" },      // ← "Mon espace" au lieu de "Espaces de santé"
    { id: "comptes", label: "Comptes" },
    { id: "transactions", label: "Transactions" },
  ],
  comptable:[{id:"bilan",label:"Bilan"},{id:"salaires",label:"Salaires"},{id:"transactions",label:"Transactions"}],
  superadmin: [
    { id: "espaces", label: "Espaces de santé" }, // ← superadmin voit tous les espaces
    { id: "comptes", label: "Tous les comptes" },
  ],
};

/** Onglet affiché par défaut à la connexion, selon le rôle */
export const DEFAULT_TAB = { patient:"dashboard", medecin:"agenda", admin:"espaces", comptable:"bilan", superadmin:"espaces" };

/** Taux de rétrocession médecin (60 %) */
export const TAUX_RETROCESSION = 0.6;

/** Prix de l'abonnement famille (FCFA/mois) */
export const PRIX_ABONNEMENT = 1500;

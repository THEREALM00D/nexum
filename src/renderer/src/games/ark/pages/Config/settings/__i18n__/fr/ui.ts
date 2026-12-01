export default {
  arkConfigTabs: {
    essentials: "Essentiels",
    settings: "Réglages de jeu",
    lists: "Listes",
    raw: "Fichiers bruts",
  },
  arkEssentials: {
    notice:
      "Nom, mots de passe, PvE et RCON sont écrits dans GameUserSettings.ini ; le reste passe par la ligne de commande. Les options de lancement sont aussi dans Réglages de jeu : un changement fait ici y apparaît aussitôt, et un seul Enregistrer compte tout.",
    groups: {
      access: "Accès et administration",
      advanced: "Avancé",
      server: "Serveur",
      ports: "Ports",
      creatures: "Créatures",
      cluster: "Cluster",
    },
    sharedFolder: {
      warning_one:
        "{{servers}} utilise aussi {{folder}} dans cette installation : ces serveurs partagent leur config et leur monde. Donnez à chacun son dossier de données.",
      warning_other:
        "{{servers}} utilisent aussi {{folder}} dans cette installation : ces serveurs partagent leur config et leur monde. Donnez à chacun son dossier de données.",
      newFolder:
        "Un nouveau dossier reprend la config actuelle (nom, mots de passe, réglages) mais démarre un nouveau monde : l'ancien reste dans {{folder}}. Pour le garder, copiez son dossier SavedArks dans le nouveau avant de démarrer.",
      use: "Utiliser {{folder}}",
    },
    cluster: {
      enable: "Activer le cluster",
      enableHelper:
        "Les serveurs qui ont le même identifiant de cluster partagent les transferts de survivants, créatures et objets. Un identifiant est créé à l'activation : copiez-le sur les autres serveurs.",
      generate: "Générer",
      customDir: "Dossier du cluster personnalisé",
      customDirHelper:
        "Dossier partagé des transferts, le même pour tous les serveurs du cluster. Chemin sans espace (ligne de commande).",
    },
  },
  arkRawUi: {
    notice:
      "Le fichier tel quel, pour ce que les autres onglets ne couvrent pas (autres listes, sections des mods). Le fichier précédent est gardé en .backup à chaque enregistrement.",
    saved: "Fichier enregistré",
    changedOnDisk:
      "Le fichier a changé depuis sa lecture (enregistrement d'un autre onglet) : rien n'a été écrit. Annulez vos modifications pour le relire, puis refaites-les.",
    empty: "Fichier vide : le serveur le crée à son premier démarrage.",
  },
  arkSettingsUi: {
    notice:
      "Un réglage laissé vide garde la valeur par défaut du jeu et n'est pas écrit dans les fichiers. Les changements s'appliquent au prochain démarrage du serveur.",
    search: "Rechercher un réglage (nom, description ou clé)…",
    noResults: "Aucun réglage ne correspond à « {{query}} ».",
    defaultValue: "Défaut : {{value}}",
    defaultUnknown: "Défaut du jeu",
    defaultOption: "Par défaut ({{value}})",
    reset: "Revenir à la valeur par défaut",
    save: "Enregistrer",
    saveCount: "Enregistrer ({{count}})",
    saved: "Réglages enregistrés",
    discard: "Annuler les modifications",
    count: "{{count}} réglage",
    count_other: "{{count}} réglages",
    sources: {
      gus: "GameUserSettings.ini",
      game: "Game.ini",
      cli: "Ligne de commande",
    },
    fileFilter: {
      label: "Fichier",
      all: "Tous",
    },
    modGroup: "Mod : [{{section}}] ({{file}})",
    modHint:
      "Réglages écrits par ce mod (ou cette carte) dans le fichier, inconnus de Nexum : la valeur est gardée telle quelle, sans vérification. La documentation du mod dit ce que chaque clé attend.",
    otherHint:
      "Réglages présents dans les fichiers mais inconnus de Nexum (ajoutés par une mise à jour du jeu ou à la main). Ils sont gardés tels quels.",
    groups: {
      rates: "Taux et difficulté",
      players: "Joueurs",
      creatures: "Créatures",
      breeding: "Élevage",
      structures: "Structures",
      rules: "PvP et PvE",
      tribes: "Tribus et alliances",
      world: "Monde, jour et nuit",
      crafting: "Fabrication et engrammes",
      transfers: "Transferts (cluster)",
      features: "Cryopods, bunkers et avant-postes",
      admin: "Administration",
      interface: "Interface et chat",
      launch: "Options de lancement",
      other: "Autres réglages",
    },
  },
};

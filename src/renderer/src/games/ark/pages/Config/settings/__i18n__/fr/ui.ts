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
      serverApi: "ServerAPI",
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
    serverApi: {
      plugins: "Plugins",
      lastRun: "Dernier lancement par ServerAPI {{version}} : {{date}}",
      neverRun:
        "Pas encore lancé par ServerAPI : l'état des plugins s'affichera après le prochain démarrage.",
      noPlugins: "Aucun plugin dans ArkApi/Plugins.",
      version: "v{{version}}",
      states: {
        loaded: "Chargé",
        failed: "Échec",
        pending: "En attente",
        unknown: "Pas au dernier lancement",
      },
      failedCode: "Échec (code {{code}})",
      refresh: "Relire l'état des plugins",
      pendingNote:
        "Le chargement des plugins n'est pas terminé dans le dernier log de ServerAPI : le serveur démarre (relisez dans quelques secondes) ou s'est arrêté pendant le chargement.",
      crashNote:
        "ServerAPI ne transmet pas le code de sortie du jeu : un arrêt que Nexum n'a pas demandé (plantage, mais aussi DoExit envoyé depuis le jeu) compte comme un plantage, et la relance automatique s'applique si elle est activée.",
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

// Carte des arguments de lancement (tous les jeux), importée par
// i18n/index.ts. Textes des arguments connus : `games.<jeu>.<id>`, ids du
// catalogue `KNOWN_LAUNCH_ARGS` (src/shared/launchArguments.ts).
export default {
  launchArgs: {
    known: "Arguments connus",
    custom: "Arguments perso",
    customHelper:
      "Un argument par ligne, avec sa valeur (ex. -log). Décochez une ligne pour ne plus l'envoyer sans la supprimer.",
    noCustom: "Aucun argument perso.",
    add: "Ajouter un argument",
    newArgument: "Argument",
    send: "Envoyer cet argument",
    revert: "Annuler les modifications des arguments",
    remove: "Supprimer l'argument",
    value: "Valeur",
    valueOf: "Valeur de « {{label}} »",
    defaultValue: "Défaut du jeu : {{value}}",
    errors: {
      empty: "Argument vide : remplissez-le ou supprimez la ligne.",
      integer: "Nombre entier attendu.",
      text: "Valeur sans espace attendue.",
      save: "Corrigez les arguments de lancement en erreur avant d'enregistrer.",
    },
    games: {
      palworld: {
        publiclobby: {
          label: "Lobby public (serveur communautaire)",
          description:
            "Le serveur apparaît dans l'onglet Communauté de Palworld sur toutes les plateformes et devient joignable par les joueurs Xbox. Un Lobby ID s'affiche dans les logs au démarrage.",
        },
        performance: {
          label: "Drapeaux de performance multi-thread",
          description:
            "D'après la documentation de Palworld, depuis la v1.0, ne pas les mettre peut améliorer les performances.",
        },
        workerThreads: {
          label: "Nombre de threads du serveur",
          description:
            "S'utilise avec les drapeaux de performance multi-thread. Pas de valeur par défaut documentée.",
        },
        gamedataApi: {
          label: "API des données de jeu",
          description:
            "Ajoute GET /game-data à l'API REST (instantané de tout ce qui est dans le monde). Il faut aussi activer l'API REST dans la configuration.",
        },
      },
      valheim: {
        saveinterval: {
          label: "Intervalle de sauvegarde (secondes)",
          description: "Temps entre deux sauvegardes du monde par le jeu.",
        },
        backups: {
          label: "Nombre de sauvegardes du jeu",
          description:
            "Sauvegardes automatiques du monde gardées par Valheim (indépendantes de celles de Nexum).",
        },
        backupshort: {
          label: "Délai de la 1re sauvegarde du jeu (secondes)",
          description: "Temps avant la première sauvegarde automatique.",
        },
        backuplong: {
          label: "Délai des sauvegardes suivantes du jeu (secondes)",
          description: "Temps entre les sauvegardes automatiques suivantes.",
        },
        instanceid: {
          label: "Identifiant d'instance",
          description: "Distingue plusieurs serveurs lancés sur le même PC.",
        },
        nobuildcost: {
          label: "Construction gratuite",
          description: "Construire ne coûte rien.",
        },
        playerevents: {
          label: "Événements selon le joueur",
          description:
            "Les raids dépendent de la progression du joueur visé, pas du serveur.",
        },
        passivemobs: {
          label: "Ennemis passifs",
          description:
            "Les ennemis n'attaquent pas tant qu'on ne les provoque pas.",
        },
        nomap: {
          label: "Sans carte",
          description: "Carte et mini-carte désactivées pour tous les joueurs.",
        },
      },
      armareforger: {
        maxFPS: {
          label: "FPS max",
          description:
            "Plafonne la fréquence de simulation du serveur. 60 suffit à la plupart des serveurs et économise le processeur.",
        },
        logStats: {
          label: "Statistiques de performance dans le log (ms)",
          description:
            "Écrit dans le log les FPS, joueurs et IA du serveur à cet intervalle (60000 = chaque minute).",
        },
        freezeCheck: {
          label: "Détection de blocage (secondes)",
          description:
            "Arrête le serveur (avec un rapport de plantage) s'il reste bloqué aussi longtemps.",
        },
        aiLimit: {
          label: "Limite d'IA",
          description: "Nombre maximal de personnages IA sur le serveur.",
        },
        aiPartialSim: {
          label: "Simulation partielle des IA",
          description:
            "Les IA loin de tous les joueurs sont simulées moins souvent : moins de processeur.",
        },
        disableCrashReporter: {
          label: "Sans rapport de plantage",
          description:
            "N'envoie pas de rapport de plantage à Bohemia Interactive.",
        },
      },
    },
  },
};

export default {
  armaReforgerConfig: {
    title: "Configuration",
    subtitle: "config.json + arguments de lancement",
    notice:
      "Les modifications s'appliquent au prochain démarrage du serveur. Le serveur vérifie config.json au démarrage et refuse de démarrer à la moindre valeur invalide : Nexum applique les mêmes règles avant d'enregistrer. Les mods se gèrent dans la page Mods ; la console RCON reste telle quelle dans le fichier.",
    tabs: { settings: "Réglages", raw: "Fichier brut" },
    platforms: {
      default: "Défaut du jeu",
      PLATFORM_PC: "PC seulement",
      PLATFORM_XBL: "Xbox seulement",
      PLATFORM_PSN: "PlayStation seulement",
      all: "PC, Xbox et PlayStation",
    },
    duplicates: {
      aiLimit:
        "La limite d'IA est aussi réglée dans les arguments de lancement (-aiLimit). N'en gardez qu'une : décochez l'argument, ou remettez ce réglage à -1.",
      disableCrashReporter:
        "Les rapports de plantage sont coupés par l'argument de lancement -disableCrashReporter. Pour les envoyer, décochez-le.",
    },
    raw: {
      unreadable:
        "Impossible de lire config.json. Il est peut-être ouvert dans un autre programme.",
      notice:
        "Tout config.json, tel quel, mots de passe compris. Nexum contrôle les réglages qu'il connaît avant d'enregistrer. Le serveur refuse de démarrer si une clé lui est inconnue : Nexum ne peut pas contrôler celles-là. Les modifications s'appliquent au prochain démarrage du serveur.",
      format: "Mettre en forme",
      formatHint: "Un réglage par ligne. Les valeurs ne changent pas.",
      discard: "Annuler les modifications",
      save: "Enregistrer",
      saved: "config.json enregistré",
    },
    groups: {
      server: "Serveur",
      access: "Mots de passe et admins",
      gameplay: "Jeu",
      ai: "IA",
      players: "Joueurs et file d'attente",
      persistence: "Sauvegarde de la partie",
      network: "Réseau",
      advanced: "Avancé",
    },
    fields: {
      name: {
        label: "Nom du serveur",
        description:
          "Affiché dans la liste des serveurs du jeu (100 caractères au plus).",
      },
      scenarioId: {
        label: "Scénario",
        description:
          "Carte et mode de jeu chargés par le serveur. Choisissez un scénario officiel ou celui d'un mod actif (page Mods), ou tapez l'ID d'un scénario ({GUID}Missions/nom.conf). Chaque scénario garde sa propre sauvegarde.",
      },
      maxPlayers: {
        label: "Joueurs max",
        description: "De 1 à 128.",
      },
      visible: {
        label: "Visible dans la liste des serveurs",
        description:
          "Désactivé : on ne rejoint qu'avec le code « Direct Join » ou l'adresse.",
      },
      crossPlatform: {
        label: "Crossplay",
        description:
          "Permet aux joueurs Xbox et PlayStation de rejoindre. Chaque mod doit alors exister sur consoles.",
      },
      password: {
        label: "Mot de passe du serveur",
        description:
          "Demandé aux joueurs pour rejoindre. Sans espace. Vide = ouvert à tous.",
      },
      passwordAdmin: {
        label: "Mot de passe admin",
        description:
          "Tapé dans le chat du jeu (#login <mot de passe>) pour devenir admin. Sans espace.",
      },
      admins: {
        label: "Admins",
        description:
          "Un par ligne : IdentityId (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx) ou SteamID (17 chiffres), 20 au plus. Ils se connectent en admin sans mot de passe.",
      },
      disableThirdPerson: {
        label: "Vue à la première personne seulement",
        description: "Désactive la vue à la troisième personne.",
      },
      VONCanTransmitCrossFaction: {
        label: "Radio entre factions",
        description:
          "Permet aux joueurs de parler à la radio avec l'autre faction.",
      },
      battlEye: {
        label: "BattlEye",
        description: "Anti-triche. À garder activé pour un serveur public.",
      },
      serverMaxViewDistance: {
        label: "Distance de vue max (m)",
        description:
          "Limite de la distance de vue des joueurs, de 500 à 12 000 m.",
      },
      networkViewDistance: {
        label: "Distance de vue réseau (m)",
        description:
          "Distance jusqu'à laquelle le serveur envoie aux joueurs ce qui se passe, de 500 à 5 000 m. Plus haut = plus de processeur et de bande passante.",
      },
      bindPort: {
        label: "Port de jeu (UDP)",
        description:
          "2001 par défaut. À rediriger sur votre box. Un 2e serveur sur ce PC demande un autre port.",
      },
      publicPort: {
        label: "Port public (UDP)",
        description:
          "Port annoncé aux joueurs : le même que le port de jeu, sauf si votre box en redirige un autre.",
      },
      publicAddress: {
        label: "Adresse publique",
        description:
          "Vide = détectée automatiquement. Une adresse IPv4, ou « local » pour un serveur en réseau local seulement.",
      },
      a2sPort: {
        label: "Port de requête (UDP)",
        description:
          "17777 par défaut. Répond aux requêtes Steam (listes de serveurs) : inutile pour rejoindre.",
      },
      supportedPlatforms: {
        label: "Plateformes acceptées",
        description:
          "Plateformes dont les joueurs peuvent rejoindre quand le Crossplay est désactivé. Avec le Crossplay, laissez le défaut du jeu.",
      },
      modsRequiredByDefault: {
        label: "Mods requis par défaut",
        description:
          "Activé par défaut. Désactivé : le serveur peut démarrer sans un mod dont le téléchargement a échoué, sauf si ce mod est marqué comme requis dans config.json.",
      },
      serverMinGrassDistance: {
        label: "Distance minimale de l'herbe (m)",
        description:
          "Oblige les joueurs à afficher l'herbe jusqu'à cette distance, de 50 à 150 m. 0 (défaut) = chaque joueur choisit.",
      },
      VONDisableUI: {
        label: "Masquer l'interface vocale",
        description:
          "Désactivé par défaut. Les joueurs ne voient plus qui parle à la radio.",
      },
      VONDisableDirectSpeechUI: {
        label: "Masquer l'interface de la voix directe",
        description:
          "Désactivé par défaut. Les joueurs ne voient plus qui parle près d'eux.",
      },
      fastValidation: {
        label: "Validation rapide",
        description:
          "Activée par défaut. Contrôle plus rapide des fichiers des joueurs quand ils rejoignent. À garder activée sur un serveur public.",
      },
      aiLimit: {
        label: "Limite d'IA",
        description:
          "Nombre maximal de personnages IA actifs. -1 (défaut) = le scénario décide. Certains scénarios créent leurs IA sans suivre cette limite.",
      },
      disableAI: {
        label: "Désactiver les IA",
        description:
          "Désactivé par défaut. Aucun personnage IA sur le serveur, quel que soit le scénario.",
      },
      joinQueueMaxSize: {
        label: "Taille de la file d'attente",
        description:
          "Joueurs qui peuvent attendre une place quand le serveur est plein, 50 au plus. 0 (défaut) = pas de file.",
      },
      slotReservationTimeout: {
        label: "Réservation de place (s)",
        description:
          "Durée pendant laquelle la place d'un joueur déconnecté est gardée, de 5 à 300 secondes. Défaut : 60.",
      },
      playerSaveTime: {
        label: "Intervalle de sauvegarde des joueurs (s)",
        description:
          "Temps entre deux sauvegardes des données des joueurs. Défaut : 120.",
      },
      lobbyPlayerSynchronise: {
        label: "Synchroniser la liste des joueurs",
        description:
          "Activé par défaut. Garde le nombre de joueurs exact dans la liste des serveurs.",
      },
      autoSaveInterval: {
        label: "Intervalle de sauvegarde auto (min)",
        description:
          "Temps entre deux sauvegardes de la partie, 60 minutes au plus. Défaut : 10. 0 = la partie n'est sauvegardée qu'à l'arrêt du serveur.",
      },
      hiveId: {
        label: "ID de hive",
        description:
          "De 0 à 16383, 0 par défaut. Une sauvegarde appartient à son ID de hive : avec un autre ID, le serveur commence une nouvelle partie au lieu de reprendre celle en cours.",
      },
      disableServerShutdown: {
        label: "Rester allumé sans les services de Bohemia",
        description:
          "Désactivé par défaut. Le serveur ne s'arrête pas de lui-même quand il perd la connexion aux services de Bohemia.",
      },
      disableCrashReporter: {
        label: "Ne pas envoyer de rapport de plantage",
        description:
          "Désactivé par défaut. Les rapports de plantage ne sont plus envoyés à Bohemia Interactive.",
      },
      disableNavmeshStreaming: {
        label: "Charger tous les chemins des IA en mémoire",
        description:
          "Désactivé par défaut. Les IA trouvent leur chemin plus vite, mais le serveur utilise beaucoup plus de RAM (environ 1,5 Go de plus sur Everon).",
      },
      bindAddress: {
        label: "Adresse d'écoute (jeu)",
        description:
          "Vide (défaut) = toutes les adresses de ce PC. Sinon, une adresse IPv4 de ce PC : avec une autre adresse, le serveur ne démarre pas.",
      },
      a2sAddress: {
        label: "Adresse d'écoute (requêtes)",
        description:
          "0.0.0.0 (défaut) = toutes les adresses de ce PC. Sinon, une adresse IPv4 de ce PC.",
      },
      launchArguments: {
        label: "Arguments de lancement",
        description:
          "Ajoutés à la ligne de commande du serveur, après -config et -profile (réglés par Nexum).",
      },
    },
  },
};

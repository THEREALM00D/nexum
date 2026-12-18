export default {
  armaReforgerConfig: {
    title: "Configuration",
    subtitle: "config.json + arguments de lancement",
    notice:
      "Les modifications s'appliquent au prochain démarrage du serveur. Le serveur vérifie config.json au démarrage et refuse de démarrer à la moindre valeur invalide : Nexum applique les mêmes règles avant d'enregistrer. Les mods se gèrent dans la page Mods ; la console RCON reste telle quelle dans le fichier.",
    groups: {
      server: "Serveur",
      access: "Mots de passe et admins",
      gameplay: "Jeu",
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
          "Demandé aux joueurs pour rejoindre. Vide = ouvert à tous.",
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
      launchArguments: {
        label: "Arguments de lancement",
        description:
          "Ajoutés à la ligne de commande du serveur, après -config et -profile (réglés par Nexum).",
      },
    },
  },
};

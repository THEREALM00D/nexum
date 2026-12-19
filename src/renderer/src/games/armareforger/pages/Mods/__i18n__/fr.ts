export default {
  armaReforgerMods: {
    title: "Mods",
    subtitle:
      "Les mods du Workshop d'Arma Reforger. Le serveur les télécharge et les met à jour lui-même au démarrage, avec leurs dépendances.",
    hint: "Les joueurs téléchargent les mêmes mods en rejoignant le serveur. Un mod désactivé est retiré de config.json mais reste dans cette liste. Les scénarios des mods actifs apparaissent dans la page Configuration.",
    hintShow: "Rappel : téléchargement, désactivation et scénarios",
    hintHide: "Masquer le rappel",
    add: {
      label: "ID ou lien du mod",
      help: "L'ID (16 caractères) ou l'adresse de la page du mod sur le Workshop, reforger.armaplatform.com/workshop/…",
    },
    notices: {
      running:
        "Le serveur est lancé : les changements de cette page s'appliquent au prochain démarrage.",
      workshopIncomplete:
        "Le Workshop n'a pas répondu pour tous les mods : leurs dépendances et leurs versions disponibles ne sont pas affichées.",
      retry: "Réessayer",
      missingScenario:
        "Le scénario choisi ({{scenario}}) ne vient d'aucun mod actif : le serveur refusera de démarrer. Réactivez son mod ou choisissez un autre scénario dans la page Configuration.",
      openConfig: "Configuration",
    },
    tabs: {
      list: "Liste du serveur",
      browse: "Parcourir le Workshop",
    },
    list: {
      empty:
        "Aucun mod. Ajoutez un mod avec son ID ou son lien, ou depuis l'onglet Parcourir.",
      search: "Rechercher (nom, auteur ou ID)",
      count_one: "{{count}} mod",
      count_other: "{{count}} mods",
      countDisabled_one: "{{count}} désactivé",
      countDisabled_other: "{{count}} désactivés",
      countFiltered: "{{shown}} sur {{total}}",
      noMatch: "Aucun mod de la liste ne correspond à cette recherche.",
      by: "par {{author}}",
      id: "ID {{id}}",
      downloaded: "téléchargé : {{version}}",
      notDownloaded: "pas encore téléchargé",
      enabled: "Activé : chargé par le serveur",
      disabled: "Désactivé : retiré de config.json, gardé dans la liste",
      version: "Version",
      latest: "Dernière ({{version}})",
      latestUnknown: "Dernière",
      versionHint:
        "Épingler une version empêche les mises à jour, mais une ancienne version peut ne plus marcher avec le jeu à jour : le serveur refuse alors de démarrer. « Dernière » : le serveur met le mod à jour à chaque démarrage.",
      updateAvailable: "{{version}} disponible",
      updateAvailableHint:
        "Une version plus récente est sur le Workshop. Choisissez « Dernière » pour la prendre.",
      updateAtStart: "Mise à jour au démarrage",
      updateAtStartHint:
        "Le serveur a téléchargé la version {{downloaded}} ; il prendra la {{version}} au prochain démarrage.",
      dependencies_one: "{{count}} dépendance · {{size}}",
      dependencies_other: "{{count}} dépendances · {{size}}",
      dependenciesHint:
        "Téléchargées par le serveur avec le mod. Inutile de les ajouter à la liste.",
      scenarios_one: "{{count}} scénario",
      scenarios_other: "{{count}} scénarios",
      noWorkshop: "Fiche du Workshop indisponible",
      notOnWorkshop: "Absent du Workshop",
      notOnWorkshopHint:
        "Ce mod n'existe pas ou plus sur le Workshop : le serveur peut refuser de démarrer. Désactivez-le ou retirez-le de la liste.",
      open: "Ouvrir sur le Workshop",
      remove: "Retirer de la liste",
    },
    downloaded: {
      hint: "Le serveur garde les fichiers d'un mod retiré de la liste, ou installé avant Nexum. Ils ne sont pas chargés.",
      add: "Ajouter",
      titleWithSize_one:
        "Téléchargé par le serveur, pas dans la liste · {{count}} mod · {{size}}",
      titleWithSize_other:
        "Téléchargés par le serveur, pas dans la liste · {{count}} mods · {{size}}",
    },
    cleanup: {
      open: "Nettoyer le dossier des mods",
      title: "Nettoyer le dossier des mods ?",
      notListed_one: "{{count}} mod hors liste",
      notListed_other: "{{count}} mods hors liste",
      notListedHint_one:
        "{{names}}. S'il revient dans la liste, le serveur le retéléchargera au démarrage.",
      notListedHint_other:
        "{{names}}. Si l'un d'eux revient dans la liste, le serveur le retéléchargera au démarrage.",
      nothing:
        "Rien à supprimer : tous les mods téléchargés sont utilisés (liste, mods désactivés, dépendances, autres serveurs du même dossier).",
      safe: "Seulement les fichiers téléchargés dans profile\\addons. Les sauvegardes de partie ne sont pas touchées.",
      stopFirst: "Arrêtez le serveur pour nettoyer : il utilise ces fichiers.",
    },
    browse: {
      search: "Rechercher un mod…",
      sort: "Trier par",
      sorts: {
        subscribers: "Plus d'abonnés",
        popularity: "Popularité",
        newest: "Plus récents",
      },
      category: "Catégorie",
      allCategories: "Toutes les catégories",
      categories: {
        VEHICLES: "Véhicules",
        WEAPONS: "Armes",
        STRUCTURES: "Structures",
        CHARACTERS: "Personnages",
        ANIMALS: "Animaux",
        VEGETATION: "Végétation",
        PROPS: "Objets de décor",
        COMPOSITIONS: "Compositions",
        SCENARIOS_SP: "Scénarios solo",
        SCENARIOS_MP: "Scénarios multijoueur",
        TERRAINS: "Terrains",
        SYSTEMS: "Systèmes",
        EFFECTS: "Effets",
        MISC: "Divers",
      },
      shortSearchHint:
        "«\u00a0{{search}}\u00a0» se trouve aussi dans des ID de mods, et ces mods sans rapport passent en premier. Ajoutez un mot pour préciser, par exemple «\u00a0ace\u00a0medical\u00a0».",
      rating: "{{percent}} d'avis positifs ({{ratings}})",
      subscribers_one: "{{formatted}} abonné",
      subscribers_other: "{{formatted}} abonnés",
      add: "Ajouter",
      added: "Ajouté",
      retry: "Réessayer",
    },
  },
};

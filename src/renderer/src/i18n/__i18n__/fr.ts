import { APP_ERRORS_FR } from "@shared/appErrors/fr";

export default {
  // Éditeurs INI et JSON (components/common/CodeEditor : textes de CodeMirror).
  iniEditor: {
    find: "Rechercher",
    replace: "Remplacer",
    next: "suivant",
    previous: "précédent",
    all: "tout",
    matchCase: "respecter la casse",
    regexp: "expression régulière",
    byWord: "mot entier",
    replaceOne: "remplacer",
    replaceAll: "tout remplacer",
    close: "fermer",
    currentMatch: "résultat actuel",
    onLine: "à la ligne",
    replacedMatchOnLine: "résultat remplacé à la ligne $",
    replacedMatches: "$ résultats remplacés",
    goToLine: "Aller à la ligne",
    go: "aller",
    foldLine: "Replier la section",
    unfoldLine: "Déplier la section",
    unfold: "déplier",
    foldedCode: "section repliée",
    to: "à",
    controlCharacter: "Caractère de contrôle",
  },
  common: {
    moreActions: "Plus d'actions",
    save: "Sauvegarder",
    cancel: "Annuler",
    delete: "Supprimer",
    confirm: "Confirmer",
    browse: "Parcourir",
    error: "Erreur",
    success: "Succès",
    language: "Langue",
    errorPrefix: "Erreur : {{msg}}",
    units: { b: "o", kb: "Ko", mb: "Mo", gb: "Go" },
    change: "Modifier",
    or: "OU",
    clearSearch: "Effacer la recherche",
    unsavedChanges_one: "{{count}} modification non enregistrée",
    unsavedChanges_other: "{{count}} modifications non enregistrées",
    unsavedDialog: {
      title: "Modifications non enregistrées",
      message:
        "Vous avez modifié {{name}} sans enregistrer. Quitter quand même ?",
      leaveMessage:
        "Cette page a des modifications non enregistrées. La quitter quand même ?",
      keepEditing: "Continuer l'édition",
      discard: "Quitter sans enregistrer",
    },
    minimize: "Réduire",
    maximize: "Agrandir",
    restore: "Restaurer",
    close: "Fermer",
    qaBuild:
      "Build de test : réglages et serveurs copiés de Nexum, sauvegardes à part. Les dossiers des jeux et les règles du pare-feu Windows sont les vrais.",
    devIsolated: "Dev · données isolées",
    devIsolatedHint:
      "Nexum lancé en mode développement, sur un dossier de données séparé : {{dir}}",
    devInstalled: "Dev · données de l'app installée",
    devInstalledHint:
      "Nexum lancé en mode développement sur les données de l'app installée : ses vrais serveurs et réglages ({{dir}}). NEXUM_USER_DATA_DIR permet de choisir un autre dossier.",
  },
  serverControls: {
    startFailed: "Impossible de démarrer le serveur",
    stopFailed: "Impossible d'arrêter le serveur",
    restartFailed: "Impossible de redémarrer le serveur",
  },
  appErrors: APP_ERRORS_FR,
  gameRequirements: {
    hint: "{{game}} demande un PC costaud : environ {{ram}} Go de RAM pour le serveur seul et {{disk}} Go d'espace disque libre.",
  },
  installDir: {
    warning:
      "Ce dossier est dans le dossier d'installation de Nexum ({{dir}}). Jusqu'à la version 0.12.3, Nexum vidait ce dossier à chaque mise à jour : choisissez un dossier en dehors pour protéger vos fichiers.",
  },
  gameUpdate: {
    available:
      "{{name}} : une mise à jour du serveur est disponible (build {{build}}). Les joueurs qui ont mis le jeu à jour ne pourront pas se connecter.",
    availableSteamLibrary:
      "{{name}} : une mise à jour du serveur est disponible (build {{build}}). Installé via la bibliothèque Steam : mettez-le à jour depuis Steam.",
    update: "Mettre à jour",
  },
  autoRestart: {
    gaveUp:
      "{{name}} : relance automatique abandonnée après {{crashes}} relances (plantage ou démarrage bloqué) en moins de {{minutes}} min. Consultez les logs des sessions précédentes, puis démarrez le serveur à la main.",
    failed: "{{name}} n'a pas pu être relancé après son plantage : {{error}}",
    failedStuck:
      "{{name}} n'a pas pu être relancé après un démarrage bloqué : {{error}}",
    viewLogs: "Voir les logs",
  },
  autoStart: {
    failed: "{{name}} n'a pas pu démarrer automatiquement : {{error}}",
  },
  modUpdate: {
    available_one:
      "{{name}} : 1 mod a une mise à jour. Mettez-le à jour serveur arrêté.",
    available_other:
      "{{name}} : {{count}} mods ont une mise à jour. Mettez-les à jour serveur arrêté.",
    deprecated_one: "{{name}} : 1 mod a été déprécié par son auteur.",
    deprecated_other:
      "{{name}} : {{count}} mods ont été dépréciés par leurs auteurs.",
    open: "Voir les mods",
  },
  status: {
    running: "En ligne",
    starting: "Démarrage...",
    stopping: "Arrêt...",
    crashed: "Planté",
    stopped: "Arrêté",
  },
  backup: {
    title: "Sauvegardes",
    tabs: { world: "Monde", config: "Configuration" },
    config: {
      title: "Configuration",
      dir: "Dossier de sauvegarde",
      dirOpen: "Ouvrir dans l'explorateur",
      keep: "Sauvegardes à conserver (rotation)",
      keepHelper:
        "De 0 à 1000 ; 0 = pas de rotation. Les sauvegardes d'avant mise à jour sont comptées à part, les verrouillées ne comptent pas.",
      auto: "Sauvegarde automatique",
      autoOff: "Désactivée",
      auto15: "Toutes les 15 minutes",
      auto30: "Toutes les 30 minutes",
      auto60: "Toutes les heures",
      auto180: "Toutes les 3 heures",
      auto360: "Toutes les 6 heures",
      auto720: "Toutes les 12 heures",
      auto1440: "Une fois par jour",
      beforeUpdate: "Sauvegarder le monde avant chaque mise à jour",
      beforeUpdateHelper:
        "Avant de mettre à jour le jeu (page Installation, redémarrage planifié) ou les mods. Si la sauvegarde échoue, la mise à jour n'est pas lancée.",
    },
    list: {
      title: "Sauvegardes ({{count}})",
      create: "Créer une sauvegarde",
      creating: "Sauvegarde...",
      none: "Aucune sauvegarde",
      restoreTooltip: "Restaurer (serveur arrêté requis)",
      deleteTooltip: "Supprimer",
      restoreConfirm:
        "Restaurer {{name}} ?\nLa sauvegarde actuelle sera écrasée.",
      restoreMissing:
        "Cette sauvegarde date d'avant la prise en charge de ces dossiers, qui resteront tels quels :\n{{folders}}",
      deleteConfirm: "Supprimer {{name}} ?",
      beforeUpdate: "Avant mise à jour",
      lockTooltip: "Verrouiller (jamais supprimée par la rotation)",
      lockedTooltip: "Verrouillée : modifier la note ou déverrouiller",
      deleteLockedTooltip: "Déverrouillez la sauvegarde pour la supprimer",
    },
    // Dossiers de données hors du monde (`ExtraSaveFolderKey`)
    extraFolders: {
      enfusionDatabase: "Base de données des mods",
      arkModSaves: "Données des mods",
      valheimPlusData: "Carte partagée de ValheimPlus",
    },
    lockDialog: {
      title: "Verrouiller la sauvegarde",
      editTitle: "Sauvegarde verrouillée",
      text: "Sauvegarde du {{date}}. Verrouillée, elle n'est jamais supprimée par la rotation et ne compte pas dans le nombre de sauvegardes à conserver.",
      note: "Note (facultative)",
      notePlaceholder: "Avant le boss final",
      lock: "Verrouiller",
      save: "Enregistrer",
      unlock: "Déverrouiller",
      cancel: "Annuler",
    },
    notify: {
      cannotLoad: "Impossible de charger les sauvegardes",
      created: "Sauvegarde créée : {{name}}",
      createFailed: "Échec de la sauvegarde",
      restored: "Sauvegarde restaurée : {{name}}",
      restoreFailed: "Échec de la restauration",
      deleted: "Sauvegarde supprimée",
      deleteFailed: "Impossible de supprimer la sauvegarde",
      locked: "Sauvegarde verrouillée",
      unlocked: "Sauvegarde déverrouillée",
      lockFailed: "Impossible de modifier le verrou de la sauvegarde",
      configFailed: "Impossible d'enregistrer la configuration de sauvegarde",
      beforeUpdate: "Monde sauvegardé avant la mise à jour : {{name}}",
    },
  },
  schedule: {
    title: "Planification",
    subtitle:
      "Redémarrages, avertissements aux joueurs et mises à jour du serveur",
    sections: {
      restarts: "Redémarrages",
      warnings: "Avertir les joueurs",
      updates: "Mises à jour du jeu",
    },
    enabled: "Activer le redémarrage planifié",
    mode: {
      label: "Type de planification",
      times: "Heures fixes",
      interval: "Toutes les X heures",
    },
    times: "Heures d'arrêt (24h)",
    addTime: "Ajouter une heure",
    newTime: "Heure (24h)",
    add: "Ajouter",
    remove: "Retirer {{value}}",
    noTimes: "Ajoutez au moins une heure.",
    alreadyListed: "Déjà dans la liste.",
    days: {
      label: "Jours",
      none: "Choisissez au moins un jour.",
      mon: "Lun",
      tue: "Mar",
      wed: "Mer",
      thu: "Jeu",
      fri: "Ven",
      sat: "Sam",
      sun: "Dim",
    },
    intervalHours: "Toutes les (heures)",
    intervalStart: "À partir de (24h)",
    next: {
      label: "Prochain redémarrage : {{when}}",
      intervalLabel: "Prochain redémarrage : {{when}} ({{times}})",
      none: "Aucun redémarrage prévu",
      today: "aujourd'hui à {{time}}",
      tomorrow: "demain à {{time}}",
      other: "{{day}} à {{time}}",
    },
    warnings: {
      label: "Annonces avant l'arrêt (minutes)",
      helper:
        "Une annonce à chaque délai. Le monde est sauvegardé juste avant l'arrêt.",
      none: "Aucune annonce : le serveur s'arrête sans prévenir.",
      newDelay: "Minutes avant l'arrêt",
      range: "Entre 1 et {{max}} minutes.",
    },
    message: "Message d'annonce",
    messageHelper:
      "{minutes} sera remplacé par le délai. Vide : message par défaut, dans la langue de Nexum.",
    messageDefault: "Le serveur va redémarrer dans {minutes} minutes",
    updateGame: "Mettre à jour le jeu au moment du redémarrage",
    updateGameHelper:
      "Si une mise à jour du serveur est disponible : arrêt, sauvegarde du monde, mise à jour avec SteamCMD, puis démarrage. Sans effet pour un serveur installé via la bibliothèque Steam.",
    checkUpdates: "Vérifier les mises à jour pendant que le serveur tourne",
    checkUpdatesHelper:
      "Mise à jour trouvée : les joueurs sont prévenus, puis arrêt, sauvegarde, mise à jour et démarrage, sans attendre le prochain redémarrage. Sans effet pour un serveur installé via la bibliothèque Steam.",
    checkEvery: "Vérifier toutes les",
    hours: "{{count}} h",
    updateWarning: "Prévenir (minutes avant)",
    save: "Enregistrer",
    invalid: "Corrigez les champs en rouge pour enregistrer",
    notify: {
      saved: "Planification enregistrée",
      saveFailed: "Impossible d'enregistrer la planification",
    },
  },
};

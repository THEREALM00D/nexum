export default {
  arkCopy: {
    title: "Copier vers d'autres serveurs",
    noOther: "Aucun autre serveur ARK.",
    intro:
      "Copie une fois les mods et réglages de « {{server}} ». Ensuite, chaque serveur reste indépendant. Le nom, les mots de passe, RCON, les ports, la carte, les arguments supplémentaires et le monde ne sont jamais copiés.",
    unsaved:
      "Des modifications de la configuration ne sont pas enregistrées : elles ne seront pas copiées.",
    targets: "Serveurs à remplir",
    targetRunning: "en ligne : arrêtez-le pour y copier",
    what: "À copier",
    changes: "Ce qui va changer",
    choose: "Choisissez au moins un serveur et un élément à copier.",
    previewFailed: "Aperçu impossible.",
    parts: {
      mods: {
        label: "Mods",
        helper: "La liste, l'ordre, les mods passifs et désactivés.",
      },
      settings: {
        label: "Réglages de jeu et listes",
        helper:
          "GameUserSettings.ini et Game.ini : la cible devient identique. Un réglage que ce serveur n'a pas revient au défaut du jeu.",
      },
      modSettings: {
        label: "Réglages des mods",
        helper:
          "Sections des mods dans ces deux fichiers. Celles que la cible est seule à avoir restent.",
      },
      launchOptions: {
        label: "Options de lancement",
        helper: "Avec le nombre de joueurs et BattlEye, sans le cluster.",
      },
      cluster: {
        label: "Cluster",
        helper: "Identifiant, dossier et filtre des transferts.",
      },
    },
    modsMode: {
      add: "Ajouter les mods manquants",
      replace: "Remplacer toute la liste",
    },
    preview: {
      addedMods_one: "{{count}} mod ajouté : {{list}}",
      addedMods_other: "{{count}} mods ajoutés : {{list}}",
      modsOrder: "Ordre ou état des mods déjà présents modifié",
      removedMods_one:
        "{{count}} mod retiré : {{list}}. Le monde perdra ce qu'il a ajouté.",
      removedMods_other:
        "{{count}} mods retirés : {{list}}. Le monde perdra ce qu'ils ont ajouté.",
      settings_one: "{{count}} réglage modifié : {{list}}",
      settings_other: "{{count}} réglages modifiés : {{list}}",
      resetSettings_one:
        "{{count}} réglage retiré, qui revient au défaut du jeu : {{list}}",
      resetSettings_other:
        "{{count}} réglages retirés, qui reviennent au défaut du jeu : {{list}}",
      modSettings_one: "Réglages d'un mod modifiés : {{list}}",
      modSettings_other: "Réglages de {{count}} mods modifiés : {{list}}",
      options_one: "{{count}} option de lancement modifiée : {{list}}",
      options_other: "{{count}} options de lancement modifiées : {{list}}",
      moddedMap:
        "Ce serveur est sur la carte moddée {{map}} : sans son mod, il ne pourra plus la charger.",
      platformDiffers:
        "Le serveur copié n'accepte pas toutes les plateformes, celui-ci oui : un mod PC seulement l'empêcherait de démarrer. Copiez aussi les options de lancement.",
      unchanged: "Rien à changer",
      sharedConfig:
        "Même dossier que le serveur copié : ils ont déjà les mêmes fichiers de réglages.",
      alsoChanged_one:
        "Les réglages de « {{list}} » changeront aussi : il utilise les mêmes fichiers.",
      alsoChanged_other:
        "Les réglages de ces serveurs changeront aussi, ils utilisent les mêmes fichiers : {{list}}",
    },
    result: {
      copied: "{{server}} : copié",
      failed: "{{server}} : {{reason}}",
    },
    removedTotal_one: "{{count}} mod sera retiré",
    removedTotal_other: "{{count}} mods seront retirés",
    copy_one: "Copier vers {{count}} serveur",
    copy_other: "Copier vers {{count}} serveurs",
    cancel: "Annuler",
    close: "Fermer",
  },
};

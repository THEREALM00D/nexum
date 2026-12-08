export default {
  install: {
    title: "Installation",
    subtitle: "Installer ou mettre à jour le serveur {{game}} via SteamCMD",
    steamcmd: {
      label: "SteamCMD",
      installed: "Installé",
      notInstalled: "Non installé",
      statusOk: "OK",
      statusMissing: "Manquant",
      install: "Installer SteamCMD",
    },
    folder: {
      title: "Dossier d'installation",
      installGame: "Installer {{game}}",
      installing: "Installation...",
      update: "Mettre à jour",
    },
    update: {
      title: "Mise à jour disponible ?",
      installedBuild: "Build installé : {{build}}",
      check: "Vérifier",
      checking: "Connexion à Steam...",
      upToDate: "Le serveur est à jour.",
      cannotRead:
        "Impossible de lire le build installé — le serveur est-il bien installé dans ce dossier ?",
      available: "Mise à jour disponible",
      availableWithBuild: "Mise à jour disponible (build {{build}}).",
    },
    verify: {
      button: "Vérifier les fichiers",
      verifying: "Vérification…",
      stopFirst: "Arrêtez le serveur pour vérifier ses fichiers.",
      intact: "Fichiers vérifiés : tous les fichiers sont intacts.",
      repaired_one:
        "Fichiers vérifiés : {{count}} fichier abîmé retéléchargé ({{size}}). Le serveur est prêt.",
      repaired_other:
        "Fichiers vérifiés : {{count}} fichiers abîmés retéléchargés ({{size}}). Le serveur est prêt.",
    },
    launchArgs: {
      title: "Arguments de lancement",
      saved:
        "Arguments de lancement enregistrés. Redémarrez le serveur pour appliquer.",
    },
    progress: "Progression",
  },
};

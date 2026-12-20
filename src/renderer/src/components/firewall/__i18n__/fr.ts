// Textes de ExistingRules, ReplaceRulesDialog et RuleStatus (règles que Nexum
// n'a pas créées). Le reste de la page Réseau est sous `network`.
export default {
  existingRules: {
    title: "Autres règles de ce PC",
    intro:
      "Règles déjà présentes dans Windows, que Nexum n'a pas créées. Vous pouvez les garder : remplacez-les seulement pour tout gérer depuis Nexum.",
    none: "Aucune autre règle ne concerne ce serveur",
    blockedAlert:
      "Une règle de Windows bloque ce serveur : les joueurs ne peuvent pas le rejoindre, même si la règle de Nexum est active. Remplacez-la ci-dessous.",
    replace: "Remplacer par les règles de Nexum",
    delete: "Supprimer la sélection",
    selectMissing: "Cocher les programmes introuvables",
    otherCopies: "Autres copies du jeu",
    otherCopiesHelp:
      "Règles qui visent le même jeu dans un autre dossier, hors de vos serveurs Nexum : anciennes installations ou serveurs gérés par un autre outil.",
    allPorts: "tous les ports",
    allPrograms: "tous les programmes de ce PC",
    ruleCount: "{{count}} règle",
    ruleCount_other: "{{count}} règles",
    rulesChanged:
      "Les règles de Windows ont changé entre-temps. La liste a été relue : vérifiez votre sélection.",
    tooManyRules: "Trop de règles cochées : 200 au maximum à la fois.",
    scanFailed: "Impossible de lire les règles du pare-feu de Windows.",
    state: {
      open: "Déjà ouvert",
      openBy: "Ouvert par la règle « {{name}} »",
      blocked: "Bloqué",
      blockedBy: "Bloqué par la règle « {{name}} »",
    },
    chips: {
      allow: "Autorise",
      block: "Bloque",
      blocksServer: "Bloque ce serveur",
      disabled: "Désactivée",
      missing: "Programme introuvable",
      windowsOnly: "À gérer dans Windows",
      windowsOnlyHelp:
        "Nexum ne peut pas supprimer cette règle sans risque d'erreur : supprimez-la dans « Pare-feu Windows Defender avec fonctions avancées de sécurité ».",
      usedBy: "Sert aussi à {{servers}}",
      profiles: "Réseau {{profiles}} seulement",
      profilesHelp:
        "Cette règle ne s'applique pas à tous les réseaux auxquels ce PC est connecté.",
      limited: "Accès limité",
      limitedHelp:
        "Cette règle ne vaut que pour certaines adresses, interfaces ou utilisateurs.",
    },
    profiles: {
      domain: "de domaine",
      private: "privé",
      public: "public",
    },
    dialog: {
      replaceTitle: "Remplacer les règles existantes ?",
      deleteTitle: "Supprimer ces règles ?",
      deleted: "Règles de Windows à supprimer",
      created: "Règles de Nexum à créer",
      uac: "Windows vous demandera une seule confirmation.",
      permanent: "Cette action ne peut pas être annulée.",
      otherServers:
        "Certaines règles servent aussi à {{servers}}. Après la suppression, appliquez les règles de Nexum sur la page Réseau de ce serveur.",
      otherPorts:
        "Certaines règles ouvrent aussi d'autres ports, que Nexum n'ouvrira pas.",
      windowsPrompt:
        "Windows peut redemander l'autorisation au prochain démarrage du serveur : acceptez-la. Un refus crée une règle qui bloque le serveur.",
      programsExist:
        "Certains de ces programmes existent encore : un serveur lancé depuis leur dossier pourrait ne plus être joignable.",
      cancel: "Annuler",
      confirmReplace: "Remplacer",
      confirmDelete: "Supprimer",
      replaced: "Règles remplacées par celles de Nexum",
      deletedDone: "{{count}} règle supprimée",
      deletedDone_other: "{{count}} règles supprimées",
    },
  },
};

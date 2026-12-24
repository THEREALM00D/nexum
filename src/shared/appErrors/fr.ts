import type { AppErrorCode } from "../types";

// Textes des erreurs codées (`AppError`, voir `src/main/utils/appError.ts`),
// lus par le renderer (`appErrors` de i18next) et par le main pour écrire
// ces erreurs dans les logs (`appErrorLogText`). `Record<AppErrorCode, …>` :
// un code sans traduction ne compile pas. Interpolation `{{param}}`.
export const APP_ERRORS_FR: Record<AppErrorCode, string> = {
  NO_SERVER_PATH: "Aucun dossier de serveur configuré.",
  NO_ACTIVE_SERVER:
    "Aucun serveur sélectionné. Choisissez-en un dans la barre latérale.",
  SERVER_NOT_FOUND: "Ce serveur n'existe plus ({{id}}).",
  UNKNOWN_GAME: "Jeu inconnu : {{game}}",
  SERVER_ALREADY_RUNNING: "Le serveur est déjà lancé.",
  BULK_ACTION_RUNNING: "Une action sur tous les serveurs est déjà en cours.",
  REMOTE_ADMIN_UNAVAILABLE:
    "Commande indisponible : activez RCON ou l'API REST du serveur (page Configuration).",
  SERVER_NOT_RUNNING: "Le serveur n'est pas lancé.",
  SERVER_EXE_NOT_FOUND:
    "{{exe}} introuvable dans {{path}}. Installez le serveur depuis la page Installation, ou vérifiez le dossier du serveur.",
  SERVER_STOP_TIMEOUT: "Le serveur n'a pas répondu à la demande d'arrêt.",
  STOP_BEFORE_RESTORE: "Arrêtez le serveur avant de restaurer une sauvegarde.",
  RESTORE_FOLDER_IN_USE:
    "Un autre serveur installé dans le même dossier est lancé. Arrêtez-le avant de restaurer : cette sauvegarde remplace aussi des données de mods qu'il utilise.",
  BACKUP_SOURCE_NOT_FOUND:
    "Rien à sauvegarder : le dossier du monde n'existe pas ou est vide ({{path}}). Démarrez le serveur une fois pour qu'il crée son monde.",
  BACKUP_TIMEOUT:
    "La sauvegarde a pris trop longtemps et a été annulée (fichiers verrouillés par un autre programme ?).",
  BACKUP_FILE_NOT_FOUND: "Fichier de sauvegarde introuvable : {{path}}",
  BACKUP_CORRUPTED:
    "{{name}} est corrompu ou incomplet : la sauvegarde a probablement été interrompue pendant sa création. Essayez de l'ouvrir avec 7-Zip pour récupérer ce qui peut l'être.",
  BACKUP_LOCKED:
    "{{name}} est verrouillée. Déverrouillez-la avant de la supprimer.",
  BACKUP_LOCKS_UNREADABLE:
    "Impossible de lire les verrous des sauvegardes ({{path}}) : le fichier est abîmé ou utilisé par un autre programme. Rien n'est supprimé tant qu'il n'est pas lisible ; réparez ou supprimez le fichier.",
  PAL_API_DISABLED:
    "L'API REST de Palworld est désactivée. Activez-la dans la page Configuration (RESTAPIEnabled), puis redémarrez le serveur.",
  PAL_API_HTTP:
    "L'API REST de Palworld a répondu par une erreur (HTTP {{status}}). Un 401 signifie que le mot de passe admin ne correspond pas.",
  PAL_API_TIMEOUT: "L'API REST de Palworld n'a pas répondu en 8 secondes.",
  PAL_API_UNREACHABLE:
    "Impossible de joindre l'API REST de Palworld. Vérifiez que le serveur tourne et que le port de l'API correspond à la configuration.",
  RCON_AUTH_FAILED:
    "RCON a refusé le mot de passe admin. Vérifiez ServerAdminPassword dans la page Configuration.",
  RCON_TIMEOUT: "RCON n'a pas répondu en 8 secondes.",
  RCON_UNREACHABLE:
    "Impossible de joindre RCON sur le port {{port}}. Vérifiez que le serveur a fini de démarrer et que RCON est activé dans la page Configuration.",
  ARK_MAP_INVALID:
    "Nom de carte invalide : {{map}}. Lettres, chiffres et « _ » seulement, par exemple Svartalfheim_WP.",
  ARK_SAVE_DIR_INVALID:
    "Dossier du monde invalide : {{name}}. Lettres, chiffres et « _ » seulement, ou vide pour SavedArks.",
  ARK_MAX_PLAYERS_INVALID: "Nombre de joueurs invalide (1 à {{max}}).",
  ARK_MOD_ID_INVALID:
    "ID de mod invalide : {{id}}. C'est le nombre « Project ID » affiché sur la page du mod sur CurseForge.",
  ARK_MOD_NOT_FOUND:
    "Aucun mod ARK: Survival Ascended avec l'ID {{id}} sur CurseForge.",
  ARK_MOD_DUPLICATE: "Le mod {{id}} est déjà dans la liste.",
  ARK_SETTING_INVALID: "Valeur invalide pour {{key}} : {{value}}",
  LAUNCH_ARGUMENTS_INVALID:
    "Arguments de lancement illisibles : rien n'a été enregistré.",
  ARK_SETTING_UNKNOWN: "Réglage inconnu : {{key}}",
  ARK_PROFILE_SERVER_RUNNING:
    "Arrêtez le serveur pour restaurer le profil d'un joueur.",
  ARK_PROFILE_NOT_FOUND: "Cette sauvegarde de profil n'existe plus.",
  STEAMCMD_VERIFY_SERVER_RUNNING:
    "Arrêtez le serveur pour vérifier ses fichiers.",
  STEAMCMD_VERIFY_UPDATE_AVAILABLE:
    "Une mise à jour du jeu est disponible (build {{build}}) : SteamCMD ne sait vérifier que la dernière version. Utilisez Mettre à jour, qui vérifie aussi les fichiers.",
  STEAMCMD_VERIFY_VERSION_UNKNOWN:
    "Impossible de confirmer que le serveur est à jour (Steam lent ou injoignable, version installée illisible). Réessayez, ou utilisez Mettre à jour, qui vérifie aussi les fichiers.",
  STEAMCMD_VERIFY_IN_PROGRESS:
    "Les fichiers de ce serveur sont en cours de vérification : attendez la fin avant de le démarrer.",
  STEAMCMD_VERIFY_STEAM_LIBRARY:
    "Ce serveur est installé dans la bibliothèque Steam : vérifiez ses fichiers depuis Steam (Propriétés, Fichiers installés).",
  CONFIG_BACKUP_SERVER_RUNNING:
    "Arrêtez le serveur, et les autres serveurs qui partagent ses fichiers de configuration, pour la restaurer.",
  CONFIG_RESTORE_FAILED:
    "Restauration de la configuration interrompue : impossible d'écrire {{path}} ({{detail}}). La configuration d'avant a été sauvegardée : restaurez la copie « Avant restauration » pour revenir en arrière.",
  CONFIG_BACKUP_NOT_FOUND: "Cette sauvegarde de configuration n'existe plus.",
  CONFIG_BACKUP_FAILED:
    "Sauvegarde de la configuration impossible : {{path}} ({{detail}}). Vérifiez que le dossier de sauvegarde est accessible.",
  ARK_COPY_FOLDER_RUNNING:
    "Un autre serveur installé dans le même dossier tourne : ARK réécrirait ses réglages à l'arrêt. Arrêtez-le d'abord.",
  ARK_COPY_NO_CONFIG:
    "« {{server}} », le serveur copié, n'a encore jamais démarré : démarrez-le une fois avant de copier ses réglages.",
  ARK_MODS_SERVER_RUNNING:
    "Arrêtez le serveur, et les autres serveurs installés dans le même dossier, pour nettoyer le dossier des mods.",
  ARK_MODS_CLEAN_FAILED:
    "Impossible de supprimer {{path}} ({{detail}}) : un fichier est peut-être ouvert par un autre programme.",
  ARK_PROFILE_READ_FAILED:
    "Impossible de lire {{path}} ({{detail}}) : vérifiez que le dossier de sauvegarde est accessible.",
  ARK_PROFILE_COPY_FAILED:
    "Impossible de copier {{path}} ({{detail}}) : vérifiez que le dossier existe et que vous avez le droit d'y écrire.",
  CURSEFORGE_FORBIDDEN:
    "CurseForge refuse la clé de cette version de Nexum pour la recherche de mods.",
  CURSEFORGE_UNAVAILABLE:
    "Cette version de Nexum n'a pas de clé CurseForge : la recherche de mods n'est pas disponible.",
  ARK_PORTS_SAME:
    "Le port de jeu et le port de requête doivent être différents (tous deux en UDP).",
  NETWORK_ERROR:
    "Impossible de joindre {{host}} ({{detail}}). Vérifiez votre connexion Internet.",
  HTTP_ERROR: "{{host}} a répondu par une erreur (HTTP {{status}}).",
  INVALID_RESPONSE: "Réponse inattendue de {{host}} (HTTP {{status}}).",
  TOO_MANY_REDIRECTS: "Trop de redirections : téléchargement annulé.",
  DOWNLOAD_TIMEOUT:
    "Le téléchargement s'est bloqué et a été annulé. Réessayez.",
  PUBLIC_IP_FAILED: "Impossible d'obtenir votre IP publique ({{detail}}).",
  STEAMCMD_FAILED:
    "Échec de SteamCMD (code {{code}}). Le journal d'installation ci-dessus indique pourquoi.",
  STEAMCMD_OLD_BUILD_DENIED:
    "SteamCMD n'a pas pu mettre à jour cette ancienne installation (code {{code}}). Installez le serveur dans un dossier vide, puis recopiez-y vos sauvegardes et votre configuration.",
  STEAMCMD_EXTRACT_FAILED: "Impossible d'extraire SteamCMD : {{reason}}",
  FILE_NOT_FOUND: "Fichier introuvable : {{path}}",
  ZIP_SYMLINK_REFUSED:
    "Archive refusée : elle contient un lien symbolique ({{name}}). Nexum n'extrait jamais ce genre d'entrée, qui pourrait écrire des fichiers ailleurs sur le PC.",
  INVALID_FILE_NAME: "Nom de fichier invalide.",
  FOLDER_OPEN_FAILED: "Impossible d'ouvrir le dossier {{path}} : {{reason}}",
  SERVER_FOLDER_NOT_FOUND:
    "Le dossier du serveur n'existe plus : {{path}}. Vérifiez-le dans la page Serveurs.",
  MOD_NOT_FOUND: "Mod {{name}} introuvable sur les registres de mods.",
  MOD_CODE_INVALID:
    "Format invalide. Attendu : Auteur-NomDuMod-Version (ex : denikson-BepInExPack_Valheim-5.4.2202).",
  MOD_FILES_IN_USE:
    "Les fichiers du mod {{name}} sont utilisés (serveur lancé ?). Arrête le serveur puis réessaie : la version installée n'a pas été modifiée.",
  MOD_DOWNLOAD_NOT_HTTPS:
    "Téléchargement refusé : {{host}} ne propose pas de connexion sécurisée (HTTPS). Un mod est du code exécuté par le serveur.",
  BEPINEX_VERSION_UNAVAILABLE:
    "Impossible d'obtenir la version de BepInExPack_Valheim depuis Thunderstore.",
  BEPINEX_ZIP_INVALID:
    "Archive BepInEx inattendue : BepInEx/core/BepInEx.dll est absent.",
  PROFILE_NO_R2X:
    "Ce profil n'a pas de fichier export.r2x : ce n'est pas un profil r2modman/Gale.",
  PROFILE_EMPTY: "Ce profil ne contient aucun mod.",
  PROFILE_UNRESOLVED:
    "Code de profil introuvable sur Thunderstore et Hexium. Il a peut-être expiré : demandez-en un nouveau.",
  PROFILE_UNEXPECTED_RESPONSE: "Réponse inattendue du service de profils.",
  PROFILE_INVALID_CODE: "Code de profil invalide.",
  PROFILE_UNKNOWN_FORMAT: "Format de profil non reconnu.",
  MODPACK_NO_MODS: "Aucun mod actif à partager.",
  MODPACK_NO_CODE: "Thunderstore n'a pas renvoyé de code de profil. Réessayez.",
  PORT_CONFLICT: "Conflit de ports avec un serveur déjà lancé : {{list}}",
  VALHEIM_PASSWORD_IN_NAME:
    "Le mot de passe Valheim ne doit pas apparaître dans le nom du serveur.",
  VALHEIM_PASSWORD_TOO_SHORT:
    "Le mot de passe Valheim doit faire au moins 5 caractères (ou être vide).",
  DW_OWNER_ID_MISSING:
    "Renseignez votre Player ID (OwnerId) dans la page Configuration : sans lui, le serveur Dragonwilds ne démarre pas. Il s'affiche en bas du menu Paramètres du jeu.",
  DW_OWNER_ID_INVALID:
    "Player ID invalide : copiez-le tel quel depuis le menu Paramètres du jeu (lettres et chiffres uniquement).",
  CONFIG_LOCKED:
    "Arrêtez le serveur avant de modifier sa configuration : il réécrit ce fichier pendant qu'il tourne.",
  PORT_INVALID: "Port invalide (1 à 65535).",
  PORTS_SAME: "Le port de jeu et le port beacon doivent être différents.",
  STOP_BEFORE_WORLD_CHANGE: "Arrêtez le serveur avant de changer de monde.",
  WORLD_NOT_FOUND: "Monde introuvable : {{name}}",
  NOT_A_WORLD_SAVE: "Ce fichier n'est pas une sauvegarde de monde Dragonwilds.",
  BACKUP_BEFORE_UPDATE_FAILED:
    "Mise à jour annulée : la sauvegarde du monde a échoué ({{msg}}). Vérifiez le dossier de sauvegarde, ou désactivez « Sauvegarder le monde avant chaque mise à jour » dans la page Sauvegardes.",
  ODIN_EYE_NO_URL: "Renseignez d'abord l'adresse d'Odin-Eye.",
  ODIN_EYE_INVALID_URL:
    "Adresse Odin-Eye invalide « {{url}} ». Format attendu : http://127.0.0.1:21618",
  ODIN_EYE_UNREACHABLE:
    "Rien ne répond à {{url}}. Vérifiez que le serveur tourne et que son monde est chargé, que le log BepInEx contient « OdinEye running! », et que cette adresse correspond à HttpServerAddress dans BepInEx/config/org.bepinex.plugins.odineye.cfg.",
  ODIN_EYE_TIMEOUT:
    "{{url}} n'a pas répondu en 8 secondes. Vérifiez l'adresse et que rien (pare-feu, autre programme) ne bloque ce port.",
  ODIN_EYE_HTTP:
    "{{url}} a répondu par une erreur (HTTP {{status}}). Vérifiez que cette adresse est bien celle d'Odin-Eye.",
  ODIN_EYE_NO_ENDPOINT:
    "Quelque chose répond à {{url}}, mais ce n'est pas l'API joueurs d'Odin-Eye. Vérifiez le port, et que le plugin est à jour.",
  ENSHROUDED_CONFIG_INVALID:
    "enshrouded_server.json est illisible ({{detail}}) : le serveur ne démarrerait pas. Corrigez-le, ou supprimez-le pour que le serveur en recrée un au prochain démarrage (une copie .backup est gardée à côté).",
  ENSHROUDED_GROUP_INVALID:
    "Chaque groupe doit avoir un nom, et deux groupes ne peuvent pas porter le même.",
  ENSHROUDED_SLOTS_INVALID:
    "Nombre de places invalide : entre 1 et {{max}} joueurs, et les places réservées des groupes ne peuvent pas dépasser ce total.",
  ARMA_REFORGER_CONFIG_INVALID:
    "config.json est illisible ({{detail}}) : le serveur ne démarrerait pas. Corrigez-le, ou supprimez-le pour que Nexum en écrive un nouveau au prochain démarrage.",
  ARMA_REFORGER_SCENARIO_INVALID:
    "Scénario invalide : choisissez-en un dans la liste, ou saisissez un ID comme {ECC61978EDCC2B5A}Missions/23_Campaign.conf.",
  ARMA_REFORGER_PLAYERS_INVALID:
    "Nombre de joueurs invalide : entre 1 et {{max}}.",
  ARMA_REFORGER_PASSWORD_INVALID:
    "Le mot de passe du serveur ne peut pas contenir d'espace.",
  ARMA_REFORGER_ADMIN_PASSWORD_INVALID:
    "Le mot de passe admin ne peut pas contenir d'espace.",
  ARMA_REFORGER_ADMIN_INVALID:
    "Admin « {{value}} » invalide : saisissez un IdentityId (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx) ou un SteamID (17 chiffres).",
  ARMA_REFORGER_TOO_MANY_ADMINS: "Trop d'admins : {{max}} au plus.",
  ARMA_REFORGER_NAME_INVALID:
    "Le nom du serveur est obligatoire et ne peut pas dépasser {{max}} caractères.",
  ARMA_REFORGER_ADDRESS_INVALID:
    "Adresse publique invalide : laissez-la vide pour la détecter, ou saisissez une IPv4 ou « local ».",
  ARMA_REFORGER_VIEW_DISTANCE_INVALID:
    "Distance de vue invalide : entre {{min}} et {{max}} m.",
  ARMA_REFORGER_RANGE_INVALID:
    "Valeur invalide pour « {{key}} » dans config.json : entre {{min}} et {{max}}.",
  ARMA_REFORGER_TYPE_INVALID:
    "Valeur invalide pour « {{key}} » dans config.json : le serveur attend une valeur de type {{type}}.",
  ARMA_REFORGER_BIND_ADDRESS_INVALID:
    "« {{value}} » n'est pas une adresse d'écoute valide : saisissez une adresse IPv4 de ce PC (comme 192.168.1.20).",
  ARMA_REFORGER_PLATFORMS_INVALID:
    "Plateformes invalides : sans crossplay, le serveur en accepte une seule ou toutes, pas deux.",
  ARMA_REFORGER_PLATFORMS_UNKNOWN:
    "« game.supportedPlatforms » invalide dans config.json : utilisez PLATFORM_PC, PLATFORM_XBL et PLATFORM_PSN, une fois chacune. Pour le défaut du jeu, retirez cette clé.",
  ARMA_REFORGER_RCON_INCOMPLETE:
    "Bloc « rcon » invalide dans config.json : il faut une adresse et un mot de passe d'au moins 3 caractères, sans espace.",
  ARMA_REFORGER_CONFIG_CHANGED:
    "config.json a changé depuis son ouverture. Annulez vos modifications pour le recharger, puis recommencez.",
  ARMA_REFORGER_MOD_ID_INVALID:
    "« {{value}} » n'est pas un mod du Workshop : saisissez son ID (16 caractères, comme 5965550F24A0C152) ou le lien de sa page.",
  ARMA_REFORGER_MOD_NOT_FOUND:
    "Aucun mod {{id}} sur le Workshop d'Arma Reforger : le serveur ne démarrerait pas avec.",
  ARMA_REFORGER_MOD_DUPLICATE: "{{name}} est déjà dans la liste.",
  ARMA_REFORGER_MOD_VERSION_INVALID:
    "La version {{version}} n'est pas publiée sur le Workshop : le serveur ne démarrerait pas avec.",
  ARMA_REFORGER_WORKSHOP_UNREADABLE:
    "La page du Workshop d'Arma Reforger est illisible (le site a peut-être changé). L'ajout d'un mod par son ID reste possible.",
  ARMA_REFORGER_MODS_SERVER_RUNNING:
    "Arrêtez d'abord le serveur : il utilise les mods téléchargés.",
  ARMA_REFORGER_MODS_DEPENDENCIES_UNKNOWN:
    "Nexum ne peut pas lire les dépendances de ces mods téléchargés : {{names}}. Leur téléchargement est peut-être incomplet : démarrez le serveur une fois pour le terminer, puis nettoyez.",
  ARMA_REFORGER_RCON_INVALID:
    "Le bloc rcon de config.json a un port ou un mot de passe invalide. Corrigez-le ou supprimez-le, puis réessayez.",
  ARMA_REFORGER_RCON_SERVER_RUNNING:
    "Arrêtez le serveur avant d'activer RCON : il ne lit ce réglage qu'au démarrage.",
  ARMA_REFORGER_MODS_CLEAN_FAILED:
    "Impossible de supprimer {{path}} ({{detail}}).",
  ARMA_REFORGER_MOD_SETTINGS_INVALID:
    "Réglages de mods invalides : un objet JSON est attendu. Rien n'a été écrit.",
  ARMA_REFORGER_MOD_FILE_NOT_FOUND:
    "{{path}} n'est plus dans le dossier de profil du serveur. Actualisez la liste.",
  ARMA_REFORGER_MOD_FILE_CHANGED:
    "Le fichier a changé depuis son ouverture : rien n'a été écrit. Copiez vos modifications, puis fermez-le et ouvrez-le à nouveau.",
  ARMA_REFORGER_MOD_FILE_INVALID:
    "JSON invalide, rien n'a été écrit : {{detail}}",
  ARMA_REFORGER_MOD_FILE_LOCKED:
    "Arrêtez le serveur avant d'enregistrer : un mod peut réécrire son fichier pendant que le serveur tourne.",
  ARMA_REFORGER_MOD_FILE_FAILED:
    "Impossible de lire ou d'écrire {{path}} ({{detail}}).",
  TRANSFER_FILE_INVALID:
    "Ce fichier n'est pas un export Nexum valide, ou il a été modifié.",
  TRANSFER_FILE_TOO_NEW:
    "Ce fichier vient d'une version plus récente de Nexum : mettez Nexum à jour pour l'importer.",
  TRANSFER_TARGET_RUNNING:
    "Le serveur « {{name}} » utilise ces dossiers et il est lancé : arrêtez-le ou choisissez d'autres dossiers.",
  TRANSFER_WRITE_FAILED:
    "Impossible d'écrire {{path}} ({{detail}}) : vérifiez que le dossier existe et que vous avez le droit d'y écrire. Aucun serveur n'a été ajouté.",
  STOP_BEFORE_EXPORT:
    "Arrêtez le serveur avant de l'exporter : son monde ne doit pas changer pendant la copie.",
};

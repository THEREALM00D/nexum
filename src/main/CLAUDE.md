# Process main (Node.js)

Chaque domaine a son `CLAUDE.md` dans son dossier (`server/`, `servers/`, `logs/`, `backup/`, `scheduler/`, `tray/`, `firewall/`, `monitor/`, `players/`, `update/`, `games/<jeu>/`). Ce fichier = ce qui vaut pour tout le main.

## Services et IPC

- Les services (`ServerManager`, `BackupManager`, schedulers…) sont instanciés **une seule fois** dans `registerIpcHandlers()` (`ipc/handlers.ts`) puis passés aux sous-handlers via `IpcContext` (`ipc/context.ts`). **Ne jamais les instancier ailleurs.**
- Sous-handlers par domaine dans `ipc/handlers/*.ts`, par jeu dans `games/<jeu>/handlers/`.
- Tout type qui traverse l'IPC est dans `src/shared/types.ts` (`import type { … } from "../../shared/types"`).
- **Événement du main vers le renderer** : `sendToRenderer(channel, payload)` (`ipc/rendererEvents.ts`), pas `webContents.send` direct pour ce qui peut partir au démarrage (logs, sessions, notices d'un serveur). La fenêtre existe tout de suite mais son renderer pose ses écouteurs quelques secondes plus tard : un envoi fait avant était perdu (lignes d'une adoption, échec d'un démarrage auto). File plafonnée (5 000), vidée à `app:rendererReady`. ⚠️ Côté renderer, `rendererReady()` part d'un effet de `ServerProvider` sur `state.loaded` : écouteurs déjà posés (montage du provider et `useServerNotices` d'`AppShell`, enfant) **et** liste des serveurs lue, sinon une notice sortie de la file s'affiche sans le nom du serveur. Un écouteur posé ailleurs ou plus tard (une page) ne profite pas de la file.

## Textes et erreurs (le main n'a pas i18n)

- **Lignes de log écrites par le main** (`[Manager]`, progression SteamCMD) : `i18n/logStrings.ts`, dictionnaire FR + EN typé (`EN: typeof FR` : une clé oubliée ne compile pas). `log(managerLine(lt().clé(params)))`, **jamais de phrase en dur dans un `log(...)`**. Langue : `i18n/language.ts` (`getLanguage` / `setLanguage`), lue dans le store au démarrage, mise à jour par `app:setLanguage`. Une ligne est écrite dans la langue du moment.
- Tray, boîtes natives et notifications Windows : `tray/trayStrings.ts`.
- **Erreurs renvoyées au renderer** : jamais de phrase, un code. `appError(code, params)` / `throw new AppError(code, params)` (`utils/appError.ts`, codes dans `AppErrorCode` de `shared/types.ts`) → chaîne `@app:{…}`, trouvée n'importe où dans le message (fonctionne aussi pour une erreur levée dans `ipcMain.handle`). Un paramètre qui est lui-même une erreur codée est traduit aussi. Textes FR + EN : `src/shared/appErrors/` (`Record<AppErrorCode, string>`), lus par le renderer **et** par le main. Dans un log : `appErrorLogText(raw)` → même phrase que la notification, langue du moment, suivie des codes (`[BACKUP_BEFORE_UPDATE_FAILED > NETWORK_ERROR]`).
- Erreurs réseau de Node (`ECONNREFUSED`, `ENOTFOUND`…) → `networkError(url, err)` (`NETWORK_ERROR`, hôte + code système).

## Fichiers venus de l'extérieur

- ⚠️ Extraire un ZIP **uniquement** via `extractZipSafely` (`utils/zipExtract.ts`), jamais `extract-zip` directement : il crée les liens symboliques de l'archive puis écrit à travers eux, hors du dossier cible. Une archive qui en contient est refusée (`ZIP_SYMLINK_REFUSED`). Toujours extraire dans un dossier temporaire supprimé en cas d'échec : les entrées lues avant le lien y sont déjà écrites.

## Identité de l'app (ex-ServerForge)

L'app s'appelait ServerForge jusqu'à la 0.2.0 ; plusieurs traces sont gardées **volontairement** :

- **`appId: com.serverforge.app`** (`electron-builder.yml`) : le changer installerait Nexum _à côté_ de l'ancienne app (clé de désinstallation NSIS dérivée de l'appId). `app.setAppUserModelId()` (`index.ts`) utilise la même valeur, **sauf en dev : `com.serverforge.app.dev`**. ⚠️ Pour une notification Windows, Electron crée tout seul `Menu Démarrer\Programs\Electron.lnk` (cible `electron.exe`) avec l'identifiant de l'app ; créé en dev avec l'identifiant de prod, il prenait le pas sur `Nexum.lnk` et la barre des tâches affichait l'atome d'Electron pour la vraie app. Si ça se reproduit : supprimer le `.lnk` dont `System.AppUserModel.ID` vaut `com.serverforge.app` et qui pointe vers `electron.exe`. La fenêtre reçoit aussi l'icône explicitement (`utils/appIcon.ts`).
- **Dossier de données** (`startup/userDataMigration.ts`, appelé dans `index.ts` avant `ready` et avant `requestSingleInstanceLock`) : l'app packagée déplace l'ancien dossier vers `%APPDATA%\Nexum` quand celui-ci n'a pas de `config.json`. ⚠️ L'ancien dossier est **`%APPDATA%\server-forge`** (Electron nommait userData d'après le `name` du package.json sans `productName` ; celui d'`electron-builder.yml` ne compte pas), `ServerForge` en repli (`LEGACY_USER_DATA_DIRS`).
  - `renameSync`, pas de copie (sauvegardes volumineuses). Un `%APPDATA%\Nexum` sans `config.json` (restes de la 0.3.0, cache Chromium) est supprimé avant. Si le renommage échoue (une autre instance tient `lockfile`, antivirus), l'app reste sur l'ancien dossier et réessaie au lancement suivant : c'est ce qui protège d'une instance déjà ouverte, d'où l'appel avant le verrou d'instance.
  - Des chemins absolus vers l'ancien dossier sont enregistrés : `backupDir` dans `config.json` (dossier choisi, ou défaut enregistré par une ancienne version) et les `.vdf` écrits par SteamCMD. `FILES_WITH_PATHS` les réécrit (séparateurs `\`, `\\` ou `/`, sans casse). Un fichier qui en contient d'autres → l'ajouter à cette liste.
  - ⚠️ Tout se passe avant le verrou d'instance : deux lancements simultanés au premier démarrage pouvaient supprimer le dossier que l'autre venait de déplacer. D'où `startup/migrationLock.ts` (`%APPDATA%\.nexum-migration.lock` créé en `wx`, l'autre processus attend puis relit l'état ; verrou de plus de 30 s = processus tué, repris). Réécriture des fichiers via `.tmp` + `renameSync` : un `config.json` tronqué empêche electron-store de démarrer.
  - Le marqueur `.migrated-from` est écrit avant le renommage et retiré après la réécriture : s'il reste dans `%APPDATA%\Nexum`, la réécriture est refaite au démarrage suivant.
  - En dev : `NEXUM_USER_DATA_DIR`, sinon le même dossier que l'app installée (`%APPDATA%\Nexum` s'il a un `config.json`, sinon `server-forge`), jamais de migration.
- Repo renommé `server-forge` → `nexum` : les builds ≤ 0.2.0 comptent sur la redirection GitHub pour leurs mises à jour. **Ne jamais recréer un repo `server-forge`.** `CHANGELOG.md` garde l'ancien nom.

## Build QA (`startup/qaBuild.ts`, `startup/qaData.ts`)

Exe portable construit par `.github/workflows/qa-build.yml` (voir `.github/CLAUDE.md`) pour tester une PR à côté de l'app installée. `isQaBuild` = `MAIN_VITE_QA_LABEL` non vide (`NEXUM_QA_LABEL` au build) ; puce « QA · … » dans `Titlebar`.

- `runsBesideInstalledApp()` (dev **ou** QA) est le critère des protections : pas de démarrage auto, pas de « Lancer avec Windows », pas de mise à jour (état `devMode`), fermer la fenêtre quitte toujours (`closeToTraySupported()`). Adoption : coupée en QA même avec `NEXUM_USER_DATA_DIR`. Tout nouveau comportement « app installée seulement » passe par ce critère, pas par `app.isPackaged` (vrai en QA).
- Données : `%APPDATA%\Nexum-QA`, copie de l'app installée (`installedDataDir`) au 1er lancement de chaque build (marqueur `.qa-build` = libellé, écrit en dernier). Exclus : caches Chromium, `lockfile`, `backups/` et `servers/<id>/backups/` (plusieurs Go). Chemins réécrits par `rewriteDataDirPaths` (celle de la migration). ⚠️ Tous les `backupDir` remis à vide : un dossier choisi ailleurs serait partagé et la rotation de la QA effacerait de vraies sauvegardes. Les dossiers des jeux restent les vrais.
- ⚠️ Copie faite dans `Nexum-QA.tmp`, assainie, puis déplacée : une copie interrompue laissait un `config.json` qui pointait vers les vrais dossiers de sauvegarde. Échec → boîte d'erreur, la QA ne démarre pas. Source = destination (variable de test oubliée) → aucune copie, jamais de suppression.
- Jamais ensemble : une instance tient `lockfile` ouvert sans partage d'écriture, l'ouvrir en `r+` échoue (`EBUSY`), rien n'est écrit (`lockHeld`). La QA refuse si celui de l'app installée est tenu, l'app installée refuse si celui de `Nexum-QA` l'est (`installedAppCanStart`, effectif à partir de la version qui contient ce code). `yarn dev` ne tient pas de verrou : il ne bloque rien et n'est pas bloqué. Vérifié avec le vrai Nexum installé. Verrou d'instance pris **avant**, sur le dossier QA : une 2e QA ne recopie pas sous la 1re. ⚠️ Après `dialog.showErrorBox`, `app.exit()` : `app.quit()` avant `ready` laissait le processus en vie.
- Tester en local : `NEXUM_QA_LABEL=… yarn electron-vite build` puis `electron-builder --win --dir` avec les `-c.*` du workflow ; `NEXUM_QA_SOURCE_DIR` (source isolée) + `NEXUM_USER_DATA_DIR` (destination) pour ne pas copier les vraies données. ⚠️ Même dossier parent pour les deux : la réécriture des chemins ne change que le dernier segment.

## Fenêtre et CSP (`index.ts`)

- Taille de départ bornée à la zone utile (`screen.getPrimaryDisplay().workAreaSize`) : 800 px de haut dépassaient sous la barre des tâches d'un 1366×768. `backgroundColor` = Ink (le main ne peut pas importer le thème du renderer).
- CSP appliquée **uniquement en build packagé** (invisible en `yarn dev`) : `img-src` des CDN des registres de mods (Thunderstore, Hexium, `*.forgecdn.net` pour les logos des mods ARK), `font-src 'self'`. Tester une modif de CSP sur un build (skill `/test-app`).

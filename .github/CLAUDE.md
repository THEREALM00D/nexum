# CI, releases et publication

Chargé quand on travaille dans `.github/`. Règles de travail (issues, PR, commits) : `.claude/CLAUDE.md`.

## Workflows

- **`ci.yml`** : `yarn typecheck` + `yarn lint:check` sur chaque PR/push vers `main` (Node 22, `windows-latest`). `main` est protégée, PR obligatoire.
- **`pr-title.yml`** : titre de PR en Conventional Commits obligatoire.
- **`pr-issue.yml`** : échoue si la description ne contient pas `Closes|Fixes|Resolves #N` (insensible à la casse ; PR de bots dispensées : `user.type == 'Bot'`). Le corps de la PR passe par une variable d'environnement, **jamais interpolé dans le script** (texte libre = injection). Pour bloquer la fusion, le job `linked-issue` doit figurer dans les vérifications obligatoires de la protection de `main`. Modèle de PR : ligne `Closes #` en tête.
- **`release.yml`** (push sur `main`) : release-please, build Windows, publication, annonce Discord. Tout dans **un seul workflow** : un tag créé avec `GITHUB_TOKEN` ne déclenche aucun autre workflow.
- **`beta.yml`** (`workflow_dispatch`) : versions bêta, voir plus bas.
- **`qa-build.yml`** : exe portable « Nexum QA » de chaque PR, voir plus bas.
- **`ark-update.yml`** : chaque jour, signale ce qu'une mise à jour du serveur ARK ajoute et que Nexum ne connaît pas, voir plus bas.
- Secret **`CURSEFORGE_API_KEY`** : passé à `yarn build` dans `release.yml` et `beta.yml`, injecté dans le main par `electron.vite.config.ts` (fiches des mods ARK, `src/main/games/ark/CLAUDE.md`). Absent : build sans clé, rien ne casse (pas d'onglet Parcourir, pas de vérification des ID). ⚠️ La clé doit avoir le droit de recherche : sinon 403, l'onglet est masqué. En local : ligne `CURSEFORGE_API_KEY=` dans `.env.local`.
- **`.yarnrc`** : `network-timeout 600000`. Un `ESOCKETTIMEDOUT` en CI (gros tarballs, `@mui/icons-material`) est un problème réseau : relancer le job.
- **Dependabot** (`dependabot.yml`) : PR hebdo npm et GitHub Actions, minor/patch groupées pour chacun. Un bump majeur qui casse la CI se corrige **sur la branche de la PR**. Cause la plus probable : une dépendance passée en ESM pur (voir « Stack » dans `CLAUDE.md`). Ces PR ne montent que les dépendances directes (les « security updates » de Dependabot, qui montent aussi les sous-dépendances, sont désactivées sur le dépôt) : une sous-dépendance garde sa version de `yarn.lock` même quand un correctif existe dans sa plage. Pour la monter : retirer son entrée de `yarn.lock` puis `yarn install` (résolue à nouveau vers la plus haute version permise) ; `yarn upgrade <paquet>` l'ajouterait à `package.json`.
- ⚠️ **Action tierce** (hors `actions/*` de GitHub) : toujours `owner/action@<SHA complet> # vX.Y.Z`, jamais un tag. Un tag peut être déplacé vers un autre code, et `release.yml` tourne avec `contents: write`. Dependabot met à jour le SHA et le commentaire ensemble. Les `actions/*` de GitHub restent sur leur tag majeur.

## Versioning (release-please)

- Semver `0.x.y` sans suffixe. Version calculée depuis les **titres de PR** (squash-merge, le titre devient le commit) : `fix:` → patch, `feat:` → mineur, `feat!:` → mineur aussi tant qu'on est en `0.x` (`bump-minor-pre-major`) ; `chore:`/`docs:`/`ci:`/`refactor:` → pas de release (masqués du CHANGELOG, `changelog-sections`). Un changement d'outillage ou de doc n'est jamais `fix:`.
- Chaque push sur `main` met à jour la PR `chore(main): release X.Y.Z` (bump `package.json`, `.release-please-manifest.json`, `CHANGELOG.md`). **Merger cette PR = publier** : release **en draft** + tag (`force-tag-creation`, sinon GitHub ne crée le tag d'un draft qu'à la publication et release-please ne retrouve plus la release précédente), puis `build-windows` lance `yarn build --publish always` (electron-builder réutilise le draft ; `releaseType: draft` dans `electron-builder.yml` pour ne jamais publier seul), puis `gh release edit --draft=false`. L'updater ne voit donc jamais une release sans `latest.yml`.
- **Ne jamais** bumper `version` dans `package.json` ni pousser de tag à la main.
- Forcer une version (ex. `1.0.0`) : `"release-as": "X.Y.Z"` temporaire dans `packages["."]` de `release-please-config.json`, à retirer après la release. ⚠️ Aucune PR de release tant qu'il n'y a pas au moins un commit `feat`/`fix`/`perf`/`revert`/`deps` depuis la dernière release, même avec `release-as`.
- Prérequis du repo : _Settings → Actions → General → « Allow GitHub Actions to create and approve pull requests »_, squash-merge avec _« Default to pull request title »_.

### « Publish release » a échoué (ex. HTTP 502 après 5 tentatives)

Build et upload sont faits, la release reste en draft. Vérifier les assets (`gh release view vX.Y.Z` → `latest.yml` + setup + portable + blockmap) puis `gh release edit vX.Y.Z --draft=false --latest`. Inutile de relancer le job.

## Versions bêta (`beta.yml`)

Actions → **Beta release** → _Run workflow_ sur une branche poussée qui contient le workflow.

- Version = entrée `version` (`X.Y.Z`, au-dessus de la dernière stable) ou dernière stable + 1 patch, puis `-beta.N` (N suivant d'après les tags **et** les releases : un draft raté n'a pas de tag ; `concurrency` évite les doublons). Par défaut + 1 patch : une bêta numérotée au-dessus de la stable suivante bloquerait les testeurs dessus.
- `npm pkg set version=…` le temps du build (rien n'est commité). Draft `--prerelease` créé avant le build. Sans `publish.channel`, electron-builder génère `latest.yml`, pas `beta.yml` (vérifié en v24 et v26). Notes = branche, SHA, commits depuis la stable + SHA256. Publiée `--prerelease --latest=false`. Pas de VirusTotal ni d'annonce Discord.
- release-please ne voit pas ces releases (il part du manifest) ; la stable suivante remplace la bêta chez les testeurs. Côté app : `src/main/update/CLAUDE.md`.

### Lot de fonctions sur une branche d'intégration

Plusieurs fonctions qui sortent ensemble en bêta (ex. #292, branche `feat/292-server-management`) : branche créée depuis `main`, chaque sous-issue **poussée directement dessus** (choix de l'utilisateur : pas de PR intermédiaire ; typecheck, lint, test isolé et `/revue` en local avant), bêta lancée dessus, puis une seule PR vers `main`. ⚠️ `Closes #N` ne ferme l'issue qu'à la fusion dans la branche par défaut : la PR finale vers `main` liste toutes les issues du lot. `ci.yml` ne tourne que sur les PR vers `main` : typecheck et lint en local pour le lot. Ne jamais fusionner la branche du lot dans une sous-branche en local puis pousser : GitHub marquerait la PR de la sous-branche « merged » sans relecture.

## Build QA d'une PR (`qa-build.yml`)

- À chaque push sur une PR vers `main`, sauf PR de bots (Dependabot, release-please) et de forks (pas de secrets ni de droit de commenter). Pas une vérification obligatoire : on peut fusionner pendant le build (~6-8 min). `workflow_dispatch` sur une branche, mais ⚠️ « Run workflow » n'existe qu'une fois le fichier sur `main`.
- Build de la **tête** de la PR (pas du commit de fusion) : le SHA de la puce est le sien. `NEXUM_QA_LABEL` (« PR #N · sha7 ») active le mode QA de l'app (`src/main/startup/qaBuild.ts`, voir « Build QA » dans `src/main/CLAUDE.md`). `electron-builder --win portable` avec `-c.appId=com.serverforge.app.qa` (⚠️ = `QA_APP_USER_MODEL_ID`), `productName` « Nexum QA », exe `nexum-qa`, version `<version>-qa.<run>` : jamais confondu avec l'app installée ni mis à jour par elle.
- Artefact `nexum-qa-pr<N>` (zip, 14 jours, connexion GitHub requise). Un seul commentaire par PR, repéré par `<!-- nexum-qa-build -->` et mis à jour (`gh api` sur les commentaires d'issue, `pull-requests: write` suffit). Nom de branche passé par l'environnement, jamais interpolé.
- Job `scan` : SHA256 et lien VirusTotal de l'exe dans le commentaire et le résumé du run (Defender bloque parfois ces exe non signés et tout neufs : `Wacatac.B!ml`, détection par apprentissage automatique). ⚠️ Job à part, sans checkout : le job de build exécute le code de la PR et ne doit jamais recevoir `VT_API_KEY`. Jamais bloquant : secret absent, VirusTotal en panne ou job en échec, le lien de téléchargement est posté quand même (`!cancelled()` sur `comment`). L'action rend le lien sans attendre le verdict : l'analyse peut être encore en cours au premier clic.

## Mises à jour d'ARK (`ark-update.yml`)

- DepotDownloader (connexion Steam anonyme, version et SHA256 figés) télécharge l'exe et les `.utoc` : ~100 Mo au lieu de 11 Go. `.claude/scripts/ark-update-report.mjs` compare avec Nexum et avec la version d'avant. Résultat dans **une** issue ouverte (repérée par `<!-- nexum-ark-update -->` et son auteur, le bot), puis en commentaires ; rien à signaler = pas d'issue. Que faire du rapport : `src/main/games/ark/CLAUDE.md`. L'issue n'entre pas seule dans le Project : `project-status.mjs`.
- Mémoire = cache Actions `ark-server-<manifeste>` (noms de l'exe, ce qui a déjà été signalé). Une nouveauté n'est signalée **qu'une fois** : fermer l'issue sans la traiter l'oublie, `force` redonne les cartes et réglages disparus (pas les nouveaux noms). Cache perdu (supprimé, ou 7 jours sans passage) : cartes et réglages disparus signalés de nouveau, nouveaux noms comparés seulement à partir de la version suivante. ⚠️ Enregistré **après** la publication, sinon un échec perdrait les résultats ; `path` identique à la restauration et à l'enregistrement, sinon jamais retrouvé.
- Version repérée par l'ID de **manifeste** du dépôt 2430931 (`InstalledDepots` de `appmanifest_2430930.acf`), pas par le build ID, que DepotDownloader ne donne pas.
- Publie depuis `main` seulement. Sur une PR qui touche au workflow ou à ses scripts, ou lancé à la main sur une autre branche : rapport dans le résumé du run, jamais d'issue ni de mémoire (⚠️ `main` ne voit pas le cache d'une autre branche et republierait tout). Pas une vérification obligatoire (échoue si Steam est en panne).
- ⚠️ GitHub coupe les workflows planifiés d'un dépôt public après 60 jours sans activité : les réactiver dans Actions.
- Appels réseau de la CI, pas de l'app : rien à déclarer dans la confidentialité.

## Vérification des téléchargements et signature

- Les exe ne sont **pas signés**. Avant publication, le workflow ajoute aux notes le **SHA256** de chaque `.exe` et, si le secret `VT_API_KEY` existe, les liens **VirusTotal** (`crazy-max/ghaction-virustotal`, `continue-on-error`). Même action pour les builds QA (voir plus haut), à garder sur la même version.
- `docs/code-signing.md` (+ `.fr.md`) le dit explicitement. La phrase « Free code signing provided by SignPath.io, certificate by SignPath Foundation » n'y apparaît **qu'une fois la signature réellement en place**. Cette page contient les rôles de l'équipe et la **déclaration de confidentialité**, qui liste chaque connexion réseau de l'app : tout nouvel appel réseau doit y être ajouté. `package.json` → `author` alimente le champ éditeur de l'exe. Conditions SignPath : pas de double licence commerciale, MFA sur GitHub et SignPath, approbation manuelle de chaque signature.

## Annonce Discord (job `discord-notify` de `release.yml`)

- Après `build-windows` : embed « Nexum vX.Y.Z » avec les notes de release-please (sans la ligne de titre, la section SHA256/VirusTotal ni les liens de commit, tronqué à ~3900 caractères), via le secret **`DISCORD_RELEASE_WEBHOOK`** (absent → étape sautée).
- Mention du rôle « Release Ping » : ID dans la **variable** `DISCORD_RELEASE_ROLE_ID`. La mention va dans `content` (⚠️ une mention dans un embed ne notifie personne), `allowed_mentions` n'autorise que ce rôle ; variable absente ou non numérique → annonce sans mention. `continue-on-error` : ne fait jamais échouer une release.
- Appel fait par la CI, pas par l'app : rien à déclarer dans la confidentialité.

## Invitation Discord

`https://discord.gg/DbJ3WkK5QU`, utilisée à 4 endroits à garder synchronisés : `DISCORD_INVITE_URL` (`src/renderer/src/components/Sidebar/DiscordButton.tsx`), badge + section « Aide et communauté / Help & community » des deux README, `contact_links` de `ISSUE_TEMPLATE/config.yml` (questions → Discord, issues → bugs). ⚠️ Avant d'en publier une nouvelle, vérifier qu'elle est permanente (`expires_at: null` sur `https://discord.com/api/v10/invites/<code>?with_expiration=true`) : une invitation expirée a déjà cassé le bouton de l'app.

## Templates d'issue

La liste des jeux (champ « Game ») de `ISSUE_TEMPLATE/*.yml` est la référence utilisée par le skill `/issue` : la compléter à chaque nouveau jeu.

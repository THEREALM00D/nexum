# Arma Reforger (renderer)

Faits sur le jeu (fichiers, ports, arrêt, validation stricte de `config.json`) : `src/main/games/armareforger/CLAUDE.md`. Conventions d'UI : `src/renderer/src/CLAUDE.md`.

- Page Config = `ConfigPage` partagée (`fields.ts`), sans `lockWhileRunning` : le serveur ne réécrit pas `config.json`. Scénario en champ `combo` (liste officielle avec leurs noms anglais en `label` brut, ou ID tapé), admins en champ `multiline` (un par ligne, découpés et dédoublonnés par le main).
- Liste Scénario : officiels puis scénarios des mods actifs (`armareforgerconfig:modScenarios`, lus après coup : `ComboInput` remet le libellé quand ses options changent), « Nom (Mod) ».
- Bornes des champs (`min` / `max`) tirées de `ARMA_REFORGER_LIMITS` (`src/shared/armaReforgerConfig.ts`), les mêmes que la validation du main.
- Page Mods (`pages/Mods/`) sur les composants communs `components/mods/`, comme ARK. Mods désactivés affichés après les actifs (le main les garde hors de `config.json`). Liste relue à chaque changement de statut (le serveur télécharge au démarrage) ; onglet Parcourir chargé seulement à sa première ouverture (pas d'appel réseau sinon). Puces : « X disponible » (épinglé derrière le Workshop), « Mise à jour au démarrage » (version téléchargée ≠ celle que le serveur prendra). « Absent du Workshop » (404, à ne pas confondre avec un Workshop injoignable). Avertissements (`ModsNotices`) : `workshopIncomplete`, et `missingScenario` (le serveur refuserait de démarrer).

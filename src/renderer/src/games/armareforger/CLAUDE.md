# Arma Reforger (renderer)

Faits sur le jeu (fichiers, ports, arrêt, validation stricte de `config.json`) : `src/main/games/armareforger/CLAUDE.md`. Conventions d'UI : `src/renderer/src/CLAUDE.md`.

- Page Config = `ConfigPage` partagée (`fields.ts`), sans `lockWhileRunning` : le serveur ne réécrit pas `config.json`. Scénario en champ `combo` (liste officielle avec leurs noms anglais en `label` brut, ou ID tapé), admins en champ `multiline` (un par ligne, découpés et dédoublonnés par le main).
- Bornes des champs (`min` / `max`) tirées de `ARMA_REFORGER_LIMITS` (`src/shared/armaReforgerConfig.ts`), les mêmes que la validation du main.

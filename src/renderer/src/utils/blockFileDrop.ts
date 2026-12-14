/**
 * Un fichier lâché sur la fenêtre : Chromium l'ouvrirait à la place de l'app
 * (le main refuse aussi cette navigation, `src/main/windowGuards.ts`). Aucune
 * page ne reçoit de fichier : le dépôt d'un fichier est refusé partout. Le
 * texte glissé (sélection déplacée dans l'éditeur INI, dans un champ) n'est
 * pas touché. ⚠️ Une future zone de dépôt de fichier doit faire
 * `stopPropagation()` sur `dragover` **et** `drop`, sinon cet écouteur remet
 * `dropEffect` à `none` après elle et son `drop` n'arrive jamais.
 */
export function blockFileDrop(): void {
  const refuse = (event: DragEvent) => {
    if (!event.dataTransfer?.types.includes("Files")) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "none";
  };
  window.addEventListener("dragover", refuse);
  window.addEventListener("drop", refuse);
}

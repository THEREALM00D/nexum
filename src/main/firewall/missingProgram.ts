import { access } from "fs/promises";
import { parse } from "path";

/** Code d'erreur d'accès, null si le chemin existe. */
const accessError = (path: string): Promise<string | null> =>
  access(path).then(
    () => null,
    (error: NodeJS.ErrnoException) => error.code ?? "UNKNOWN",
  );

/**
 * Le programme d'une règle n'existe plus. Faux si le disque est absent (il y
 * est peut-être) ou si le dossier est illisible pour ce compte (EPERM : il
 * existe), sinon on proposerait de supprimer la règle d'un serveur qui marche.
 */
export async function isProgramMissing(program: string): Promise<boolean> {
  const error = await accessError(program);
  return (
    (error === "ENOENT" || error === "ENOTDIR") &&
    (await accessError(parse(program).root)) === null
  );
}

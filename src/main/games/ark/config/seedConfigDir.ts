import { copyFileSync, existsSync, mkdirSync, readdirSync } from "fs";
import { join } from "path";
import { arkConfigDir, arkGameUserSettingsPath } from "../savedDir";

/**
 * Passage à un autre dossier de données (`Saved_<nom>`) encore sans config :
 * copie les `.ini` de l'ancien (nom de session, mots de passe, réglages,
 * Game.ini), sinon le serveur repartait sans `ServerPassword` (public), sous
 * le nom par défaut. Le monde n'est pas copié (plusieurs Go) : nouveau monde,
 * l'ancien reste dans l'ancien dossier. Rien n'est écrasé : un dossier qui a
 * déjà sa config la garde (retour à un dossier déjà utilisé).
 */
export function seedConfigDir(
  serverPath: string,
  fromSuffix: string,
  toSuffix: string,
): void {
  const target = arkConfigDir(serverPath, toSuffix);
  if (existsSync(arkGameUserSettingsPath(target))) return;
  const source = arkConfigDir(serverPath, fromSuffix);
  if (source.toLowerCase() === target.toLowerCase() || !existsSync(source))
    return;
  const files = readdirSync(source, { withFileTypes: true }).filter(
    (entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".ini"),
  );
  if (files.length === 0) return;
  mkdirSync(target, { recursive: true });
  for (const file of files) {
    const destination = join(target, file.name);
    if (!existsSync(destination))
      copyFileSync(join(source, file.name), destination);
  }
}

import type { ModpackShare, ValheimMod } from "../../../shared/types";
import { ModRegistryClient } from "./ModRegistryClient";
import { REGISTRY_API_BASE } from "./registries";
import { USER_AGENT } from "../../utils/userAgent";
import { AppError } from "../../utils/appError";
import { parseValheimModCode } from "../../../shared/valheimModCode";

const BEPINEX_PACK = "denikson-BepInExPack_Valheim";

interface ModRef {
  name: string; // "Auteur-Nom"
  major: number;
  minor: number;
  patch: number;
}

/**
 * "Auteur-Nom-1.2.3" → { name: "Auteur-Nom", major: 1, minor: 2, patch: 3 }.
 * `null` si le r2x ne peut pas représenter la version (`1.2.0-beta.1`).
 */
function toModRef(code: string): ModRef | null {
  const parsed = parseValheimModCode(code);
  const version = /^(\d+)\.(\d+)\.(\d+)$/.exec(parsed?.version ?? "");
  if (!parsed || !version) return null;
  return {
    name: `${parsed.namespace}-${parsed.name}`,
    major: Number(version[1]),
    minor: Number(version[2]),
    patch: Number(version[3]),
  };
}

/**
 * export.r2x : le YAML que r2modman et Gale écrivent et relisent (même format
 * que celui lu à l'import, `extractModRefsFromR2x`).
 */
export function buildR2x(profileName: string, mods: ModRef[]): string {
  const safeName = profileName.replace(/[\r\n"]/g, " ").trim() || "Nexum";
  const lines = [`profileName: "${safeName}"`, "mods:"];
  for (const m of mods) {
    lines.push(
      `  - name: ${m.name}`,
      "    version:",
      `      major: ${m.major}`,
      `      minor: ${m.minor}`,
      `      patch: ${m.patch}`,
      "    enabled: true",
    );
  }
  return lines.join("\n") + "\n";
}

async function zipR2x(r2x: string): Promise<Buffer> {
  // archiver est en ESM pur : import dynamique obligatoire (voir CLAUDE.md).
  const { ZipArchive } = await import("archiver");
  return new Promise((resolve, reject) => {
    const archive = new ZipArchive({ zlib: { level: 9 } });
    const chunks: Buffer[] = [];
    archive.on("data", (c: Buffer) => chunks.push(c));
    archive.on("end", () => resolve(Buffer.concat(chunks)));
    archive.on("error", reject);
    archive.append(r2x, { name: "export.r2x" });
    archive.finalize();
  });
}

/**
 * Partage le modpack du serveur : crée un code de profil r2modman/Gale à
 * partir des mods actifs, pour que les joueurs installent les mêmes mods.
 * Envoyé à Thunderstore (le service que r2modman et Gale interrogent par
 * défaut) via `legacyprofile/create`. Ignorés et comptés à part : les mods
 * installés à la main (pas de code de registre) et les versions préliminaires.
 */
export async function shareModpack(
  mods: ValheimMod[],
  profileName: string,
): Promise<ModpackShare> {
  const active = mods.filter((m) => m.enabled);
  const refs: ModRef[] = [];
  let skippedManual = 0;
  let skippedPrerelease = 0;
  for (const mod of active) {
    if (!mod.thunderstoreCode) {
      skippedManual++;
      continue;
    }
    const ref = toModRef(mod.thunderstoreCode);
    if (ref) refs.push(ref);
    else skippedPrerelease++;
  }

  // BepInEx n'est pas dans la liste des mods (installé à part) mais les
  // joueurs en ont besoin : on ajoute sa dernière version.
  if (!refs.some((r) => r.name === BEPINEX_PACK)) {
    try {
      const pkg = await ModRegistryClient.getPackage(
        "thunderstore",
        "denikson",
        "BepInExPack_Valheim",
      );
      const ref = toModRef(`${BEPINEX_PACK}-${pkg.versions[0].version_number}`);
      if (ref) refs.unshift(ref);
    } catch {
      // le client du joueur l'installera comme dépendance des autres mods
    }
  }

  if (refs.length === 0) throw new AppError("MODPACK_NO_MODS");

  const zip = await zipR2x(buildR2x(profileName, refs));
  const res = await fetch(
    `${REGISTRY_API_BASE.thunderstore}/api/experimental/legacyprofile/create/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        "User-Agent": USER_AGENT,
      },
      body: `#r2modman\n${zip.toString("base64")}`,
      signal: AbortSignal.timeout(20_000),
    },
  );
  if (!res.ok)
    throw new AppError("HTTP_ERROR", {
      host: "thunderstore.io",
      status: res.status,
    });
  const { key } = (await res.json()) as { key?: string };
  if (!key) throw new AppError("MODPACK_NO_CODE");

  return {
    code: key,
    modCount: refs.length,
    skippedManual,
    skippedPrerelease,
    includesHexium: active.some((m) => m.source === "hexium"),
  };
}

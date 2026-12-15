// Twin Tides — hand-in program (Node 22, stdlib only).
// Copies game/ and screenshots/ into the output dir and writes dossier.json
// with buildDossier from vendor/makefun-game.ts.
import { cp, mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const repoRoot = resolve(new URL(".", import.meta.url).pathname);
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
const gameDir = join(repoRoot, "game");
const shotsDir = join(repoRoot, "screenshots");

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

async function main() {
  await mkdir(outDir, { recursive: true });
  await cp(gameDir, join(outDir, "game"), { recursive: true });
  await cp(shotsDir, join(outDir, "screenshots"), { recursive: true });
  let dossier;
  try {
    dossier = buildDossier(outDir, CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(err.message);
      process.exit(1);
    }
    throw err;
  }
  await writeFile(join(outDir, "dossier.json"), dossier);
  console.log(`wrote ${join(outDir, "dossier.json")} (${dossier.length} bytes)`);
}

main();

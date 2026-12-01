import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

/**
 * PRISM PULSE entry program.
 * Prepares the submission output directory by copying game files and screenshots,
 * and generates a verified dossier.json submission manifest.
 */
async function main(): Promise<void> {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const botDir = process.env.MAKEFUN_BOT_DIR || new URL(".", import.meta.url).pathname;

  try {
    mkdirSync(outputDir, { recursive: true });

    cpSync(resolve(botDir, "game"), resolve(outputDir, "game"), { recursive: true });
    cpSync(resolve(botDir, "screenshots"), resolve(outputDir, "screenshots"), {
      recursive: true,
    });

    const dossierBytes = buildDossier(outputDir, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
      game_path_max_bytes: 1000,
    });

    writeFileSync(resolve(outputDir, "dossier.json"), dossierBytes);
    console.log(`[PRISM PULSE] Successfully generated submission dossier in ${outputDir}`);
  } catch (err: unknown) {
    if (err instanceof DossierError) {
      console.error(`[PRISM PULSE] Refusal (DossierError): ${err.message}`);
    } else {
      console.error(`[PRISM PULSE] Failed to build dossier due to an unexpected error:`, err);
    }
    process.exitCode = 1;
  }
}

void main();

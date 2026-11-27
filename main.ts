// The Friday List — Black Friday deal finder, hand-in program.
// Node 22, standard library only. It takes the static site in app/ and the
// screenshots/ renders and hands them to the grader: copies both into the
// output directory and writes the dossier.json the judge reads, built by the
// vendored make.fun library (vendor/makefun-frontend.ts, unchanged).
// Runs twice in grading; both runs must write identical bytes, so there is
// no clock, no randomness and no network here — just copies and a build.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");

function handIn() {
  mkdirSync(outDir, { recursive: true });
  cpSync(appDir, join(outDir, "app"), { recursive: true });
  mkdirSync(join(outDir, "screenshots"), { recursive: true });
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
  }
  // The gate's caps, as the kit's reference/gate.json states them: the dossier
  // text is capped at 160 KiB, at most 4 screenshots of 256 KiB each, and
  // app/ holds at most 993 files and directories totalling 16 MiB.
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(outDir, "dossier.json"), dossier);
  // A one-line summary on stdout for the run log; it changes no output file.
  console.log(
    "handed in: app/ + " +
      (existsSync(shotsDir) ? "screenshots/" : "no screenshots") +
      " -> " +
      outDir +
      " (dossier " +
      dossier.length +
      " bytes)",
  );
}

handIn();

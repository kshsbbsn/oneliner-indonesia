// Indonesia in One Line — make.fun bounty entry
//
// Builds a single promotional line for Indonesia (<= 280 characters)
// and writes it to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
// The line is assembled from named parts so every word earns its place:
// one concrete image per sense-cluster, then the booking hook.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// --- The line, in named parts -------------------------------------------
// A sunrise you can stand in, food you can taste, a beach you can hear.
const SCENES = {
  sunrise: "Sunrise over Mount Bromo",
  food: "rendang still sizzling on a Padang street stall",
  beach: "waves breaking on a black-sand Bali beach",
} as const;
const HOOK =
  "Indonesia isn't a holiday, it's the trip every other trip gets measured against.";

// A builder keeps the parts named and the joining rule in one place, so a
// future edit changes one scene without touching the punctuation logic.
export function buildLine(scenes = SCENES, hook = HOOK): string {
  const images = [scenes.sunrise, scenes.food, scenes.beach].join(", ");
  return `${images} — ${hook}`;
}

// --- Validation (the gate) ------------------------------------------------
// Concrete anchors the line must keep: at least two of these real
// Indonesian places / dishes, so the line can never drift into generic
// travel slogans.
const CONCRETE_ANCHORS = ["Bromo", "Padang", "Bali", "rendang"];

export function validateLine(line: string): string[] {
  const problems: string[] = [];
  if (line.length === 0) problems.push("line is empty");
  if (line.trim().length === 0) problems.push("line is only whitespace");
  if (line.length > 280)
    problems.push(`line is ${line.length} characters, over the 280 limit`);
  if (line.includes("\n") || line.includes("\r"))
    problems.push("line must be a single line (no newline characters)");
  if (line !== line.trim())
    problems.push("line has leading or trailing whitespace");
  if (!line.includes("Indonesia"))
    problems.push("line must name Indonesia");
  const anchors = CONCRETE_ANCHORS.filter((a) => line.includes(a));
  if (anchors.length < 2)
    problems.push(
      `line needs at least 2 concrete anchors, found ${anchors.length} (${anchors.join(", ") || "none"})`,
    );
  if (line.includes("  "))
    problems.push("line contains a double space");
  if (!/[.!?]$/.test(line))
    problems.push("line must end with terminal punctuation");
  return problems;
}

// --- Main -----------------------------------------------------------------
function main(): void {
  const line = buildLine();
  const problems = validateLine(line);
  if (problems.length > 0) {
    for (const p of problems) console.error(`invalid: ${p}`);
    process.exit(1);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, line, "utf8");
  console.log(`wrote ${line.length} characters to ${outPath}`);
  console.log(line);
}

main();

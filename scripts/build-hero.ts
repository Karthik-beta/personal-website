/**
 * Builds src/lib/motion/hero-inline.ts into the small script the home page carries in its HTML
 * (ADR 0043). Run `bun run hero:build` after changing anything the hero draws with; a test fails
 * until then.
 */
import { join, relative, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
export const heroInline = join(root, "src/lib/motion/hero-inline.json");

/** One number for every source file in the script, so a stale build can be spotted. */
export async function heroSources() {
  const built = await Bun.build({
    entrypoints: [join(root, "src/lib/motion/hero-inline.ts")],
    minify: true,
    format: "iife",
    metafile: true,
  });
  const files = Object.keys(built.metafile!.inputs)
    .map((file) => resolve(file))
    .sort();
  const texts = await Promise.all(files.map((file) => Bun.file(file).text()));
  const named = files.map((file, i) => relative(root, file).replaceAll("\\", "/") + texts[i]);
  const hash = Bun.hash(named.join("\n").replaceAll("\r\n", "\n")).toString(16);
  return { hash, code: (await built.outputs[0].text()).trim() };
}

if (import.meta.main) {
  const { hash, code } = await heroSources();
  if (/<\/script/i.test(code)) throw new Error("The script would close its own <script> tag.");
  await Bun.write(heroInline, `${JSON.stringify({ hash, code }, null, 2)}\n`);
  console.log(`hero-inline.json: ${(code.length / 1024).toFixed(1)} KB`);
}

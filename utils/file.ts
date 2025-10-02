import { readdir } from "node:fs/promises";
import path from "node:path";

export async function listSourceFileNames(options?: {
  recursive?: boolean;
}): Promise<string[]> {
  const recursive = options?.recursive ?? true;
  const sourceDir = path.join(process.cwd(), "source");

  async function walk(dir: string): Promise<string[]> {
    const entries = await readdir(dir, { withFileTypes: true });
    const results: string[] = [];
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (recursive) {
          results.push(...(await walk(full)));
        }
      } else if (entry.isFile()) {
        if (path.extname(entry.name).toLowerCase() === ".csv") {
          results.push(full);
        }
      }
    }
    return results;
  }

  const files = await walk(sourceDir);
  const relative = files.map((f) => path.relative(sourceDir, f));

  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  relative.sort((a, b) => {
    const aBase = path.basename(a, path.extname(a));
    const bBase = path.basename(b, path.extname(b));
    const cmp = collator.compare(aBase, bBase);
    return cmp !== 0 ? cmp : collator.compare(a, b);
  });

  return relative;
}

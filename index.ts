import * as p from "@clack/prompts";
import { merge } from "./merge";
import { split } from "./split";
import { listSourceFileNames } from "./utils/file";

async function main() {
  p.intro("🔧 CSV Tool");

  const s = p.spinner();
  s.start("Checking source directory");
  const fileNames = await listSourceFileNames();
  s.stop(`Found ${fileNames.length} CSV file(s)`);

  if (fileNames.length === 0) {
    p.cancel("No CSV files found in the source directory.");
    p.note("Please add CSV files to the 'source/' folder and try again.");
    return;
  }

  const choice = await p.select({
    message: "Select an operation",
    options: [
      { value: "merge", label: "Merge CSV files", hint: "Combine multiple CSV files into one" },
      { value: "split", label: "Split CSV file", hint: "Split a large CSV into smaller chunks" },
    ],
  });

  if (p.isCancel(choice)) {
    p.cancel("Operation cancelled");
    return;
  }

  console.log("");

  if (choice === "merge") {
    await merge();
  } else if (choice === "split") {
    await split();
  }

  p.outro("✨ Done!");
}

main();

import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { merge } from "./merge";
import { split } from "./split";
import { listSourceFileNames } from "./utils/file";

async function main() {
  console.log("🔍 Checking source directory...");
  const fileNames = await listSourceFileNames();

  if (fileNames.length === 0) {
    console.log("❌ No CSV files found in the source directory.");
    console.log("📁 Please add CSV files to the 'source/' folder and try again.\n");
    return;
  }

  console.log(`✅ Found ${fileNames.length} CSV file(s)\n`);

  console.log("🔧 CSV Tool - Select an operation:\n");
  console.log("  1. Merge CSV files");
  console.log("  2. Split CSV file\n");

  const rl = readline.createInterface({ input, output });
  const userInput = await rl.question("📋 Enter your choice: ");
  rl.close();

  const choice = userInput.trim();

  console.log("");

  switch (choice) {
    case "1":
      await merge();
      break;
    case "2":
      await split();
      break;
    default:
      console.log("❌ Invalid choice. Please enter 1 or 2.");
      break;
  }
}

main();

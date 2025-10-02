import { listSourceFileNames } from "./utils/file";
import { readCSV, writeCSV } from "./utils/csv";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

export async function merge() {
  const rl = readline.createInterface({ input, output });
  const userInput = await rl.question(
    "💾 Enter output filename (default: merged.csv): "
  );
  rl.close();

  const outputFileName = userInput.trim() || "merged.csv";
  const finalFileName = outputFileName.endsWith(".csv")
    ? outputFileName
    : `${outputFileName}.csv`;

  console.log("\n🔍 Scanning source directory for CSV files...");
  const fileNames = await listSourceFileNames();
  console.log(`📁 Found ${fileNames.length} CSV file(s)\n`);

  const allData: any[] = [];

  for (let i = 0; i < fileNames.length; i++) {
    const fileName = fileNames[i];
    console.log(`📄 [${i + 1}/${fileNames.length}] Reading: ${fileName}`);
    const data = await readCSV(fileName);
    allData.push(...data);
    console.log(`   ✓ Loaded ${data.length} record(s)`);
  }

  console.log(`\n📊 Total records merged: ${allData.length}`);
  console.log(`💾 Writing merged data to output/${finalFileName}...`);
  await writeCSV(finalFileName, allData);
  console.log(`✅ Successfully written to output/${finalFileName}`);
}

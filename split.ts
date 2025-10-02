import { listSourceFileNames } from "./utils/file";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { readCSV, writeCSV } from "./utils/csv";
import path from "node:path";

export async function split() {
  console.log("🔍 Scanning source directory for CSV files...");
  const fileNames = await listSourceFileNames();

  if (fileNames.length === 0) {
    console.log("❌ No CSV files found in source directory");
    return;
  }

  console.log(`📁 Found ${fileNames.length} CSV file(s):\n`);

  fileNames.forEach((file, index) => {
    console.log(`  ${index + 1}. ${file}`);
  });

  const rl = readline.createInterface({ input, output });
  const userInput = await rl.question("\n📄 Enter file number to process: ");
  rl.close();

  const fileIndex = parseInt(userInput.trim()) - 1;

  if (isNaN(fileIndex) || fileIndex < 0 || fileIndex >= fileNames.length) {
    console.log("❌ Invalid file number");
    return;
  }

  const selectedFile = fileNames[fileIndex];
  console.log(`\n✅ Selected: ${selectedFile}`);

  console.log("\n📖 Reading CSV file...");
  const data = await readCSV(selectedFile);
  console.log(`📊 Total records: ${data.length}`);

  const rl2 = readline.createInterface({ input, output });
  const chunkSizeInput = await rl2.question(
    "\n✂️  Enter chunk size (number of records per file): "
  );
  rl2.close();

  const chunkSize = parseInt(chunkSizeInput.trim());

  if (isNaN(chunkSize) || chunkSize <= 0) {
    console.log("❌ Invalid chunk size. Must be a positive number.");
    return;
  }

  const totalChunks = Math.ceil(data.length / chunkSize);
  console.log(
    `\n📦 Will create ${totalChunks} file(s) with ${chunkSize} records each\n`
  );

  const baseName = path.basename(selectedFile, path.extname(selectedFile));

  for (let i = 0; i < totalChunks; i++) {
    const start = i * chunkSize;
    const end = Math.min(start + chunkSize, data.length);
    const chunk = data.slice(start, end);

    const chunkFileName = `${baseName}_${i + 1}.csv`;
    console.log(
      `📄 [${i + 1}/${totalChunks}] Writing: ${chunkFileName} (${
        chunk.length
      } records)`
    );

    await writeCSV(chunkFileName, chunk);
  }

  console.log(`\n✅ Successfully split into ${totalChunks} file(s) in output/`);
}

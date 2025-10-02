import { listSourceFileNames } from "./utils/file";
import { readCSV, writeCSV } from "./utils/csv";
import * as p from "@clack/prompts";
import path from "node:path";

export async function split() {
  const s = p.spinner();
  s.start("Scanning source directory");
  const fileNames = await listSourceFileNames();
  s.stop(`Found ${fileNames.length} CSV file(s)`);

  if (fileNames.length === 0) {
    p.cancel("No CSV files found in source directory");
    return;
  }

  const selectedFile = await p.select({
    message: "Select a file to split",
    options: fileNames.map((file, index) => ({
      value: file,
      label: file,
      hint: `File ${index + 1}`,
    })),
  });

  if (p.isCancel(selectedFile)) {
    p.cancel("Operation cancelled");
    return;
  }

  s.start("Reading CSV file");
  const data = await readCSV(selectedFile as string);
  s.stop(`Loaded ${data.length} record(s)`);

  const chunkSizeInput = await p.text({
    message: "Enter chunk size (number of records per file)",
    placeholder: "10000",
    validate: (value) => {
      const num = parseInt(value);
      if (isNaN(num) || num <= 0) {
        return "Must be a positive number";
      }
    },
  });

  if (p.isCancel(chunkSizeInput)) {
    p.cancel("Operation cancelled");
    return;
  }

  const chunkSize = parseInt(chunkSizeInput);
  const totalChunks = Math.ceil(data.length / chunkSize);

  p.note(
    `Will create ${totalChunks} file(s) with ${chunkSize} records each`,
    "Split Plan"
  );

  const baseName = path.basename(selectedFile as string, path.extname(selectedFile as string));

  for (let i = 0; i < totalChunks; i++) {
    const start = i * chunkSize;
    const end = Math.min(start + chunkSize, data.length);
    const chunk = data.slice(start, end);

    const chunkFileName = `${baseName}_${i + 1}.csv`;
    s.start(
      `[${i + 1}/${totalChunks}] Writing: ${chunkFileName} (${chunk.length} records)`
    );

    await writeCSV(chunkFileName, chunk);
    s.stop(
      `[${i + 1}/${totalChunks}] Written: ${chunkFileName} (${chunk.length} records)`
    );
  }

  p.note(`Successfully split into ${totalChunks} file(s) in output/`, "Complete");
}

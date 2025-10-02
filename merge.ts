import { listSourceFileNames } from "./utils/file";
import { readCSV, writeCSV } from "./utils/csv";
import * as p from "@clack/prompts";

export async function merge() {
  const userInput = await p.text({
    message: "Enter output filename",
    placeholder: "merged.csv",
    defaultValue: "merged.csv",
  });

  if (p.isCancel(userInput)) {
    p.cancel("Operation cancelled");
    return;
  }

  const outputFileName = userInput.trim() || "merged.csv";
  const finalFileName = outputFileName.endsWith(".csv")
    ? outputFileName
    : `${outputFileName}.csv`;

  const s = p.spinner();
  s.start("Scanning source directory");
  const fileNames = await listSourceFileNames();
  s.stop(`Found ${fileNames.length} CSV file(s)`);

  const allData: any[] = [];

  for (let i = 0; i < fileNames.length; i++) {
    const fileName = fileNames[i];
    s.start(`[${i + 1}/${fileNames.length}] Reading: ${fileName}`);
    const data = await readCSV(fileName);
    allData.push(...data);
    s.stop(`[${i + 1}/${fileNames.length}] Loaded ${data.length} record(s) from ${fileName}`);
  }

  p.note(`Total records merged: ${allData.length}`, "Summary");

  s.start(`Writing merged data to output/${finalFileName}`);
  await writeCSV(finalFileName, allData);
  s.stop(`Successfully written to output/${finalFileName}`);
}

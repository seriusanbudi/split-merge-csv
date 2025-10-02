import { createReadStream, createWriteStream } from "node:fs";
import path from "node:path";
import { parse } from "csv-parse";
import { stringify } from "csv-stringify";

export async function readCsvAbsolute(
  filePath: string
): Promise<Record<string, string>[]> {
  return new Promise((resolve, reject) => {
    const records: Record<string, string>[] = [];
    createReadStream(filePath)
      .pipe(
        parse({
          bom: true,
          columns: true, // use first row as header keys
          skip_empty_lines: true,
          trim: true,
        })
      )
      .on("data", (record: Record<string, string>) => {
        records.push(record);
      })
      .on("end", () => resolve(records))
      .on("error", reject);
  });
}

export async function readCSV(
  fileName: string
): Promise<Record<string, string>[]> {
  const absolute = path.join(process.cwd(), "source", fileName);
  return readCsvAbsolute(absolute);
}

export async function writeCSV(
  fileName: string,
  data: Record<string, string>[]
): Promise<void> {
  const absolute = path.join(process.cwd(), "output", fileName);
  return new Promise((resolve, reject) => {
    if (data.length === 0) {
      reject(new Error("No data to write"));
      return;
    }

    const columns = Object.keys(data[0]);
    const stringifier = stringify({
      header: true,
      columns,
      bom: true,
    });

    const writeStream = createWriteStream(absolute);
    stringifier.pipe(writeStream);

    stringifier.on("error", reject);
    writeStream.on("error", reject);
    writeStream.on("finish", () => resolve());

    for (const record of data) {
      stringifier.write(record);
    }
    stringifier.end();
  });
}

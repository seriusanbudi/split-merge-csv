import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readCSV, writeCSV } from "./csv";
import { mkdir, writeFile, readFile, rm } from "node:fs/promises";
import path from "node:path";

describe("CSV utilities", () => {
  const sourceDir = path.join(process.cwd(), "source");
  const outputDir = path.join(process.cwd(), "output");

  beforeEach(async () => {
    await mkdir(sourceDir, { recursive: true });
    await mkdir(outputDir, { recursive: true });
  });

  afterEach(async () => {
    try {
      await rm(sourceDir, { recursive: true, force: true });
      await rm(outputDir, { recursive: true, force: true });
      await mkdir(sourceDir, { recursive: true });
      await mkdir(outputDir, { recursive: true });
    } catch (error) {
      // Ignore errors
    }
  });

  describe("readCSV", () => {
    it("should read CSV file with headers", async () => {
      const csvContent = "name,age\nJohn,30\nJane,25";
      const testFile = path.join(sourceDir, "test-read.csv");
      await writeFile(testFile, csvContent);

      const data = await readCSV("test-read.csv");
      expect(data).toHaveLength(2);
      expect(data[0]).toEqual({ name: "John", age: "30" });
      expect(data[1]).toEqual({ name: "Jane", age: "25" });
    }, 10000);

    it("should handle empty lines", async () => {
      const csvContent = "name,age\nJohn,30\n\nJane,25\n\n";
      await writeFile(path.join(sourceDir, "test.csv"), csvContent);

      const data = await readCSV("test.csv");
      expect(data).toHaveLength(2);
    });

    it("should trim whitespace from values", async () => {
      const csvContent = "name,age\n  John  ,  30  \n  Jane  ,  25  ";
      await writeFile(path.join(sourceDir, "test.csv"), csvContent);

      const data = await readCSV("test.csv");
      expect(data[0]).toEqual({ name: "John", age: "30" });
      expect(data[1]).toEqual({ name: "Jane", age: "25" });
    });

    it("should handle UTF-8 BOM", async () => {
      const csvContent = "\uFEFFname,age\nJohn,30";
      await writeFile(path.join(sourceDir, "test.csv"), csvContent);

      const data = await readCSV("test.csv");
      expect(data).toHaveLength(1);
      expect(data[0]).toEqual({ name: "John", age: "30" });
    });
  });

  describe("writeCSV", () => {
    it("should write CSV file with headers", async () => {
      const data = [
        { name: "John", age: "30" },
        { name: "Jane", age: "25" },
      ];

      await writeCSV("output.csv", data);

      const content = await readFile(
        path.join(outputDir, "output.csv"),
        "utf-8"
      );
      expect(content).toContain("name,age");
      expect(content).toContain("John,30");
      expect(content).toContain("Jane,25");
    });

    it("should include UTF-8 BOM", async () => {
      const data = [{ name: "John", age: "30" }];

      await writeCSV("output.csv", data);

      const buffer = await readFile(path.join(outputDir, "output.csv"));
      // Check for BOM (EF BB BF in hex)
      expect(buffer[0]).toBe(0xef);
      expect(buffer[1]).toBe(0xbb);
      expect(buffer[2]).toBe(0xbf);
    });

    it("should throw error for empty data", async () => {
      await expect(writeCSV("output.csv", [])).rejects.toThrow(
        "No data to write"
      );
    });

    it("should handle special characters", async () => {
      const data = [
        { name: "O'Brien", description: 'Said "Hello"' },
      ];

      await writeCSV("output.csv", data);

      const content = await readFile(
        path.join(outputDir, "output.csv"),
        "utf-8"
      );
      expect(content).toContain("O'Brien");
      expect(content).toContain('"Hello"');
    });

    it("should maintain column order", async () => {
      const data = [
        { name: "John", age: "30", city: "NYC" },
        { name: "Jane", age: "25", city: "LA" },
      ];

      await writeCSV("output.csv", data);

      const content = await readFile(
        path.join(outputDir, "output.csv"),
        "utf-8"
      );
      const lines = content.split("\n");
      expect(lines[0]).toContain("name,age,city");
    });
  });

  describe("readCSV and writeCSV integration", () => {
    it("should preserve data through read-write cycle", async () => {
      const originalData = [
        { name: "John", age: "30", city: "NYC" },
        { name: "Jane", age: "25", city: "LA" },
      ];

      // Write data
      await writeCSV("temp.csv", originalData);

      // Move from output to source for reading
      const outputPath = path.join(outputDir, "temp.csv");
      const sourcePath = path.join(sourceDir, "temp.csv");
      const content = await readFile(outputPath);
      await writeFile(sourcePath, content);

      // Read data back
      const readData = await readCSV("temp.csv");

      expect(readData).toEqual(originalData);
    });
  });
});

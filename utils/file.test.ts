import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { listSourceFileNames } from "./file";
import { mkdir, writeFile, rm, readdir } from "node:fs/promises";
import path from "node:path";

describe("listSourceFileNames", () => {
  const testDir = path.join(process.cwd(), "source");

  beforeEach(async () => {
    // Clean everything first
    try {
      const entries = await readdir(testDir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(testDir, entry.name);
        if (entry.name === ".gitkeep") continue;
        
        if (entry.isDirectory()) {
          await rm(fullPath, { recursive: true, force: true });
        } else {
          await rm(fullPath, { force: true });
        }
      }
    } catch (error) {
      // Directory might not exist yet
    }
    
    // Ensure source directory exists
    await mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    // Clean up test files but keep .gitkeep
    try {
      const entries = await readdir(testDir, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(testDir, entry.name);
        if (entry.name === ".gitkeep") continue;
        
        if (entry.isDirectory()) {
          await rm(fullPath, { recursive: true, force: true });
        } else {
          await rm(fullPath, { force: true });
        }
      }
    } catch (error) {
      // Ignore errors
    }
  });

  it("should return empty array when no CSV files exist", async () => {
    const files = await listSourceFileNames();
    expect(files).toEqual([]);
  });

  it("should list CSV files in source directory", async () => {
    // Create test CSV files
    await writeFile(path.join(testDir, "test1.csv"), "header\ndata");
    await writeFile(path.join(testDir, "test2.csv"), "header\ndata");

    const files = await listSourceFileNames();
    expect(files).toHaveLength(2);
    expect(files).toContain("test1.csv");
    expect(files).toContain("test2.csv");
  });

  it("should sort files naturally by name", async () => {
    // Create files in non-sorted order
    await writeFile(path.join(testDir, "file10.csv"), "data");
    await writeFile(path.join(testDir, "file2.csv"), "data");
    await writeFile(path.join(testDir, "file1.csv"), "data");

    const files = await listSourceFileNames();
    expect(files).toEqual(["file1.csv", "file2.csv", "file10.csv"]);
  });

  it("should recursively scan subdirectories by default", async () => {
    const subDir = path.join(testDir, "subdir");
    await mkdir(subDir, { recursive: true });
    
    await writeFile(path.join(testDir, "root.csv"), "data");
    await writeFile(path.join(subDir, "nested.csv"), "data");

    const files = await listSourceFileNames();
    expect(files).toHaveLength(2);
    expect(files).toContain("root.csv");
    expect(files).toContain("subdir/nested.csv");
  });

  it("should not scan subdirectories when recursive is false", async () => {
    const subDir = path.join(testDir, "subdir");
    await mkdir(subDir, { recursive: true });
    
    await writeFile(path.join(testDir, "root.csv"), "data");
    await writeFile(path.join(subDir, "nested.csv"), "data");

    const files = await listSourceFileNames({ recursive: false });
    expect(files).toHaveLength(1);
    expect(files).toContain("root.csv");
  });

  it("should ignore non-CSV files", async () => {
    await writeFile(path.join(testDir, "data.csv"), "data");
    await writeFile(path.join(testDir, "readme.txt"), "text");
    await writeFile(path.join(testDir, "data.json"), "{}");

    const files = await listSourceFileNames();
    expect(files).toHaveLength(1);
    expect(files).toContain("data.csv");
  });

  it("should handle .CSV extension (case insensitive)", async () => {
    await writeFile(path.join(testDir, "DATA.CSV"), "data");

    const files = await listSourceFileNames();
    expect(files).toHaveLength(1);
    expect(files[0].toLowerCase()).toContain(".csv");
  });
});

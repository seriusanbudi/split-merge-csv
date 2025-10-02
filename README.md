# CSV Tool

A TypeScript utility to merge and split CSV files with an interactive CLI interface.

## Features

### Merge
- 🔄 **Recursive Directory Scanning** - Automatically discovers all CSV files in subdirectories
- 🔢 **Natural Sorting** - Files are processed in numeric-aware order (e.g., `file2.csv` before `file10.csv`)
- 📊 **Header Preservation** - Maintains column headers from the first CSV file
- 💾 **Custom Output Filename** - Prompt to specify output file name

### Split
- 📄 **File Selection** - Interactive menu to choose which CSV file to split
- ✂️ **Custom Chunk Size** - Specify how many records per output file
- 📦 **Auto-naming** - Generated files are numbered sequentially
- 📊 **Progress Tracking** - Shows progress for each chunk being written

### General
- 🌐 **UTF-8 BOM Support** - Proper encoding handling for international characters
- ⚡ **Stream-based Processing** - Efficient memory usage for large files
- 🎯 **Beautiful CLI** - Modern interface with @clack/prompts
- ⌨️ **Arrow Key Navigation** - Select options without typing
- 🔄 **Animated Spinners** - Real-time progress indicators
- ✅ **Input Validation** - Real-time validation with helpful error messages
- 🚫 **Graceful Cancellation** - Ctrl+C handling at any prompt

## Project Structure

```
merge-csv/
├── source/          # Place your CSV files here
├── output/          # Output files will be generated here
├── utils/
│   ├── file.ts      # File system utilities
│   └── csv.ts       # CSV read/write functions
├── index.ts         # Main entry point with menu
├── merge.ts         # Merge operation logic
├── split.ts         # Split operation logic
└── .gitignore       # Git ignore rules
```

## Prerequisites

- Node.js (v18 or higher recommended)
- pnpm (v10.12.1 or higher)

## Installation

1. Clone or navigate to the project directory:
```bash
cd merge-csv
```

2. Install dependencies:
```bash
pnpm install
```

## Usage

Run the tool:
```bash
pnpm start
```

You'll see a beautiful interactive menu with arrow-key navigation:
```
┌  🔧 CSV Tool
│
◇  Found 28 CSV file(s)
│
◇  Select an operation
│  ● Merge CSV files  (Combine multiple CSV files into one)
│  ○ Split CSV file   (Split a large CSV into smaller chunks)
│
└
```

### Option 1: Merge CSV Files

1. **Add CSV files** to the `source/` directory (can be in subdirectories)
2. Select **Merge CSV files** from the menu (use arrow keys)
3. Enter desired output filename (or press Enter for default `merged.csv`)
4. The tool will scan, read, and merge all CSV files with animated progress

**Example Output:**
```
◇  Enter output filename
│  merged.csv
│
◇  Found 28 CSV file(s)
│
◇  [1/28] Loaded 10000 record(s) from file_1.csv
◇  [2/28] Loaded 10000 record(s) from file_2.csv
...
│
◇  Summary ──────────────────────╮
│                                │
│  Total records merged: 274177  │
│                                │
├────────────────────────────────╯
│
◇  Successfully written to output/merged.csv
│
└  ✨ Done!
```

### Option 2: Split CSV File

1. **Add a CSV file** to the `source/` directory
2. Select **Split CSV file** from the menu (use arrow keys)
3. Choose which file to split using arrow keys
4. Enter the chunk size (validated in real-time)
5. The tool will split the file with progress indicators

**Example Output:**
```
◇  Select a file to split
│  ● large_file.csv (File 1)
│
◇  Loaded 274177 record(s)
│
◇  Enter chunk size (number of records per file)
│  10000
│
◇  Split Plan ─────────────────────────────────────╮
│                                                  │
│  Will create 28 file(s) with 10000 records each  │
│                                                  │
├──────────────────────────────────────────────────╯
│
◇  [1/28] Written: large_file_1.csv (10000 records)
◇  [2/28] Written: large_file_2.csv (10000 records)
...
│
◇  Complete ──────────────────────────────────────╮
│                                                 │
│  Successfully split into 28 file(s) in output/  │
│                                                 │
├─────────────────────────────────────────────────╯
│
└  ✨ Done!
```

## How It Works

### Merge Operation
1. **File Discovery** - Scans the `source/` directory recursively for all `.csv` files
2. **Natural Sorting** - Sorts files by name using numeric-aware comparison
3. **Reading** - Parses each CSV file with proper header detection and trimming
4. **Merging** - Concatenates all records into a single array
5. **Writing** - Outputs the merged data to the specified output file

### Split Operation
1. **File Selection** - Lists available CSV files and prompts user to choose
2. **Reading** - Loads the entire CSV file into memory
3. **Chunking** - Divides data into chunks based on specified size
4. **Writing** - Creates numbered output files for each chunk
5. **Naming** - Files are named as `{original_name}_1.csv`, `{original_name}_2.csv`, etc.

## Configuration

### Recursive Scanning

By default, the tool scans subdirectories. To disable:

```typescript
const fileNames = await listSourceFileNames({ recursive: false });
```

### CSV Parsing Options

Configured in `utils/csv.ts`:
- `bom: true` - Handles UTF-8 BOM
- `columns: true` - Uses first row as headers
- `skip_empty_lines: true` - Ignores blank lines
- `trim: true` - Removes whitespace from values

## API Reference

### Main Functions

#### `merge()`
Executes the merge operation with interactive prompts.

**Returns:** `Promise<void>`

#### `split()`
Executes the split operation with interactive prompts.

**Returns:** `Promise<void>`

### Utility Functions

#### `listSourceFileNames(options?)`
Lists all CSV files in the source directory.

**Parameters:**
- `options.recursive` (boolean, default: `true`) - Enable recursive directory scanning

**Returns:** `Promise<string[]>` - Array of relative file paths

#### `readCSV(fileName)`
Reads a CSV file from the source directory.

**Parameters:**
- `fileName` (string) - Relative path from source directory

**Returns:** `Promise<Record<string, string>[]>` - Array of records

#### `writeCSV(fileName, data)`
Writes CSV data to the output directory.

**Parameters:**
- `fileName` (string) - Output file name
- `data` (Record<string, string>[]) - Array of records to write

**Returns:** `Promise<void>`

## Testing

The project includes comprehensive unit tests for core utilities.

### Run Tests

```bash
# Run tests in watch mode
pnpm test

# Run tests once
pnpm test:run

# Run tests with UI
pnpm test:ui
```

### Test Coverage

Tests cover:
- **File utilities** - Directory scanning, natural sorting, recursive/non-recursive modes
- **CSV utilities** - Reading, writing, UTF-8 BOM handling, special characters
- **Integration** - Read-write cycles, data preservation

All tests use isolated environments to prevent interference.

## Dependencies

### Production
- **@clack/prompts** (^0.11.0) - Beautiful CLI prompts with modern UX
- **csv-parse** (^6.1.0) - CSV parsing with stream support
- **csv-stringify** (^6.6.0) - CSV generation with stream support
- **tsx** (^4.20.6) - TypeScript execution

### Development
- **vitest** (^3.2.4) - Fast unit test framework
- **@vitest/ui** (^3.2.4) - Visual test UI
- **typescript** (^5.9.3) - TypeScript compiler
- **@types/node** (^24.6.2) - Node.js type definitions

## License

ISC

## Notes

### Merge
- All CSV files must have the same column structure
- The first file's headers determine the output schema
- Files are processed sequentially in natural sort order
- Subdirectories are scanned recursively by default

### Split
- The entire file is loaded into memory before splitting
- Output files maintain the same column structure as the source
- Files are numbered starting from 1
- The last chunk may contain fewer records than specified

### General
- Empty data arrays will throw an error when writing
- All operations use UTF-8 encoding with BOM support
- Output files are always written to the `output/` directory

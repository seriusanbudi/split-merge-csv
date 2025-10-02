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
- 🎯 **Interactive CLI** - User-friendly prompts and progress indicators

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

You'll see an interactive menu:
```
🔧 CSV Tool - Select an operation:

  1. Merge CSV files
  2. Split CSV file

📋 Enter your choice:
```

### Option 1: Merge CSV Files

1. **Add CSV files** to the `source/` directory (can be in subdirectories)
2. Select option `1` from the menu
3. Enter desired output filename (or press Enter for default `merged.csv`)
4. The tool will scan, read, and merge all CSV files

**Example Output:**
```
💾 Enter output filename (default: merged.csv): holders

🔍 Scanning source directory for CSV files...
📁 Found 28 CSV file(s)

📄 [1/28] Reading: file_1.csv
   ✓ Loaded 10000 record(s)
...
📊 Total records merged: 274177
💾 Writing merged data to output/holders.csv...
✅ Successfully written to output/holders.csv
```

### Option 2: Split CSV File

1. **Add a CSV file** to the `source/` directory
2. Select option `2` from the menu
3. Choose which file to split from the list
4. Enter the chunk size (number of records per file)
5. The tool will split the file into multiple smaller files

**Example Output:**
```
🔍 Scanning source directory for CSV files...
📁 Found 1 CSV file(s):

  1. large_file.csv

📄 Enter file number to process: 1

✅ Selected: large_file.csv

📖 Reading CSV file...
📊 Total records: 274177

✂️  Enter chunk size (number of records per file): 10000

📦 Will create 28 file(s) with 10000 records each

📄 [1/28] Writing: large_file_1.csv (10000 records)
...
✅ Successfully split into 28 file(s) in output/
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

## Dependencies

- **csv-parse** (^6.1.0) - CSV parsing with stream support
- **csv-stringify** (^6.6.0) - CSV generation with stream support
- **tsx** (^4.20.6) - TypeScript execution
- **typescript** (^5.9.3) - TypeScript compiler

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

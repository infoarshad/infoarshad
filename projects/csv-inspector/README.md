# CSV Inspector — offline data-quality audit

Before sharing or importing a spreadsheet export, find rows with missing values, unexpected widths and duplicate identifiers. This command-line tool scans UTF-8 CSV files locally and writes a concise diagnostic report without copying field values.

## Quick start

Requires Python 3.10+ with the standard library only.

```sh
python csv_inspector.py data.csv --key id
python csv_inspector.py data.csv --key id --output report.json
python csv_inspector.py data.csv --key id --output issues.csv --format csv
python csv_inspector.py data.csv --delimiter ';'
```

The key is optional. Non-empty key values are compared exactly after trimming whitespace and are case-sensitive. Blank keys are flagged separately. Malformed-width rows are reported and excluded from key and missing-value checks.

For example:

```csv
id,name,city
1,Asha,Delhi
1,,Mumbai
2,Ravi
```

Expected findings: one duplicate key, one missing value, and one malformed-width row. Duplicate-key reports contain the current and first occurrence's physical line number. Quoted multiline cells are supported. A parser syntax error stops scanning, reports its line and sets `complete: false`.

JSON contains summary, column names, counts of missing values by column and detailed issues; CSV contains the issue list. Existing report files are never overwritten, even if the output path equals the input. CSV issue column names beginning with common spreadsheet formula prefixes are neutralized.

Exit codes: **0** no issues; **2** issues found (including incomplete audit from CSV syntax error); **1** fatal data/file error.

## Limitations

The inspector does not edit the source file, perform fuzzy deduplication, infer data types, or validate domain-specific values. Unique non-empty header names are required after trimming. UTF-8 and UTF-8 with BOM are supported. Large inputs can use substantial memory when storing unique key values or numerous reported issues. Reports retain header names and row numbers, so review them before sharing. The program has no network calls or telemetry.

## Tests

```sh
python -m unittest -v
```

12 automated tests passed in Python 3.12 on Linux, including clean and flagged CLI exit codes, duplicate keys, multiline cells, malformed widths, strict parser failure, BOM/semicolon input, JSON and CSV reports, spreadsheet injection protection and input preservation.

## Development

Built as an AI-assisted portfolio project for [Arshad (@infoarshad)](https://github.com/infoarshad). Source is available under the MIT license.

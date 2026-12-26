#!/usr/bin/env python3
"""Offline CSV quality audit; reports row numbers, not raw field values."""
import argparse
import csv
import json
from pathlib import Path
import sys

def inspect(path, key=None, delimiter=","):
    issues = []
    summary = {"rows": 0, "valid_width": 0, "malformed_rows": 0,
               "rows_with_missing_values": 0, "duplicate_keys": 0,
               "missing_keys": 0, "complete": True}
    def issue(kind, row, column="", first_row=None):
        record = {"kind": kind, "row": row, "column": column, "first_row": first_row}
        issues.append(record)
    seen = {}
    with Path(path).open("r", newline="", encoding="utf-8-sig") as file:
        reader = csv.reader(file, delimiter=delimiter, strict=True)
        try:
            header = next(reader)
        except StopIteration:
            raise ValueError("Empty CSV") from None
        except csv.Error as exc:
            raise ValueError("Invalid CSV header syntax") from exc
        header = [name.strip() for name in header]
        if not header or any(not name for name in header) or len(set(header)) != len(header):
            raise ValueError("Header requires unique, non-empty column names")
        if key is not None and key not in header:
            raise ValueError("Requested key column was not found in the header")
        key_index = header.index(key) if key is not None else None
        missing_by_column = dict.fromkeys(header, 0)
        while True:
            start_line = reader.line_num + 1
            try:
                row = next(reader)
            except StopIteration:
                break
            except csv.Error:
                issue("csv_syntax_error", start_line)
                summary["complete"] = False
                break
            summary["rows"] += 1
            if len(row) != len(header):
                summary["malformed_rows"] += 1
                issue("wrong_column_count", start_line)
                continue
            summary["valid_width"] += 1
            empty = False
            for column, value in zip(header, row):
                if not value.strip():
                    empty = True
                    missing_by_column[column] += 1
                    issue("missing_value", start_line, column)
            if empty:
                summary["rows_with_missing_values"] += 1
            if key_index is not None:
                value = row[key_index].strip()
                if not value:
                    summary["missing_keys"] += 1
                    issue("missing_key", start_line, key)
                elif value in seen:
                    summary["duplicate_keys"] += 1
                    issue("duplicate_key", start_line, key, seen[value])
                else:
                    seen[value] = start_line
    return {"summary": summary, "columns": header,
            "missing_by_column": missing_by_column, "issues": issues}

def write_report(report, path, output_format):
    # Exclusive output creation prevents accidental replacement, including input.
    with Path(path).open("x", encoding="utf-8", newline="") as file:
        if output_format == "json":
            json.dump(report, file, indent=2, ensure_ascii=False)
            file.write("\n")
        else:
            writer = csv.DictWriter(file, fieldnames=["kind", "row", "column", "first_row"])
            writer.writeheader()
            for issue in report["issues"]:
                # Prevent spreadsheet interpretation of user-supplied header names.
                row = issue.copy()
                value = row["column"]
                if value and value[0] in "=+-@\t\r\n":
                    row["column"] = "'" + value
                writer.writerow(row)

def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, epilog="Portfolio: @infoarshad | AI-assisted development")
    parser.add_argument("file", type=Path)
    parser.add_argument("--key", help="Column whose non-blank values must be unique")
    parser.add_argument("--delimiter", default=",", help="One character, default comma")
    parser.add_argument("--output", type=Path, help="New report file (never overwritten)")
    parser.add_argument("--format", choices=["json","csv"], default="json")
    args = parser.parse_args(argv)
    if len(args.delimiter) != 1 or args.delimiter in "\r\n":
        parser.error("Delimiter must be one non-newline character")
    try:
        report = inspect(args.file, args.key, args.delimiter)
        if args.output is not None:
            write_report(report, args.output, args.format)
        print(json.dumps(report["summary"], indent=2))
        print(f'{len(report["issues"])} issue(s) found')
        if args.output:
            print(f"Report written: {args.output}")
        return 2 if report["issues"] else 0
    except (ValueError, OSError, UnicodeError, csv.Error) as exc:
        print(f"Unable to inspect CSV: {exc}", file=sys.stderr)
        return 1

if __name__ == "__main__":
    raise SystemExit(main())

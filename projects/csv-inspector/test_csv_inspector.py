import csv
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

import csv_inspector as inspector

class InspectorTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.addCleanup(self.tmp.cleanup)
    def fixture(self, content):
        p = self.root / "data.csv"
        p.write_text(content, encoding="utf-8")
        return p
    def invoke(self, path, *args):
        return subprocess.run([sys.executable, str(Path(inspector.__file__)),
                              str(path), *args], capture_output=True, text=True)
    def test_clean(self):
        r = inspector.inspect(self.fixture("id,name\n1,A\n2,B\n"), "id")
        self.assertEqual(r["summary"]["rows"], 2)
        self.assertFalse(r["issues"])
    def test_duplicate_missing_wrong_width(self):
        r = inspector.inspect(self.fixture("id,name\n1,A\n1,\n, B\n3\n"), "id")
        s = r["summary"]
        self.assertEqual((s["duplicate_keys"], s["missing_keys"], s["malformed_rows"]), (1,1,1))
        self.assertEqual(s["rows_with_missing_values"], 2)
        d = next(i for i in r["issues"] if i["kind"] == "duplicate_key")
        self.assertEqual((d["row"], d["first_row"]), (3,2))
    def test_multiline_record_physical_row(self):
        r = inspector.inspect(self.fixture('id,name\n1,"two\nlines"\n1,B\n'), "id")
        self.assertEqual(r["issues"][0]["row"], 4)
    def test_syntax_error_flag(self):
        r = inspector.inspect(self.fixture('a,b\n1,2\n"a,b\n'))
        self.assertFalse(r["summary"]["complete"])
        self.assertEqual(r["issues"][-1]["kind"], "csv_syntax_error")
    def test_duplicate_header(self):
        with self.assertRaises(ValueError):
            inspector.inspect(self.fixture("a,a\n1,2\n"))
    def test_empty_file(self):
        with self.assertRaises(ValueError):
            inspector.inspect(self.fixture(""))
    def test_unknown_key(self):
        with self.assertRaises(ValueError):
            inspector.inspect(self.fixture("a\n1\n"), "missing")
    def test_bom_semicolon(self):
        r = inspector.inspect(self.fixture("\ufeffid;name\n1;A\n"), "id", ";")
        self.assertEqual(r["columns"], ["id","name"])
        self.assertFalse(r["issues"])
    def test_json_output_cli(self):
        p = self.fixture("id,name\n1,PRIVATE\n1,\n")
        output = self.root / "report.json"
        run = self.invoke(p, "--key", "id", "--output", str(output))
        self.assertEqual(run.returncode, 2)
        s = output.read_text()
        self.assertNotIn("PRIVATE", s)
        self.assertEqual(json.loads(s)["summary"]["duplicate_keys"], 1)
    def test_csv_output_protection(self):
        p = self.fixture("id,=SUM(x)\n1,\n")
        output = self.root / "report.csv"
        r = self.invoke(p, "--output", str(output), "--format", "csv")
        self.assertEqual(r.returncode, 2)
        with output.open(newline="") as f:
            self.assertEqual(next(csv.DictReader(f))["column"], "'=SUM(x)")
    def test_output_collision_no_overwrite(self):
        p = self.fixture("id,name\n1,A\n")
        original = p.read_text()
        run = self.invoke(p, "--output", str(p))
        self.assertEqual(run.returncode, 1)
        self.assertEqual(p.read_text(), original)
    def test_cli_clean_exit(self):
        p = self.fixture("id,name\n1,A\n")
        self.assertEqual(self.invoke(p).returncode, 0)

if __name__ == "__main__":
    unittest.main()

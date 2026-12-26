import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

import organizer

SCRIPT = Path(organizer.__file__)

class OrganizerTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.addCleanup(self.tmp.cleanup)
    def write(self, name, value="test"):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(value)
        return path
    def invoke(self, *args):
        return subprocess.run([sys.executable, str(SCRIPT), str(self.root), *args],
                              capture_output=True, text=True)
    def test_dry_run_no_changes(self):
        self.write("photo.PNG")
        self.write("notes.txt")
        p = self.invoke()
        self.assertEqual(p.returncode, 0)
        self.assertIn("Dry run: 2", p.stdout)
        self.assertEqual(set(x.name for x in self.root.iterdir()), {"photo.PNG", "notes.txt"})
    def test_apply_and_undo_cli(self):
        self.write("photo.PNG", "original")
        self.write("notes.txt")
        self.assertEqual(self.invoke("--apply").returncode, 0)
        self.assertEqual((self.root / "images/photo.PNG").read_text(), "original")
        self.assertTrue((self.root / organizer.MANIFEST).exists())
        self.assertEqual(self.invoke("--undo").returncode, 0)
        self.assertEqual((self.root / "photo.PNG").read_text(), "original")
        self.assertFalse((self.root / organizer.MANIFEST).exists())
    def test_collision_preserved(self):
        self.write("images/a.png", "prior")
        self.write("a.png", "new")
        self.assertEqual(self.invoke("--apply").returncode, 0)
        self.assertEqual((self.root / "images/a.png").read_text(), "prior")
        self.assertEqual((self.root / "images/a (2).png").read_text(), "new")
        self.assertEqual(self.invoke("--undo").returncode, 0)
    def test_hidden_and_nested_skipped(self):
        self.write(".secret")
        self.write("sub/f.txt")
        self.assertEqual(organizer.plan(self.root), [])
    def test_symlink_skipped(self):
        original = self.write("real.txt")
        (self.root / "link.txt").symlink_to(original)
        self.assertEqual([x["source"] for x in organizer.plan(self.root)], ["real.txt"])
    def test_unsafe_category_symlink(self):
        self.write("a.png")
        (self.root / "images").symlink_to(self.root / "elsewhere")
        self.assertNotEqual(self.invoke("--apply").returncode, 0)
        self.assertTrue((self.root / "a.png").exists())
    def test_manifest_conflict_stops(self):
        self.write("a.txt")
        self.write(organizer.MANIFEST, "prior")
        self.assertNotEqual(self.invoke("--apply").returncode, 0)
        self.assertEqual((self.root / organizer.MANIFEST).read_text(), "prior")
        self.assertTrue((self.root / "a.txt").exists())
    def test_undo_conflict_preserved(self):
        self.write("a.txt")
        self.assertEqual(self.invoke("--apply").returncode, 0)
        self.write("a.txt", "new")
        self.assertNotEqual(self.invoke("--undo").returncode, 0)
        self.assertEqual((self.root / "a.txt").read_text(), "new")
        self.assertTrue((self.root / "documents/a.txt").exists())
    def test_tampered_manifest_traversal(self):
        self.write(organizer.MANIFEST, json.dumps({"version":1,"entries":[
            {"source":"../outside","destination":"documents/a.txt","identity":[]}
        ]}))
        self.assertNotEqual(self.invoke("--undo").returncode, 0)
    def test_modified_destination_blocks_undo(self):
        self.write("a.txt")
        self.assertEqual(self.invoke("--apply").returncode, 0)
        self.write("documents/a.txt", "changed")
        self.assertNotEqual(self.invoke("--undo").returncode, 0)

if __name__ == "__main__":
    unittest.main()

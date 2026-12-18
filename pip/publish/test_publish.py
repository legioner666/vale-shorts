import json
import shutil
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path
import publish as p


class QueueTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        self.settings = p.load(p.PIP / "settings.json")
        self.settings.update(approved=True, paused=False, auto_approve_checked=True, order=[])
        self.folder = root / "queue" / "pip-028"
        shutil.copytree(p.PIP / "queue" / "pip-028", self.folder)
        patcher = patch.object(p, "PIP", root)
        patcher.start()
        self.addCleanup(patcher.stop)
        self.meta = p.load(self.folder / "meta.json")
        self.meta["status"] = "checked"
        self.ledger = {}

    def plan(self):
        (self.folder / "meta.json").write_text(json.dumps(self.meta))
        return p.plan(self.settings, self.ledger)

    def test_auto(self):
        key, _, meta, slot = self.plan()[0]
        self.assertEqual(self.ledger[key]["state"], "queued")
        status = p.body_for(meta, key, p.iso(slot))["status"]
        self.assertEqual(status["privacyStatus"], "private")
        self.assertTrue(status["selfDeclaredMadeForKids"])
        self.assertEqual(status["publishAt"], p.iso(slot))
        self.ledger[key] = {"videoId": "existing"}
        self.assertFalse(self.plan())

    def test_switches(self):
        for flag, off in (("auto_approve_checked", False), ("paused", True), ("approved", False)):
            with patch.dict(self.settings, {flag: off}):
                self.assertFalse(self.plan())
        for status in ("test", "hold"):
            self.meta.update(status=status)
            self.assertFalse(self.plan())
        self.assertFalse(self.ledger)

    def test_failure_does_not_block_next(self):
        other = self.folder.with_name("pip-029")
        shutil.copytree(self.folder, other)
        (other / "meta.json").write_text(json.dumps(dict(self.meta, key=other.name)))
        self.meta["checks"] = ["✓ faststart"]
        self.assertEqual([x[0] for x in self.plan()], ["pip-029"])
        self.assertEqual(self.ledger["pip-028"]["state"], "check_failed")

    def test_kids_and_digest(self):
        self.meta["madeForKids"] = False
        self.assertFalse(self.plan())
        self.meta["madeForKids"] = True
        (self.folder / "video.mp4").write_bytes(b"changed")
        self.assertFalse(self.plan())


if __name__ == "__main__":
    unittest.main()

import hashlib
import tempfile
import unittest
from pathlib import Path
from particle_museum_quality_register import register, CHECKS

class RegistrationTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.path = self.root / 'PM-000001' / 'index.html'
        self.path.parent.mkdir()
        self.path.write_bytes(b'<html></html>')
        self.review = dict(id='PM-000001', sha256=hashlib.sha256(self.path.read_bytes()).hexdigest(), approved=True, fps=True, resolution=False, checks=dict.fromkeys(CHECKS, True), evidence='synthetic test fixture')

    def test_empty(self):
        self.assertEqual(register(self.root, []), dict(schemaVersion=1, entries=[]))

    def test_approved(self):
        entry = register(self.root, [self.review])['entries'][0]
        self.assertEqual(entry, dict(id=self.review['id'], sha256=self.review['sha256'], protocol=1, fps=True, resolution=False))

    def test_changed_artwork(self):
        self.path.write_bytes(b'changed')
        with self.assertRaises(ValueError):
            register(self.root, [self.review])

    def test_missing_approval(self):
        with self.assertRaises(ValueError):
            register(self.root, [dict(self.review, approved=False)])

    def test_missing_checks(self):
        with self.assertRaises(ValueError):
            register(self.root, [dict(self.review, checks={})])

    def test_duplicate(self):
        with self.assertRaises(ValueError):
            register(self.root, [self.review, self.review])

    def test_no_capability(self):
        with self.assertRaises(ValueError):
            register(self.root, [dict(self.review, fps=False)])

if __name__ == '__main__':
    unittest.main()

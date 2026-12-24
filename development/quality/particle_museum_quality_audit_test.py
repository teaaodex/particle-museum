import unittest, tempfile, hashlib
from pathlib import Path
from particle_museum_quality_audit import audit
class AuditTest(unittest.TestCase):
    def test_signals_hash_and_no_approval(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'PM-000001'; p.mkdir(); raw=b'''<canvas></canvas><script>c.getContext('2d');requestAnimationFrame(draw)</script>'''; (p/'index.html').write_bytes(raw)
            r=audit(d); e=r['entries'][0]
            self.assertEqual(e['signals'],['canvas2d','raf']); self.assertEqual(e['sha256'],hashlib.sha256(raw).hexdigest()); self.assertEqual(r['approved'],0); self.assertEqual((p/'index.html').read_bytes(),raw); self.assertEqual(len(r['missing']),999)
    def test_unexpected(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'PM-001001'; p.mkdir(); (p/'index.html').write_text('<svg/>'); self.assertEqual(audit(d)['unexpected'],['PM-001001'])
    def test_missing_directory(self):
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(ValueError): audit(Path(d)/'missing')
    def test_empty(self):
        with tempfile.TemporaryDirectory() as d:
            self.assertEqual(len(audit(d)['missing']),1000)
if __name__=='__main__': unittest.main()

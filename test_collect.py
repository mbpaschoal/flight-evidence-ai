import hashlib
import json
import unittest
from unittest.mock import patch
from collect import fetch, verified, NoRedirect, ROOT, MANIFEST


class SourceChecks(unittest.TestCase):
    def test_official_hosts_only(self):
        source = json.loads(MANIFEST.read_text())['vra.csv']
        with patch('collect.build_opener') as opener:
            with self.assertRaises(ValueError):
                fetch('vra.csv', {**source, 'url':'https://example.invalid/'})
            with self.assertRaises(ValueError):
                fetch('vra.csv', {**source, 'bytes':32_000_001})
            opener.assert_not_called()
        with self.assertRaises(ValueError):
            NoRedirect().redirect_request(None, None, 302, '', {}, 'https://example.invalid/')

    def test_truncation_and_change(self):
        src = {'sha256':hashlib.sha256(b'abc').hexdigest(), 'bytes':3}
        for data in (b'ab', b'axx', b'abcd'):
            with self.assertRaises(ValueError):
                verified(data, src)

    def test_manifest_parity(self):
        archive = json.loads((ROOT / 'archive.json').read_bytes())
        self.assertEqual(archive['sources'], json.loads(MANIFEST.read_text()))
        self.assertEqual(sum(w['temp'] is not None for f in archive['flights'] for w in f['weather']), 637)
        self.assertEqual(sum(w['wind'] is not None for f in archive['flights'] for w in f['weather']), 638)

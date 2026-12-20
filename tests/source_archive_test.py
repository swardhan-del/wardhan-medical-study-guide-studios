"""Synthetic files only; no private archive is needed by CI."""
import hashlib
import datetime as dt
import importlib.util
import io
import json
import os
from pathlib import Path
import tempfile
import types
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('archive', Path(__file__).resolve().parents[1] / 'scripts/source-archive.py')
archive = importlib.util.module_from_spec(spec)
spec.loader.exec_module(archive)


class ArchiveTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.base = Path(self.temp.name)
        self.root = self.base / 'source'
        self.subject = self.root / '05_Medical_Physiology'
        self.subject.mkdir(parents=True)
        self.file = self.subject / 'Topic_Revision_2.pdf'
        self.file.write_bytes(b'original synthetic document')
        self.checkout = self.base / 'checkout'
        (self.checkout / 'src/content').mkdir(parents=True)
        (self.checkout / '.git').mkdir()
        (self.checkout / 'src/content/library-lessons.json').write_text(json.dumps({'lessons': [{'id': 'stable', 'source': 'ref'}]}))
        (self.checkout / 'src/content/library-sources.json').write_text(json.dumps({'ref': {'recordId': 'curated'}}))

    def scan(self, previous=None, budget=10**7, **kwargs):
        return archive.inventory(self.root, previous or {}, budget, **kwargs)

    def test_hash_reuse_change_and_source_preservation(self):
        before = self.file.stat()
        first = self.scan()
        self.assertEqual(first['records'][0]['sha256'], hashlib.sha256(self.file.read_bytes()).hexdigest())
        self.assertEqual(first['records'][0]['revisionCandidate'], 'Revision_2')
        with patch.object(archive, 'hash_file', side_effect=AssertionError('unchanged file re-read')):
            second = self.scan(first)
        self.assertEqual(second['records'][0]['hashStatus'], 'cached-metadata-match')
        self.assertEqual(second['hashBytesRead'], 0)
        self.assertEqual(before.st_mtime_ns, self.file.stat().st_mtime_ns)
        self.file.write_bytes(b'a revised synthetic document')
        third = self.scan(second)
        self.assertEqual(third['records'][0]['change'], 'content-changed')
        self.assertNotEqual(first['records'][0]['sha256'], third['records'][0]['sha256'])

    def test_budget_cloud_and_historical_files_never_claim_verified_hashes(self):
        self.assertEqual(self.scan(budget=0)['records'][0]['hashStatus'], 'hash-budget-deferred')
        with patch.object(archive, 'dataless', return_value=True), patch.object(archive, 'hash_file', side_effect=AssertionError('hydration')):
            self.assertEqual(self.scan()['records'][0]['hashStatus'], 'cloud-only-not-read')
        self.assertTrue(archive.dataless(types.SimpleNamespace(st_flags=0x40000000)))
        old = self.subject / '90_Archive'
        old.mkdir()
        (old / 'original.pdf').write_bytes(b'history')
        self.assertEqual(next(r for r in self.scan()['records'] if r['historical'])['hashStatus'], 'historical-not-read')

    def test_deferred_change_keeps_prior_fingerprint_for_later_comparison(self):
        first = self.scan()
        self.file.write_bytes(b'changed source')
        deferred = self.scan(first, budget=0)
        self.assertIsNone(deferred['records'][0]['sha256'])
        self.assertEqual(self.scan(deferred)['records'][0]['change'], 'content-changed')

    def test_curated_editions_get_the_hash_budget_before_unselected_files(self):
        priority = self.subject / 'z_curated.pdf'
        priority.write_bytes(b'edition')
        result = self.scan(budget=len(b'edition'), priority_paths={str(priority.relative_to(self.root))})
        self.assertEqual(next(r for r in result['records'] if r['path'].endswith('z_curated.pdf'))['hashStatus'], 'verified-current-bytes')
        self.assertEqual(next(r for r in result['records'] if r['path'].endswith('Revision_2.pdf'))['hashStatus'], 'hash-budget-deferred')

    def test_quality_report_cache_expires_when_review_deadlines_advance(self):
        first = archive.report_fingerprint(self.checkout)
        now = dt.datetime.now(dt.timezone.utc)
        class Tomorrow(dt.datetime):
            @classmethod
            def now(cls, tz=None):
                return now + dt.timedelta(days=1)
        with patch.object(archive.dt, 'datetime', Tomorrow):
            self.assertNotEqual(first, archive.report_fingerprint(self.checkout))

    def test_symlinks_admin_and_code_are_excluded(self):
        (self.subject / 'escape.pdf').symlink_to(self.file)
        (self.subject / 'linked-directory').symlink_to(self.base, target_is_directory=True)
        (self.root / '00_Admin').mkdir()
        (self.root / '00_Admin/private-record.pdf').write_bytes(b'private')
        (self.subject / 'node_modules').mkdir()
        (self.subject / 'node_modules/code.json').write_text('{}')
        self.assertEqual(len(self.scan()['records']), 1)

    def test_output_guards_follow_symlinks_and_reject_other_checkouts(self):
        alias = self.base / 'alias'
        alias.symlink_to(self.root, target_is_directory=True)
        for path in [self.root / 'out', self.checkout / 'out', alias / 'out']:
            with self.assertRaises(ValueError):
                archive.private_destination(path, self.root, self.checkout)
        other = self.base / 'other'
        (other / '.git').mkdir(parents=True)
        with self.assertRaises(ValueError):
            archive.private_destination(other / 'out', self.root, self.checkout)

    def test_writer_lock_rejects_overlap_and_releases(self):
        state = self.base / 'state'
        with archive.writer_lock(state):
            with self.assertRaises(RuntimeError):
                with archive.writer_lock(state):
                    pass
        with archive.writer_lock(state):
            archive.atomic_json(state / 'saved.json', {'ok': True})
        self.assertEqual((state / 'saved.json').stat().st_mode & 0o777, 0o600)

    def test_changed_during_hash_never_returns_a_fingerprint(self):
        before = self.file.stat()
        self.file.write_bytes(b'changed')
        with self.assertRaises(ValueError):
            archive.hash_file(self.file, before)

    def test_remote_deletion_and_public_rights_are_never_inferred(self):
        first = self.scan()
        self.file.unlink()
        self.assertIn('remote-deletion-unverified', self.scan(first)['notObserved'][0]['status'])
        self.file.write_bytes(b'edition')
        snap = self.scan()
        curated = {'curated': {'original_dropbox_path': '/study guide/05_Medical_Physiology/Topic_Revision_2.pdf',
                               'source_sha256': snap['records'][0]['sha256'], 'curation_status': 'APPROVED_PRIVATE_SITE'}}
        link = archive.crosswalk(snap, curated, self.checkout)['records'][0]
        self.assertEqual(link['lessonIds'], ['stable'])
        self.assertEqual(link['editionStatus'], 'hash-matches-recorded-edition')
        self.assertEqual(link['publication'], 'private-approval-is-not-public-permission')
        curated['curated']['source_sha256'] = '0' * 64
        self.assertEqual(archive.crosswalk(snap, curated, self.checkout)['records'][0]['editionStatus'], 'hash-mismatch-hold')

    def test_provider_revision_invalidates_cache_and_hash_algorithms_are_distinct(self):
        first = self.scan()
        next_scan = self.scan(first, provider={first['records'][0]['path']: {'rev': 'new'}})
        self.assertEqual(next_scan['records'][0]['hashStatus'], 'verified-current-bytes')
        self.assertNotEqual(next_scan['records'][0]['sha256'], next_scan['records'][0]['dropboxContentHash'])
        data = b'x' * (4 * 1024 * 1024) + b'y'
        self.file.write_bytes(data)
        expected = hashlib.sha256(hashlib.sha256(data[:4*1024*1024]).digest() + hashlib.sha256(b'y').digest()).hexdigest()
        self.assertEqual(archive.hash_file(self.file, self.file.stat())[1], expected)

    def curation(self, snapshot):
        return {'curated': {'original_dropbox_path': '/study guide/' + str(self.file.relative_to(self.root)),
                            'source_sha256': snapshot['records'][0]['sha256'],
                            'curation_status': 'APPROVED_PRIVATE_SITE'}}

    def test_provider_mismatch_blocks_a_locally_matching_curated_edition(self):
        first = self.scan()
        relative = first['records'][0]['path']
        matching = self.scan(first, provider={relative: {'content_hash': first['records'][0]['dropboxContentHash']}})
        self.assertEqual(matching['records'][0]['providerHashStatus'], 'matches-supplied-provider-hash')
        self.assertEqual(archive.crosswalk(matching, self.curation(first), self.checkout)['reviewQueue'], [])
        mismatching = self.scan(matching, provider={relative: {'content_hash': '0' * 64}})
        self.assertEqual(mismatching['summary']['providerHashStatus'], {'provider-hash-mismatch': 1})
        result = archive.crosswalk(mismatching, self.curation(first), self.checkout)
        self.assertEqual(result['records'][0]['editionStatus'], 'provider-hash-mismatch-hold')
        self.assertEqual(result['reviewQueue'][0]['reasons'], ['provider-hash-mismatch'])
        self.assertEqual(result['reviewQueue'][0]['lessonIds'], ['stable'])
        self.assertEqual(result['summary']['sourceReviewsRequired'], 1)
        with patch.object(archive, 'hash_file', side_effect=AssertionError('unchanged file re-read')):
            cached = self.scan(mismatching, provider={relative: {'content_hash': '0' * 64}})
        self.assertEqual(archive.crosswalk(cached, self.curation(first), self.checkout)['records'][0]['editionStatus'],
                         'provider-hash-mismatch-hold')

    def test_provider_hash_without_local_bytes_is_an_investigation(self):
        first = self.scan()
        relative = first['records'][0]['path']
        with patch.object(archive, 'dataless', return_value=True), patch.object(archive, 'hash_file', side_effect=AssertionError('hydration')):
            pending = self.scan(provider={relative: {'content_hash': '0' * 64}})
        result = archive.crosswalk(pending, self.curation(first), self.checkout)
        self.assertEqual(result['records'][0]['providerHashStatus'], 'local-bytes-unverified')
        self.assertEqual(result['reviewQueue'][0]['disposition'], 'investigation-required')
        self.assertEqual(result['summary']['sourceReviewsRequired'], 0)
        self.assertEqual(result['summary']['investigationsRequired'], 1)

    def test_provider_hash_export_rejects_malformed_values(self):
        export = self.base / 'provider.json'
        for value in ['', 'not-a-hash', 123, '0' * 63]:
            export.write_text(json.dumps({'records': [{'path': str(self.file.relative_to(self.root)), 'content_hash': value}]}))
            with self.assertRaises(ValueError):
                archive.provider_records(export)
        export.write_text(json.dumps({'records': [{'path': str(self.file.relative_to(self.root)), 'rev': 'revision'}]}))
        self.assertEqual(len(archive.provider_records(export)), 1)

    def test_changed_source_reports_exact_linked_lessons_without_mutating_sources(self):
        first = self.scan()
        curated = self.curation(first)
        self.file.write_bytes(b'changed source edition')
        changed = self.scan(first)
        result = archive.crosswalk(changed, curated, self.checkout)
        self.assertEqual(result['reviewQueue'][0]['reasons'], ['recorded-edition-mismatch', 'source-content-changed'])
        self.assertEqual(result['reviewQueue'][0]['lessonIds'], ['stable'])
        self.assertEqual(result['records'][0]['sourceObservation'], 'verified-current-bytes')
        self.assertEqual(self.file.read_bytes(), b'changed source edition')
        # An updated curation hash does not erase the observed source-change trigger.
        curated['curated']['source_sha256'] = changed['records'][0]['sha256']
        updated = archive.crosswalk(changed, curated, self.checkout)
        self.assertEqual(updated['reviewQueue'][0]['reasons'], ['source-content-changed'])
        self.assertEqual(updated['records'][0]['editionStatus'], 'hash-matches-recorded-edition')

    def test_unchanged_cached_edition_and_metadata_changes_have_distinct_evidence(self):
        first = self.scan()
        unchanged = self.scan(first)
        result = archive.crosswalk(unchanged, self.curation(first), self.checkout)
        self.assertEqual(result['reviewQueue'], [])
        self.assertEqual(result['records'][0]['sourceObservation'], 'cached-metadata-match')
        os.utime(self.file, ns=(self.file.stat().st_atime_ns, self.file.stat().st_mtime_ns + 1000000))
        deferred = self.scan(unchanged, budget=0)
        pending = archive.crosswalk(deferred, self.curation(first), self.checkout)
        self.assertEqual(pending['reviewQueue'][0]['reasons'], ['current-bytes-unverified'])
        self.assertEqual(pending['reviewQueue'][0]['disposition'], 'investigation-required')

    def test_missing_and_unmapped_sources_are_not_verified_curriculum_gaps(self):
        first = self.scan()
        curated = self.curation(first)
        curated['similar-title'] = dict(curated['curated'])
        self.file.unlink()
        result = archive.crosswalk(self.scan(first), curated, self.checkout)
        self.assertEqual(result['records'][0]['sourceObservation'], 'not-observed-locally')
        self.assertEqual(result['summary']['sourceReviewsRequired'], 0)
        self.assertEqual(result['summary']['investigationsRequired'], 2)
        unmapped = next(r for r in result['reviewQueue'] if r['curationId'] == 'similar-title')
        self.assertEqual(unmapped['lessonIds'], [])
        self.assertIn('mapping-investigation-required', unmapped['reasons'])
        self.assertTrue(all(r['publication'] == 'private-approval-is-not-public-permission' for r in result['records']))

    def test_cli_writes_private_review_queue_and_preserves_lesson_records(self):
        first = self.scan()
        curated = {'record_id': 'curated', **self.curation(first)['curated']}
        models = self.root / '08_WEB_LIBRARY_CURATION/06_CONTENT_MODELS'
        models.mkdir(parents=True)
        for name in ['guides.json', 'volumes.json', 'visual_assets.json']:
            (models / name).write_text(json.dumps({'records': [curated] if name == 'guides.json' else []}))
        approved = self.root / '08_WEB_LIBRARY_CURATION/03_APPROVED_PRIVATE_SITE'
        approved.mkdir()
        (approved / 'APPROVED_PRIVATE_SITE_MANIFEST.json').write_text('{"records": []}')
        lesson_path = self.checkout / 'src/content/library-lessons.json'
        original_lessons = lesson_path.read_bytes()
        self.file.write_bytes(b'a different edition')
        state = self.base / 'private-state'
        output = io.StringIO()
        with archive.contextlib.redirect_stdout(output):
            status = archive.main([str(self.root), str(state), '--checkout', str(self.checkout)])
        self.assertEqual(status, 0)
        summary = json.loads(output.getvalue())
        self.assertEqual(summary['sourceReview']['sourceReviewsRequired'], 1)
        saved = Path(summary['run']) / 'crosswalk.json'
        self.assertEqual(json.loads(saved.read_text())['reviewQueue'][0]['lessonIds'], ['stable'])
        self.assertEqual(saved.stat().st_mode & 0o777, 0o600)
        self.assertEqual(lesson_path.read_bytes(), original_lessons)
        self.assertEqual(self.file.read_bytes(), b'a different edition')


if __name__ == '__main__':
    unittest.main()

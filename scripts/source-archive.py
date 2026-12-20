"""Read-only census. Private snapshots are never content imports or release grants."""
import argparse
import collections
import contextlib
import datetime as dt
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
import tempfile

SOURCE_ROOTS = {
    '01_Macroscopic_Anatomy_Embryology': ['anatomy', 'embryology'],
    '02_Microscopic_Anatomy_Histology': ['histology', 'embryology'],
    '03_Molecular_Cell_Biology': ['cell-biology'], '04_Biochemistry': ['biochemistry'],
    '05_Medical_Physiology': ['physiology'], '06_Genetics_Immunology': ['genetics', 'immunology'],
    'Biostatistics': ['biostatistics'], '10_Biophysics': ['biophysics'],
    'Medical_Chemistry': ['medical-chemistry'], 'Microbiology': ['microbiology'],
    'Pathology': ['pathology'], 'Pathophysiology': ['pathophysiology'],
    'Pharmacology': ['pharmacology'], '09_Clinical_Reference': ['clinical-medicine'],
}
EXTENSIONS = {'.doc', '.docx', '.pdf', '.ppt', '.pptx', '.xlsx', '.xls', '.csv',
              '.png', '.jpg', '.jpeg', '.svg', '.webp', '.heic', '.tif', '.tiff',
              '.mp4', '.mov', '.html', '.md', '.txt', '.json'}
SKIP = {'node_modules', 'tmp', 'output', 'test-results', 'playwright-report', '__pycache__'}
HISTORICAL = re.compile(r'archive|older|duplicate|quarantine|previous|recovered|conflict', re.I)
REVISION = re.compile(r'(?:revision|rev|version|ver|[rv])[_ .-]*(\d+)', re.I)


def inside(path, parent):
    return path == parent or parent in path.parents


def private_destination(path, archive, checkout):
    path = Path(path).expanduser().resolve()
    archive, checkout = Path(archive).resolve(), Path(checkout).resolve()
    if inside(path, archive) or inside(path, checkout):
        raise ValueError('Private output must be outside both the source archive and checkout')
    for ancestor in [path, *path.parents]:
        if (ancestor / '.git').exists() or ancestor.name in {'Dropbox', 'public'}:
            raise ValueError('Private output cannot be in a repository or Dropbox')
    return path


def atomic_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    fd, temp = tempfile.mkstemp(prefix='.pending-', dir=path.parent)
    try:
        with os.fdopen(fd, 'w') as stream:
            json.dump(data, stream, ensure_ascii=False, indent=2)
            stream.write('\n')
            stream.flush()
            os.fsync(stream.fileno())
        os.chmod(temp, 0o600)
        os.replace(temp, path)
    finally:
        if os.path.exists(temp):
            os.unlink(temp)


@contextlib.contextmanager
def writer_lock(directory):
    directory.mkdir(parents=True, exist_ok=True, mode=0o700)
    with (directory / '.pipeline.lock').open('a') as stream:
        os.chmod(directory / '.pipeline.lock', 0o600)
        try:
            fcntl.flock(stream, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError as error:
            raise RuntimeError('Another archive pipeline owns this state directory') from error
        try:
            yield
        finally:
            fcntl.flock(stream, fcntl.LOCK_UN)


def signature(info):
    return [info.st_size, info.st_mtime_ns, info.st_ctime_ns, info.st_ino, info.st_dev]


def dataless(info):
    return bool(getattr(info, 'st_flags', 0) & 0x40000000)  # macOS UF_DATALESS


def hash_file(path, expected):
    sha, dropbox, block = hashlib.sha256(), hashlib.sha256(), bytearray()
    fd = os.open(path, os.O_RDONLY | getattr(os, 'O_NOFOLLOW', 0) | getattr(os, 'O_NONBLOCK', 0))
    with os.fdopen(fd, 'rb') as stream:
        before = os.fstat(stream.fileno())
        if not stat.S_ISREG(before.st_mode) or signature(before) != signature(expected) or dataless(before):
            raise ValueError('File changed or is unavailable before hashing')
        while chunk := stream.read(1024 * 1024):
            sha.update(chunk)
            block.extend(chunk)
            if len(block) == 4 * 1024 * 1024:
                dropbox.update(hashlib.sha256(block).digest())
                block.clear()
        if block:
            dropbox.update(hashlib.sha256(block).digest())
        if signature(os.fstat(stream.fileno())) != signature(before) or signature(path.lstat()) != signature(before):
            raise ValueError('File changed while hashing')
    return sha.hexdigest(), dropbox.hexdigest()


def load_curation(root):
    records, errors = {}, []
    models = root / '08_WEB_LIBRARY_CURATION/06_CONTENT_MODELS'
    paths = [models / name for name in ['guides.json', 'volumes.json', 'visual_assets.json']]
    paths.append(root / '08_WEB_LIBRARY_CURATION/03_APPROVED_PRIVATE_SITE/APPROVED_PRIVATE_SITE_MANIFEST.json')
    for path in paths:
        try:
            if path.is_symlink() or dataless(path.lstat()):
                raise ValueError('Curation record unavailable locally')
            data = json.loads(path.read_text())
            for row in data.get('records', []) + data.get('presentations', []):
                key = row.get('record_id')
                if key:
                    if key in records and any(records[key].get(k) != row.get(k) for k in
                                              ['source_sha256', 'curation_status', 'original_dropbox_path']):
                        raise ValueError('Conflicting curation editions for ' + key)
                    records[key] = row
        except (OSError, ValueError) as error:
            errors.append({'path': str(path.relative_to(root)), 'error': str(error)})
    return records, errors


def provider_records(path):
    if not path:
        return {}
    result = {}
    for row in json.loads(Path(path).read_text())['records']:
        relative = Path(row['path'])
        if relative.is_absolute() or '..' in relative.parts or str(relative) in result:
            raise ValueError('Provider paths must be unique archive-relative paths')
        if 'content_hash' in row and (not isinstance(row['content_hash'], str) or
                                      not re.fullmatch(r'[0-9a-f]{64}', row['content_hash'])):
            raise ValueError('Provider content_hash must be a lowercase Dropbox content hash')
        result[str(relative)] = {k: row[k] for k in ['id', 'rev', 'content_hash', 'server_modified', 'client_modified'] if k in row}
    return result


def provider_hash_status(row):
    expected = row.get('provider', {}).get('content_hash')
    if not expected:
        return 'not-supplied'
    if not row.get('dropboxContentHash'):
        return 'local-bytes-unverified'
    return 'matches-supplied-provider-hash' if row['dropboxContentHash'] == expected else 'provider-hash-mismatch'


def inventory(root, previous, budget, metadata_only=False, rehash=False, provider=None, priority_paths=None):
    old_rows = {r['path']: r for r in previous.get('records', [])}
    rows, errors, incomplete, found = [], [], set(), []
    provider, spent = provider or {}, 0
    priority_hashes = {}
    # Reserve the bounded read budget for controlling curated editions before other resident files.
    for relative in sorted(priority_paths or []):
        path = root / relative
        if metadata_only or Path(relative).is_absolute() or '..' in Path(relative).parts:
            continue
        try:
            info, old = path.lstat(), old_rows.get(relative, {})
            if not stat.S_ISREG(info.st_mode) or dataless(info) or any(p.is_symlink() for p in [path, *path.parents] if inside(p, root)):
                continue
            if not rehash and old.get('sha256') and signature(info) == old.get('signature') and provider.get(relative, {}) == old.get('provider', {}):
                continue
            if spent + info.st_size > budget:
                continue
            spent += info.st_size
            priority_hashes[relative] = (*hash_file(path, info), signature(info))
        except FileNotFoundError:
            pass  # The later crosswalk records unobserved editions without inferring deletion.
        except (OSError, ValueError) as error:
            errors.append({'path': relative, 'error': str(error)})
    for folder, subjects in SOURCE_ROOTS.items():
        start = root / folder
        if not start.exists():
            continue
        found.append(folder)
        if start.is_symlink():
            incomplete.add(folder)
            errors.append({'path': folder, 'error': 'Symlink source root excluded'})
            continue
        def walk_error(error):
            rel = str(Path(error.filename).relative_to(root))
            incomplete.add(rel)
            errors.append({'path': rel, 'error': str(error)})
        for base, directories, files in os.walk(start, onerror=walk_error, followlinks=False):
            directories[:] = sorted(d for d in directories if not d.startswith('.') and d not in SKIP
                                     and not (Path(base) / d).is_symlink())
            for name in sorted(files):
                path = Path(base) / name
                if name.startswith(('.', '~$')) or path.suffix.lower() not in EXTENSIONS:
                    continue
                relative = str(path.relative_to(root))
                try:
                    info = path.lstat()
                    if not stat.S_ISREG(info.st_mode):
                        continue
                    historic, old, revision = bool(HISTORICAL.search(relative)), old_rows.get(relative, {}), REVISION.search(name)
                    row = {'id': hashlib.sha256(relative.encode()).hexdigest()[:24], 'path': relative,
                           'subjects': subjects, 'classification': 'inferred-folder-only', 'topicCandidate': path.parent.name,
                           'revisionCandidate': revision.group(0) if revision else None, 'bytes': info.st_size,
                           'mtimeNs': info.st_mtime_ns, 'signature': signature(info), 'historical': historic,
                           'role': 'visual' if path.suffix.lower() in {'.png', '.jpg', '.jpeg', '.svg', '.webp', '.heic', '.tif', '.tiff', '.mp4', '.mov'} else 'document-or-reference',
                           'provider': provider.get(relative, {}), 'sha256': None, 'dropboxContentHash': None,
                           'lastVerifiedSha256': old.get('sha256') or old.get('lastVerifiedSha256'),
                           'publication': 'not-authorized-by-inventory', 'contentReview': 'not-read'}
                    priority = priority_hashes.get(relative)
                    if priority and priority[2] == row['signature']:
                        row.update(sha256=priority[0], dropboxContentHash=priority[1], hashStatus='verified-current-bytes')
                    elif not rehash and old.get('sha256') and row['signature'] == old.get('signature') and row['provider'] == old.get('provider', {}):
                        row.update(sha256=old['sha256'], dropboxContentHash=old.get('dropboxContentHash'), hashStatus='cached-metadata-match')
                    elif metadata_only:
                        row['hashStatus'] = 'metadata-only'
                    elif dataless(info):
                        row['hashStatus'] = 'cloud-only-not-read'
                    elif historic:
                        row['hashStatus'] = 'historical-not-read'
                    elif spent + info.st_size > budget:
                        row['hashStatus'] = 'hash-budget-deferred'
                    else:
                        spent += info.st_size
                        try:
                            row['sha256'], row['dropboxContentHash'] = hash_file(path, info)
                            row['hashStatus'] = 'verified-current-bytes'
                        except (OSError, ValueError) as error:
                            row['hashStatus'] = 'unavailable-or-changing'
                            errors.append({'path': relative, 'error': str(error)})
                    prior_hash = old.get('sha256') or old.get('lastVerifiedSha256')
                    row['change'] = ('new' if not old else 'content-changed' if row['sha256'] and prior_hash and row['sha256'] != prior_hash else
                                     'byte-identical' if row['sha256'] and row['sha256'] == prior_hash else 'first-byte-verification' if row['sha256'] else 'metadata-changed-unverified' if
                                     row['signature'] != old.get('signature') or row['provider'] != old.get('provider', {}) else 'unchanged-metadata-unverified')
                    row['providerHashStatus'] = provider_hash_status(row)
                    rows.append(row)
                except OSError as error:
                    incomplete.add(relative)
                    errors.append({'path': relative, 'error': str(error)})
    seen, hashes = {r['path'] for r in rows}, collections.defaultdict(list)
    for row in rows:
        if row['sha256']:
            hashes[row['sha256']].append(row['id'])
    return {'version': 2, 'generatedAt': dt.datetime.now(dt.timezone.utc).isoformat(),
            'scope': 'Local synchronized archive; unobserved remote files and inferred topics remain unverified.',
            'archiveRoot': str(root), 'rootsFound': found, 'rootsNotFound': sorted(set(SOURCE_ROOTS) - set(found)),
            'records': rows, 'notObserved': [{'path': p, 'status': 'not-observed-locally-remote-deletion-unverified'} for p in old_rows if p not in seen],
            'errors': errors, 'incompletePaths': sorted(incomplete), 'hashBytesRead': spent,
            'sameByteGroups': [ids for ids in hashes.values() if len(ids) > 1],
            'summary': {'files': len(rows), 'hashStatus': dict(collections.Counter(r['hashStatus'] for r in rows)),
                        'providerHashStatus': dict(collections.Counter(r['providerHashStatus'] for r in rows)),
                        'changes': dict(collections.Counter(r['change'] for r in rows))}}


def crosswalk(snapshot, curation, checkout):
    lessons = json.loads((checkout / 'src/content/library-lessons.json').read_text())['lessons']
    sources = json.loads((checkout / 'src/content/library-sources.json').read_text())
    by_id = collections.defaultdict(list)
    for lesson in lessons:
        by_id[sources.get(lesson.get('source'), {}).get('recordId')].append(lesson['id'])
    scanned, rows = {r['path']: r for r in snapshot['records']}, []
    for key, record in sorted(curation.items()):
        source_path = record.get('original_dropbox_path', '')
        actual = scanned.get(source_path.removeprefix('/study guide/'))
        declared = record.get('source_sha256')
        verified = bool(actual and actual.get('sha256') and actual['sha256'] == declared)
        links = by_id.get(key, [])
        provider_status = provider_hash_status(actual or {})
        edition_mismatch = bool(actual and actual.get('sha256') and declared and not verified)
        reasons = []
        if provider_status == 'provider-hash-mismatch':
            reasons.append('provider-hash-mismatch')
        if edition_mismatch:
            reasons.append('recorded-edition-mismatch')
        if actual and actual.get('change') == 'content-changed':
            reasons.append('source-content-changed')
        source_review = bool(reasons)
        if not verified and not edition_mismatch:
            reasons.append('current-bytes-unverified')
        if not links:
            reasons.append('mapping-investigation-required')
        rows.append({'curationId': key, 'sourcePath': source_path, 'declaredSha256': declared,
                     'currentSha256': actual.get('sha256') if actual else None,
                     'editionStatus': 'provider-hash-mismatch-hold' if provider_status == 'provider-hash-mismatch' else
                                      'hash-matches-recorded-edition' if verified else 'hash-mismatch-hold' if edition_mismatch else 'current-bytes-unverified',
                     'sourceObservation': actual.get('hashStatus') if actual else 'not-observed-locally',
                     'sourceChange': actual.get('change') if actual else None, 'providerHashStatus': provider_status,
                     'reviewDisposition': 'source-review-required' if source_review else 'investigation-required' if reasons else 'no-new-source-trigger',
                     'reviewReasons': reasons,
                     'privateCurationStatus': record.get('curation_status'), 'rightsPrivacyStatus': record.get('rights_privacy_status'),
                     'lessonIds': links, 'mappingBasis': 'exact-record-id' if links else 'unmapped-needs-editorial-reconciliation',
                     'publication': 'private-approval-is-not-public-permission'})
    return {'version': 2, 'generatedAt': snapshot.get('generatedAt'), 'records': rows,
            'reviewQueue': [{'curationId': r['curationId'], 'lessonIds': r['lessonIds'],
                             'disposition': r['reviewDisposition'], 'reasons': r['reviewReasons']}
                            for r in rows if r['reviewReasons']],
            'summary': {'curatedRecords': len(rows),
                        'sourceReviewsRequired': sum(r['reviewDisposition'] == 'source-review-required' for r in rows),
                        'investigationsRequired': sum(r['reviewDisposition'] == 'investigation-required' for r in rows)},
            'unmatchedPublicSources': sorted(k for k, s in sources.items() if s.get('recordId') not in curation),
            'limitation': 'Snapshot triggers only; an empty queue does not clear prior editorial holds. Record identity links provenance, not curriculum gaps, rights or approval. Provider matches refer only to supplied metadata, not current remote completeness. No title-only matches promoted.'}


def report_fingerprint(checkout):
    digest = hashlib.sha256()
    # Existing quality checks use today's date for review deadlines/evidence.
    digest.update(dt.datetime.now(dt.timezone.utc).date().isoformat().encode())
    for folder in ['src/content', 'src/lib', 'scripts']:
        for path in sorted((checkout / folder).rglob('*')):
            if path.is_file() and not path.is_symlink() and path.suffix in {'.json', '.ts', '.mjs', '.py'}:
                digest.update(str(path.relative_to(checkout)).encode())
                digest.update(hashlib.sha256(path.read_bytes()).digest())
    return digest.hexdigest()


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive_root')
    parser.add_argument('private_output', help='External private directory, or legacy .json output filename')
    parser.add_argument('--checkout', default=str(Path(__file__).resolve().parents[1]))
    parser.add_argument('--max-hash-mb', type=int, default=64)
    parser.add_argument('--metadata-only', action='store_true')
    parser.add_argument('--rehash', action='store_true')
    parser.add_argument('--provider-metadata')
    parser.add_argument('--reports', action='store_true')
    args = parser.parse_args(argv)
    root, checkout = Path(args.archive_root).expanduser().resolve(), Path(args.checkout).expanduser().resolve()
    if not root.is_dir() or args.max_hash_mb < 0:
        raise ValueError('Archive must exist and hash budget must be nonnegative')
    output = private_destination(args.private_output, root, checkout)
    legacy_file = output if output.suffix == '.json' else None
    state = output.parent / (output.stem + '-state') if legacy_file else output
    with writer_lock(state):
        previous = json.loads((state / 'latest.json').read_text()) if (state / 'latest.json').exists() else {}
        curated, curation_errors = load_curation(root)
        priority_paths = {r.get('original_dropbox_path', '').removeprefix('/study guide/') for r in curated.values()}
        snapshot = inventory(root, previous, args.max_hash_mb * 1024 * 1024, args.metadata_only, args.rehash, provider_records(args.provider_metadata), priority_paths)
        snapshot['curationErrors'] = curation_errors
        run = state / 'runs' / dt.datetime.now(dt.timezone.utc).strftime('%Y%m%dT%H%M%S.%fZ')
        run.mkdir(parents=True, mode=0o700)
        atomic_json(run / 'inventory.json', snapshot)
        source_links = crosswalk(snapshot, curated, checkout)
        atomic_json(run / 'crosswalk.json', source_links)
        if args.reports:
            fingerprint = report_fingerprint(checkout)
            prior_report = Path(previous.get('reportsRun', str(run)))
            if previous.get('reportsFingerprint') == fingerprint and (prior_report / 'curriculum.json').is_file():
                snapshot['reportsRun'] = str(prior_report)
            else:
                subprocess.run(['npm', 'run', 'content:quality'], cwd=checkout, check=True)
                subprocess.run(['node', 'scripts/report-curriculum.mjs', '--output', str(run / 'curriculum.json')], cwd=checkout, check=True)
                subprocess.run(['node', 'scripts/audit-conceptual-coverage.mjs', str(run / 'conceptual')], cwd=checkout, check=True, stdout=subprocess.DEVNULL)
                snapshot['reportsRun'] = str(run)
            snapshot['reportsFingerprint'] = fingerprint
            atomic_json(run / 'inventory.json', snapshot)
        atomic_json(state / 'latest.json', snapshot)
        atomic_json(state / 'latest-run.json', {'run': str(run), 'generatedAt': snapshot['generatedAt']})
        if legacy_file:
            atomic_json(legacy_file, snapshot)
        print(json.dumps({'run': str(run), **snapshot['summary'], 'sourceReview': source_links['summary'],
                          'errors': len(snapshot['errors']), 'curationErrors': len(snapshot['curationErrors']), 'release': 'no-publication-performed'}))
        return 2 if snapshot['errors'] or snapshot['curationErrors'] else 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (ValueError, RuntimeError, OSError, subprocess.CalledProcessError) as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)

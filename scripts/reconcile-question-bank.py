"""Private-only DOCX question reconciliation. Never produces a public import."""
import argparse, datetime, fcntl, hashlib, json, os, re, unicodedata, zipfile
from collections import Counter, defaultdict
from pathlib import Path
from xml.etree import ElementTree as ET

NS = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def paragraphs(path):
    if path.is_symlink() or not path.is_file() or getattr(path.stat(), 'st_flags', 0) & 0x40000000:
        raise ValueError('Source must be a resident regular file; no placeholder hydration')
    with zipfile.ZipFile(path) as archive:
        info = archive.getinfo('word/document.xml')
        if info.file_size > 32 * 1024 * 1024: raise ValueError('Document XML exceeds private extraction limit')
        root = ET.fromstring(archive.read(info))
    return [''.join(t.text or '' for t in p.findall('.//w:t', NS)).strip() for p in root.findall('.//w:p', NS)]
def normal(text):
    return re.sub(r'\W+', ' ', unicodedata.normalize('NFKC', text).casefold()).strip()
def extract(rows):
    pairs, chapter, heading = [], None, ''
    for i, row in enumerate(rows):
        match = re.match(r'^(\d+)\. (.+?)$', row)
        if match and not re.search(r'\d$', row):
            chapter, heading = int(match[1]), match[2]
        q = re.match(r'^Question (\d+)\.\s*(.+)', row)
        if not q: continue
        following = next((r for r in rows[i + 1:] if r), '')
        if not following.startswith('Explanation.'): raise ValueError(f'Unpaired question at paragraph {i}')
        if chapter is None: raise ValueError('Question outside a chapter')
        subject = 'immunology' if 10 <= chapter <= 22 or 32 <= chapter <= 37 else 'genetics'
        prompt, answer = q[2], following[len('Explanation.'):].strip()
        digest = hashlib.sha256((str(chapter)+'\0'+prompt+'\0'+answer).encode()).hexdigest()
        pairs.append(dict(id=f'private-{digest[:24]}-{i}', paragraph=i, chapter=chapter, chapterTitle=heading,
                          subject=subject, prompt=prompt, explanation=answer, status='private-candidate',
                          canonicalQuestionId=None, rights='unverified-exact-item', independentReview=False))
    return pairs

def reconcile(pairs, canonical, guides):
    by_prompt, canonical_prompts = defaultdict(list), defaultdict(list)
    for q in canonical: canonical_prompts[normal(q['prompt'])].append(q['id'])
    for q in pairs: by_prompt[normal(q['prompt'])].append(q)
    for q in pairs:
        q['exactCanonicalPromptCandidates'] = canonical_prompts[normal(q['prompt'])]
        q['guidePromptMatches'] = [name for name, text in guides if normal(q['prompt']) in text]
        q['disposition'] = 'review-existing-identity' if q['exactCanonicalPromptCandidates'] else 'requires-concept-and-rights-review'
    groups = [dict(ids=[q['id'] for q in qs], explanationConflict=len({normal(q['explanation']) for q in qs})>1)
              for qs in by_prompt.values() if len(qs)>1]
    return groups

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--source', type=Path, required=True);p.add_argument('--state',type=Path,required=True)
    p.add_argument('--canonical',type=Path,required=True);p.add_argument('--guide',type=Path,action='append',default=[])
    p.add_argument('--requirements',type=Path,required=True)
    a=p.parse_args(); checkout=Path(__file__).resolve().parents[1];state=a.state.resolve()
    if any(x in state.parts for x in ['Dropbox','.git','.private']) or state.is_relative_to(checkout): raise ValueError('State must be outside Dropbox and repositories')
    if any((parent/'.git').exists() for parent in [state,*state.parents]): raise ValueError('State cannot be under Git')
    if not state.is_dir(): raise ValueError('Use the existing private pipeline state directory')
    with (state/'.pipeline.lock').open('a') as lock:
        try: fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError: raise SystemExit('busy: existing pipeline writer owns state lock')
        pairs=extract(paragraphs(a.source)); counts=Counter(q['subject'] for q in pairs)
        if counts != {'immunology':558,'genetics':650}: raise ValueError(f'Unexpected candidate totals: {counts}')
        canonical=json.loads(a.canonical.read_text()); guides=[(p.name,normal('\n'.join(paragraphs(p)))) for p in a.guide]
        groups=reconcile(pairs,canonical,guides)
        requirements=paragraphs(a.requirements)
        topics=[r for r in requirements if re.match(r'^\d+\. ',r)]
        if len(topics)!=17: raise ValueError('Expected the separately supplied 17-topic requirements document')
        def evidence(path):
            return dict(path=str(path),sha256=hashlib.sha256(path.read_bytes()).hexdigest(),bytes=path.stat().st_size)
        now=datetime.datetime.now(datetime.timezone.utc);out=state/'runs'/('reconciliation-'+now.strftime('%Y%m%dT%H%M%S.%fZ'));out.mkdir(mode=0o700)
        summary=dict(version=1,generatedAt=now.isoformat(),counts=dict(counts),canonicalQuestions=len(canonical),
                     exactPromptCandidatePairs=sum(bool(q['exactCanonicalPromptCandidates']) for q in pairs),
                     duplicatePromptGroups=len(groups),conflictingExplanationGroups=sum(g['explanationConflict'] for g in groups),
                     printedGuidePromptMatches={name:sum(name in q['guidePromptMatches'] for q in pairs) for name,_ in guides},
                     requirementsTopicCount=len(topics),source=evidence(a.source),guides=[evidence(g) for g in a.guide],requirements=evidence(a.requirements),
                     scope='Reconstructed from resident source; cloud-session ZIP and its candidate IDs unavailable. No public import, scientific approval, semantic uniqueness or current university certification inferred.')
        for name,obj in [('candidate-bank.json',pairs),('candidate-duplicates.json',groups),('requirements.json',dict(topics=topics,paragraphs=requirements)),('summary.json',summary)]:
            with (out/name).open('x') as f:os.chmod(out/name,0o600);json.dump(obj,f,ensure_ascii=False,indent=2);f.write('\n')
        print(json.dumps(dict(output=str(out),counts=dict(counts),exactPromptCandidatePairs=summary['exactPromptCandidatePairs'],duplicatePromptGroups=len(groups),requirementsTopicCount=len(topics))))
if __name__=='__main__':main()

#!/usr/bin/env python3
"""Restore the private CODEX-HANDOVER-01 payload without network/dependencies."""
from pathlib import Path, PurePosixPath
import hashlib, json, shutil, tempfile, zipfile, subprocess, sys
root=Path(__file__).resolve().parent
payload=root/'handover_payload'
m=json.loads((payload/'manifest.json').read_text())
target=root/'monster-battle'
def sha(b): return hashlib.sha256(b).hexdigest()
if target.exists():
    if not (target/'AGENTS.md').is_file() or not (target/'tests/verify_bundle.py').is_file():
        raise SystemExit('既存の monster-battle/ が不完全です。上書きしません。')
    print('既存の展開済みフォルダを検証します。上書きしません。')
    subprocess.run([sys.executable,str(target/'tests/verify_bundle.py')],cwd=target,check=True)
    raise SystemExit(0)
with tempfile.TemporaryDirectory(dir=root,prefix='.handover-') as td:
    td=Path(td); zpath=td/'payload.zip'; dest=td/'project'; dest.mkdir()
    with zpath.open('wb') as out:
        for i,p in enumerate(m['parts']):
            expected=f'part-{i:03d}.bin'
            if p['name']!=expected: raise ValueError('Invalid chunk name')
            b=(payload/expected).read_bytes()
            if len(b)!=p['bytes'] or sha(b)!=p['sha256']: raise ValueError('Invalid chunk: '+expected)
            out.write(b)
    if zpath.stat().st_size!=m['size'] or sha(zpath.read_bytes())!=m['sha256']:
        raise ValueError('Invalid complete payload')
    with zipfile.ZipFile(zpath) as z:
        if z.testzip(): raise ValueError('ZIP corruption')
        seen=set()
        for info in z.infolist():
            p=PurePosixPath(info.filename)
            if p.is_absolute() or '..' in p.parts or '\\' in info.filename or info.filename in seen or (info.external_attr>>16)&0o170000==0o120000:
                raise ValueError('Unsafe ZIP entry: '+info.filename)
            seen.add(info.filename)
        z.extractall(dest)
    subprocess.run([sys.executable,str(dest/'tests/verify_bundle.py')],cwd=dest,check=True)
    dest.rename(target)
print('復元成功: monster-battle/。次に同フォルダの AGENTS.md を読んでください。')

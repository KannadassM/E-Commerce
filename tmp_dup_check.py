from pathlib import Path
from collections import defaultdict
text = Path('style.css').read_text(encoding='utf-8')
lines = text.splitlines()
blocks = []
sel = None
start = None
depth = 0
for i, line in enumerate(lines, 1):
    stripped = line.strip()
    if depth == 0 and stripped.endswith('{') and not stripped.startswith('@'):
        sel = stripped[:-1].strip()
        start = i
        depth = line.count('{') - line.count('}')
    elif depth > 0:
        depth += line.count('{') - line.count('}')
        if depth == 0 and sel is not None:
            blocks.append((sel, start, i, '\n'.join(lines[start-1:i]).strip()))
            sel = None
            start = None

by = defaultdict(list)
for sel, start, end, body in blocks:
    by[(sel, body)].append((start, end))

for (sel, body), occ in by.items():
    if len(occ) > 1:
        print(f'SELECTOR: {sel}')
        for start, end in occ:
            print(f'  lines {start}-{end}')
        print('---')

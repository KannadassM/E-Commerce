from pathlib import Path
from collections import defaultdict
path = Path('style.css')
text = path.read_text(encoding='utf-8')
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

by_selector = defaultdict(list)
for sel, start, end, body in blocks:
    by_selector[sel].append((start, end, body))

for sel, items in sorted(by_selector.items()):
    if len(items) > 1:
        print(f'SELECTOR: {sel}')
        bodies = defaultdict(list)
        for start, end, body in items:
            bodies[body].append((start, end))
        for body, ranges in bodies.items():
            print(f'  body hash {hash(body)}')
            print(f'  occurrences: {len(ranges)}')
            for start,end in ranges:
                print(f'    lines {start}-{end}')
        print('----')

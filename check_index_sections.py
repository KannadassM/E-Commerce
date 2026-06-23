from pathlib import Path
import re
text = Path('index.html').read_text(encoding='utf-8')
sections = re.findall(r'(<section[^>]*>.*?</section>)', text, flags=re.S)
print('sections count', len(sections))
for i, sec in enumerate(sections, 1):
    m = re.match(r'<section[^>]*class="([^"]*)"[^>]*>', sec)
    print(i, m.group(1) if m else 'NOCLASS', len(sec))

seen = {}
for i, sec in enumerate(sections, 1):
    text_norm = re.sub(r'\s+', ' ', sec).strip()
    if text_norm in seen:
        print('DUPLICATE section', i, 'same as', seen[text_norm])
    else:
        seen[text_norm] = i

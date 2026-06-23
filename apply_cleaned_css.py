from pathlib import Path
base = Path(r'g:\New folder (4)')
cleaned = base / 'style.cleaned.css'
main = base / 'style.css'
if not cleaned.exists():
    raise FileNotFoundError(cleaned)
main.write_text(cleaned.read_text(encoding='utf-8'), encoding='utf-8')
for helper in ['dup_check.py', 'dup_body.py', 'inspect_style_duplicates.py', 'check_style_duplicates.py', 'find_index_dup_sections.py', 'print_lines.py']:
    path = base / helper
    if path.exists():
        path.unlink()
print('Cleaned style.css applied and helper files removed.')

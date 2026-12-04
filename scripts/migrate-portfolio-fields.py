"""Add editable presentation metadata without rewriting any Markdown body."""
from pathlib import Path
import json
import re

root = Path(__file__).resolve().parent.parent
data = json.loads((root / '_data/portfolio.json').read_text(encoding='utf-8'))

def extend(file, fields):
    text = file.read_text(encoding='utf-8')
    match = re.match(r'^---\n([\s\S]*?)\n---\n', text)
    if not match: raise SystemExit(f'Missing front matter: {file}')
    front = match.group(1)
    for key, value in fields.items():
        if not re.search(rf'^{re.escape(key)}:', front, re.M):
            front += '\n' + key + ': ' + json.dumps(value, ensure_ascii=False)
    result = '---\n' + front + '\n---\n' + text[match.end():]
    if result != text: file.write_text(result, encoding='utf-8', newline='\n')

profile = data['profile']
extend(root / 'portfolio/index.md', {
    'display_name': profile['korean_name'], 'english_name': profile['english_name'],
    'professional_role': profile['role'], 'contact_email': profile['email'],
    'github_url': profile['github'], 'cv_url': profile['cv_url']
})
for entry in data['entries']:
    file = root / entry['url'].strip('/') / 'index.md'
    text = file.read_text(encoding='utf-8')
    image = re.search(r'!\[[^\]]*\]\([^\s)]*?(assets/notion/[\w.-]+\.(?:png|jpe?g|webp))\)', text)
    extend(file, {'group_id': entry['group'], 'category': entry['category'],
                  'cover_image': '/' + image[1] if image else '',
                  'featured': entry['title'] in ['신한캐피탈 Vertical AI Agent', '신한 금융 지주 AX (M365)', '주식분석에이전트']})
print('Portfolio metadata added; original bodies and source archive preserved.')

"""Seed editable career and group metadata once; retain original export archives."""
from pathlib import Path
import json
import re

root = Path(__file__).resolve().parent.parent
path = root / 'portfolio/index.md'
text = path.read_text(encoding='utf-8')
match = re.match(r'^---\n([\s\S]*?)\n---\n', text)
if not match:
    raise SystemExit('Missing profile front matter')
front = match[1]
if re.search(r'^experience:', front, re.M):
    print('Profile already upgraded; existing edits retained.')
    raise SystemExit(0)
logos = {
    'hdc': 'https://mir-s3-cdn-cf.behance.net/project_modules/1400/9ba146240180209.69392553b6a89.png',
    'shinhan': 'https://www.shinhands.co.kr/assets/images/about/ci_signature1.png',
    'woori': 'https://m.wooriib.com/img/img_logo02.png',
}
data = json.loads((root / '_data/portfolio.json').read_text(encoding='utf-8'))
groups = [{'id': 'woori', 'title': '우리투자증권', 'description': '프로젝트 기록', 'url': '/portfolio/projects/woori/', 'logo_url': logos['woori']}]
for group_id in ['shinhan', 'hdc', 'personal', 'research']:
    group = next(group for group in data['groups'] if group['id'] == group_id)
    groups.append({key: group[key] for key in ['id', 'title', 'description', 'url']})
    groups[-1]['logo_url'] = logos.get(group_id, '')
experience = [
    {'company': '우리투자증권', 'role': '', 'period': '', 'description': '', 'current': True, 'logo_url': logos['woori'], 'website': 'https://www.wooriib.com/'},
    {'company': '신한DS', 'role': '미래성장부문 AX본부 · AI운영팀', 'period': '2026.03 입사', 'description': '', 'current': False, 'logo_url': logos['shinhan'], 'website': 'https://www.shinhands.co.kr/'},
    {'company': 'HDC LABS', 'role': '기술연구소 AI LAB · Data Science 팀', 'period': '2024.05–2026.03', 'description': '', 'current': False, 'logo_url': logos['hdc'], 'website': 'https://www.hdc-labs.com/'},
]
for key, value in {'contact_phone': data['profile']['phone'], 'experience': experience, 'portfolio_groups': groups}.items():
    if not re.search(rf'^{key}:', front, re.M):
        front += '\n' + key + ': ' + json.dumps(value, ensure_ascii=False, separators=(',', ':'))
body = text[match.end():]
body = re.sub(r'(?ms)^## 소개\n.*?(?=^## 기술)', '''## 소개

인공지능을 연구하고 서비스로 구현하는 박현석입니다. Graph Neural Networks와 시계열 예측을 연구했으며, 부동산 시세 예측·예지보전·LLM 챗봇·Agentic AI를 개발했습니다.

현재는 우리투자증권에 재직 중입니다. HDC LABS AI LAB과 신한DS AI운영팀에서 근무한 경험이 있습니다.

계속 배우고 성장하며, 아이디어를 빠르게 시도하고 결과를 확인하는 것을 좋아합니다.

''', body)
body = re.sub(r'(?ms)\n---\s*\n## 경력\n.*\Z', '\n', body)
body = re.sub(r'(?m)^---[ \t]*\n', '', body)
path.write_text('---\n' + front + '\n---\n' + body.strip() + '\n', encoding='utf-8', newline='\n')
print('Editable career and group metadata seeded. Archives untouched.')

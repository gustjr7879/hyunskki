"""Import a local Notion Markdown export; never modify the supplied export."""
from pathlib import Path
from urllib.parse import unquote, urlsplit
import argparse
import hashlib
import json
import re
import shutil
import unicodedata

ROOT = Path(__file__).resolve().parent.parent
GROUPS = {
    'ㅎㅎㅎ': ('research', '연구·논문', '/portfolio/research/', 'GNN, 시계열, LLM과 RAG 연구'),
    'ㅎㅎㅎ (1)': ('hdc', 'HDC랩스 프로젝트', '/portfolio/projects/hdc/', '부동산 AI, 예지보전과 사내 Agent'),
    'ㅎㅎㅎ (2)': ('shinhan', '신한 금융권 AX', '/portfolio/projects/shinhan/', '금융 업무를 지원하는 AI Agent'),
    'ㅎㅎㅎ (3)': ('personal', '개인 프로젝트', '/portfolio/projects/personal/', '직접 기획하고 개발한 서비스와 실험'),
}

def key(path):
    return unicodedata.normalize('NFC', str(path.resolve())).casefold()

def write(relative, content):
    target = ROOT / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding='utf-8', newline='\n')

def page(relative, meta, body=''):
    front = '\n'.join(f'{k}: {json.dumps(v, ensure_ascii=False)}' for k, v in meta.items())
    write(relative, f'---\n{front}\n---\n{body.strip()}\n')

def markdown_links(text, transform):
    """Balanced destinations are needed for Notion folder names containing ()."""
    result = []; cursor = 0
    pattern = re.compile(r'(!?)\[([^\]\n]*)\]\(')
    for match in pattern.finditer(text):
        if match.start() < cursor:
            continue
        depth = 1; end = match.end()
        while end < len(text) and depth:
            if text[end] == '(' and text[end - 1] != '\\': depth += 1
            elif text[end] == ')' and text[end - 1] != '\\': depth -= 1
            end += 1
        if depth:
            continue
        result.append(text[cursor:match.start()])
        result.append(transform(bool(match[1]), match[2], text[match.end():end - 1]))
        cursor = end
    result.append(text[cursor:])
    return ''.join(result)

def document(text):
    blocks = text.strip().split('\n\n', 2)
    title = re.sub(r'^#\s*', '', blocks[0]).replace('\n', ' ').strip()
    rest = text.strip()[len(blocks[0]):].lstrip()
    meta = {}
    first, separator, tail = rest.partition('\n\n')
    if first and all(re.match(r'^[^:]+: ', line) for line in first.splitlines()):
        for line in first.splitlines():
            label, value = line.split(': ', 1); meta[label] = value
        rest = tail if separator else ''
    return title, meta, rest

def import_export(source):
    profile_path = ROOT / 'portfolio/index.md'
    existing_profile = profile_path.read_text(encoding='utf-8') if profile_path.exists() else ''
    preserve_profile = bool(re.search(r'^experience:', existing_profile, re.M))
    source = source.resolve()
    if not source.is_dir(): raise SystemExit('Export folder does not exist.')
    files = sorted(p for p in source.rglob('*') if p.is_file())
    markdown = [p for p in files if p.suffix.lower() == '.md']
    roots = [p for p in markdown if p.parent == source]
    if len(roots) != 1: raise SystemExit('Expected exactly one top-level profile Markdown file.')
    profile_file = roots[0]
    root_text = profile_file.read_text(encoding='utf-8-sig')
    previous_data = ROOT / '_data/portfolio.json'
    previous_entries = json.loads(previous_data.read_text(encoding='utf-8')).get('entries', []) if previous_data.exists() else []
    base = re.search(r'^baseurl:\s*(\S+)', (ROOT / '_config.yml').read_text(encoding='utf-8'), re.M).group(1)
    lookup = {key(p): p for p in files}
    routes = {key(profile_file): '/portfolio/'}
    records = []; empty = []; assets = []; missing = []; rewrites = []
    for file in markdown:
        if file == profile_file: continue
        text = file.read_text(encoding='utf-8-sig')
        title, meta, body = document(text)
        if title == 'Untitled' and not body and not meta:
            empty.append(str(file.relative_to(source))); continue
        relative = file.relative_to(source)
        group_name = next((part for part in relative.parts if part in GROUPS), None)
        if group_name is None: raise SystemExit(f'Unknown content group: {relative}')
        group_id, category, _, _ = GROUPS[group_name]
        notion_id = re.search(r'([a-f0-9]{32})$', file.stem).group(1)
        section = 'research' if group_id == 'research' else 'projects'
        # Notion UUIDs share long prefixes; retain the full ID to avoid overwriting pages.
        route = f'/portfolio/{section}/{notion_id}/'
        routes[key(file)] = route
        records.append({'file': file, 'body': body, 'properties': meta, 'title': title, 'id': notion_id, 'url': route, 'group': group_id, 'category': category, 'section': section})
    if len({record['url'] for record in records}) != len(records):
        raise SystemExit('Duplicate portfolio route; no pages will be written.')
    current_routes = {record['url'] for record in records}
    for old_route in {entry['url'] for entry in previous_entries} - current_routes:
        old_file = (ROOT / old_route.strip('/') / 'index.md').resolve()
        # Only prune explicitly managed generated files under this workspace's portfolio.
        if not old_file.is_relative_to((ROOT / 'portfolio').resolve()):
            raise SystemExit(f'Unsafe generated path: {old_file}')
        if old_file.is_file() and re.search(r'^source_id: "[a-f0-9]{32}"$', old_file.read_text(encoding='utf-8'), re.M):
            old_file.unlink()
            if not any(old_file.parent.iterdir()): old_file.parent.rmdir()
    for file in files:
        if file.suffix.lower() == '.md': continue
        relative = file.relative_to(source).as_posix()
        asset_name = hashlib.sha256(relative.encode('utf-8')).hexdigest()[:20] + file.suffix.lower()
        destination = ROOT / 'assets/notion' / asset_name
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(file, destination)
        route = '/assets/notion/' + asset_name
        routes[key(file)] = route
        assets.append({'name': file.name, 'url': route, 'source': relative, 'size': file.stat().st_size, 'sha256': hashlib.sha256(file.read_bytes()).hexdigest(), 'type': file.suffix.lower()[1:]})
    # CSV databases become named, navigable category pages. All eight originals remain downloadable.
    for file in files:
        if file.suffix.lower() == '.csv':
            group_name = re.sub(r' [a-f0-9]{32}(?:_all)?$', '', file.stem)
            if group_name in GROUPS: routes[key(file)] = GROUPS[group_name][2]

    def convert(text, file):
        def target(image, label, href):
            parts = urlsplit(href)
            if parts.scheme or parts.netloc or href.startswith('#'):
                return f'{"!" if image else ""}[{label}]({href})'
            raw = parts.path; resolved = None
            for _ in range(3):
                candidate = (file.parent / raw).resolve()
                if key(candidate) in lookup:
                    resolved = lookup[key(candidate)]; break
                raw = unquote(raw)
            mapped = routes.get(key(resolved)) if resolved else None
            if mapped:
                if resolved.suffix.lower() == '.csv':
                    group_name = re.sub(r' [a-f0-9]{32}(?:_all)?$', '', resolved.stem)
                    label = GROUPS.get(group_name, (None, label))[1]
                result = f'{"!" if image else ""}[{label}]({base}{mapped}{"#" + parts.fragment if parts.fragment else ""})'
                rewrites.append({'source': file.relative_to(source).as_posix(), 'destination': mapped})
                return result
            missing.append({'source': file.relative_to(source).as_posix(), 'label': label, 'target': href, 'image': image})
            # Explicit text prevents a broken image while retaining the source's attachment reference.
            safe_label = label.replace('[', '').replace(']', '') or Path(unquote(parts.path)).name
            return f'**첨부 {"이미지" if image else "파일"}: {safe_label}** *(내보내기 파일에 포함되지 않음)*'
        return markdown_links(text, target)

    entries = []
    for record in records:
        file = record['file']; props = record['properties']
        parent = None
        for other in records:
            if other is not record and key(file.parent) == key(other['file'].parent / re.sub(r' [a-f0-9]{32}$', '', other['file'].stem)):
                parent = other; break
        if parent is None:
            group_route = next(v[2] for v in GROUPS.values() if v[0] == record['group'])
            parent_url, parent_title = group_route, record['category']
        else: parent_url, parent_title = parent['url'], parent['title']
        summary = props.get('요약', '')
        entry = {k: record[k] for k in ['title', 'id', 'url', 'group', 'category', 'section']}
        entry.update({'year': props.get('일자', ''), 'excerpt': summary, 'tags_text': props.get('태그', ''), 'role': props.get('역할', ''), 'properties': [{'label': k, 'value': v} for k, v in props.items()], 'parent_url': parent_url, 'parent_title': parent_title, 'source': file.relative_to(source).as_posix()})
        entries.append(entry)
        body = convert(record['body'], file)
        meta = {'layout': 'portfolio-entry', 'title': entry['title'], 'permalink': entry['url'], 'excerpt': summary, 'year': entry['year'], 'tags_text': entry['tags_text'], 'role': entry['role'], 'kind': props.get('종류', ''), 'parent_url': parent_url, 'parent_title': parent_title, 'source_id': entry['id']}
        cover = re.search(r'!\[[^\]]*\]\([^\s)]*?(assets/notion/[\w.-]+\.(?:png|jpe?g|webp|gif))\)', body, re.I)
        meta.update({'group_id': record['group'], 'category': record['category'], 'cover_image': '/' + cover.group(1) if cover else '', 'featured': entry['title'] in ['신한캐피탈 Vertical AI Agent', '신한 금융 지주 AX (M365)', '주식분석에이전트']})
        page(entry['url'].strip('/') + '/index.md', meta, body)
    entries.sort(key=lambda e: (e['year'], e['title']), reverse=True)
    groups = []
    for group_id, title, url, description in GROUPS.values():
        subset = [entry for entry in entries if entry['group'] == group_id]
        groups.append({'id': group_id, 'title': title, 'url': url, 'description': description, 'count': len(subset), 'entries': subset})
        page(url.strip('/') + '/index.md', {'layout': 'portfolio-group', 'title': title, 'permalink': url, 'group_id': group_id, 'excerpt': description})
    title, _, _ = document(root_text)
    profile_body = convert(root_text.split('\n', 1)[1], profile_file)
    replacements = {
        '**Introduce !**': '## 소개', '### **S K I L L S**': '## 기술',
        '### **R E S E A R C H S / P R O J E C T S**': '## 연구와 프로젝트', '## 📚\u00a0논문 및 프로젝트': '',
        '### A W A R D S': '## 수상', '### **E D U C A T I O N**': '## 학력과 교육',
        '### **P E R S O N A L**\n\n### **E X P E R I E N C E**': '## 대외 활동',
        '### **W O R K I N G**\n\n### **E X P E R I E N C E**': '## 경력',
        '### ACCEPTED P A P E R S': '## 논문 목록',
    }
    for before, after in replacements.items(): profile_body = profile_body.replace(before, after)
    # The profile header owns contact links; grouped pages own projects and papers.
    # The untouched export remains archived in docs/notion-source.
    if '## 소개' in profile_body: profile_body = profile_body[profile_body.index('## 소개'):]
    profile_body = re.sub(r'^## 연구와 프로젝트\s*\n.*?(?=^## 수상)', '', profile_body, flags=re.M | re.S)
    profile_body = re.sub(r'\n---\s*\n## 논문 목록\s*\n.*\Z', '\n', profile_body, flags=re.M | re.S)
    # Source copies stay byte-identical; remove incidental export whitespace from the profile presentation.
    profile_body = '\n'.join(line.rstrip() for line in profile_body.splitlines())
    cv = next(asset['url'] for asset in assets if asset['name'] == '박현석_포트폴리오.pdf')
    email = re.search(r'\b\d+@kookmin\.ac\.kr', root_text).group(0)
    profile = {'name': title, 'korean_name': '박현석', 'english_name': 'Park Hyun Seok', 'role': 'AI 개발·연구 · 데이터 사이언스', 'email': email, 'phone': '010.9428.9468', 'cv_url': cv, 'github': 'https://github.com/gustjr7879', 'summary': 'Agentic AI와 LLM, 시계열 예측, Graph Neural Networks를 연구하고 개발합니다.'}
    if not preserve_profile:
        page('portfolio/index.md', {'layout': 'portfolio', 'title': '포트폴리오', 'permalink': '/portfolio/', 'excerpt': profile['summary'], 'display_name': profile['korean_name'], 'english_name': profile['english_name'], 'professional_role': profile['role'], 'contact_email': profile['email'], 'github_url': profile['github'], 'cv_url': cv}, profile_body)
    page('about/index.md', {'layout': 'redirect', 'redirect_to': '/portfolio/', 'title': 'About me', 'permalink': '/about/', 'excerpt': profile['summary']}, profile_body)
    page('portfolio/files/index.md', {'layout': 'portfolio-files', 'title': '첨부 자료', 'permalink': '/portfolio/files/', 'excerpt': '포트폴리오, 논문 원문과 Notion 데이터베이스 파일.'})
    data = {'profile': profile, 'entries': entries, 'groups': groups, 'attachments': [asset for asset in assets if asset['type'] not in ['png', 'jpg', 'jpeg', 'webp', 'gif']]}
    write('_data/portfolio.json', json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    manifest = {'source_directory': str(source), 'source_files': len(files), 'markdown_files': len(markdown), 'markdown_sources': [{'source': file.relative_to(source).as_posix(), 'sha256': hashlib.sha256(file.read_bytes()).hexdigest()} for file in markdown], 'profile_pages': 1, 'detail_pages': len(entries), 'empty_pages': empty, 'assets': assets, 'missing_links': missing, 'rewritten_links': rewrites, 'groups': [{'title': g['title'], 'count': g['count']} for g in groups]}
    write('docs/notion-import-manifest.json', json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    # Keep every Markdown original, including four empty Notion rows, outside published output.
    for file in markdown:
        dest = ROOT / 'docs/notion-source' / file.relative_to(source)
        dest.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(file, dest)
    print(json.dumps({'source_files': len(files), 'detail_pages': len(entries), 'empty_pages': len(empty), 'copied_assets': len(assets), 'missing_links': len(missing), 'groups': manifest['groups']}, ensure_ascii=False))

if __name__ == '__main__':
    parser = argparse.ArgumentParser(); parser.add_argument('--source', type=Path, required=True)
    import_export(parser.parse_args().source)

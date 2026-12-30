"""旧サイト(src/pages/*.html)から本文・画像を機械的に抽出する一度きりの移行ツール。
出力: site/content/legacy.json, site/assets/img/raw/*, site/audit/lock/*.txt (原文ロック)"""
import base64, json, re, hashlib
from pathlib import Path
from bs4 import BeautifulSoup, NavigableString, Tag

ROOT = Path(__file__).resolve().parents[2]
PAGES = ROOT / 'src/pages'
OUT = ROOT / 'site/content'
RAW = ROOT / 'site/assets/img/raw'
LOCK = ROOT / 'site/audit/lock'
for d in (OUT, RAW, LOCK): d.mkdir(parents=True, exist_ok=True)

def norm(s): return re.sub(r'\s+', ' ', s).strip()
def txt(el): return norm(el.get_text('')) if el else ''
def soup_of(name): return BeautifulSoup((PAGES / f'{name}.html').read_text(encoding='utf-8'), 'lxml')

def save_data_uri(uri, stem):
    m = re.match(r'data:image/([a-z+]+);base64,(.*)', uri, re.S)
    if not m: return None
    ext = {'svg+xml': 'svg', 'jpeg': 'jpg'}.get(m.group(1), m.group(1))
    p = RAW / f'{stem}.{ext}'
    p.write_bytes(base64.b64decode(m.group(2)))
    return p.name

def lock_text(soup):
    main = soup.select_one('main') or soup.body
    out = []
    for node in main.descendants:
        if isinstance(node, NavigableString) and node.parent.name not in ('script', 'style'):
            if any(p.name == 'svg' for p in node.parents): continue
            t = norm(str(node))
            if t: out.append(t)
    return out

SERVICE_ROUTES = ['senryaku', 'ma', 'global', 'kanri', 'kaikei', 'dx']
services = []
for route in SERVICE_ROUTES:
    s = soup_of(route)
    eyebrow = txt(s.select_one('.service-editorial .eyebrow'))
    h1 = s.select_one('h1.page-title')
    lines = [txt(sp) for sp in h1.find_all('span', recursive=False)] or [txt(h1)]
    hero = s.select_one('.service-editorial-photo img')
    action = s.select_one('.service-editorial-action')
    scope = s.select_one('section#scope')
    themes = []
    for a in scope.select('article.theme'):
        img = a.select_one('img')
        themes.append({'id': a.get('id'), 'title': txt(a.select_one('h3')),
                       'caption': txt(a.select_one('.theme-caption')) if a.select_one('.theme-caption') else '',
                       'desc': txt(a.select_one('.theme-desc')), 'img': img.get('src') if img else None})
    team = s.select_one('section#team')
    experts, team_lead, team_notes, team_link = [], '', [], ''
    if team:
        team_lead = txt(team.select_one('p.lead'))
        for a in team.select('a.service-expert'):
            experts.append(re.sub(r'^#member/member-', '', a.get('href', '')))
        for p in team.select('p'):
            if 'lead' in (p.get('class') or []): continue
            t = txt(p)
            if t: team_notes.append({'class': ' '.join(p.get('class') or []), 'text': t})
        for a in team.select('a'):
            if 'service-expert' in (a.get('class') or []): continue
            team_link = txt(a)
    other = [{'route': a.get('data-beta-route'), 'text': txt(a)} for a in s.select('section#other-services a')]
    services.append({'route': route, 'eyebrow': eyebrow, 'title_lines': lines,
                     'h1_text': txt(h1), 'page_title': txt(s.title),
                     'hero_img': hero.get('src') if hero else None,
                     'contact_href': action.get('href') if action else None, 'contact_label': txt(action),
                     'scope_h2': txt(scope.select_one('h2')), 'summary': txt(scope.select_one('p.service-text')),
                     'keep': [txt(k) for k in scope.select('p.service-text .keep-phrase')],
                     'themes': themes, 'team_h2': txt(team.select_one('h2')) if team else '',
                     'team_lead': team_lead, 'experts': experts, 'team_notes': team_notes, 'team_link': team_link,
                     'other_h2': txt(s.select_one('section#other-services h2')), 'other': other,
                     'sections': [sec.get('id') or ' '.join(sec.get('class') or []) for sec in s.select('main > section, main > nav')]})

m = soup_of('member')
members = []
for a in m.select('article.member-profile'):
    mid = a.get('id').replace('member-', '')
    h2 = a.select_one('.member-profile-name')
    en = txt(h2.select_one('.member-profile-en'))
    name = norm(''.join(str(c) for c in h2.children if isinstance(c, NavigableString)))
    img = a.select_one('.member-profile-photo img')
    photo = save_data_uri(img.get('src'), f'member-{mid}') if img and img.get('src', '').startswith('data:') else (img.get('src') if img else None)
    title = txt(a.select_one('.member-profile-title'))
    members.append({'id': mid, 'partner': 'is-partner' in a.get('class', []), 'name': name, 'en': en,
                    'title': title, 'title_parts': [t for t in title.split('／') if t],
                    'background': txt(a.select_one('.member-background')),
                    'quote': txt(a.select_one('.member-quote')),
                    'expertise_label': txt(a.select_one('.member-expertise-label')),
                    'expertise': [txt(li) for li in a.select('.member-profile-detail li')],
                    'bio': [txt(p) for p in a.select('.member-biography')],
                    'services_label': txt(a.select_one('.member-service-links > p')),
                    'services': [c.get('data-beta-route') for c in a.select('.member-service-chip')],
                    'filters': a.get('data-services') or a.get('data-expertise') or '', 'attrs': {k: v for k, v in a.attrs.items() if k.startswith('data-')},
                    'photo': photo, 'photo_alt': img.get('alt') if img else ''})
member_page = {'eyebrow': txt(m.select_one('main .eyebrow')), 'h1': txt(m.select_one('h1')), 'lead': txt(m.select_one('.page-lead')),
               'h2': txt(m.select_one('#member-roster h2')), 'filter_heading': txt(m.select_one('.member-filter-heading')),
               'filters': [{'text': txt(b), 'attrs': {k: v for k, v in b.attrs.items() if k.startswith('data-')}} for b in m.select('.member-filter-options > *')],
               'note': txt(m.select_one('.member-roster-note'))}

# 画像（トップ）
idx = soup_of('index')
imgs = []
for i, im in enumerate(idx.select('img')):
    src = im.get('src', '')
    if src.startswith('data:'):
        h = hashlib.md5(src.encode()).hexdigest()[:8]
        name = save_data_uri(src, f'index-{i:02d}-{h}')
        imgs.append({'i': i, 'alt': im.get('alt', ''), 'file': name, 'cls': ' '.join(im.get('class') or []), 'parent': ' '.join(im.parent.get('class') or [])})
    else:
        imgs.append({'i': i, 'alt': im.get('alt', ''), 'src': src, 'cls': ' '.join(im.get('class') or [])})

# トップの人物カルーセル等、script内のJSON定数
consts = {}
for sc in idx.find_all('script'):
    t = sc.string or ''
    for mm in re.finditer(r'\bconst ([A-Z_]+) = (\[|\{)', t):
        name = mm.group(1); start = mm.start(2)
        try:
            val, _ = json.JSONDecoder().raw_decode(t[start:])
        except Exception as e:
            consts[name] = f'<<not json: {e}>>'; continue
        def strip(o, path=''):
            if isinstance(o, dict): return {k: strip(v, path + '.' + k) for k, v in o.items()}
            if isinstance(o, list): return [strip(v, path + f'[{i}]') for i, v in enumerate(o)]
            if isinstance(o, str) and o.startswith('data:'):
                return 'FILE:' + (save_data_uri(o, 'const-' + name.lower() + re.sub(r'[^a-z0-9]+', '-', path.lower())) or '?')
            return o
        consts[name] = strip(val)

locks = {}
for p in sorted(PAGES.glob('*.html')):
    lines = lock_text(soup_of(p.stem)); locks[p.stem] = lines
    (LOCK / f'{p.stem}.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')
cs = BeautifulSoup((ROOT / 'careers/index.html').read_text(encoding='utf-8'), 'lxml')
(LOCK / 'careers.txt').write_text('\n'.join(lock_text(cs)) + '\n', encoding='utf-8')

meta = {p.stem: {'title': txt(soup_of(p.stem).title), 'description': (soup_of(p.stem).select_one('meta[name=description]') or {}).get('content', '')} for p in sorted(PAGES.glob('*.html'))}
(OUT / 'legacy.json').write_text(json.dumps({'services': services, 'members': members, 'member_page': member_page, 'index_imgs': imgs, 'consts': consts, 'meta': meta}, ensure_ascii=False, indent=1), encoding='utf-8')
print('services', len(services), 'members', len(members), 'consts', {k: (len(v) if hasattr(v, '__len__') else v) for k, v in consts.items()})
print('lock lines', {k: len(v) for k, v in locks.items()})

// ページの雛形。原稿は content/site.mjs にあり、ここでは構造だけを持つ。
import { SITE, services, members, PHOTO_POS, memberPage, home, message, invitation, servicePage, serviceDetail, company, contact, careers, pending, nav } from './content/site.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const units = (arr) => arr.map((p) => `<span class="u">${esc(p)}</span>`).join('');
// 行ごとにマスクして下から現れる見出し
const lines = (arr) => arr.map((l) => `<span class="ln"><span class="ln-i">${Array.isArray(l) ? units(l) : esc(l)}</span></span>`).join('');
const arrow = (dir = 'r') => `<svg class="ar ar-${dir}" viewBox="0 0 28 12" width="28" height="12" aria-hidden="true"><path d="M0 6h26M21 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`;
const byId = Object.fromEntries(members.map((m) => [m.id, m]));
const byKey = Object.fromEntries(services.map((s) => [s.key, s]));

const pic = (c, m, sizes, { lazy = true, cls = '' } = {}) => `<picture class="ph ${cls}"><source type="image/avif" srcset="${c.a(`img/${m.photo}-320.avif`)} 320w, ${c.a(`img/${m.photo}-640.avif`)} 640w" sizes="${sizes}"><img src="${c.a(`img/${m.photo}-640.webp`)}" srcset="${c.a(`img/${m.photo}-320.webp`)} 320w, ${c.a(`img/${m.photo}-640.webp`)} 640w" sizes="${sizes}" width="640" height="606" alt="${esc(m.name)}" style="object-position:${PHOTO_POS[m.id]}"${lazy ? ' loading="lazy"' : ''} decoding="async"></picture>`;

// 写真の背景。写真は旧サイトと同じ会社案内由来のもの（assets/img/src → tools/images.mjs で書き出し）。
const PHOTO_SIZE = { dawn: [1952, 806], city: [1672, 941] };
const photo = (c, key, cls = '', { eager = false } = {}) => {
  const [w, h] = PHOTO_SIZE[key] || [1862, 845];
  return `<div class="pb ${cls}" aria-hidden="true"><div class="pb-f"><picture><source type="image/avif" srcset="${c.a(`img/photo-${key}.avif`)}"><img src="${c.a(`img/photo-${key}.webp`)}" width="${w}" height="${h}" alt=""${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture><i class="pb-shade"></i><i class="grain"></i></div></div>`;
};

function head(c, p) {
  const title = p.title ? `${p.title}｜${SITE.name}` : SITE.name;
  const url = SITE.url + '/' + p.path;
  const ld = [{ '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, alternateName: 'HINODE PARTNERS', url: SITE.url + '/', logo: SITE.url + '/assets/img/icon-512.png', email: SITE.email, address: { '@type': 'PostalAddress', postalCode: '102-0073', addressRegion: '東京都', addressLocality: '千代田区', streetAddress: '九段北1-13-6 千客万来九段ビル2階', addressCountry: 'JP' } }];
  if (p.crumbs) ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: p.crumbs.map(([name, to], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE.url + '/' + to })) });
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(p.description || SITE.description)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="${p.path ? 'article' : 'website'}">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(p.description || SITE.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE.url}/assets/og/${p.og || 'default'}.jpg">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#071230">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="${c.a('img/favicon-48.png')}" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="${c.a('img/apple-touch-icon.png')}">
<link rel="preload" href="${c.a('fonts/shippori-mincho-500.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${c.a('fonts/zen-kaku-gothic-new-400.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${c.a('site.css')}">
<script>document.documentElement.classList.add('js');try{if(sessionStorage.getItem('hp-seen'))document.documentElement.classList.add('seen')}catch(e){}${p.inlineScript || ''}</script>
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld)}</script>
<script type="module" src="${c.a('site.js')}"></script>
</head>`;
}

function header(c, p) {
  const cur = (to) => (to === '' ? p.path === '' : p.path.startsWith(to)) ? ' aria-current="page"' : '';
  return `<a class="skip" href="#main">本文へ移動</a>
<header class="hd" data-tone="${p.tone || 'dark'}">
<div class="hd-in">
<a class="hd-logo" href="${c.l('')}" aria-label="${esc(SITE.name)} トップへ"><img class="lg lg-d" src="${c.a('img/logo-dark.webp')}" width="440" height="115" alt=""><img class="lg lg-l" src="${c.a('img/logo-light.webp')}" width="440" height="111" alt=""></a>
<nav class="hd-nav" aria-label="メイン">${nav.filter((n) => n.to !== '').map((n) => `<a href="${c.l(n.to)}"${cur(n.to)}>${esc(n.label)}</a>`).join('')}</nav>
<a class="hd-cta" href="${c.l('contact/')}"${cur('contact/')}><span>お問い合わせ</span>${arrow()}</a>
<button class="hd-menu" type="button" aria-expanded="false" aria-controls="drawer"><span class="hd-menu-t">メニュー</span><i></i></button>
</div>
</header>
<div class="drawer" id="drawer" hidden>
<nav aria-label="メニュー"><ul>${[...nav, { label: 'お問い合わせ', to: 'contact/' }].map((n, i) => `<li style="--i:${i}"><a href="${c.l(n.to)}"${cur(n.to)}><span class="m">${esc(n.label)}</span>${arrow()}</a></li>`).join('')}</ul></nav>
<p class="drawer-foot"><a href="mailto:${SITE.email}">${SITE.email}</a></p>
</div>`;
}

function footer(c) {
  return `<footer class="ft" data-tone="dark">
<div class="wrap ft-in">
<div class="ft-brand"><img src="${c.a('img/logo-dark.webp')}" width="440" height="115" alt="HINODE PARTNERS" loading="lazy"><p class="m">${lines([['ともに', '未来を', '照らし、'], ['持続的な', '価値を', '創造する', 'パートナー']])}</p></div>
<nav class="ft-nav" aria-label="フッター">
<div><p class="ft-h">サービス</p><ul>${services.map((s) => `<li><a href="${c.l(`services/${s.slug}/`)}">${esc(s.title)}</a></li>`).join('')}</ul></div>
<div><p class="ft-h">主要メンバー</p><ul><li><a href="${c.l('members/')}">主要メンバー</a></li><li><a href="${c.l('')}#why">選ばれる理由</a></li></ul></div>
<div><p class="ft-h">会社情報</p><ul><li><a href="${c.l('company/')}">会社概要</a></li><li><a href="${c.l('careers/')}">採用情報</a></li><li><a href="${c.l('contact/')}">お問い合わせ</a></li></ul></div>
</nav>
<p class="ft-copy">© ${esc(SITE.name)}</p>
</div>
</footer>`;
}

const invite = (c, { h = 'h2' } = {}) => `<section class="inv" id="contact" data-tone="dark">
${photo(c, 'dawn', 'pb-inv')}
<div class="wrap inv-in">
<p class="inv-en caps" data-rv>${esc(invitation.en)}</p>
<${h} class="inv-h m" data-rv="lines">${lines(invitation.h)}</${h}>
<p class="inv-copy" data-rv>${invitation.copy.map((t) => `<span>${esc(t)}</span>`).join('')}</p>
<div class="inv-act" data-rv>
<a class="inv-mail" href="mailto:${SITE.email}"><span class="inv-mail-a">${SITE.email}</span><span class="inv-mail-n">${esc(invitation.mailNote)}</span></a>
<a class="btn btn-gold" href="${c.l('contact/')}"><span>${esc(invitation.cta)}</span>${arrow()}</a>
</div>
</div>
</section>`;

const pageHero = (c, { crumbs, h1, lead = '', extra = '', big = '', bg = 'city' }) => `<section class="ph-hero" data-tone="dark">
${photo(c, bg, bg === 'city' ? 'pb-city' : '', { eager: true })}
<div class="wrap ph-in">
${crumbs ? `<nav class="crumb" aria-label="パンくず"><ol>${crumbs.map(([n, to], i) => (i < crumbs.length - 1 ? `<li><a href="${c.l(to)}">${esc(n)}</a></li>` : `<li aria-current="page">${esc(n)}</li>`)).join('')}</ol></nav>` : ''}
${big ? `<p class="ph-big" aria-hidden="true">${big}</p>` : ''}
<h1 class="ph-h m" data-rv="lines">${lines(h1)}</h1>
${lead ? `<p class="ph-lead" data-rv>${lead}</p>` : ''}${extra}
</div>
</section>`;

const page = (c, p, main) => `${head(c, p)}
<body class="${p.cls || ''}">
${header(c, p)}
<main id="main">
${main}
</main>
${footer(c)}
</body>
</html>
`;

// ---------- トップ ----------
const HASH_REDIRECT = `(function(){var h=location.hash.replace(/^#\\/?/,'');if(!h)return;var p=h.split('/'),r=p[0],a=p.slice(1).join('/');var S={senryaku:'strategy',ma:'ma',global:'global',kanri:'portfolio',kaikei:'governance',dx:'dx'};var t=null;if(S[r])t='services/'+S[r]+'/'+(a?'#'+a:'');else if(r==='service'||r==='flow')t='services/';else if(r==='saisei')t='services/ma/#turnaround';else if(r==='member')t='members/'+(a?'#'+a.replace(/^member-/,''):'');else if(r==='company')t='company/';else if(r==='contact')t='contact/'+(a&&a.indexOf('topic-')===0?'?topic='+a.slice(6):'');else if(r==='privacy')t='privacy/';else if(r==='ma-guideline')t='ma-guideline/';else if(r==='index'){history.replaceState(null,'',location.pathname+(a?'#'+a:''));return}if(t)location.replace(EXPLICIT?t.replace(/\\/(?=$|[#?])/,'/index.html'):t)})();`;

export function homePage(c) {
  const p = { path: '', title: '', tone: 'dark', cls: 'is-home', inlineScript: HASH_REDIRECT.replace('EXPLICIT', c.explicit ? '1' : '0') };
  const partners = members.filter((m) => m.partner);
  const main = `<section class="hero" id="top" data-tone="dark">
${photo(c, 'dawn', 'pb-hero', { eager: true })}
<div class="wrap hero-in">
<p class="hero-k"><i></i><span>${esc(home.kicker)}</span></p>
<h1 class="hero-h m">${lines(home.h1)}</h1>
<p class="hero-lead">${esc(home.lead[0])}<span class="u">${esc(home.lead[1])}</span>${esc(home.lead[2])}</p>
<div class="hero-cta"><a class="tl" href="#services"><span>${esc(home.ctaServices)}</span>${arrow('d')}</a><a class="tl tl-gold" href="${c.l('contact/')}"><span>${esc(home.ctaContact)}</span>${arrow()}</a></div>
</div>
<p class="hero-scroll caps" aria-hidden="true"><i></i>Scroll</p>
</section>

<section class="st" id="about" data-tone="dark">
<div class="wrap st-in">
<p class="lab" data-rv><i></i>${esc(home.philosophy.label)}</p>
<p class="st-h m" data-st>${home.philosophy.lines.map((l) => `<span class="st-l">${units(l)}</span>`).join('')}</p>
<div class="st-about" data-rv>
<h2 class="lab"><i></i>${esc(home.about.label)}</h2>
<p>${esc(home.about.text)}</p>
<a class="tl tl-gold" href="${c.l('company/')}"><span>${esc(home.about.link)}</span>${arrow()}</a>
</div>
</div>
</section>

<section class="sv" id="services" data-tone="dark">
${photo(c, 'city', 'pb-sv')}
<p class="bigword" aria-hidden="true">Services</p>
<div class="wrap sv-in">
<div class="sv-l">
<h2 class="h2 m" data-rv="lines">${lines(home.services.h2)}</h2>
<p class="sv-lead" data-rv>${esc(home.services.lead)}</p>
<a class="tl tl-gold" href="${c.l('services/')}" data-rv><span>${esc(home.services.link)}</span>${arrow()}</a>
</div>
<ol class="sv-list">
${services.map((s) => `<li data-rv><a href="${c.l(`services/${s.slug}/`)}" style="view-transition-name:sv-${s.slug}"><span class="sv-no m">${s.no}</span><span class="sv-b"><span class="sv-t m">${s.phrases.map((l) => units(l)).join('<span class="sv-sep">・</span>')}</span><span class="sv-d">${esc(s.summary)}</span></span>${arrow()}</a></li>`).join('\n')}
</ol>
</div>
</section>

<section class="wy" id="why" data-tone="light">
<div class="wrap">
<div class="wy-top"><h2 class="h2 m" data-rv="lines">${lines([home.why.h2])}</h2><p class="wy-intro m" data-rv>${units(home.why.intro)}</p></div>
<ol class="wy-list">
${home.why.items.map((it, i) => `<li data-rv><span class="wy-no m" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3 class="wy-t m">${units(it.title)}</h3><p>${esc(it.text)}</p></li>`).join('\n')}
</ol>
</div>
</section>

${messageBlock(c, partners)}

<section class="mb" id="members" data-tone="light">
<p class="bigword bigword-l" aria-hidden="true">Members</p>
<div class="wrap">
<div class="mb-top">
<h2 class="h2 m" data-rv="lines">${lines([home.members.h2])}</h2>
<p data-rv>${esc(home.members.lead)}</p>
</div>
<ul class="mb-row">
${members.map((m) => `<li data-rv><a href="${c.l('members/')}#${m.id}">${pic(c, m, '(max-width:700px) 44vw, 13vw')}<span class="mb-n m">${esc(m.name)}</span><span class="mb-r">${m.titleParts.map((t) => `<span class="u">${esc(t)}</span>`).join('<span class="sl">／</span>')}</span><span class="mb-g">${esc(m.background)}</span></a></li>`).join('\n')}
</ul>
<a class="tl tl-navy" href="${c.l('members/')}" data-rv><span>${esc(home.members.link)}</span>${arrow()}</a>
</div>
</section>

${invite(c)}`;
  return page(c, p, main);
}

function messageBlock(c, partners) {
  return `<section class="ms" id="message" data-tone="light">
<div class="wrap ms-in">
<div class="ms-ph">
${partners.map((m) => `<figure data-rv>${pic(c, m, '(max-width:700px) 44vw, 22vw')}<figcaption><span class="ms-role">${esc(message.role)}</span><span class="ms-name m">${esc(m.name)}</span><span class="ms-bg">${esc(m.background)}</span></figcaption></figure>`).join('\n')}
</div>
<div class="ms-q">
<p class="lab lab-navy" data-rv><i></i>${esc(message.label)}</p>
<h2 class="ms-h m" data-rv="lines">${lines(message.h)}</h2>
<p class="ms-t" data-rv>${esc(message.text)}</p>
</div>
</div>
</section>`;
}

// ---------- サービス一覧 ----------
export function servicesPage(c) {
  const p = { path: 'services/', title: servicePage.h1, tone: 'dark', crumbs: [['トップ', ''], ['サービス', 'services/']], description: `${servicePage.lead1}${servicePage.lead2}` };
  const f = servicePage.finder;
  const main = `${pageHero(c, { crumbs: p.crumbs, h1: [['6つの', 'サービス領域']], lead: `<span>${esc(servicePage.lead1)}</span><span>${esc(servicePage.lead2)}</span>` })}
<section class="fd" data-tone="light">
<div class="wrap">
<div class="fd-box" data-finder hidden>
<h2 class="lab lab-navy"><i></i>${esc(f.h2)}</h2>
<p class="fd-help" id="fd-help">${esc(f.help)}</p>
<div class="fd-row"><label class="vh" for="fd-q">${esc(f.inputLabel)}</label><input id="fd-q" type="search" inputmode="search" autocomplete="off" placeholder="${esc(f.inputLabel)}" aria-describedby="fd-help"><button type="button" class="fd-clear" data-clear>${esc(f.clear)}</button></div>
<ul class="fd-keys">${f.keywords.map((k) => `<li><button type="button" data-key="${esc(k)}" aria-pressed="false">${esc(k)}</button></li>`).join('')}</ul>
<p class="fd-status" role="status" aria-live="polite" data-status data-all="${esc(f.statusAll)}">${esc(f.statusAll)}</p>
</div>
<ol class="sl-list" data-results>
${services.map((s) => `<li data-rv data-text="${esc([s.title, s.summary, ...s.themes.flatMap((t) => [t.title, t.desc])].join(' '))}"><a href="${c.l(`services/${s.slug}/`)}" style="view-transition-name:sv-${s.slug}"><span class="sl-no m">${s.no}</span><span class="sl-b"><span class="sl-t m">${s.phrases.map((l) => `<span class="sl-tl">${units(l)}</span>`).join('')}</span><span class="sl-d">${esc(s.summary)}</span></span><span class="sl-more">${esc(servicePage.more)}${arrow()}</span></a></li>`).join('\n')}
</ol>
<div class="fd-empty" data-empty hidden><p class="m">${esc(f.emptyTitle)}</p><p>${esc(f.emptyText)}</p><button type="button" class="tl tl-navy" data-clear><span>${esc(f.showAll)}</span>${arrow()}</button></div>
</div>
</section>
${invite(c)}`;
  return page(c, p, main);
}

// ---------- サービス詳細 ----------
export function serviceDetailPage(c, s) {
  const d = serviceDetail;
  const p = { path: `services/${s.slug}/`, title: s.title, tone: 'dark', description: s.summary, crumbs: [[d.crumbTop, ''], [d.crumbServices, 'services/'], [s.no, `services/${s.slug}/`]] };
  const consult = c.l('contact/') + `?topic=${s.key}`;
  const summary = s.keep.reduce((t, k) => t.replace(esc(k), `<span class="u">${esc(k)}</span>`), esc(s.summary));
  const others = services.filter((o) => o.key !== s.key);
  const main = `<section class="sd-hero" data-tone="dark">
${photo(c, s.key, 'pb-side', { eager: true })}
<div class="wrap sd-hero-in">
<nav class="crumb" aria-label="パンくず"><ol><li><a href="${c.l('')}">${d.crumbTop}</a></li><li><a href="${c.l('services/')}">${d.crumbServices}</a></li><li aria-current="page">${s.no}</li></ol></nav>
<p class="sd-no m" aria-hidden="true"><span>${s.no}</span><i></i><span class="sd-of">06</span></p>
<p class="vh">SERVICE ${s.no} / 06</p>
<h1 class="sd-h m" data-rv="lines" style="view-transition-name:sv-${s.slug}">${lines(s.phrases)}</h1>
<a class="tl tl-gold" href="${consult}" data-rv><span>${esc(d.consult)}</span>${arrow()}</a>
</div>
</section>
<nav class="sub" aria-label="このページの内容" data-tone="light"><div class="wrap sub-in"><div class="sub-l"><a href="#scope">${d.scope}</a>${s.hasTeam ? `<a href="#team">${d.team}</a>` : ''}<a href="#other-services">${d.other}</a></div><a class="sub-c" href="${consult}">${esc(d.consult)}${arrow()}</a></div></nav>
<section class="sc" id="scope" data-tone="light">
<div class="wrap sc-in">
<h2 class="lab lab-navy" data-rv><i></i>${d.scope}</h2>
<p class="sc-sum m" data-rv>${summary}</p>
${s.region ? `<p class="sc-region" data-rv>${esc(s.region)}</p>` : ''}
${s.themes.length ? `<ul class="sc-themes">${s.themes.map((t, i) => `<li id="${t.id}" data-rv><span class="sc-i m" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3 class="m">${esc(t.title)}</h3><p>${esc(t.desc)}</p></li>`).join('')}</ul>` : ''}
</div>
</section>
${s.hasTeam ? `<section class="tm" id="team" data-tone="light">
<div class="wrap tm-in">
<div class="tm-l"><h2 class="lab lab-navy" data-rv><i></i>${d.team}</h2>${s.teamLead ? `<p class="tm-lead" data-rv>${esc(s.teamLead)}</p>` : ''}</div>
<div class="tm-r">
<ul class="tm-list">${s.experts.map((id) => byId[id]).map((m) => `<li data-rv><a href="${c.l('members/')}#${m.id}">${pic(c, m, '96px')}<span class="tm-b"><strong class="m">${esc(m.name)}</strong><small>${m.titleParts.map((t) => `<span class="u">${esc(t)}</span>`).join('<span class="sl">／</span>')}</small></span>${arrow()}</a></li>`).join('')}</ul>
<a class="tl tl-navy" href="${c.l('members/')}?expertise=${s.key}" data-rv><span>${esc(d.teamLink)}</span>${arrow()}</a>
${s.notes.map((n) => `<p class="note" data-rv>${esc(n)}</p>`).join('')}
</div>
</div>
</section>` : ''}
<section class="ot" id="other-services" data-tone="light">
<div class="wrap">
<h2 class="lab lab-navy" data-rv><i></i>${d.other}</h2>
<ul class="ot-list">${others.map((o) => `<li data-rv><a href="${c.l(`services/${o.slug}/`)}"><span class="ot-no m">${o.no}</span><span class="ot-t m">${esc(o.title)}</span>${arrow()}</a></li>`).join('')}</ul>
<a class="tl tl-navy" href="${c.l('services/')}" data-rv><span>${esc(d.all)}</span>${arrow()}</a>
</div>
</section>
${invite(c)}`;
  return page(c, p, main);
}

// ---------- 主要メンバー ----------
export function membersPage(c) {
  const mp = memberPage;
  const p = { path: 'members/', title: mp.h1, tone: 'dark', description: mp.lead, crumbs: [['トップ', ''], [mp.h1, 'members/']] };
  const main = `${pageHero(c, { crumbs: p.crumbs, h1: [[mp.h1]], lead: esc(mp.lead) })}
<section class="mr" id="member-roster" data-tone="light">
<div class="wrap">
<h2 class="mr-h m" data-rv="lines">${lines([['専門性が、', '企業の変革を', '動かす']])}</h2>
<div class="flt" data-filter hidden>
<p class="flt-h"><span>${esc(mp.filterLabel)}</span><span data-count aria-live="polite">${members.length}名を表示</span></p>
<ul class="flt-o"><li><button type="button" data-f="all" aria-pressed="true">${mp.all}</button></li>${services.map((s) => `<li><button type="button" data-f="${s.key}" aria-pressed="false">${esc(s.title)}</button></li>`).join('')}</ul>
</div>
<div class="mr-list" data-members>
${members.map((m) => `<article class="mp${m.partner ? ' is-partner' : ''}" id="${m.id}" data-s="${m.services.join(' ')}" data-rv>
<div class="mp-ph">${pic(c, m, '(max-width:700px) 60vw, 24vw')}</div>
<div class="mp-b">
<p class="mp-role">${m.titleParts.map((t) => `<span class="u">${esc(t)}</span>`).join('<span class="sl">／</span>')}</p>
<h3 class="mp-n m">${esc(m.name)}<span class="mp-en caps">${esc(m.en)}</span></h3>
<p class="mp-bg">${esc(m.background)}</p>
<div class="mp-cols">
<div><h4 class="mp-l">${mp.expertiseLabel}</h4><ul class="mp-x">${m.expertise.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${m.bio.map((b) => `<p class="mp-bio">${esc(b)}</p>`).join('')}</div>
<div><h4 class="mp-l">${mp.servicesLabel}</h4><ul class="mp-s">${m.services.map((k) => `<li><a href="${c.l(`services/${byKey[k].slug}/`)}"><span>${esc(byKey[k].title)}</span>${arrow()}</a></li>`).join('')}</ul></div>
</div>
</div>
</article>`).join('\n')}
</div>
</div>
</section>
${invite(c)}`;
  return page(c, p, main);
}

// ---------- 会社概要 ----------
export function companyPage(c) {
  const co = company;
  const p = { path: 'company/', title: co.h1, tone: 'dark', description: co.lead, crumbs: [['トップ', ''], [co.h1, 'company/']] };
  const partners = members.filter((m) => m.partner);
  const main = `${pageHero(c, { crumbs: p.crumbs, h1: [[co.h1]], lead: esc(co.lead), bg: 'dawn' })}
<section class="cp" data-tone="light">
<div class="wrap cp-in">
<h2 class="lab lab-navy" data-rv><i></i>${co.profileH}</h2>
<dl class="cp-dl">${co.profile.map(([k, v]) => `<div data-rv><dt>${esc(k)}</dt><dd>${v.map((x, i) => `<span class="${i === 0 ? 'm cp-v' : 'cp-v2'}">${esc(x)}</span>`).join('')}</dd></div>`).join('')}</dl>
</div>
</section>
<section class="pv" data-tone="dark">
<div class="wrap pv-in">
<h2 class="lab" data-rv><i></i>${co.philosophyH}</h2>
<p class="st-h m" data-st>${home.philosophy.lines.map((l) => `<span class="st-l">${units(l)}</span>`).join('')}</p>
</div>
</section>
<section class="nm" data-tone="light">
<div class="wrap nm-in">
<div class="nm-l"><h2 class="lab lab-navy" data-rv><i></i>${co.nameH}</h2><p class="nm-h m" data-rv="lines">${lines(co.nameLead)}</p></div>
<ol class="nm-list">${co.nameItems.map(([t, x], i) => `<li data-rv><span class="nm-no m" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3 class="m">${esc(t)}</h3><p>${esc(x)}</p></li>`).join('')}</ol>
<p class="nm-close m" data-rv>${units(co.nameClosing)}</p>
</div>
</section>
${messageBlock(c, partners)}
<section class="sidecopy" data-tone="light"><div class="wrap"><p class="m" data-rv>${esc(co.sideCopy)}</p></div></section>
${invite(c)}`;
  return page(c, p, main);
}

// ---------- お問い合わせ ----------
export function contactPage(c) {
  const ct = contact;
  const p = { path: 'contact/', title: 'お問い合わせ', tone: 'dark', crumbs: [['トップ', ''], ['お問い合わせ', 'contact/']], description: `${invitation.copy[1]}${ct.composeNote}` };
  const main = `<section class="inv inv-page" data-tone="dark">
${photo(c, 'city', 'pb-inv pb-city', { eager: true })}
<div class="wrap inv-in">
<nav class="crumb" aria-label="パンくず"><ol><li><a href="${c.l('')}">トップ</a></li><li aria-current="page">お問い合わせ</li></ol></nav>
<p class="inv-en caps">${esc(invitation.en)}</p>
<h1 class="inv-h m" data-rv="lines">${lines(invitation.h)}</h1>
<p class="inv-copy" data-rv>${invitation.copy.map((t) => `<span>${esc(t)}</span>`).join('')}</p>
<div class="inv-act" data-rv>
<a class="inv-mail" href="mailto:${SITE.email}"><span class="inv-mail-a">${SITE.email}</span><span class="inv-mail-n">${esc(invitation.mailNote)}</span></a>
<a class="btn btn-gold" href="#mail"><span>${esc(ct.jump)}</span>${arrow('d')}</a>
</div>
</div>
</section>
<section class="cm" id="mail" data-tone="light">
<div class="wrap cm-in">
<h2 class="h2 m" data-rv="lines">${lines([['メールでの', 'お問い合わせ']])}</h2>
<div class="cm-r">
<div class="cm-box" data-composer hidden data-rv>
<label class="cm-l" for="topic">${ct.topicLabel}</label>
<p class="cm-help" id="topic-help">${ct.topicHelp}</p>
<div class="cm-sel"><select id="topic" name="topic" aria-describedby="topic-help"><option value="">${ct.topicNone}</option>${services.map((s) => `<option value="${s.key}">${esc(s.title)}</option>`).join('')}</select></div>
<p class="cm-selected" data-selected aria-live="polite" data-none="${esc(ct.selectedNone)}">${ct.selectedNone}</p>
<a class="btn btn-navy" data-compose href="mailto:${SITE.email}"><span>${ct.compose}</span>${arrow()}</a>
<p class="note">${ct.composeNote}</p>
</div>
<div class="cm-mail" data-rv>
<p class="cm-l">${ct.emailLabel}</p>
<p class="cm-addr"><a class="m" id="email-address" href="mailto:${SITE.email}">${SITE.email}</a><button type="button" class="cm-copy" data-copy hidden>${ct.copy}</button></p>
<p class="note" data-copy-status role="status">${ct.emailNote}</p>
</div>
<div class="cm-office" data-rv>
<h2 class="cm-l">${ct.officeH}</h2>
<p><span class="u">${SITE.postal}</span> <span class="u">${SITE.address}</span> <span class="u">${SITE.building}</span></p>
</div>
</div>
</div>
</section>`;
  return page(c, p, main);
}

// ---------- 採用情報 ----------
export function careersPage(c) {
  const cr = careers;
  const mail = `mailto:${SITE.email}?subject=${encodeURIComponent(cr.mailSubject)}`;
  const p = { path: 'careers/', title: '採用情報', tone: 'dark', crumbs: [['トップ', ''], ['採用情報', 'careers/']], description: cr.description };
  const main = `${pageHero(c, { crumbs: p.crumbs, h1: cr.h1.map((l) => [l]), lead: cr.lead.map((l) => `<span>${esc(l)}</span>`).join(''), extra: `<a class="tl tl-gold" href="#work" data-rv><span>${cr.toWork}</span>${arrow('d')}</a>`, bg: 'dawn' })}
<nav class="sub" aria-label="採用ページ" data-tone="light"><div class="wrap sub-in"><div class="sub-l"><a href="#work">${cr.nav[0]}</a><a href="#people">${cr.nav[1]}</a></div><a class="sub-c" href="#contact">${cr.nav[2]}${arrow('d')}</a></div></nav>
<section class="jb" id="work" data-tone="light">
<div class="wrap jb-in">
<div class="jb-l"><h2 class="h2 m" data-rv="lines">${lines([[cr.workH]])}</h2><p data-rv>${esc(cr.workLead)}</p></div>
<div class="jb-list">${cr.jobs.map(([en, q, a], i) => `<details data-rv${i === 0 ? ' open' : ''}><summary><span class="caps">${esc(en)}</span><strong class="m">${esc(q)}</strong><i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('')}</div>
</div>
</section>
<section class="pp" id="people" data-tone="light">
<div class="wrap pp-in">
<div class="pp-l"><h2 class="h2 m" data-rv="lines">${lines([[cr.peopleH]])}</h2><p data-rv>${esc(cr.peopleText)}</p><a class="tl tl-navy" href="${c.l('members/')}" data-rv><span>${cr.peopleLink}</span>${arrow()}</a></div>
<div class="pp-r">${cr.people.map((x) => `<figure data-rv>${pic(c, byId[x.id], '(max-width:700px) 44vw, 20vw')}<figcaption><span class="ms-role">${x.role}</span><span class="ms-name m">${x.name}</span><span class="ms-bg">${x.bg}</span><span class="pp-area">${esc(x.area)}</span></figcaption></figure>`).join('')}</div>
</div>
</section>
<section class="inv" id="contact" data-tone="dark">
${photo(c, 'dawn', 'pb-inv')}
<div class="wrap inv-in">
<h2 class="inv-h m" data-rv="lines">${lines([[cr.contactH]])}</h2>
<p class="inv-copy" data-rv><span>${cr.contactText}</span></p>
<div class="inv-act" data-rv>
<a class="inv-mail" href="${mail}"><span class="inv-mail-a">${SITE.email}</span></a>
<a class="btn btn-gold" href="${mail}"><span>${cr.contactCta}</span>${arrow()}</a>
</div>
</div>
</section>`;
  return page(c, p, main);
}

// ---------- 準備中ページ・404 ----------
export function pendingPage(c, key) {
  const x = pending[key];
  const p = { path: `${key}/`, title: x.h1, tone: 'dark', noindex: true, crumbs: [['トップ', ''], [x.h1, `${key}/`]] };
  const main = `${pageHero(c, { crumbs: p.crumbs, h1: [[x.h1]], lead: esc(x.lead) })}
<section class="pd" data-tone="light"><div class="wrap"><h2 class="lab lab-navy"><i></i>${pending.contactH}</h2><p><a class="m pd-mail" href="mailto:${SITE.email}">${SITE.email}</a></p></div></section>`;
  return page(c, p, main);
}

export function notFoundPage(c) {
  const p = { path: '404.html', title: 'ページが見つかりません', tone: 'dark', noindex: true };
  const main = `${pageHero(c, { h1: [['お探しのページは', '見つかりませんでした。']], lead: 'URLが変更されたか、ページが移動した可能性があります。', extra: `<a class="tl tl-gold" href="${c.l('')}"><span>トップへ戻る</span>${arrow()}</a>`, big: '404' })}`;
  return page(c, p, main);
}

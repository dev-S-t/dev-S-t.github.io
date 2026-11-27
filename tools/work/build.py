"""Writes the Design loop's case study pages: design/work/<slug>/index.html and design/work/<slug>.md.

The content is Abhishek's, from the case studies he wrote for Fragment (tools/work/source.json, taken from
Exp/case-studies/case-studies.json), plus tools/work/extra.json for what those files do not have. The agency "we" is
turned into his "I" here; every sentence that changes is marked as a draft for him to review, as are the parts
Claude wrote (my role, gain, loss).

Run from the repo root:  python tools/work/build.py
The output is plain static HTML; the site has no build step.
"""
import html, io, json, os, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = json.load(io.open(os.path.join(ROOT, 'tools/work/source.json'), encoding='utf-8'))
EXTRA = json.load(io.open(os.path.join(ROOT, 'tools/work/extra.json'), encoding='utf-8'))
ORDER = EXTRA['order']
SITE = 'https://human-in-loop.dev'

e = lambda s: html.escape(s or '', quote=True)
DRAFT = ' class="draft" data-by="claude"'


def mine(text):
    """The agency's 'we' becomes Abhishek's 'I'. Returns (text, changed)."""
    t = text
    for a, b in ((r'\bWe\b', 'I'), (r'\bwe\b', 'I'), (r'\bOur\b', 'My'), (r'\bour\b', 'my'), (r'\bus\b', 'me')):
        t = re.sub(a, b, t)
    return t, t != text


def para(text, tag='p', cls=''):
    t, changed = mine(text)
    c = (' class="' + cls + (' draft"' if changed else '"')) if cls else (' class="draft"' if changed else '')
    by = ' data-by="claude"' if changed else ''
    return f'<{tag}{c}{by}>{e(t)}</{tag}>'


def media(slug, src):
    """/images/cases/<slug>/x.webp -> /assets/img/work/<slug>/x.webp; /videos/cases/x -> /assets/video/work/x"""
    name = src.split('/')[-1]
    return f'/assets/video/work/{name}' if '/videos/' in src else f'/assets/img/work/{slug}/{name}'


def img(slug, m, alt='', cls='', eager=False):
    return (f'<img{" class=" + chr(34) + cls + chr(34) if cls else ""} src="{media(slug, m["src"])}" alt="{e(alt)}" '
            f'width="{m["w"]}" height="{m["h"]}"{"" if eager else " loading=" + chr(34) + "lazy" + chr(34)} decoding="async">')


CHAPTERS = [('overview', 'Overview'), ('problem', 'Problem'), ('research', 'Research'), ('strategy', 'Strategy'),
            ('solution', 'Solution'), ('impact', 'Impact')]

# the Design loop's header pieces, reused so the case pages feel like the same file
BACK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5.5M11 6l-6 6 6 6"/></svg>'
ARROW_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13.5M13 6l6 6-6 6"/></svg>'
CURSOR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l14 8-6 1.5L9 18 4 2z"/></svg>'
HANDLES = '<span class="wk-h" aria-hidden="true"></span>' * 4

# One mark per chapter, drawn in a line, with the Design loop's dots gathering round it (How I work's particles).
# find, sketch, build and ship are his marks from How I work; the person is new, in the same hand.
MARKS = {
    'problem': 'M42 42 m-24 0 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0 M60 60 L84 84',
    'research': 'M50 34 m-15 0 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M18 88 C 18 62, 82 62, 82 88',
    'strategy': 'M16 82 L22 62 L66 18 L82 34 L38 78 Z M58 26 L74 42',
    'solution': 'M14 30 L50 12 L86 30 L86 70 L50 88 L14 70 Z M14 30 L50 48 L86 30 M50 48 L50 88',
    'impact': 'M50 10 C 66 22, 70 44, 66 66 L34 66 C 30 44, 34 22, 50 10 Z M34 66 L22 80 L36 76 M66 66 L78 80 L64 76 M44 70 L50 90 L56 70',
}


def dotmark(key):
    return (f'<div class="wk-dotmark" aria-hidden="true"><canvas></canvas>'
            f'<svg viewBox="0 0 100 100"><path pathLength="1" d="{MARKS[key]}"/></svg></div>')


def page(slug):
    c, m, x = SRC[slug]['content'], SRC[slug]['media'], EXTRA[slug]
    i = ORDER.index(slug)
    nxt = ORDER[(i + 1) % len(ORDER)]
    nc = SRC[nxt]['content']
    url = f'{SITE}/design/work/{slug}/'
    client = c['client']
    role = x['role'] or 'Role to come'
    season = x['season']
    duration = x['duration'] or c['timeline']
    metric = c['metrics'][0] if c.get('metrics') else None
    desc = c['meta']['description']

    sol = c['solutions']['items']
    sol_imgs = m['solutions']
    fan = [sol_imgs[k][0] for k in (0, 1, 2) if k < len(sol_imgs)]

    out = []
    w = out.append

    # ---------- head ----------
    w(f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script>document.documentElement.classList.add('js')</script>
  <title>{e(client)}: a case study by Abhishek Sharma — the Design loop — human-in-loop.dev</title>
  <meta name="description" content="{e(desc)}">
  <meta name="theme-color" content="#FFFFFF">
  <link rel="canonical" href="{url}">
  <link rel="alternate" type="text/markdown" title="{e(client)} case study in Markdown" href="{SITE}/design/work/{slug}.md">
  <meta property="og:title" content="{e(c['title'])}">
  <meta property="og:description" content="{e(desc)}">
  <meta property="og:url" content="{url}">
  <meta property="og:type" content="article">
  <meta property="og:image" content="{SITE}{media(slug, m['hero']['src'])}">
  <meta property="og:image:alt" content="{e(client)}: the redesigned website">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{e(c['title'])}">
  <meta name="twitter:description" content="{e(desc)}">
  <meta name="twitter:image" content="{SITE}{media(slug, m['hero']['src'])}">
  <script type="application/ld+json">
  {{
    "@context": "https://schema.org",
    "@graph": [
      {{
        "@type": "CreativeWork",
        "@id": "{url}#work",
        "url": "{url}",
        "name": {json.dumps(c['title'], ensure_ascii=False)},
        "about": {json.dumps(client, ensure_ascii=False)},
        "description": {json.dumps(desc, ensure_ascii=False)},
        "image": "{SITE}{media(slug, m['hero']['src'])}",
        "creator": {{ "@id": "{SITE}/#abhishek" }},
        "isPartOf": {{ "@id": "{SITE}/design/#page" }}
      }},
      {{
        "@type": "BreadcrumbList",
        "itemListElement": [
          {{ "@type": "ListItem", "position": 1, "name": "Home", "item": "{SITE}/" }},
          {{ "@type": "ListItem", "position": 2, "name": "The Design loop", "item": "{SITE}/design/" }},
          {{ "@type": "ListItem", "position": 3, "name": {json.dumps(client, ensure_ascii=False)}, "item": "{url}" }}
        ]
      }}
    ]
  }}
  </script>
  <link rel="preload" href="/assets/fonts/local/canela-thin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/outfit-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="{media(slug, m['video']['poster'])}" as="image">
  <link rel="stylesheet" href="/assets/css/design.css">
  <link rel="stylesheet" href="/assets/css/work.css">
  <link rel="stylesheet" href="/assets/css/foot.css">
  <script src="/assets/js/vendor/gsap.min.js" defer></script>
  <script src="/assets/js/work.js" defer></script>
  <script src="/assets/js/foot.js" defer></script>
  <link rel="icon" type="image/svg+xml" href="/assets/img/favicon.svg">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
</head>
<body class="dz wk">
  <a class="skip" href="#main">Skip to content</a>
  <!--
    A case study on the Design loop, laid out after Ada da Silva's Cheers project page (adasilv2.framer.website):
    a title card, a chapter bar, full-bleed moments, the final screens. The words are Abhishek's, from the case
    studies he wrote at Fragment; text marked class="draft" is a first draft (his "we" made "I", and the parts Claude
    wrote) for him to rewrite. Written by tools/work/build.py.
  -->
  <canvas class="dz-trail" aria-hidden="true"></canvas>

  <header class="wk-top">
    <a class="wk-back quipped" href="/design/#projects" aria-label="Back to the Design loop">{BACK_SVG}<span class="quip wk-q-back" aria-hidden="true" data-by="claude">back to the loop</span></a>
    <nav class="wk-chapters" aria-label="Chapters">
      <span class="wk-pill" aria-hidden="true"></span>
''')
    for cid, label in CHAPTERS:
        w(f'      <a href="#{cid}">{label}</a>\n')
    w(f'''    </nav>
    <a class="dz-btn dz-btn-blue dz-talk wk-talk" href="/design/#contact"><span class="dz-roll"><span>Let's Contact</span><span aria-hidden="true">Let's Contact</span></span></a>
  </header>

  <main id="main">
''')

    # ---------- the title card (Ada's opening) ----------
    w(f'''    <section class="wk-intro" id="overview" aria-labelledby="wk-title">
      <div class="wk-card">
        {('<p class="wk-season">' + e(season) + '</p>') if season else ''}
        <h1 id="wk-title" class="wk-name"><span class="wk-sel">{e(client)}{HANDLES}<span class="wk-mate" aria-hidden="true">{CURSOR_SVG}<b>Abhishek</b></span></span></h1>
        <p class="wk-head">{e(c['title'])}</p>
        <dl class="wk-meta">
          <div><dt>Main role</dt><dd{'' if x['role'] else ' class="wk-todo"'}>{e(role)}</dd></div>
          <div><dt>Duration</dt><dd>{e(duration)}</dd></div>
          <div><dt>Sector</dt><dd>{e(c['sector'])}</dd></div>
        </dl>
        <div class="wk-fan" aria-hidden="true">{''.join(img(slug, f, '', 'wk-fan-' + str(k)) for k, f in enumerate(fan))}</div>
      </div>
      <figure class="wk-film">
        <video class="wk-video" muted loop playsinline preload="metadata" poster="{media(slug, m['video']['poster'])}" data-src="{media(slug, m['video']['src'])}" aria-label="{e(client)}: the new site in use"></video>
      </figure>
    </section>

    <section class="wk-sec wk-overview" aria-labelledby="ov-title">
      <div class="wk-two">
        <div>
          <h2 id="ov-title">Project overview</h2>
          {para(c['overview'])}
        </div>
        <div class="wk-side">
''')
    if metric:
        w(f'''          <p class="wk-metric quipped" tabindex="0"><b>{e(metric['value'])}</b><span>{e(metric['label'])}</span><span class="quip wk-q-metric" aria-hidden="true" data-by="claude">measured, not vibes.</span></p>
''')
    w(f'''          <h3 class="wk-k">Delivered</h3>
          {para(c['deliverables'])}
          <h3 class="wk-k">What it took</h3>
          <ul class="wk-chips">{''.join('<li>' + e(s) + '</li>' for s in c['services'])}</ul>
        </div>
      </div>
      <div class="wk-two wk-role">
        <h2>My role</h2>
        <div>
''')
    if x['my_role']:
        for p in x['my_role']:
            w(f'          <p{DRAFT}>{e(p)}</p>\n')
    else:
        w('          <p class="wk-todo">Abhishek, add your role on this project here.</p>\n')
    w('''        </div>
      </div>
    </section>

''')

    # ---------- problem ----------
    w(f'''    <section class="wk-sec wk-problem" id="problem" aria-labelledby="pb-title">
      <p class="dz-eyebrow">// 01 The problem</p>
      <h2 id="pb-title">Where it was breaking</h2>
      <div class="wk-pb">
        <div class="wk-board" data-label="For the people buying">
          <h3 class="wk-k wk-board-k">For the people buying</h3>
          <ul class="wk-notes">
''')
    tilt = [-4, 3, -2, 5, -3, 2]
    drop = [0, 28, -6, 18, 6, -10]
    for k, b in enumerate(c['problem']['user']):
        w(f'            <li class="wk-note" tabindex="0" style="--r:{tilt[k % 6]}deg;--y:{drop[k % 6]}px"><p class="wk-ask">{e(b["title"])}</p>{para(b["body"])}<span class="wk-note-by" aria-hidden="true">Buyer</span></li>\n')
    w('''          </ul>
        </div>
        <svg class="wk-pb-link" viewBox="0 0 120 80" aria-hidden="true"><path pathLength="1" d="M4 70 C 40 70, 50 10, 108 12"/><path class="wk-pb-head" d="M100 6 L110 12 L101 19"/></svg>
        <div class="wk-pb-side">
          <h3 class="wk-k">For the business</h3>
          <ol class="wk-list">
''')
    for k, b in enumerate(c['problem']['business']):
        w(f'            <li><span class="wk-n">{k + 1:02d}</span><div><h4>{e(b["title"])}</h4>{para(b["body"])}</div></li>\n')
    w(f'''          </ol>
        </div>
      </div>
    </section>

    <section class="wk-band" aria-label="{e(metric['label'] if metric else client)}">
      <video class="wk-video" muted loop playsinline preload="none" poster="{media(slug, m['band']['poster'])}" data-src="{media(slug, m['band']['src'])}" aria-hidden="true"></video>
      <div class="wk-band-in">
        <p class="wk-band-k">The result</p>
        <p class="wk-band-t">{e(c['title'])}</p>
      </div>
    </section>

''')

    # ---------- research ----------
    w(f'''    <section class="wk-sec wk-research" id="research" aria-labelledby="rs-title">
      <p class="dz-eyebrow">// 02 Research</p>
      <div class="wk-two">
        <h2 id="rs-title">Who it was for</h2>
        <div>{para(c['research'])}</div>
      </div>
''')
    if c.get('quote'):
        w(f'      <blockquote class="wk-quote">{para(c["quote"])}</blockquote>\n')
    w(f'''      <figure class="wk-frame wk-wide" data-label="Research">{img(slug, m['research'], client + ': research findings')}{HANDLES}</figure>
      <div class="wk-personas">
        <div class="wk-tabs" role="tablist" aria-label="Personas">
''')
    for k, p in enumerate(c['personas']):
        w(f'          <button role="tab" id="pt-{k}" aria-controls="pp-{k}" aria-selected="{"true" if k == 0 else "false"}" tabindex="{0 if k == 0 else -1}">{e(p["name"])}</button>\n')
    w('        </div>\n')
    for k, p in enumerate(c['personas']):
        pm = m['personas'][k] if k < len(m.get('personas', [])) else None
        w(f'''        <div class="wk-persona" role="tabpanel" id="pp-{k}" aria-labelledby="pt-{k}"{"" if k == 0 else " hidden"}>
          {('<figure class="wk-persona-img">' + img(slug, pm, 'Persona: ' + p['name']) + '</figure>') if pm else ''}
          <div class="wk-persona-t">
            <h3>{e(p['name'])}</h3>
            <p class="wk-age">{e(p['age'])}</p>
            {para(p['profile'], cls='wk-profile')}
            <dl class="wk-grid4">
              <div><dt>Goals</dt><dd>{e(p['goals'])}</dd></div>
              <div><dt>Pains</dt><dd>{e(p['pains'])}</dd></div>
              <div><dt>Needs</dt><dd>{e(p['needs'])}</dd></div>
              <div><dt>Deciding factors</dt><dd>{e(p['factors'])}</dd></div>
            </dl>
          </div>
        </div>
''')
    w('''      </div>
    </section>

''')

    # ---------- strategy: process, architecture, journey ----------
    w(f'''    <section class="wk-sec wk-strategy" id="strategy" aria-labelledby="st-title">
      <p class="dz-eyebrow">// 03 Strategy</p>
      <h2 id="st-title">How it came together</h2>
      <ol class="wk-process">
''')
    for k, p in enumerate(c['process']):
        w(f'        <li><span class="wk-dot" aria-hidden="true"></span><span class="wk-n">{k + 1:02d}</span><h3>{e(p["title"])}</h3><p>{e(p["body"])}</p></li>\n')
    w(f'''      </ol>
      <div class="wk-two wk-ia">
        <div>
          <h3 class="wk-h3">Information architecture</h3>
          {para(c['ia']['body'])}
        </div>
        <ul class="wk-ia-list">
''')
    for k, it in enumerate(c['ia']['items']):
        w(f'          <li><span class="wk-n">{k + 1:02d}</span><h4>{e(it["title"])}</h4>{para(it["body"])}</li>\n')
    w('        </ul>\n      </div>\n')
    if m.get('ia'):
        w(f'      <figure class="wk-frame wk-wide" data-label="Information architecture">{img(slug, m["ia"], client + ": the new information architecture")}{HANDLES}</figure>\n')
    w(f'''      <div class="wk-journey">
        <div class="wk-two">
          <h3 class="wk-h3">The journey</h3>
          {para(c['journey']['body'])}
        </div>
        <ol class="wk-stages">
          <svg class="wk-stages-line" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1000 40"><path pathLength="1" d="M0 20 C 125 0, 125 40, 250 20 S 375 0, 500 20 S 625 40, 750 20 S 875 0, 1000 20"/></svg>
''')
    for k, s in enumerate(c['journey']['stages']):
        w(f'          <li><span class="wk-dot" aria-hidden="true"></span><h4>{e(s["title"])}</h4><p>{e(s["body"])}</p></li>\n')
    w('''        </ol>
      </div>
    </section>

''')

    # ---------- solution ----------
    w(f'''    <section class="wk-sec wk-solution" id="solution" aria-labelledby="so-title">
      <p class="dz-eyebrow">// 04 Solution</p>
      <div class="wk-two">
        <h2 id="so-title">What I changed, screen by screen</h2>
        <div>{para(c['solutions']['intro'])}</div>
      </div>
      <ol class="wk-sols">
''')
    for k, s in enumerate(sol):
        si = sol_imgs[k][0] if k < len(sol_imgs) else None
        w(f'''        <li class="wk-sol">
          {('<figure class="wk-frame" data-label="' + f'{k + 1:02d}' + ' / ' + e(mine(s['title'])[0]) + '">' + img(slug, si, client + ': ' + mine(s['title'])[0]) + HANDLES + '</figure>') if si else ''}
          <div class="wk-sol-t">
            <span class="wk-n">{k + 1:02d}</span>
            {para(s['title'], 'h3')}
            <div class="wk-ba">
              <div class="wk-before"><p class="wk-k">Before</p>{para(s['problem'])}</div>
              <div class="wk-after"><p class="wk-k">After</p>{para(s['solution'])}</div>
            </div>
          </div>
        </li>
''')
    w('''      </ol>
    </section>

''')

    # ---------- final screens ----------
    sc = m.get('screens', [])
    if sc:
        w('''    <section class="wk-sec wk-screens" aria-labelledby="fs-title">
      <p class="dz-eyebrow">// The final screens</p>
      <h2 id="fs-title">The whole page, top to bottom</h2>
      <p class="wk-hint" aria-hidden="true">Point at a screen to scroll it.</p>
      <div class="wk-devices">
''')
        w(f'        <figure class="wk-browser"><span class="wk-bar" aria-hidden="true"><i></i><i></i><i></i></span><div class="wk-scroll">{img(slug, sc[0], client + ": the full desktop page")}</div></figure>\n')
        if len(sc) > 1:
            w(f'        <figure class="wk-phone"><div class="wk-scroll">{img(slug, sc[1], client + ": the full mobile page")}</div></figure>\n')
        w('      </div>\n    </section>\n\n')

    # ---------- impact: gain and loss ----------
    w('''    <section class="wk-sec wk-impact" id="impact" aria-labelledby="im-title">
      <p class="dz-eyebrow">// 05 Impact</p>
      <h2 id="im-title">What was riding on it</h2>
      <div class="wk-gl">
        <div class="wk-gain">
          <svg class="wk-spark" viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 72 C 50 70, 70 60, 110 52 S 170 40, 200 26 S 260 10, 300 6"/></svg>
          <h3>Gain</h3>
          <p class="wk-gl-q">If it works, the business gains</p>
          <dl>
''')
    for k, t in x['gain']:
        w(f'            <div><dt>{e(k)}</dt><dd{DRAFT}>{e(t)}</dd></div>\n')
    w('''          </dl>
        </div>
        <div class="wk-loss">
          <svg class="wk-spark" viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 8 C 50 10, 70 22, 110 30 S 170 44, 200 56 S 260 70, 300 74"/></svg>
          <h3>Loss</h3>
          <p class="wk-gl-q">If it fails, the business loses</p>
          <dl>
''')
    for k, t in x['loss']:
        w(f'            <div><dt>{e(k)}</dt><dd{DRAFT}>{e(t)}</dd></div>\n')
    w('''          </dl>
        </div>
      </div>
    </section>

''')

    # ---------- next ----------
    w(f'''    <section class="wk-next" aria-labelledby="nx-title">
      <p class="wk-cta-t" id="nx-title">{e(c['cta']['title'])}</p>
      <div class="wk-cta-btns">
        <a class="dz-btn dz-btn-blue dz-btn-lg dz-talk" href="/design/#contact"><span class="dz-roll"><span>Let's Contact</span><span aria-hidden="true">Let's Contact</span></span></a>
        <a class="dz-btn dz-btn-line dz-btn-lg dz-tilt" href="/design/#projects">All projects</a>
      </div>
      <a class="wk-next-card" href="/design/work/{nxt}/">
        <span class="wk-next-k">Next case study</span>
        <span class="wk-next-n">{e(nc['client'])}</span>
        <span class="wk-next-h">{e(nc['title'])}</span>
        <span class="wk-next-go" aria-hidden="true">{ARROW_SVG}</span>
        {img(nxt, SRC[nxt]['media']['hero'], '', 'wk-next-img')}
      </a>
    </section>
  </main>

''')
    w(FOOTER)
    w('</body>\n</html>\n')
    s = ''.join(out)
    for key in MARKS:
        a = f'id="{key}" aria-labelledby='
        i = s.index(a)
        j = s.index('>\n', i) + 2
        s = s[:j] + '      ' + dotmark(key) + '\n' + s[j:]
    return s


def md(slug):
    c, x = SRC[slug]['content'], EXTRA[slug]
    L = [f"# {c['client']}: {c['title']}", '',
         f"A case study by Abhishek Sharma on the Design loop. HTML: {SITE}/design/work/{slug}/", '',
         f"- Role: {x['role'] or 'to come'}", f"- Duration: {x['duration'] or c['timeline']}", f"- Sector: {c['sector']}"]
    if x['season']:
        L.append(f"- Season: {x['season']}")
    for mt in c.get('metrics', []):
        L.append(f"- Result: {mt['value']} {mt['label'].lower()}")
    L += ['', '## Overview', '', mine(c['overview'])[0], '', mine(c['deliverables'])[0], '',
          'Services: ' + ', '.join(c['services']) + '.', '']
    if x['my_role']:
        L += ['## My role', ''] + [p + '\n' for p in x['my_role']]
    L += ['## The problem', '', '### For the business', '']
    L += [f"- **{b['title']}.** {mine(b['body'])[0]}" for b in c['problem']['business']]
    L += ['', '### For the people buying', '']
    L += [f"- **{b['title']}** {mine(b['body'])[0]}" for b in c['problem']['user']]
    L += ['', '## Research', '', mine(c['research'])[0], '']
    if c.get('quote'):
        L += ['> ' + mine(c['quote'])[0], '']
    for p in c['personas']:
        L += [f"### {p['name']} ({p['age']})", '', mine(p['profile'])[0], '', f"- Goals: {p['goals']}",
              f"- Pains: {p['pains']}", f"- Needs: {p['needs']}", f"- Deciding factors: {p['factors']}", '']
    L += ['## Strategy', '', '### Process', '']
    L += [f"{k + 1}. **{p['title']}.** {p['body']}" for k, p in enumerate(c['process'])]
    L += ['', '### Information architecture', '', mine(c['ia']['body'])[0], '']
    L += [f"- **{it['title']}.** {mine(it['body'])[0]}" for it in c['ia']['items']]
    L += ['', '### The journey', '', mine(c['journey']['body'])[0], '']
    L += [f"{k + 1}. **{s['title']}.** {s['body']}" for k, s in enumerate(c['journey']['stages'])]
    L += ['', '## Solution', '', mine(c['solutions']['intro'])[0], '']
    for k, s in enumerate(c['solutions']['items']):
        L += [f"### {k + 1}. {mine(s['title'])[0]}", '', f"Before: {mine(s['problem'])[0]}", '',
              f"After: {mine(s['solution'])[0]}", '']
    L += ['## Impact', '', '### Gain: if it works, the business gains', '']
    L += [f"- **{k}.** {t}" for k, t in x['gain']]
    L += ['', '### Loss: if it fails, the business loses', '']
    L += [f"- **{k}.** {t}" for k, t in x['loss']]
    L += ['']
    return '\n'.join(L)


# the shared footer, as on the About page, the home page and the Design loop
_about = io.open(os.path.join(ROOT, 'design/index.html'), encoding='utf-8').read()
_a = _about.index('  <!-- The footer, after oryzo.ai')
_b = _about.index('  </footer>') + len('  </footer>\n')
FOOTER = _about[_a:_b]

for slug in ORDER:
    d = os.path.join(ROOT, 'design/work', slug)
    os.makedirs(d, exist_ok=True)
    io.open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(slug))
    io.open(os.path.join(ROOT, 'design/work', slug + '.md'), 'w', encoding='utf-8', newline='\n').write(md(slug))
    print('wrote', slug)

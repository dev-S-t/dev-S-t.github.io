"""Build a standalone copy of the design pages for github.com/SharmaAbhishek28/abhishek-sharma,
served by GitHub Pages at https://sharmaabhishek28.github.io/abhishek-sharma/.

The copy has the Design page as its home, the About page and the case studies under it, and only
the assets those pages load. Root paths are rewritten to /abhishek-sharma/, and links to the other
loops' pages go to human-in-loop.dev. The human-in-loop logo is left out (favicon, footer mark,
sketchbook cover, and the figure in the footer stream), and so is Canela, until a web licence is
confirmed.

Usage, from anywhere:
  python -P tools/portfolio/build_portfolio.py [out dir]
The out dir defaults to ../abhishek-sharma next to this repo; its .git folder is kept, so a clone
of the portfolio repo can be rebuilt in place, then committed and pushed from there.
"""
import os, re, sys, shutil

SRC = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(SRC), 'abhishek-sharma')
SLUG = 'abhishek-sharma'
BASE = f'https://sharmaabhishek28.github.io/{SLUG}/'
HIL = 'https://human-in-loop.dev'

PAGES = {  # source -> destination
    'design/index.html': 'index.html',
    'design/about/index.html': 'about/index.html',
    'design.md': 'index.md',
    'design/work/index.html': 'work/index.html',
    'design/work.md': 'work.md',
    'design/about.md': 'about.md',
    'assets/img/design/about/SOURCES.md': 'assets/img/design/about/SOURCES.md',
}
for d in os.listdir(os.path.join(SRC, 'design/work')):
    p = f'design/work/{d}'
    if os.path.isdir(os.path.join(SRC, p)):
        PAGES[f'{p}/index.html'] = f'work/{d}/index.html'
    elif d.endswith('.md'):
        PAGES[p] = f'work/{d}'

# The eight new case studies are built elsewhere (portfolio-cases: npm run portfolio) and take the place of
# any page here with the same address.
CASES = os.path.join(os.path.dirname(SRC), 'portfolio-cases', 'dist-portfolio')
if os.path.isdir(CASES):
    for d in os.listdir(os.path.join(CASES, 'work')):
        for k in [k for k, v in PAGES.items() if v == f'work/{d}' or v.startswith(f'work/{d}/')]:
            del PAGES[k]

TEXT = ('.html', '.css', '.js', '.md', '.txt', '.svg', '.json')
Q = r'(?<=["\'(\s])'  # a root path starts right after a quote, a bracket or a space


def rewrite(s, path):
    s = s.replace(f'{HIL}/design.md', BASE + 'index.md')
    s = s.replace(f'{HIL}/design/', BASE)
    s = s.replace(f'{HIL}/assets/', BASE + 'assets/')
    if path.endswith(('.html', '.md')):  # links between his own pages stay inside the copy
        s = re.sub(r'(<a [^>]*href=")' + re.escape(BASE), r'\1/' + SLUG + '/', s)
    s = re.sub(Q + r'/design\.md', f'/{SLUG}/index.md', s)
    s = re.sub(Q + r'/design/', f'/{SLUG}/', s)
    s = re.sub(Q + r'/assets/', f'/{SLUG}/assets/', s)
    if path.endswith(('.html', '.md')):
        # every other root link leaves for human-in-loop.dev, where those pages live
        s = re.sub(r'href="/(?!' + SLUG + r'/)', f'href="{HIL}/', s)
        s = re.sub(r'\]\(/(?!' + SLUG + r'/)', f']({HIL}/', s)
    if path.endswith('.html'):
        # no human-in-loop logo: no favicon, no footer mark
        s = re.sub(r'\s*<link rel="(icon|apple-touch-icon)"[^>]*>', '', s)
        s = re.sub(r'\s*<span class="ab-foot-mark" aria-hidden="true"></span>', '', s)
        # Canela has no web licence: no preload
        s = re.sub(r'\s*<link rel="preload" href="[^"]*canela[^"]*"[^>]*>', '', s)
    if path.endswith('.css'):
        s = re.sub(r'@font-face\s*\{[^}]*canela[^}]*\}\s*', '', s)
        s = re.sub(r'\.ab-foot-mark\s*\{[^}]*\}\s*', '', s)
    if path.endswith('world.js'):
        a = f"const logoTex = await imgTex('/{SLUG}/assets/img/logo.svg', 1024);"
        assert a in s, 'logo line moved'
        s = s.replace(a, 'const logoTex = null; // no human-in-loop logo in the standalone portfolio')
        b = '  // making an experience better: the figure in the loop, on the cover\n  {'
        assert b in s, 'logo block moved'
        s = s.replace(b, '  // making an experience better: the figure in the loop, on the cover (only with the logo)\n  if (logoMat) {')
    if path.endswith('foot.js'):
        # the figure from the mark is the logo: leave him out, and the lines just drift in their stream
        a = f"      if (!MB) loadScript('/{SLUG}/assets/js/figure/mark.js').then(() => loadScript('/{SLUG}/assets/js/figure/markbody.js')).then(() => {{ MB = window.MarkBody; }}).catch(() => {{}});\n"
        assert a in s, 'figure load moved'
        s = s.replace(a, '')
        b = 'R = K * 1.05;'
        assert b in s, 'reach moved'
        s = s.replace(b, 'R = 0;')
    if path.endswith('.html'):
        s = re.sub(r'(<meta charset="[^"]*">)', r'\1\n  <link rel="icon" href="data:,">', s, count=1, flags=re.I)
    return s


if os.path.exists(OUT):
    for n in os.listdir(OUT):
        if n == '.git':
            continue
        p = os.path.join(OUT, n)
        shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
os.makedirs(OUT, exist_ok=True)

todo, done, missing = list(PAGES.items()), set(), []
ref = re.compile(r'/' + SLUG + r'/(assets/[^"\'()\s?#,]+)')
while todo:
    src, dst = todo.pop()
    if dst in done:
        continue
    done.add(dst)
    sp, dp = os.path.join(SRC, src), os.path.join(OUT, dst)
    if not os.path.exists(sp):
        missing.append(src); continue
    if os.path.isdir(sp):  # a folder the scripts build file names in: take it whole
        for n in os.listdir(sp):
            r = src.rstrip('/') + '/' + n
            todo.append((r, r))
        continue
    if 'fonts/local' in src or src.endswith('logo.svg') or src.endswith('favicon.svg'):
        continue
    os.makedirs(os.path.dirname(dp), exist_ok=True)
    if src.endswith(TEXT):
        s = rewrite(open(sp, encoding='utf-8').read(), src)
        open(dp, 'w', encoding='utf-8', newline='').write(s)
        for m in set(ref.findall(s)):
            todo.append((m, m))
        if src.endswith('.js'):  # relative module imports
            for m in re.findall(r'''(?:from|import\()\s*['"](\.{1,2}/[^'"]+)['"]''', s):
                r = os.path.normpath(os.path.join(os.path.dirname(src), m)).replace('\\', '/')
                todo.append((r, r))
    else:
        shutil.copyfile(sp, dp)

if os.path.isdir(CASES):
    shutil.copytree(CASES, OUT, dirs_exist_ok=True)
    for r, _, fs in os.walk(os.path.join(OUT, 'work')):  # pictures those pages borrow from this repo
        for f in fs:
            if f.endswith('.html'):
                for m in set(ref.findall(open(os.path.join(r, f), encoding='utf-8').read())):
                    a, b = os.path.join(SRC, m), os.path.join(OUT, m)
                    if '\\' in m or os.path.exists(b):
                        continue
                    if not os.path.isfile(a):
                        missing.append(f'{f}: {m}'); continue
                    os.makedirs(os.path.dirname(b), exist_ok=True); shutil.copyfile(a, b)

open(os.path.join(OUT, '.nojekyll'), 'w').close()
size = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(OUT) if '.git' not in os.path.relpath(r, OUT).split(os.sep) for f in fs)
print(len(done), 'files,', round(size / 1e6, 1), 'MB')
print('missing:', [m for m in missing if 'fonts/local' not in m])

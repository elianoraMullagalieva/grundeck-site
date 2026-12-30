#!/usr/bin/env python3
"""Собирает сайт в папку для хостинга: python3 _deploy.py [--v10] [--open]
Без ключа – версия 9.0, --v10 – версия 10.0 в отдельную папку.
Страницы кладутся в корень, картинки и видео — рядом. --open снимает запрет для поисковиков (только в день запуска).
Ключи (.env) сюда не попадают: их создают на хостинге, на уровень выше папки сайта."""
import re, sys, shutil, pathlib, subprocess
R = pathlib.Path(__file__).resolve().parent; V10 = '--v10' in sys.argv; SRC = R / ('v10-0' if V10 else 'v9-0'); OUT = R.parent / ('GRÜNDECK · сайт на хостинг 10.0' if V10 else 'GRÜNDECK · сайт на хостинг')
MARK = OUT / '.gd-deploy'
if OUT.exists() and any(OUT.iterdir()) and not MARK.exists(): sys.exit('Папка занята чужими файлами: %s' % OUT)
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir(); MARK.touch()
pages = []
for f in sorted(SRC.iterdir()):
    if f.is_dir() or f.name in ('kit.html', 'board-v1.js', 'board-grav.js') or f.suffix == '.py' or f.name.startswith('.'): continue
    s = f.read_text(encoding='utf-8').replace('../assets/', 'assets/').replace('../v7/', 'v7/').replace('../v8/', 'v8/').replace('../v9-0/', 'v9-0/')
    if f.suffix == '.html':
        s = re.sub(r'\s*<meta name="robots"[^>]*>', '', s)
        if '--open' not in sys.argv or f.name == '404.html': s = s.replace('</title>', '</title>\n<meta name="robots" content="noindex">', 1)
        if f.name == '404.html': s = re.sub(r'((?:href|src|poster)=")(?!https?:|/|#|tel:|mailto:|data:)(?:\./)?', r'\1/', s)   # 404 открывается по любому адресу — пути от корня
        pages.append(f.name)
    if f.name == 'idei.js': s = s.replace("'d3.js?", "'/d3.js?")
    (OUT / f.name).write_text(s, encoding='utf-8')
text = '\n'.join(p.read_text(encoding='utf-8') for p in OUT.iterdir() if p.suffix in ('.html', '.css', '.js'))
tracked = [p for p in subprocess.run(['git', '-c', 'core.quotepath=off', 'ls-files', 'assets', 'v7/img', 'v7/video', 'v8/img', 'v8/video', 'v9-0/img', 'v9-0/fonts', 'v10-0/img'], cwd=R, capture_output=True, text=True).stdout.splitlines() if (R / p).is_file()]
DYN = ('v7/img/cat/', 'v7/img/sw-', 'v7/img/cases/w800/', 'v7/img/cases/w1600/', 'v8/img/partners/', 'v8/video/rl-')   # пути, которые собирает скрипт
OWN = SRC.name + '/'   # свои img и fonts версии ложатся в корень рядом со страницами
for p in tracked:
    if p.startswith('v10-0/') and not V10: continue
    to = p[len(OWN):] if p.startswith(OWN) else p
    if to in text or p.startswith(DYN) or p.startswith(('v9-0/img/t/', 'v9-0/fonts/', 'v10-0/img/cc/')):
        (OUT / to).parent.mkdir(parents=True, exist_ok=True); shutil.copy2(R / p, OUT / to)
shutil.copy2(R / 'v8/send.php', OUT / 'send.php'); (OUT / 'files').mkdir()
for p in (R / 'v8/files').glob('*.pdf'): shutil.copy2(p, OUT / 'files' / p.name)
(OUT / '.htaccess').write_text('''# GRÜNDECK · ключи и служебные файлы никому не отдаём
<FilesMatch "^\\.">
  Require all denied
</FilesMatch>
Options -Indexes
DirectoryIndex index.html
AddDefaultCharset utf-8
ErrorDocument 404 /404.html
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/jpeg "access plus 1 month"
  ExpiresByType image/png "access plus 1 month"
  ExpiresByType image/webp "access plus 1 month"
  ExpiresByType image/svg+xml "access plus 1 month"
  ExpiresByType video/mp4 "access plus 1 month"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType text/html "access plus 0 seconds"
</IfModule>
''', encoding='utf-8')
n = [p for p in OUT.rglob('*') if p.is_file()]
print(len(pages), 'страниц,', len(n), 'файлов,', round(sum(p.stat().st_size for p in n) / 1e6), 'МБ; осталось ../ :', text.count('../'))

#!/usr/bin/env python3
"""Заливает собранную папку сайта на хостинг по FTP: python3 _zalit.py <сервер> <логин> <сайт> [--klyuchi]
Пароль спрашивает в терминале и нигде не сохраняет. Уже загруженные файлы того же размера и даты сборки пропускает, поэтому после обрыва можно запустить снова.
--klyuchi – ещё положить .env (бот заявок) рядом с папкой сайта, вне доступа из браузера."""
import sys, ftplib, getpass, pathlib, threading, queue, time, json, hashlib
R = pathlib.Path(__file__).resolve().parent.parent; SRC = R / 'GRÜNDECK · сайт на хостинг 10.0'
A = [a for a in sys.argv[1:] if not a.startswith('--')]
if len(A) < 3: sys.exit(__doc__)
HOST, USER, SITE = A[:3]; HOST, _, PORT = HOST.partition(':'); PORT = int(PORT or 21); PLAIN = '--bez-shifra' in sys.argv
if not (SRC / 'index.html').exists(): sys.exit('Нет папки сайта, сначала: python3 _deploy.py --v10')
PW = getpass.getpass('Пароль от FTP (при вводе не виден) и Enter: ')
def con():
    if PLAIN: f = ftplib.FTP(timeout=60, encoding='utf-8'); f.connect(HOST, PORT); f.login(USER, PW)
    else: f = ftplib.FTP_TLS(timeout=60, encoding='utf-8'); f.connect(HOST, PORT); f.login(USER, PW); f.prot_p()
    f.voidcmd('TYPE I'); return f
try: f = con()
except ftplib.error_perm as e:
    if str(e).startswith('530'): sys.exit('Логин или пароль не подошёл. Запустите ещё раз.')
    sys.exit('Сервер не принял защищённое соединение: %s' % e)
except Exception as e: sys.exit('Не получилось соединиться: %s' % e)
base = 'domains/%s/html' % SITE
home = f.pwd()
try: f.cwd(base)
except ftplib.error_perm: sys.exit('На хостинге нет папки %s. Сайт ещё не добавлен в кабинете.' % base)
f.cwd(home); P = home.rstrip('/') + '/' + base
files = sorted(p for p in SRC.rglob('*') if p.is_file() and p.name not in ('.gd-deploy', '.DS_Store'))
sha = {str(p.relative_to(SRC)): hashlib.md5(p.read_bytes()).hexdigest() for p in files}
STATE = R / ('.zalito-%s.json' % SITE); done = json.loads(STATE.read_text()) if STATE.exists() else {}
dirs = sorted({str(d) for n in sha for d in pathlib.PurePosixPath(n).parents if str(d) != '.'})
for d in dirs:
    try: f.mkd(P + '/' + d)
    except ftplib.error_perm: pass
# страницы – последними, чтобы сайт не открылся наполовину
todo = sorted((n for n in sha if done.get(n) != sha[n]), key=lambda n: (n.endswith('.html'), n)); total = sum((SRC / n).stat().st_size for n in todo) or 1
print('Файлов: %d, загрузить: %d, %.0f МБ' % (len(sha), len(todo), total / 1e6))
q = queue.Queue(); [q.put(n) for n in todo if not n.endswith('.html')]; lock = threading.Lock(); sent = [0]; bad = []
def up(f, n):
    with open(SRC / n, 'rb') as h: f.storbinary('STOR ' + P + '/' + n, h, 65536)
    if f.size(P + '/' + n) != (SRC / n).stat().st_size: raise IOError('размер не совпал')
def work():
    c = None
    while True:
        try: n = q.get_nowait()
        except queue.Empty: break
        for k in range(4):
            try:
                c = c or con(); up(c, n)
                with lock: done[n] = sha[n]; sent[0] += (SRC / n).stat().st_size; print('\r%3d %%  %s' % (100 * sent[0] / total, n[-60:].ljust(60)), end='', flush=True)
                break
            except Exception as e:
                c = None; time.sleep(2 * k + 1)
                if k == 3: bad.append((n, str(e)))
T = [threading.Thread(target=work) for _ in range(4)]; [t.start() for t in T]; [t.join() for t in T]
[q.put(n) for n in todo if n.endswith('.html')]
if not bad: work()
STATE.write_text(json.dumps(done))
if '--klyuchi' in sys.argv and not bad:
    e = R / '.env'
    if e.exists():
        c = con(); c.storbinary('STOR ' + home.rstrip('/') + '/domains/%s/.env' % SITE, open(e, 'rb'))
        try: c.sendcmd('SITE CHMOD 600 ' + home.rstrip('/') + '/domains/%s/.env' % SITE)
        except ftplib.all_errors: pass
        print('\nКлючи заявок на месте (вне папки сайта).')
    else: print('\nФайла .env нет, заявки не подключены.')
print('\n' + ('Не загрузились: %s\nЗапустите ещё раз, догрузит остальное.' % bad[:5] if bad else 'Готово, сайт загружен.'))

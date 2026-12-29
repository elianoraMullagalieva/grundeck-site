import shutil,re
D='srv/v9-0/'
for f in ('stat.css','stat.js','otvet.css','otvet.js'):
    try: shutil.copy('art/'+f,D+f)
    except FileNotFoundError: pass
s=open('/Users/elianora/Desktop/Портфолио/Сева/grundeck-site/v9-0/article.html').read()
import time; v=str(int(time.time()))
s=s.replace('</head>','<link rel="stylesheet" href="stat.css?v=%s">\n</head>'%v,1)
i=s.index('<script src="v7.js'); s=s[:i]+'<script src="stat.js?v=%s"></script>\n'%v+s[i:]
open(D+'_art.html','w').write(s)
import os
R='/Users/elianora/Desktop/Портфолио/Сева/grundeck-site/v9-0/'
j=open(R+'v7.js').read(); a='throw new Error(j.error); done(); })'; assert j.count(a)==1
open(D+'_v7.js','w').write(j.replace(a,'throw new Error(j.error); if (window.gdSent) window.gdSent(done); else done(); })'))
for src,dst in (('index.html','_ix.html'),('cases.html','_cs.html'),('_art.html','_art.html')):
    s=open((D if src=='_art.html' else R)+src).read()
    s=s.replace('</head>','<link rel="stylesheet" href="otvet.css?v=%s">\n</head>'%v,1); s=s.replace('src="v7.js','src="_v7.js',1)
    i=s.index('<script src="sys.js'); s=s[:i]+'<script src="otvet.js?v=%s" defer></script>\n'%v+s[i:]; open(D+dst,'w').write(s)

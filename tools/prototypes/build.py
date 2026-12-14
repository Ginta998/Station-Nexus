import os
d=os.path.dirname(os.path.abspath(__file__))+'/src/'
parts=['head.html','livre.html','bunny.html','hub.html','choix.html','trois.html','p01.html','p02.html','p03.html','p04.html','p05.html','p06.html','p07.html','p08.html','p09.html','p10.html','p11.html','p12.html','router.html']
html='\n'.join(open(d+p).read() for p in parts).replace('/*FONTS*/',open(d+'fonts.css').read())
open(os.path.dirname(d[:-1])+'/index.html','w').write(html)

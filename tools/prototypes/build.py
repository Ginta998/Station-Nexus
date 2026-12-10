import os
d=os.path.dirname(os.path.abspath(__file__))+'/src/'
parts=['head.html','bunny.html','hub.html','p01.html','p02.html','p03.html','p04.html','p05.html','router.html']
open(os.path.dirname(d[:-1])+'/index.html','w').write('\n'.join(open(d+p).read() for p in parts))

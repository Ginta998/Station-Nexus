#!/bin/bash
# un serveur tout neuf avant un acte
pkill -f "^python3 serveur.py"; sleep 1; cd /home/claude/reel; setsid nohup python3 serveur.py > /tmp/reel_srv.log 2>&1 &
for n in $(seq 40); do sleep 1; curl -s localhost:8790/_jetons >/dev/null && exit 0; done; tail -20 /tmp/reel_srv.log; exit 1

pkill -f "^python3 serveur.py"; sleep 1; cd /home/claude/reel; setsid nohup python3 serveur.py > /tmp/reel_srv.log 2>&1 &
for i in $(seq 30); do sleep 1; curl -s localhost:8790/_jetons >/dev/null && break; done

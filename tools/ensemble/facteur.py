"""Le facteur : il reçoit ce que la Station envoie vraiment (mails par la bibliothèque Resend, notifications chiffrées) et l'ouvre."""
import json,base64,http_ece,os
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import serialization as s
u=lambda b:base64.urlsafe_b64encode(b).rstrip(b"=").decode()
K=ec.generate_private_key(ec.SECP256R1()); PUB=K.public_key().public_bytes(s.Encoding.X962,s.PublicFormat.UncompressedPoint); A=os.urandom(16); M=[];P=[]; PANNE={"mail":0}
class H(BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def rep(self,o,c=200): b=json.dumps(o).encode(); self.send_response(c); self.send_header("Content-Type","application/json"); self.send_header("Content-Length",str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        if self.path=="/tout": return self.rep({"mails":M,"push":P})
        if self.path.startswith("/abonne/"): return self.rep({"endpoint":"http://127.0.0.1:8791/push/"+self.path[8:],"keys":{"p256dh":u(PUB),"auth":u(A)}})
        if self.path.startswith("/panne/"): PANNE["mail"]=int(self.path[7:]); return self.rep({})
        self.rep({},404)
    def do_POST(self):
        b=self.rfile.read(int(self.headers.get("content-length") or 0))
        if self.path=="/emails":
            if PANNE["mail"]: return self.rep({"statusCode":403,"message":"You can only send testing emails to your own email address","name":"validation_error"},403)
            M.append(json.loads(b)); return self.rep({"id":"m%d"%len(M)})
        if self.path.startswith("/push/"):
            d=http_ece.decrypt(b,private_key=K,auth_secret=A,version="aes128gcm"); P.append({"a":self.path[6:],"vapid":bool(self.headers.get("authorization")),**json.loads(d)}); self.send_response(201); self.end_headers(); return
        self.rep({},404)
ThreadingHTTPServer(("127.0.0.1",8791),H).serve_forever()

# un vrai https devant le banc (8443 → 8790) : sans lui, aucun navigateur n'ouvre de micro
import asyncio, os, ssl, subprocess
C='/tmp/banc.crt'; K='/tmp/banc.key'
if not os.path.exists(C): subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-days','30','-subj','/CN=station.test','-addext','subjectAltName=DNS:station.test','-keyout',K,'-out',C],check=True,capture_output=True)
async def tuyau(r,w):
    try:
        while (d:=await r.read(65536)): w.write(d); await w.drain()
    except Exception: pass
    finally: w.close()
async def un(r,w):
    try: r2,w2=await asyncio.open_connection('127.0.0.1',8790)
    except OSError: w.close(); return
    await asyncio.gather(tuyau(r,w2),tuyau(r2,w))
async def main():
    x=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); x.load_cert_chain(C,K); s=await asyncio.start_server(un,'127.0.0.1',8443,ssl=x)
    async with s: await s.serve_forever()
asyncio.run(main())

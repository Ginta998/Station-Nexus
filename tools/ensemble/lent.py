from neu import *
S='http://station.localhost:8790'
def tel(b,qui,ret,mbps,cpu):
  c=b.new_context(viewport={'width':360,'height':740},is_mobile=True,has_touch=True); c.add_init_script(INIT%(f"localStorage.setItem('sx_token','{J[qui]}');" if qui else '')); g=c.new_page(); s=c.new_cdp_session(g); s.send('Network.enable'); s.send('Network.emulateNetworkConditions',{'offline':False,'latency':ret,'downloadThroughput':mbps*125000,'uploadThroughput':mbps*60000}); s.send('Emulation.setCPUThrottlingRate',{'rate':cpu}); g.set_default_timeout(90000); return g
with sync_playwright() as p:
  b=p.chromium.launch(args=ARGS,channel='chromium')
  api('ada','ada-okonkwo','POST','/creations',{"title":"Marée haute","category":"livres","launch_type":"chapters","chapters":[{"title":"Un","content":"<p>La mer monte.</p>","rich":True}]})
  for nom,ret,m,cpu in (('4G moyenne, téléphone moyen',120,6,4),('3G, téléphone lent',300,1.6,6)):
    g=tel(b,None,ret,m,cpu); o=[0]; t=time.time(); g.goto(S+'/ada-okonkwo/',wait_until='commit'); g.wait_for_selector('text=Marée haute'); a=time.time()-t; g.wait_for_selector('[data-testid=eqh-btn]'); print(nom,'| visiteur : la Station se voit en',round(a,1),'s, Mina est là en',round(time.time()-t,1)); 
    t=time.time(); g.reload(wait_until='commit'); g.wait_for_selector('text=Marée haute'); print('   deuxième visite',round(time.time()-t,1),'s'); g.context.close()
    g=tel(b,'marie',ret,m,cpu); t=time.time(); g.goto(S+'/ada-okonkwo/salon',wait_until='commit'); g.wait_for_selector('[data-testid=liaison]'); print('   membre : ses messages s ouvrent en',round(time.time()-t,1)); g.context.close()
    g=tel(b,'ada',ret,m,cpu); t=time.time(); g.goto(S+'/ada-okonkwo/atelier',wait_until='commit'); g.wait_for_selector('[data-testid=nxos-dock]'); print('   Ada : son Atelier en',round(time.time()-t,1)); g.context.close()
  b.close()

# pendant un splash on n'entend que lui : la musique attend, puis entre. Le son est noté à chaque départ réel.
from base import *
import io,wave,sys
w=io.BytesIO(); x=wave.open(w,'wb'); x.setnchannels(1); x.setsampwidth(2); x.setframerate(8000); x.writeframes(b'\0\0'*8000*60); x.close(); WAV=w.getvalue()
SPY="""window.__L=[];(()=>{const n=(k,s)=>window.__L.push([Math.round(performance.now()),k,s||'']);
const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const e=this;if(/ambiences/.test(e.src))e.addEventListener('playing',()=>n('musique'),{once:true}),e.addEventListener('pause',()=>n('pause'),{once:true});return p.call(this)};
const s=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){n('son');return s.apply(this,arguments)};
new MutationObserver(()=>{const b=!!document.querySelector('[data-testid=boot-intro]:not(.intro-out),[data-testid=nxos-splash]:not(.fin)');if(b!==window.__b){window.__b=b;n(b?'splash debut':'splash fin')}}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})})();"""
def essai(b,nom,libre,chemin,sess=''):
  c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
  c.add_init_script(f"try{{localStorage.setItem('sx_token','{J['brichel']}');localStorage.setItem('sx_tour_done','1');localStorage.setItem('sx_ambience','essai');localStorage.setItem('nx-os-astuces','1');{sess}}}catch(e){{}}"); c.add_init_script(SPY)
  g=c.new_page(); g.route('**/ambiences/essai/audio*',lambda r:r.fulfill(body=WAV,headers={'content-type':'audio/wav','accept-ranges':'bytes'})); g.goto(U+chemin); g.wait_for_timeout(2500)
  if g.locator('[data-testid=boot-porte]').count(): g.wait_for_timeout(800); g.locator('[data-testid=boot-porte]').tap()
  g.wait_for_timeout(13000); L=g.evaluate('()=>window.__L'); K=[]; [K.append(e) for e in L if not(K and K[-1][1]==e[1]=='son')]; print(nom,[(t,k) for t,k,_ in K])
  T0=[t for t,k,_ in L if k=='splash debut']; T1=[t for t,k,_ in L if k=='splash fin']; M=[t for t,k,_ in L if k=='musique']; S=[t for t,k,_ in L if k=='son']
  if not T0: ok(nom+' : un splash s\'est joué',False); return
  fin=max(T1) if T1 else 9e9; ok(nom+' : aucune musique avant la fin du splash',all(m>=fin for m in M)); ok(nom+' : le son du splash s\'entend',any(T0[0]<=s<=fin for s in S)); ok(nom+' : la musique entre ensuite',any(m>=fin for m in M)); c.close()
with sync_playwright() as pw:
  for libre in (True,False):
    b=pw.chromium.launch(args=ARGS+(['--autoplay-policy=no-user-gesture-required'] if libre else ['--autoplay-policy=document-user-activation-required'])); t='son libre' if libre else 'son bloqué'
    essai(b,f'accueil, {t}',libre,'/')
    if libre:
      essai(b,f'Atelier, {t}',libre,'/atelier')
      # la musique joue déjà, puis on entre dans l'Atelier ; une fois en entier, une fois passé tout de suite
      for vite in (False,True):
        c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True); c.add_init_script(f"try{{localStorage.setItem('sx_token','{J['brichel']}');localStorage.setItem('sx_tour_done','1');localStorage.setItem('sx_ambience','essai');localStorage.setItem('sx_intro_off','1')}}catch(e){{}}"); c.add_init_script(SPY+"const A=window.Audio;window.Audio=function(){const a=new A(...arguments);(window.__A=window.__A||[]).push(a);return a};window.Audio.prototype=A.prototype;")
        g=c.new_page(); g.route('**/ambiences/essai/audio*',lambda r:r.fulfill(body=WAV,headers={'content-type':'audio/wav'})); g.goto(U+'/'); g.wait_for_timeout(5000)
        J1="()=>(window.__A||[]).filter(a=>/ambiences/.test(a.src)).map(a=>[a.paused,+a.volume.toFixed(2)])"; a0=g.evaluate(J1); g.evaluate("()=>{history.pushState({},'','/atelier');dispatchEvent(new PopStateEvent('popstate'))}"); g.wait_for_selector('[data-testid=nxos-splash]'); g.wait_for_timeout(120 if vite else 900)
        a1=g.evaluate(J1)
        if vite: g.locator('[data-testid=nxos-splash]').tap()
        g.wait_for_timeout(8000); a2=g.evaluate(J1); print('en route',vite,a0,a1,a2); ok('elle jouait',not a0[0][0]); 
        if not vite: ok('elle se tait pendant le splash',a1[0][0] or a1[0][1]==0)
        ok('elle revient à son volume',not a2[0][0] and a2[0][1]==a0[0][1]); c.close()
    b.close()

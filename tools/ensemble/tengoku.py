from base import *
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS)
  for nom,tel,W in (('t',True,(386,858)),('o',False,(1440,900))):
    g=page(b,'p','brichel',tel=tel,W=W); g.goto(U+'/'); g.wait_for_timeout(3500); g.evaluate("localStorage.setItem('sx_theme','os-tengoku')")
    for i in range(5):
      g.evaluate(f"sessionStorage.setItem('nx-decv-os-tengoku','{i}')"); g.goto(U+'/'); g.wait_for_timeout(6500)
      if i==0: g.screenshot(path=f'/tmp/n/tg_{nom}_acc.png')
      g.evaluate("document.querySelector('.scx').parentElement.style.zIndex;const r=document.querySelector('#root');document.querySelectorAll('main,header,footer,.sx-header').forEach(x=>x.style.visibility='hidden')"); g.screenshot(path=f'/tmp/n/tg_{nom}{i}.png')
    for k,(p,t) in enumerate((('/atelier',15000),('/planning',5000),('/soutien',5000))):
      g.evaluate(f"sessionStorage.setItem('nx-decv-os-tengoku','{k%2}')"); g.goto(U+p); g.wait_for_timeout(t); g.screenshot(path=f'/tmp/n/tg_{nom}p{k}.png')
    g.close()

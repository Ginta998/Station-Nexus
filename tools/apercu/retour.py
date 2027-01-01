import sys; from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':386,'height':790},has_touch=True,is_mobile=True); g=c.new_page(); g.on('pageerror',lambda e:print('JS',str(e)[:300])); g.set_default_timeout(9000)
    g.goto('http://localhost:8771/_f/x/index.html'); g.wait_for_selector('[data-testid=reprendre-vite]',timeout=40000); g.wait_for_timeout(5000)
    E="()=>{const a=scrollY;scrollTo({top:a+300,behavior:'instant'});return [location.pathname,getComputedStyle(document.documentElement).overflowY,getComputedStyle(document.body).overflowY,scrollY-a,document.documentElement.scrollHeight]}"
    print(g.evaluate(E)); g.locator('[data-testid=reprendre-vite]').first.click(); g.wait_for_timeout(6000)
    g.mouse.click(25,32); g.wait_for_timeout(3000); g.evaluate("()=>{const b=[...document.querySelectorAll('[data-testid=nw-hud-quit],[data-testid=nw-exit]')][0];if(b)b.click();else console.log('rien')}"); g.wait_for_timeout(600)
    if g.evaluate('location.pathname')!='/': g.mouse.click(342,28); g.wait_for_timeout(900); g.locator('[data-testid=nw-exit]').first.click()
    g.wait_for_timeout(3500); print(g.evaluate(E))
    g.screenshot(path='/tmp/r.png')
    # le doigt, pour de vrai : sur la une, sur une rangée
    s=c.new_cdp_session(g)
    for y in (560,300,420):
        a=g.evaluate('scrollY'); s.send('Input.synthesizeScrollGesture',{'x':190,'y':y,'yDistance':-250,'gestureSourceType':'touch','speed':900}); g.wait_for_timeout(500); print('doigt',y,g.evaluate('scrollY')-a)

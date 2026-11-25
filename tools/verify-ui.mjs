/**
 * Run with: node tools/verify-ui.mjs
 * No npm dependencies. Uses a fresh, hidden Chrome profile and a localhost server.
 * All external requests are blocked; the real browser profile is never opened.
 * Screenshots and the JSON report are written outside the repository in TEMP.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fileRoot = pathToFileURL(root + path.sep).href;
const output = await fs.mkdtemp(path.join(os.tmpdir(), 'mg-ui-review-'));
const pageRoutes = {
  'index.html': '/',
  'dijital-servis-formu.html': '/dijital-servis-formu',
  'iletisim.html': '/iletisim',
  'kvkk-aydinlatma-metni.html': '/kvkk-aydinlatma-metni',
  'analytics-privacy.html': '/analytics-privacy',
  'analytics-terms.html': '/analytics-terms',
  'demo/index.html': '/demo/',
};
const pages = Object.keys(pageRoutes);
const filesByRoute = Object.fromEntries(Object.entries(pageRoutes).map(([file, route]) => [route, file]));
const seoOrigin = 'https://www.mgdijitalcozumler.com';
const sitemap = await fs.readFile(path.join(root, 'sitemap.xml'), 'utf8');
const sitemapEntries = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1].trim());
const sitemapUrls = new Set(sitemapEntries);
const report = { output, syntax: [], pages: [], checks: [], warnings: [], failures: [] };
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const check = (name, passed, details) => {
  report.checks.push({ name, passed: Boolean(passed), ...(details === undefined ? {} : { details }) });
  if (!passed) report.failures.push({ name, details });
};
const sources = {};
for (const file of await fs.readdir(root)) {
  if (file.endsWith('.html')) sources[file] = await fs.readFile(path.join(root, file), 'utf8');
}
sources['demo/index.html'] = await fs.readFile(path.join(root, 'demo/index.html'), 'utf8');
for (const [file, source] of Object.entries(sources)) {
  let index = 0;
  for (const match of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=/.test(match[1]) || !match[2].trim()) continue;
    index++;
    try {
      if (/application\/ld\+json/.test(match[1])) JSON.parse(match[2]);
      else new vm.Script(match[2], { filename: `${file}:script-${index}` });
      report.syntax.push(`${file}:script-${index}`);
    } catch (error) { check(`${file}:script-${index} parses`, false, error.message); }
  }
}
for (const file of await fs.readdir(path.join(root, 'js'))) {
  if (!file.endsWith('.js')) continue;
  try { new vm.Script(await fs.readFile(path.join(root, 'js', file), 'utf8'), { filename: file }); report.syntax.push(`js/${file}`); }
  catch (error) { check(`js/${file} parses`, false, error.message); }
}
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
const server = http.createServer(async (request, response) => {
  try {
    const route = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const relative = filesByRoute[route] ?? route.replace(/^\/+/, '');
    const file = path.resolve(root, relative);
    if (!file.startsWith(`${root}${path.sep}`)) throw new Error('Outside root');
    const body = await fs.readFile(file);
    response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': mime['.html'] });
    response.end(sources['404.html']);
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
let socket;
try {
  const sitemapResponse = await fetch(`${base}/sitemap.xml`);
  check('The XML sitemap is served and contains unique URLs',
    sitemapResponse.ok && sitemapResponse.headers.get('content-type') === mime['.xml'] &&
    await sitemapResponse.text() === sitemap && sitemapUrls.size > 0 && sitemapUrls.size === sitemapEntries.length);
  const robotsResponse = await fetch(`${base}/robots.txt`);
  const robots = await robotsResponse.text();
  check('robots.txt advertises the public sitemap', robotsResponse.ok &&
    robots.split(/\r?\n/).includes(`Sitemap: ${seoOrigin}/sitemap.xml`));
  for (const url of sitemapUrls) {
    const { pathname } = new URL(url);
    const response = await fetch(`${base}${pathname}`);
    check(`Sitemap URL serves its page: ${pathname}`, url === `${seoOrigin}${pathname}` &&
      Object.hasOwn(filesByRoute, pathname) && response.ok && !response.redirected && await response.text() === sources[filesByRoute[pathname]]);
  }
  const missing = await fetch(`${base}/demo/page-that-does-not-exist`);
  check('Missing page serves the 404 page with HTTP 404', missing.status === 404 && await missing.text() === sources['404.html'] && Boolean(sources['404.html']));
  const pngResponse = await fetch(`${base}/favicon.png`);
  const png = Buffer.from(await pngResponse.arrayBuffer());
  check('Search favicon is a crawlable 96×96 PNG', pngResponse.ok && pngResponse.headers.get('content-type') === 'image/png' &&
    png.length >= 24 && png.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) &&
    png.readUInt32BE(16) === 96 && png.readUInt32BE(20) === 96);
  const icoResponse = await fetch(`${base}/favicon.ico`);
  const ico = Buffer.from(await icoResponse.arrayBuffer());
  check('Browser favicon contains 16, 32 and 48 pixel frames', icoResponse.ok && icoResponse.headers.get('content-type') === 'image/x-icon' &&
    ico.length >= 54 && ico.readUInt16LE(0) === 0 && ico.readUInt16LE(2) === 1 && ico.readUInt16LE(4) === 3 &&
    [16, 32, 48].every((size, index) => ico[6 + index * 16] === size && ico[7 + index * 16] === size));
  const candidates = [process.env.CHROME_PATH, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].filter(Boolean);
  let executable;
  for (const candidate of candidates) { try { await fs.access(candidate); executable = candidate; break; } catch {} }
  if (!executable) throw new Error('Set CHROME_PATH to a Chromium browser executable.');
  const profile = path.join(output, 'browser-profile');
  browser = spawn(executable, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  browser.on('error', error => report.failures.push({ name: 'Browser process', details: error.message }));
  let port;
  for (let i = 0; i < 80; i++) {
    try { port = Number((await fs.readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); break; } catch { await wait(150); }
  }
  if (!port) throw new Error('Chrome did not expose its debugging port.');
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let sequence = 0;
  const pending = new Map();
  const listeners = new Map();
  const on = (name, callback) => { if (!listeners.has(name)) listeners.set(name, new Set()); listeners.get(name).add(callback); return () => listeners.get(name).delete(callback); };
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const handler = pending.get(message.id);
      if (handler) { pending.delete(message.id); clearTimeout(handler.timer); message.error ? handler.reject(new Error(message.error.message)) : handler.resolve(message.result); }
    } else for (const listener of listeners.get(message.method) || []) listener(message.params);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
    pending.set(id, { resolve, reject, timer }); socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  let current;
  on('Runtime.exceptionThrown', event => current?.errors.push(event.exceptionDetails.exception?.description || event.exceptionDetails.text));
  on('Fetch.requestPaused', event => {
    const url = event.request.url;
    const local = url.startsWith(base) || url.startsWith(fileRoot) || /^(data:|about:|blob:)/.test(url);
    send(local ? 'Fetch.continueRequest' : 'Fetch.failRequest', local ? { requestId: event.requestId } : { requestId: event.requestId, errorReason: 'BlockedByClient' }).catch(() => {});
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.removeItem('mg_analytics_consent_v1')}catch{}; window.print=()=>{window.__uiPrintRequests=(window.__uiPrintRequests||0)+1};" });
  const navigateToUrl = async url => {
    const loaded = new Promise(resolve => { let remove; const timer = setTimeout(() => { remove(); resolve(); }, 10000); remove = on('Page.loadEventFired', () => { clearTimeout(timer); remove(); resolve(); }); });
    await send('Page.navigate', { url });
    await loaded;
    await evaluate('document.fonts.ready.then(()=>true)');
    await wait(250);
  };
  const navigate = file => navigateToUrl(`${base}${pageRoutes[file] ?? `/${file}`}`);
  const capture = async name => {
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    const destination = path.join(output, `${name}.png`);
    await fs.writeFile(destination, Buffer.from(shot.data, 'base64'));
    return destination;
  };
  const captureFullPage = async name => {
    const { cssContentSize } = await send('Page.getLayoutMetrics');
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: cssContentSize.width, height: Math.min(cssContentSize.height, 20000), scale: 1 } });
    const destination = path.join(output, `${name}.png`);
    await fs.writeFile(destination, Buffer.from(shot.data, 'base64'));
    return destination;
  };
  const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const checkFavicon = async file => {
    const icons = await evaluate(`Array.from(document.querySelectorAll('head link[rel="icon"]'), link => ({url:link.href,sizes:link.getAttribute('sizes')}))`);
    check(`${file}: uses both site favicons`, icons.length === 2 &&
      icons.some(icon => icon.url === `${base}/favicon.ico` && icon.sizes === '16x16 32x32 48x48') &&
      icons.some(icon => icon.url === `${base}/favicon.png` && icon.sizes === '96x96'), icons);
  };
  const brandStyles = new Map();
  const checkBrand = async (file, viewport) => {
    const brands = await evaluate(`Array.from(document.querySelectorAll('a.brand'), brand => {
      const name=brand.querySelector('.brand-name > strong');
      const tagline=brand.querySelector('.brand-name > small');
      const logo=brand.querySelector('.site-logo');
      const textStyle=element=>{const s=getComputedStyle(element);return [s.font,s.letterSpacing,s.color];};
      return {
        name:name?.textContent, tagline:tagline?.textContent,
        visible:Boolean(name?.offsetHeight && tagline?.offsetHeight && logo?.naturalWidth),
        taglineLines:tagline ? Math.round(tagline.offsetHeight / parseFloat(getComputedStyle(tagline).lineHeight)) : 0,
        style:name && tagline && logo ? [textStyle(name),textStyle(tagline),logo.width,logo.height,getComputedStyle(brand).gap] : null
      };
    })`);
    if (!brandStyles.has(viewport.name)) brandStyles.set(viewport.name, JSON.stringify(brands[0]?.style));
    check(`${file} ${viewport.name}: shared brand is visible and consistent`,
      brands.length > 0 && brands.every(brand => brand.visible && brand.name === 'MG Dijital' &&
        brand.tagline === 'TASARIM VE WEB ÇÖZÜMLERİ' && brand.taglineLines <= 2 &&
        JSON.stringify(brand.style) === brandStyles.get(viewport.name)), brands);
  };
  for (const file of pages) {
    let oldSource;
    try { oldSource = execFileSync('git', ['show', `HEAD:${file}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch {}
    for (const viewport of [
      { name: 'desktop', width: 1440, height: 1000 },
      { name: 'tablet-landscape', width: 1024, height: 768 },
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'mobile', width: 390, height: 844 },
      { name: 'narrow', width: 320, height: 760 },
    ]) {
      current = { file, viewport: viewport.name, errors: [] };
      report.pages.push(current);
      await send('Emulation.setDeviceMetricsOverride', { width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: false });
      await navigate(file);
      if (viewport.name === 'desktop') await checkFavicon(file);
      if (file === 'index.html' && viewport.name === 'desktop') {
        check('Home directs visitors to the start of the service form page', await evaluate(`
          document.querySelector('[data-mg-label="maintenance_form_example"]').getAttribute('href') === '/dijital-servis-formu'`));
      }
      if (file === 'dijital-servis-formu.html' && viewport.name === 'desktop') {
        const sections = await evaluate(`Array.from(document.querySelectorAll('#service-navigation a'), link => ({
          href:link.getAttribute('href'), target:document.getElementById(link.hash.slice(1))?.tagName
        }))`);
        check('Service menu links go to sections on the same page', sections.length > 0 &&
          sections.every(link => link.href.startsWith('#') && link.target === 'SECTION'), sections);
        check('Service example and its PDF and demo actions appear in the first section', await evaluate(`
          document.querySelector('main > section:first-child')?.id === 'bakim-formu-ornegi' &&
          !!document.querySelector('#bakim-formu-ornegi a[download][href$="periyodik-bakim-servis-formu.pdf"]') &&
          !!document.querySelector('#bakim-formu-ornegi a[href="/demo/"]')`));
      }
      const initial = await evaluate(`(() => {
        const banner=document.getElementById('mgConsentBanner');
        const visible=e=>!!e && e.getClientRects().length>0 && getComputedStyle(e).visibility!=='hidden';
        return {banner:!!banner,bannerVisible:visible(banner),gtag:typeof window.gtag,settingsVisible:visible(document.getElementById('mgConsentSettings'))};
      })()`);
      if (initial.banner) {
        check(`${file} ${viewport.name}: consent initially visible`, initial.bannerVisible);
        check(`${file} ${viewport.name}: analytics waits for consent`, initial.gtag !== 'function');
        if (file === 'index.html') current.consentScreenshot = await capture(`index-${viewport.name}-consent`);
        await click('[data-mg-consent="reject"]');
        check(`${file} ${viewport.name}: consent rejects and persists`, await evaluate("document.getElementById('mgConsentBanner').hidden && localStorage.getItem('mg_analytics_consent_v1')==='rejected'"));
        check(`${file} ${viewport.name}: consent preferences accessible`, initial.settingsVisible);
        if (initial.settingsVisible) {
          await click('#mgConsentSettings');
          check(`${file} ${viewport.name}: consent preferences reopen`, await evaluate("!document.getElementById('mgConsentBanner').hidden"));
          await click('[data-mg-consent="reject"]');
        }
      }
      const layout = await evaluate(`(() => {
        const visible=e=>e.getClientRects().length>0&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden';
        const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
        return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,title:document.title,h1:document.querySelectorAll('h1').length,
          duplicates:ids.filter((id,i)=>ids.indexOf(id)!==i),
          overflow:[...document.body.querySelectorAll('*')].filter(e=>visible(e)&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().right>innerWidth+2&&getComputedStyle(e).position!=='absolute').slice(0,12).map(e=>({tag:e.tagName,class:e.className,right:e.getBoundingClientRect().right})),
          brokenImages:[...document.images].filter(e=>!e.complete||e.naturalWidth===0).map(e=>e.getAttribute('src')),
          missingLabels:[...document.querySelectorAll('input,textarea,select')].filter(e=>visible(e)&&!e.labels?.length&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).map(e=>e.name||e.id||e.placeholder)
        };
      })()`);
      current.layout = layout;
      check(`${file} ${viewport.name}: no horizontal overflow`, layout.scrollWidth <= layout.width + 1, layout.overflow);
      check(`${file} ${viewport.name}: unique IDs`, !layout.duplicates.length, layout.duplicates);
      check(`${file} ${viewport.name}: images load`, !layout.brokenImages.length, layout.brokenImages);
      check(`${file} ${viewport.name}: form fields labelled`, !layout.missingLabels.length, layout.missingLabels);
      await checkBrand(file, viewport);
      if (file === 'index.html') {
        const hero = await evaluate(`(() => {
          const style=selector=>getComputedStyle(document.querySelector(selector));
          const primary=document.querySelector('.hero-actions .btn-primary');
          const secondary=document.querySelector('.hero-actions .btn-ghost');
          return {
            backdrop:getComputedStyle(document.querySelector('.hero'),'::after').backgroundImage,
            title:style('.hero h1').color, description:style('.hero-copy > p').color,
            accent:style('.hero h1 em').backgroundImage,
            primary:style('.hero-actions .btn-primary').backgroundImage,
            secondary:style('.hero-actions .btn-ghost').backgroundColor,
            secondaryText:style('.hero-actions .btn-ghost').color,
            product:style('.app-window').backgroundColor,
            menu:style('.site-nav').backgroundColor,
            targetHeights:[primary.offsetHeight,secondary.offsetHeight]
          };
        })()`);
        const navy = 'rgb(16, 36, 58)';
        const white = 'rgb(255, 255, 255)';
        const gradient = 'linear-gradient(115deg, rgb(69, 71, 187) 0%, rgb(35, 105, 158) 52%, rgb(15, 118, 110) 100%)';
        check(`Home ${viewport.name}: requested colors and button targets`,
          hero.backdrop.match(/radial-gradient\(/g)?.length === 2 && hero.title === navy &&
          hero.description === 'rgb(73, 94, 116)' && hero.accent === gradient && hero.primary === gradient &&
          hero.secondary === white && hero.secondaryText === navy && hero.product === white && hero.menu === white &&
          hero.targetHeights.every(height => height >= 44), hero);
      }
      current.screenshot = await capture(`${file.replaceAll('/', '-').replace('.html', '')}-${viewport.name}`);
      if (file === 'index.html' && ['desktop', 'mobile'].includes(viewport.name)) current.fullScreenshot = await captureFullPage(`index-${viewport.name}-full`);
      if (viewport.name === 'desktop' && oldSource) {
        const preservation = await evaluate(`(() => {
          const old=new DOMParser().parseFromString(${JSON.stringify(oldSource)},'text/html');
          const source=new DOMParser().parseFromString(${JSON.stringify(sources[file])},'text/html');
          const metadata=doc=>({title:doc.title,description:doc.querySelector('meta[name="description"]')?.content,canonical:doc.querySelector('link[rel="canonical"]')?.getAttribute('href'),ogTitle:doc.querySelector('meta[property="og:title"]')?.content,ogUrl:doc.querySelector('meta[property="og:url"]')?.content,ogImage:doc.querySelector('meta[property="og:image"]')?.content,card:doc.querySelector('meta[name="twitter:card"]')?.content,structured:[...doc.querySelectorAll('script[type="application/ld+json"]')].map(e=>JSON.stringify(JSON.parse(e.textContent)))});
          const controls=doc=>[...doc.querySelectorAll('input[name],textarea[name],select[name]')].map(e=>({tag:e.tagName,name:e.name,type:['text','tel','email'].includes(e.type)?'text':e.getAttribute('type'),value:e.getAttribute('value')??(e.tagName==='TEXTAREA'?e.textContent:null),required:e.required,checked:e.hasAttribute('checked'),options:e.tagName==='SELECT'?[...e.options].map(o=>o.textContent):undefined}));
          const oldControls=controls(old),newControls=controls(source);
          const missingControls=oldControls.filter(c=>!newControls.some(n=>JSON.stringify(n)===JSON.stringify(c)));
          const contactLinks=doc=>[...doc.querySelectorAll('a[href]')].map(e=>e.getAttribute('href')).filter(h=>h.startsWith('mailto:')||h.startsWith('tel:')||h.startsWith('https://wa.me/'));
          const oldContacts=contactLinks(old),newContacts=contactLinks(source);
          const missingContacts=oldContacts.filter(h=>!newContacts.includes(h));
          for(const doc of [old,source])doc.querySelectorAll('script,style,svg,noscript').forEach(e=>e.remove());
          const normalize=t=>t.replace(/\\s+/g,' ').trim();const newText=normalize(source.body.textContent);
          const walker=old.createTreeWalker(old.body,NodeFilter.SHOW_TEXT);const missingText=[];
          while(walker.nextNode()){const t=normalize(walker.currentNode.textContent);if(t.length>=28&&!newText.includes(t))missingText.push(t)}
          return {oldMetadata:metadata(new DOMParser().parseFromString(${JSON.stringify(oldSource)},'text/html')),newMetadata:metadata(new DOMParser().parseFromString(${JSON.stringify(sources[file])},'text/html')),missingControls,missingContacts,missingText};
        })()`);
        current.preservation = preservation;
        const expectedUrl = `${seoOrigin}${pageRoutes[file]}`;
        const { canonical, ...metadata } = preservation.newMetadata;
        check(`${file}: public canonical URL is listed in the sitemap`, canonical === expectedUrl && sitemapUrls.has(expectedUrl), canonical);
        if (preservation.oldMetadata.ogUrl || metadata.ogUrl) {
          const { title, description, ogTitle, ogUrl, ogImage, card, structured } = metadata;
          check(`${file}: SEO and sharing metadata match the sitemap URL`, ogUrl === expectedUrl && title && ogTitle === title && description && ogImage?.startsWith(`${seoOrigin}/`) && card === 'summary_large_image' && structured.length > 0, preservation.newMetadata);
        } else {
          const expectedMetadata = { ...preservation.oldMetadata, canonical: undefined };
          check(`${file}: SEO metadata preserved`, JSON.stringify(expectedMetadata) === JSON.stringify(metadata), preservation);
        }
        check(`${file}: original form data preserved`, !preservation.missingControls.length, preservation.missingControls);
        check(`${file}: contact destinations preserved`, !preservation.missingContacts.length, preservation.missingContacts);
        if (preservation.missingText.length) report.warnings.push({ file, name: 'Review text changes against HEAD', details: preservation.missingText });
      }
      if (viewport.name === 'desktop') {
        const { issues, downloads } = await evaluate(`(() => {
          const documents=${JSON.stringify(sources)};const routes=${JSON.stringify(filesByRoute)};const issues=[];const downloads=[];
          for(const link of document.querySelectorAll('a[href]')){
            const url=new URL(link.getAttribute('href'),location.href);
            if(url.origin!==location.origin&&url.hostname!=='www.mgdijitalcozumler.com')continue;
            const pathname=decodeURIComponent(url.pathname);
            const target=routes[pathname];
            if(link.hasAttribute('download')){
              downloads.push(url.pathname);
              continue;
            }
            if(!documents[target]){issues.push({href:link.getAttribute('href'),reason:'Missing canonical HTML destination'});continue}
            if(url.hash){const doc=new DOMParser().parseFromString(documents[target],'text/html');if(!doc.getElementById(decodeURIComponent(url.hash.slice(1))))issues.push({href:link.getAttribute('href'),reason:'Missing fragment target'})}
          }return {issues,downloads};
        })()`);
        for (const pathname of downloads) {
          const response = await fetch(`${base}${pathname}`);
          const expectedType = mime[path.extname(pathname)];
          const contentType = response.headers.get('content-type');
          const bytes = Buffer.from(await response.arrayBuffer());
          const validPdf = expectedType !== 'application/pdf' || bytes.subarray(0, 5).toString() === '%PDF-';
          if (!response.ok || (expectedType && contentType !== expectedType) || !validPdf) {
            issues.push({ href: pathname, reason: 'Download unavailable', status: response.status, contentType });
          }
        }
        check(`${file}: local links resolve`, !issues.length, issues);
      }
      const menu = await evaluate(`(() => {const toggle=document.querySelector('[data-menu-toggle],#menuToggle');return toggle&&getComputedStyle(toggle).display!=='none'?{id:toggle.id,selector:toggle.id?'#'+toggle.id:'[data-menu-toggle]'}:null})()`);
      if (menu && viewport.name !== 'desktop') {
        await click(menu.selector);
        check(`${file} ${viewport.name}: mobile navigation opens`, await evaluate(`document.querySelector(${JSON.stringify(menu.selector)}).getAttribute('aria-expanded')==='true'`));
        current.menuScreenshot = await capture(`${file.replace('.html', '')}-${viewport.name}-menu`);
        await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
        await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
        check(`${file} ${viewport.name}: mobile navigation closes with Escape`, await evaluate(`document.querySelector(${JSON.stringify(menu.selector)}).getAttribute('aria-expanded')==='false'`));
        if (file === 'dijital-servis-formu.html' && viewport.name === 'mobile') {
          await click(menu.selector);
          await click('#service-navigation a[href="#nasil-kullanilir"]');
          check('Service mobile menu reaches the selected section and closes on the same page', await evaluate(`
            location.pathname === '/dijital-servis-formu' && location.hash === '#nasil-kullanilir' &&
            document.querySelector('[data-menu-toggle]').getAttribute('aria-expanded') === 'false'`));
          await click(menu.selector);
          await click('#service-navigation a[href="#sik-sorulan-sorular"]');
          await click('.service-faq summary');
          check('Service FAQ expands on mobile', await evaluate(`document.querySelector('.service-faq details').open`));
        }
      }
      if (file === 'demo/index.html') {
        check(`Demo ${viewport.name}: starts with populated example rows`, await evaluate("!document.getElementById('demo-submit').disabled && document.querySelector('#devices input').value === 'Ana cihaz / Pompa' && document.querySelector('#parts input').value === 'Sızdırmazlık elemanı'"));
        const rows = await evaluate("({devices:document.getElementById('devices').children.length,parts:document.getElementById('parts').children.length})");
        await click('#addDevice'); await click('#addPart');
        check(`Demo ${viewport.name}: adds rows`, await evaluate(`document.getElementById('devices').children.length===${rows.devices + 1}&&document.getElementById('parts').children.length===${rows.parts + 1}`));
        await click('#devices > :last-child .remove'); await click('#parts > :last-child .remove');
        check(`Demo ${viewport.name}: removes rows`, await evaluate(`document.getElementById('devices').children.length===${rows.devices}&&document.getElementById('parts').children.length===${rows.parts}`));
        if (viewport.name === 'desktop') {
          const { x, y } = await evaluate(`(() => {const canvas=document.getElementById('techSig');canvas.scrollIntoView({block:'center',behavior:'instant'});const rect=canvas.getBoundingClientRect();return{x:rect.left+20,y:rect.top+30};})()`);
          await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
          await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x + 37, y: y + 17, buttons: 1 });
          await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x + 37, y: y + 17, button: 'left', clickCount: 1 });
        }
        await evaluate("document.querySelector('[name=teknisyen]').value='UI Doğrulama';document.querySelector('[name=teknisyen]').dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[name=firma]').value='QA <script>test</script> & Şirket';document.querySelector('#serviceForm').requestSubmit()");
        await wait(300);
        check(`Demo ${viewport.name}: PDF content and print action`, await evaluate("window.__uiPrintRequests===1 && document.getElementById('printPreview').textContent.includes('UI Doğrulama') && document.getElementById('printPreview').textContent.includes('QA <script>test</script> & Şirket') && !document.querySelector('#printPreview script')"));
        check(`Demo ${viewport.name}: equipment and parts reach the PDF`, await evaluate("document.querySelector('#printPreview .print-table').textContent.includes('GP-2024-0184') && document.querySelectorAll('#printPreview .print-table')[1].textContent.includes('Mekanik salmastra 32 mm')"));
        if (viewport.name === 'desktop') {
          check('Demo desktop: drawn signature reaches the PDF', await evaluate("document.querySelector('#printPreview .print-sign img')?.src.startsWith('data:image/png;base64,')"));
        }
        await send('Emulation.setEmulatedMedia', { media: 'print' });
        current.printScreenshot = await capture(`demo-print-${viewport.name}`);
        check(`Demo ${viewport.name}: print sheet visible`, await evaluate("getComputedStyle(document.getElementById('printPreview')).display!=='none'"));
        await send('Emulation.setEmulatedMedia', { media: '', features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
        await click('#devices > :first-child .remove');
        await click('#parts > :first-child .remove');
        await click('#addPart');
        await click('button[type="reset"]'); await wait(50);
        check(`Demo ${viewport.name}: reset restores fields and example rows and clears preview`, await evaluate(`
          document.querySelector('[name=firma]').value==='Örnek Tesis Yönetimi A.Ş.' &&
          document.querySelector('[name=teknisyen]').value==='Ahmet Demir' &&
          document.getElementById('devices').children.length===${rows.devices} &&
          document.getElementById('parts').children.length===${rows.parts} &&
          document.querySelector('#devices input').value==='Ana cihaz / Pompa' &&
          document.querySelector('#parts input').value==='Sızdırmazlık elemanı' &&
          !document.getElementById('printPreview').hasChildNodes()`));
      }
      check(`${file} ${viewport.name}: no JavaScript runtime errors`, !current.errors.length, current.errors);
      console.log(`${file} ${viewport.name}: ${current.errors.length} runtime errors, width ${layout.scrollWidth}/${layout.width}`);
    }
  }
  for (const viewport of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'tablet', width: 768, height: 1024 }, { name: 'mobile', width: 390, height: 844 }]) {
    await send('Emulation.setDeviceMetricsOverride', { width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: false });
    await navigate('404.html');
    if (viewport.name === 'desktop') await checkFavicon('404.html');
    const errorLayout = await evaluate("({width:innerWidth,contentWidth:document.documentElement.scrollWidth,homeLink:document.querySelector('main a')?.getAttribute('href'),height:document.querySelector('main a')?.offsetHeight})");
    check(`404 page ${viewport.name}: fits and links home`, errorLayout.contentWidth <= errorLayout.width && errorLayout.homeLink === '/' && errorLayout.height >= 44, errorLayout);
    await checkBrand('404.html', viewport);
    await capture(`404-${viewport.name}`);
  }
  current = { file: 'index.html', viewport: 'no-js', errors: [] };
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setScriptExecutionDisabled', { value: true });
  await navigate('index.html');
  const noScript = await evaluate(`(() => {const sections=[...document.querySelectorAll('main section')];return {count:sections.length,hidden:sections.filter(e=>getComputedStyle(e).display==='none'||getComputedStyle(e).visibility==='hidden'||Number(getComputedStyle(e).opacity)===0).map(e=>e.id),width:document.documentElement.scrollWidth,viewport:innerWidth}})()`);
  check('Home remains readable with JavaScript disabled', noScript.count > 0 && !noScript.hidden.length, noScript);
  check('Home has no overflow with JavaScript disabled', noScript.width <= noScript.viewport + 1, noScript);
  await capture('index-mobile-no-js');
  await navigate('demo/index.html');
  check('Demo does not enable form submission without JavaScript', await evaluate("document.getElementById('demo-submit').disabled && document.querySelector('noscript .notice').getClientRects().length > 0"));
  await evaluate("document.querySelector('[name=tarih]').value='2026-11-25'; document.querySelector('[name=firma]').focus()");
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  check('Demo with JavaScript disabled does not submit form values on Enter', await evaluate("location.pathname === '/demo/' && !location.search"));
  await send('Emulation.setScriptExecutionDisabled', { value: false });
  current = undefined;
  for (const file of pages) {
    const fileUrl = pathToFileURL(path.join(root, file));
    await navigateToUrl(fileUrl.href);
    const references = await evaluate(`Array.from(document.querySelectorAll('[href],[src]'), element => element.getAttribute('href') ?? element.getAttribute('src'))`);
    const fileIssues = [];
    for (const reference of new Set(references)) {
      const url = new URL(reference, fileUrl);
      if (url.protocol !== 'file:') continue;
      try {
        const target = fileURLToPath(url);
        if (!target.startsWith(`${root}${path.sep}`) || !(await fs.stat(target)).isFile()) fileIssues.push(reference);
      } catch { fileIssues.push(reference); }
    }
    const opened = await evaluate(`location.href === ${JSON.stringify(fileUrl.href)} && !!document.querySelector('h1')`);
    check(`${file}: linked pages and assets work in a direct file preview`, opened && !fileIssues.length, fileIssues);
  }
  await send('Browser.close').catch(() => {});
} catch (error) { check('Verification completed', false, error.stack); }
finally {
  socket?.close();
  if (browser && browser.exitCode === null) browser.kill();
  await new Promise(resolve => server.close(resolve));
  await fs.writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({ output, parsedScripts: report.syntax.length, checks: report.checks.length, failures: report.failures, warnings: report.warnings }, null, 2));
  process.exitCode = report.failures.length ? 1 : 0;
}

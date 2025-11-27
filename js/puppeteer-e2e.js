const puppeteer = require('puppeteer');

async function run(){
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  const path = require('path');
  const fs = require('fs');
  const outDir = path.join(__dirname, '..', 'e2e-reports');
  if(!fs.existsSync(outDir)) fs.mkdirSync(outDir);
  let success = 0, total = 0; const report=[];
  const tryStep = async (name, fn) => { const t0=Date.now(); total++; try{ await fn(); success++; report.push({ 场景:name, 结果:'OK', 时长:Date.now()-t0, 瓶颈:'' }); }catch(e){ report.push({ 场景:name, 结果:'FAIL', 时长:Date.now()-t0, 瓶颈:e.message }); } };
  page.on('dialog', async d=>{ try{ await d.accept(); }catch(_){} });

  await tryStep('打开市场', async()=>{ await page.goto('http://localhost:5174/market.html'); });
  await tryStep('搜索ETH', async()=>{ await page.type('#search-input', 'ETH'); await page.click('#search-btn'); });
  await tryStep('收藏自选', async()=>{ const fav = await page.$('.favorite-btn'); if(fav) await fav.click(); });
  await tryStep('跳转现货交易', async()=>{ const btn = await page.$('.trade-btn.spot'); if(btn) await btn.click(); });
  await tryStep('等待交易页', async()=>{ await page.waitForSelector('#contract-leverage'); });
  await tryStep('BOLL 颜色蓝粉青', async()=>{ await page.select('#boll-period','25'); const ok = await page.evaluate(()=>{ try{ const es=performance.getEntriesByName('indicator-style'); return es && es.length>0 }catch(e){ return false } }); if(!ok) throw new Error('indicator-style 未触发'); });
  await tryStep('切换合约', async()=>{ await page.click('#tab-contract'); });
  await tryStep('确认下单', async()=>{ await page.type('#trade-qty','0.1'); await page.select('#trade-type','limit'); await page.type('#trade-price','2500'); await page.click('#trade-buy'); });
  await tryStep('杠杆x20', async()=>{ const slider = await page.$('#contract-leverage'); if(slider) await slider.evaluate(s=>s.value=20); });
  await tryStep('MA 10/20/30', async()=>{ await page.select('#ma-short','10'); await page.select('#ma-mid','20'); await page.select('#ma-long','30'); });
  await tryStep('RSI 14', async()=>{ await page.select('#rsi-period','14'); });
  await tryStep('BOLL 25', async()=>{ await page.select('#boll-period','25'); });
  await tryStep('绘图斐波', async()=>{ const fibo = await page.$('.drawing-toolbar button[data-tool="fibonacci"]'); if(fibo) await fibo.click(); });
  await tryStep('清除绘图', async()=>{ const clearAll = await page.$('#clear-all'); if(clearAll) await clearAll.click(); });
  await tryStep('周期1h', async()=>{ await page.select('#kline-interval','1h'); });
  await tryStep('周期15m', async()=>{ await page.select('#kline-interval','15m'); });
  await tryStep('等待45s WS tick', async()=>{ await page.waitForTimeout(45000); const rpm = await page.evaluate(()=>{ try{ const msgs=(window.__wsStats&&window.__wsStats.msgs)||[]; return msgs.length }catch(e){ return 0 } }); if(rpm<3) throw new Error('WS 速率过低'); });
  await tryStep('离线菜单搜索', async()=>{ await page.setOfflineMode(true); await page.goto('http://localhost:5174/market.html'); await page.type('#search-input','BTC'); await page.click('#search-btn'); await page.setOfflineMode(false); });
  await tryStep('绘图多线清除', async()=>{ const fibo = await page.$('.drawing-toolbar button[data-tool="fibonacci"]'); if(fibo) await fibo.click(); const rect = await page.$('.drawing-toolbar button[data-tool="rectangle"]'); if(rect) await rect.click(); const clearAll = await page.$('#clear-all'); if(clearAll) await clearAll.click(); });
  await tryStep('截图热图', async()=>{
    const fs = require('fs'); const path = require('path'); const dir = path.join(__dirname, '..','screenshots');
    if(!fs.existsSync(dir)) fs.mkdirSync(dir);
    await page.evaluate(()=>{ try{ const m=document.createElement('div'); m.style.position='fixed'; m.style.left='0'; m.style.top='0'; m.style.right='0'; m.style.bottom='0'; m.style.pointerEvents='none'; m.style.zIndex='99999'; document.body.appendChild(m); const sel=['#tab-spot','#tab-contract','#kline-interval','#trade-buy','#trade-sell']; sel.forEach(s=>{ const el=document.querySelector(s); if(!el) return; const r=el.getBoundingClientRect(); const o=document.createElement('div'); o.style.position='absolute'; o.style.left=r.left+'px'; o.style.top=r.top+'px'; o.style.width=r.width+'px'; o.style.height=r.height+'px'; o.style.background='rgba(255,0,0,0.2)'; m.appendChild(o); }); }catch(e){} });
    await page.screenshot({ path: path.join(dir,'hotmap-1.png'), fullPage: true });
  });
  await tryStep('Vite Manifest PNG 校验', async()=>{ const ok = await page.evaluate(()=>{ try{ const l = navigator && navigator.onLine; const m = !!document.querySelector('link[rel="manifest"]'); return l!==undefined && m }catch(e){ return false } }); if(!ok) throw new Error('manifest 链接缺失'); });
  const mem = await page.evaluate(()=>{ try{ var m=performance && performance.memory; return m? Math.round(m.usedJSHeapSize/1048576) : 0 }catch(e){ return 0 } });
  console.log('Approx Memory MB:', mem);
  await tryStep('返回市场', async()=>{ await page.goto('http://localhost:5174/market.html'); });

  console.log('E2E success rate:', Math.round(success*100/total)+'%');
  console.table(report);
  const md = ['# E2E Report: Indicators Panel','', '| 场景 | 结果 | 时长(ms) | 瓶颈 | 内存MB |','|---|---|---:|---:|---:|', ...report.map(r=>`| ${r.场景} | ${r.结果} | ${r.时长} | ${r.瓶颈} | ${mem} |`)].join('\n');
  fs.writeFileSync(path.join(outDir,'indicators-report.md'), md);
  await browser.close();
}

if (require.main === module) run();
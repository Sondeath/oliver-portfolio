const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const sizes = [[320,568],[375,667],[390,844],[430,932],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080],[2560,1440],[3840,2160]];
(async () => {
  const alternate = process.env.CLOUD_CHROMIUM_PACKAGE ? (await import(process.env.CLOUD_CHROMIUM_PACKAGE)).default : null;
  const executablePath = alternate ? await alternate.executablePath() : process.env.CHROMIUM_PATH;
  const browser = await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:alternate?alternate.args:["--no-sandbox"]});
  const report=[]; const issues=[];
  const base="http://127.0.0.1:8790";
  const out=process.env.QA_DIR||"/tmp";
  for(const lang of ["sk","en"]) for(const [width,height] of sizes){
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<900,reducedMotion:"no-preference"});
    const errors=[];p.on("pageerror",e=>errors.push(e.message));
    await p.goto(base+(lang==="sk"?"/":"/en/"),{waitUntil:"domcontentloaded"});
    await p.locator(".consultant-hero-card").waitFor();
    await p.evaluate(()=>document.fonts.ready);
    await p.locator(".hero-title .hero-line").first().evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished.catch(()=>{}))));
    const geo=await p.evaluate(()=>{
      const pos=s=>{const el=document.querySelector(s),r=el.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,center:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest("a")===el}};
      return {viewport:[innerWidth,innerHeight],scroll:document.documentElement.scrollWidth,card:pos(".consultant-hero-card"),first:pos(".consultant-hero-action"),second:pos(".consultant-hero-action.secondary"),title:pos("#ai-hero-title"),logo:[...document.images].find(x=>x.src.includes("main-logo"))?.naturalWidth};
    });
    const check = (v,msg)=>{if(!v)issues.push([lang,width,height,msg])};
    check(geo.viewport[0]===width && geo.viewport[1]===height,"incorrect viewport");
    check(geo.scroll<=width+1,"horizontal overflow");
    for(const [key,rect] of Object.entries({card:geo.card,first:geo.first,second:geo.second,title:geo.title})){
      check(rect.x >= -1 && rect.right <= width+1,`${key} horizontal clip`);
    }
    check(geo.first.bottom<=height && geo.second.bottom<=height,"both AI CTA not in first viewport");
    check(geo.first.center&&geo.second.center,"AI buttons obstructed");
    check(geo.logo>0,"logo missing");
    // Open new-site CTA and verify translated first question, then test the
    // standalone consultant at the same size, including its initial controls.
    if ([320,390,768,1440,3840].includes(width)) await p.screenshot({path:path.join(out,`ai-home-${lang}-${width}.png`)});
    await p.getByRole("link",{name:lang==="sk"?"Navrhnúť nový web":"Design a new website",exact:true}).click();
    await p.locator("#screen-title").waitFor();
    check(await p.locator('input[type="radio"]').count()===4,"new web CTA did not open question");
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"consultant flow horizontal overflow");
    // Complete a synthetic demo in both languages and every viewport without
    // real AI usage, data storage, or email. Inspect result and lead form.
    await p.locator('input[type="radio"]').first().check();
    await p.getByRole("button",{name:lang==="sk"?"Pokračovať →":"Continue →",exact:true}).click();
    await p.locator('input[type="checkbox"]').first().check();
    await p.locator("textarea").fill(lang==="sk"?"Fiktívne fotografické štúdio.":"Fictional photography studio.");
    await p.getByRole("button",{name:lang==="sk"?"Pokračovať →":"Continue →",exact:true}).click();
    await p.locator('input[type="checkbox"]').first().check();
    await p.getByRole("button",{name:lang==="sk"?"Pokračovať →":"Continue →",exact:true}).click();
    await p.getByRole("button",{name:lang==="sk"?"Zobraziť môj návrh ↗":"Show my concept ↗",exact:true}).click();
    await p.locator("#mode-note").waitFor();
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"result horizontal overflow");
    check(await p.locator("#to-lead").isVisible(),"result CTA absent");
    if([320,390,768,1440,3840].includes(width)) await p.screenshot({path:path.join(out,`ai-result-${lang}-${width}.png`),fullPage:true});
    await p.locator("#to-lead").click();
    await p.locator("input[type=email]").waitFor();
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"lead form horizontal overflow");

    if([320,390,768,1440,3840].includes(width)) await p.screenshot({path:path.join(out,`ai-flow-${lang}-${width}.png`)});
    await p.goto(base+(lang==="sk"?"/":"/en/"));
    await p.getByRole("link",{name:lang==="sk"?"Analyzovať môj web":"Analyze my website",exact:true}).click();
    await p.locator("input[type=url]").waitFor();
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"consultant entry horizontal overflow");
    check(!errors.length,"page error: "+errors.join("; "));
    report.push({lang,width,height,firstBottom:Math.round(geo.first.bottom),secondBottom:Math.round(geo.second.bottom),cardBottom:Math.round(geo.card.bottom),logo:geo.logo,errors});
    await p.close();
  }
  await browser.close();
  const summary={report,issues};fs.writeFileSync(path.join(out,"ai-responsive-results.json"),JSON.stringify(summary,null,2));console.log(JSON.stringify(summary,null,2));
  assert.equal(issues.length,0);
})().catch(err=>{console.error(err);process.exit(1)});

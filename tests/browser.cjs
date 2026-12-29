const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/lattice-triangle-register/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  assert.equal((await p.goto(url)).status(),200);
  const read=id=>p.locator("#"+id).textContent();
  const value=id=>p.locator("#"+id).inputValue();
  const click=async id=>{
    if(width<=390)await p.locator("#"+id).tap();
    else await p.locator("#"+id).click();
  };
  await p.waitForFunction(()=>document.querySelector("#graph .triangle"));
  const points=id=>p.locator("#"+id+" .triangle").getAttribute("points");
  const count=(id,kind)=>p.locator("#"+id+" ."+kind).count();
  const original=await points("graph");
  assert.equal(original,"20,180 148,180 20,52");
  assert.equal(await read("applied-receipt"),"area 8 · interior 3 · boundary 12 · Pick 8");
  assert.equal(await count("graph","interior"),3);assert.equal(await count("graph","boundary"),12);
  assert.equal(await count("graph","outside"),21);
  const xy=await p.locator('#graph .interior[data-x="1"][data-y="1"]').evaluate(el=>
   [el.getAttribute("cx"),el.getAttribute("cy")]);
  assert.deepEqual(xy,["52","148"]);
  assert.deepEqual(await p.locator("#rows tr").first().locator("td").allTextContents(),
   ["(1,1) (2,1) (1,2)"]);
  await click("preset-1");
  assert.equal(await read("draft-receipt"),"area 0.5 · interior 0 · boundary 3 · Pick 0.5");
  assert.equal(await points("graph"),original);
  await click("apply");assert.equal(await read("history"),"1");
  assert.equal(await points("graph"),"20,180 52,180 20,148");
  await click("undo");assert.equal(await points("graph"),original);
  await click("preset-2");await click("apply");
  assert.equal(await read("applied-receipt"),"area 6 · interior 4 · boundary 6 · Pick 6");
  await p.locator("#v-0-0").focus();await p.keyboard.press("ArrowUp");
  assert.equal(await value("v-0-0"),"2");assert.equal(await points("graph"),"52,148 180,148 116,52");
  await p.locator("#v-0-0").fill("6");assert.equal(await read("draft-receipt"),"Invalid draft");
  assert.ok(await p.locator("#apply").isDisabled());
  await click("preset-3");await click("apply");
  assert.equal(await read("applied-receipt"),"area 8 · interior 3 · boundary 12 · Pick 8");
  await p.locator("#v-0-1").fill("0");assert.equal(await read("draft-receipt"),"Invalid draft");
  await click("preset-4");await click("apply");
  assert.equal(await read("applied-receipt"),"area 12.5 · interior 6 · boundary 15 · Pick 12.5");
  await click("reset");assert.equal(await read("history"),"0");assert.equal(await points("graph"),original);
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth,
    table:document.querySelector(".tablewrap").clientWidth,
    tableScroll:document.querySelector(".tablewrap").scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  if(width===320)assert.ok(layout.tableScroll>layout.table);
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});

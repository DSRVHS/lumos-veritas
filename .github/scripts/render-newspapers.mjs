import { chromium } from "playwright";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
const root=path.resolve(process.argv[2]||"public/archive");
async function walk(dir){const out=[];for(const entry of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())out.push(...await walk(p));else if(entry.name==="newspaper.html")out.push(p)}return out}
const files=await walk(root);if(!files.length)throw new Error("Не найдено страниц newspaper.html.");
const browser=await chromium.launch({headless:true});
try{for(const file of files){const page=await browser.newPage({viewport:{width:1600,height:2200},deviceScaleFactor:1});await page.goto(pathToFileURL(file).href,{waitUntil:"load"});await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode().catch(()=>{})))});const size=await page.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight}));if(size.w!==1600||size.h!==2200)throw new Error(file+" имеет размер "+size.w+"×"+size.h+" вместо 1600×2200.");const out=file.replace(/\.html$/,".png");await page.screenshot({path:out,fullPage:true,animations:"disabled"});if((await stat(out)).size<100000)throw new Error(out+" пустой или неполный.");console.log("Собрана полоса: "+out);await page.close()}}finally{await browser.close()}

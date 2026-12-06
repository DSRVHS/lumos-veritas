import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
const root=path.resolve(process.argv[2]||"public/archive");
async function walk(dir){const out=[];for(const entry of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())out.push(...await walk(p));else if(/\.html?$/i.test(entry.name))out.push(p)}return out}
const files=await walk(root);let changed=0;
for(const file of files){let html=await readFile(file,"utf8"),before=html;
 html=html.replace(/<section\b[^>]*>[\s\S]*?<\/section>/gi,block=>/Редакционная заметка/i.test(block)? "":block);
 html=html.replace(/<(?:div|aside)\b[^>]*class=["'][^"']*\beditor-note\b[^"']*["'][^>]*>[\s\S]*?<\/(?:div|aside)>/gi,"");
 html=html.replace(/<p\b[^>]*class=["'][^"']*\b(?:why|clarification)\b[^"']*["'][^>]*>[\s\S]*?<\/p>/gi,"");
 html=html.replace(/<p\b[^>]*>[^<]*(?:Все заметки на этой странице|Это стилизация волшебной газеты|не репортажи о реальных событиях)[\s\S]*?<\/p>/gi,"");
 html=html.replace(/<(?:span|strong)\b[^>]*class=["'][^"']*\b(?:fiction-label|mark)\b[^"']*["'][^>]*>[^<]*(?:вымышлен|художествен)[^<]*<\/(?:span|strong)>/gi,"");
 html=html.replace(/<a\b[^>]*href=["']https?:\/\/t\.me\/whackdoor\/[^"']*["'][^>]*>[\s\S]*?<\/a>/gi,"");
 html=html.replace(/(<aside\b[^>]*class=["'][^"']*\bbackdoor\b[^"']*["'][\s\S]*?<\/aside>)/gi,block=>block.replace(/<time\b[^>]*>[\s\S]*?<\/time>\s*[·—-]\s*/gi,""));
 if(html!==before){await writeFile(file,html);changed++}
}
console.log("Снято редакционных вставок и устаревших пометок: "+changed+" страниц.");

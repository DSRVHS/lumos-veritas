const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const favKey="lumos-veritas-favorites";
let archive=[],latest=null,month=new Date(2026,11,1),favoriteOnly=false,searchTerm="";
function say(text){const t=$("#toast");if(!t)return;t.textContent=text;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function favorites(){try{return JSON.parse(localStorage.getItem(favKey)||"[]")}catch{return[]}}
function saveFavorites(v){localStorage.setItem(favKey,JSON.stringify(v))}
function topicOf(category){if(/технолог|наук/i.test(category))return"Наука и технологии";if(/выбор|безопас|конфликт|сша|междунар|африка|европа|ближний|азия|полит/i.test(category))return"Политика";if(/культур|искусств/i.test(category))return"Культура";if(/эколог|природ/i.test(category))return"Экология";if(/эконом|бизнес|рынок/i.test(category))return"Экономика";return"Общество"}
function renderCalendar(){
 const host=$("#calendar-grid"),label=$("#month-label");if(!host||!label)return;host.innerHTML="";
 label.textContent=new Intl.DateTimeFormat("ru-RU",{month:"long",year:"numeric",timeZone:"Europe/Moscow"}).format(new Date(month.getFullYear(),month.getMonth(),15)).replace(/^./,c=>c.toLocaleUpperCase());
 ["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].forEach(x=>{const e=document.createElement("span");e.className="weekday";e.textContent=x;host.append(e)});
 const offset=(new Date(month.getFullYear(),month.getMonth(),1).getDay()+6)%7,total=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(),published=new Map(archive.map(x=>[x.date,x]));
 for(let i=0;i<offset;i++){const e=document.createElement("span");e.className="day empty";host.append(e)}
 for(let d=1;d<=total;d++){const date=month.getFullYear()+"-"+String(month.getMonth()+1).padStart(2,"0")+"-"+String(d).padStart(2,"0"),issue=published.get(date),b=document.createElement("button");b.className="day"+(issue?" published":"")+(latest&&date===nextDate(latest.date)?" planned":"");b.type="button";b.textContent=d;b.setAttribute("role","gridcell");if(issue){b.title=issue.title;b.setAttribute("aria-label",issue.title);b.addEventListener("click",()=>location.href=issue.path)}else if(b.classList.contains("planned")){b.title="Следующий выпуск · 06:00 МСК";b.addEventListener("click",()=>say("Следующий выпуск выйдет в 06:00 МСК."))}else b.disabled=true;host.append(b)}
}
function nextDate(d){const t=new Date(d+"T12:00:00+03:00");t.setDate(t.getDate()+1);return t.toISOString().slice(0,10)}
function renderArchive(){const host=$("#archive-strip");if(!host)return;host.innerHTML="<strong>Архив:</strong>";archive.slice(0,6).forEach(issue=>{const a=document.createElement("a");a.href=issue.path;a.textContent=new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",year:"numeric",timeZone:"Europe/Moscow"}).format(new Date(issue.date+"T12:00:00+03:00"));host.append(a)})}
function applyFilters(){
 const chosen=$$('input[data-topic-filter]:checked').map(x=>x.dataset.topicFilter);
 $$(".news-teaser").forEach(card=>{const text=(card.dataset.search||"").toLowerCase(),topic=card.dataset.topic||"",fav=favorites().includes(card.dataset.id);card.hidden=(searchTerm&&!text.includes(searchTerm))||(chosen.length&&!chosen.includes(topic))||(favoriteOnly&&!fav)});
 $$("#backdoor-list li").forEach(li=>{li.hidden=!!searchTerm&&!li.textContent.toLowerCase().includes(searchTerm)});
}
function toggleFavorite(id,button){let list=favorites();if(list.includes(id))list=list.filter(x=>x!==id);else list.push(id);saveFavorites(list);button.textContent=list.includes(id)?"★":"☆";button.setAttribute("aria-pressed",list.includes(id));if(favoriteOnly)applyFilters()}
function renderStories(stories,issue){
 const host=$("#muggle-stories");if(!host)return;host.replaceChildren();
 stories.slice(0,3).forEach((story,i)=>{const card=document.createElement("article");card.className="news-teaser";card.dataset.id=story.id;card.dataset.topic=topicOf(story.category);card.dataset.search=(story.title+" "+story.summary+" "+story.category).toLowerCase();
 const thumb=document.createElement("div");thumb.className="story-thumb";const img=document.createElement("img");img.src="assets/news-triptych.png";img.alt="";img.style.setProperty("--slide",String(i%3));thumb.append(img);
 const copy=document.createElement("div");copy.className="teaser-copy";const category=document.createElement("span");category.className="category";category.textContent=story.category;const title=document.createElement("h3");const link=document.createElement("a");link.href=issue.muggle_path;link.textContent=story.title;title.append(link);const summary=document.createElement("p");summary.textContent=story.summary;
 const tools=document.createElement("div");tools.className="teaser-tools";const source=document.createElement("a");source.href=issue.muggle_path;source.textContent="Читать";const star=document.createElement("button");star.className="star";star.type="button";star.setAttribute("aria-label","В избранное");const on=favorites().includes(story.id);star.textContent=on?"★":"☆";star.setAttribute("aria-pressed",on);star.addEventListener("click",()=>toggleFavorite(story.id,star));tools.append(source,star);copy.append(category,title,summary,tools);card.append(thumb,copy);host.append(card)});
}
async function loadIssue(issue){
 if(!issue)return;latest=issue;const label=new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",year:"numeric",timeZone:"Europe/Moscow"}).format(new Date(issue.date+"T12:00:00+03:00"));$("#issue-title").textContent="Выпуск от "+label;$("#wizard-link").href=issue.wizard_path||issue.path;$("#wizard-cover").src=issue.cover||"";$("#wizard-cover").alt="Обложка волшебного выпуска от "+label;$("#muggle-link").href=issue.muggle_path||issue.path;$("#muggle-all").href=issue.muggle_path||issue.path;
 const date=new Date(issue.date+"T12:00:00+03:00");month=new Date(date.getFullYear(),date.getMonth(),1);renderCalendar();
 try{const response=await fetch((issue.muggle_path||issue.path)+"index.html");if(!response.ok)throw Error("issue");const html=await response.text(),doc=new DOMParser().parseFromString(html,"text/html"),stories=$$(".story",doc).map((el,i)=>({id:el.dataset.id||"story-"+i,title: $("h2",el)?.textContent.trim()||"Заметка выпуска",category:$(".category",el)?.textContent.trim()||"Новости",summary:$("p",el)?.textContent.trim()||""}));renderStories(stories,issue);
 const source=doc.querySelector(".backdoor-list");if(source){const list=source.cloneNode(true);list.id="backdoor-list";$("#backdoor-list").replaceWith(list)}
 const ticker=$("#ticker-inner");ticker.replaceChildren();stories.slice(0,5).forEach(st=>{const a=document.createElement("a");a.href=issue.muggle_path;a.textContent=st.title;ticker.append(a)});stories.slice(0,5).forEach(st=>{const a=document.createElement("a");a.href=issue.muggle_path;a.textContent=st.title;ticker.append(a)});
 }catch(e){console.warn("Не удалось загрузить содержимое выпуска",e)}
 document.title="Lumos Veritas · "+label;renderArchive();applyFilters()
}
async function start(){
 try{const res=await fetch("archive.json");if(!res.ok)throw Error("archive");const data=await res.json();archive=(data.issues||[]).filter(x=>x.date).sort((a,b)=>b.date.localeCompare(a.date));latest=archive[0];if(latest)await loadIssue(latest);else renderCalendar()}catch(e){renderCalendar();say("Архив временно недоступен.")}
}
$("#month-prev")?.addEventListener("click",()=>{month.setMonth(month.getMonth()-1);renderCalendar()});
$("#month-next")?.addEventListener("click",()=>{month.setMonth(month.getMonth()+1);renderCalendar()});
$$('input[data-topic-filter]').forEach(x=>x.addEventListener("change",applyFilters));
$("#search")?.addEventListener("input",e=>{searchTerm=e.target.value.trim().toLowerCase();applyFilters()});
$("#show-favorites")?.addEventListener("click",()=>{favoriteOnly=!favoriteOnly;$("#show-favorites").setAttribute("aria-pressed",favoriteOnly);applyFilters();say(favoriteOnly?"Показаны избранные заметки.":"Показаны все заметки.")});
$("#quick-favorites")?.addEventListener("click",()=>{favoriteOnly=!favoriteOnly;applyFilters();say(favoriteOnly?"Показаны избранные заметки.":"Показаны все заметки.")});
$("#print-issue")?.addEventListener("click",()=>window.print());
$("#share-issue")?.addEventListener("click",async()=>{try{if(navigator.share)await navigator.share({title:"Lumos Veritas",url:location.href});else{await navigator.clipboard.writeText(location.href);say("Ссылка скопирована.")}}catch{}});
$("#theme-toggle")?.addEventListener("click",()=>{document.body.classList.toggle("night");localStorage.setItem("lumos-night",document.body.classList.contains("night")?"1":"0")});
if(localStorage.getItem("lumos-night")==="1")document.body.classList.add("night");
let scale=1;$("#font-up")?.addEventListener("click",()=>{scale=Math.min(1.2,scale+.05);document.documentElement.style.setProperty("--font-scale",scale)});
$("#font-down")?.addEventListener("click",()=>{scale=Math.max(.9,scale-.05);document.documentElement.style.setProperty("--font-scale",scale)});
start();
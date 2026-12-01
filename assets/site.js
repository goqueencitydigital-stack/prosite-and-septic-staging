(function(){
"use strict";
var PS=window.PS||{};
function ev(name,params){params=params||{};params.page_path=location.pathname;
 try{if(window.gtag)gtag("event",name,params)}catch(e){}
 try{if(window.clarity)clarity("event",name)}catch(e){}}

/* tracking: phone clicks and request-button clicks are counted separately; form submits fire form_submit_success */
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;
 var h=a.getAttribute("href")||"",t=a.getAttribute("data-track")||(h.indexOf("tel:")===0?"phone":""),loc=a.getAttribute("data-loc")||"content";if(!t)return;
 if(t==="phone")ev("phone_click",{link_location:loc,phone_number:"+19808882378"});
 if(t==="request_cta")ev("request_service_click",{link_location:loc});
});

/* nav */
var nav=document.getElementById("nav"),mb=document.querySelector(".menu-btn");
if(mb&&nav){mb.addEventListener("click",function(){var o=nav.classList.toggle("open");mb.setAttribute("aria-expanded",o);mb.setAttribute("aria-label",o?"Close menu":"Open menu");var de=document.documentElement;if(o){de._sy=window.scrollY;de.classList.add("menu-open");document.body.style.top=(-de._sy)+"px"}else{de.classList.remove("menu-open");document.body.style.top="";window.scrollTo({top:de._sy||0,left:0,behavior:"instant"})}});}
var dds=[].slice.call(document.querySelectorAll(".nav button.nl"));
function closeAll(except){dds.forEach(function(b){if(b!==except){b.setAttribute("aria-expanded","false");var d=document.getElementById(b.getAttribute("aria-controls"));d&&d.classList.remove("open")}})}
dds.forEach(function(b){b.addEventListener("click",function(e){e.stopPropagation();var d=document.getElementById(b.getAttribute("aria-controls"));var o=!d.classList.contains("open");closeAll(b);d.classList.toggle("open",o);b.setAttribute("aria-expanded",o)})});
document.addEventListener("click",function(e){if(!e.target.closest(".dd"))closeAll()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){closeAll();var lb=document.getElementById("lb");if(lb&&lb.classList.contains("open"))closeLb();if(nav&&nav.classList.contains("open")){mb.click();mb.focus()}}});

/* service finder tabs */
var tabs=[].slice.call(document.querySelectorAll(".fopt"));
function sel(t,focus){tabs.forEach(function(x){var on=x===t;x.setAttribute("aria-selected",on);x.tabIndex=on?0:-1;var p=document.getElementById(x.getAttribute("aria-controls"));if(p)p.hidden=!on});if(focus)t.focus()}
tabs.forEach(function(t,i){t.addEventListener("click",function(){sel(t);ev("service_finder_select",{option:t.textContent.trim()})});
 t.addEventListener("keydown",function(e){var k=e.key,n=null;if(k==="ArrowDown"||k==="ArrowRight")n=tabs[(i+1)%tabs.length];if(k==="ArrowUp"||k==="ArrowLeft")n=tabs[(i-1+tabs.length)%tabs.length];if(n){e.preventDefault();sel(n,true)}})});

/* prefill service from CTA */
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-service]");if(!a)return;var s=a.getAttribute("data-service");
 var f=document.querySelector("#request select[name=service]");if(f){[].forEach.call(f.options,function(o){if(o.text===s)f.value=o.value||o.text})}});

/* lead forms */
var started=Date.now();
[].forEach.call(document.querySelectorAll("form[data-lead-form]"),function(f){
 var msg=f.querySelector(".fmsg"),btn=f.querySelector("button[type=submit]");
 f.querySelector("input[name=page]").value=location.href;
 f.querySelector("input[name=started]").value=String(started);
 function check(el){var w=el.closest(".fld");if(!w)return true;var ok=el.checkValidity()&&(el.name!=="phone"||(el.value.replace(/\D/g,"").length>=10));w.classList.toggle("bad",!ok);el.setAttribute("aria-invalid",!ok);return ok}
 [].forEach.call(f.querySelectorAll("[required]"),function(el){el.addEventListener("blur",function(){if(el.value)check(el)});el.addEventListener("input",function(){if(el.closest(".fld").classList.contains("bad"))check(el)})});
 f.addEventListener("submit",function(e){e.preventDefault();
  var bad=[].filter.call(f.querySelectorAll("[required]"),function(el){return !check(el)});
  if(bad.length){bad[0].focus();msg.className="fmsg bad";msg.textContent="Please fix the highlighted fields.";return}
  var d={};[].forEach.call(f.elements,function(el){if(el.name&&!el.disabled)d[el.name]=el.value});
  d.site="Pro Site & Septic";d.elapsed_ms=Date.now()-started;d.referrer=document.referrer||"";
  if(!PS.relay){msg.className="fmsg bad";msg.innerHTML='Our form is being set up. Please call <a href="tel:+19808882378">(980) 888-2378</a>.';return}
  btn.disabled=true;btn.textContent="Sending…";msg.className="fmsg";msg.textContent="";
  var ctrl=window.AbortController?new AbortController():null;var to=setTimeout(function(){ctrl&&ctrl.abort()},20000);
  fetch(PS.relay,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(d),redirect:"follow",signal:ctrl?ctrl.signal:undefined})
  .then(function(r){return r.text().then(function(t){var j={};try{j=JSON.parse(t)}catch(x){}if(!r.ok||j.ok===false)throw new Error(j.error||("HTTP "+r.status));return j})})
  .then(function(){clearTimeout(to);f.classList.add("sent");msg.className="fmsg ok";msg.innerHTML="<strong>Thanks, we got your request.</strong> We'll call you back soon. If sewage is backing up, call <a href=\"tel:+19808882378\" data-track=\"phone\" data-loc=\"form_success\">(980) 888-2378</a> now.";msg.focus();
    ev("form_submit_success",{form_service:d.service||"",form_location:f.closest("section")?f.closest("section").id:""})})
  .catch(function(err){clearTimeout(to);btn.disabled=false;btn.textContent="Send my request";msg.className="fmsg bad";msg.innerHTML="Sorry, that didn't go through. Please try again, or call <a href=\"tel:+19808882378\" data-track=\"phone\" data-loc=\"form_error\">(980) 888-2378</a>.";msg.focus();ev("form_submit_error",{error:String(err&&err.message||err)})});
 });
});

/* mobile action bar: hide over forms and footer so it never covers them */
var bar=document.getElementById("mbar");
if(bar&&"IntersectionObserver" in window){var vis=new Set();var io=new IntersectionObserver(function(es){es.forEach(function(x){x.isIntersecting?vis.add(x.target):vis.delete(x.target)});bar.classList.toggle("hide",vis.size>0)},{threshold:0.05});
 [].forEach.call(document.querySelectorAll("form[data-lead-form], .ftr-bot, .hero .btn-row, .hero2 .btn-row, .phero .btn-row"),function(n){io.observe(n)});}

/* ---- v3: one-screen sections ---- */
var hdrEl=document.querySelector(".hdr");
function availH(){var h=window.innerHeight-(hdrEl?hdrEl.offsetHeight:0);if(bar&&getComputedStyle(bar).display!=="none")h-=bar.offsetHeight;return h}
function setAvail(){document.documentElement.style.setProperty("--availpx",availH()+"px")}
var fits=[].slice.call(document.querySelectorAll(".fitx"));
fits.forEach(function(el){var b=document.createElement("button");b.type="button";b.className="more-btn";b.hidden=true;b.textContent="Read more";b.setAttribute("aria-expanded","false");el.parentNode.insertBefore(b,el.nextSibling);el._btn=b;
 b.addEventListener("click",function(){var o=el.classList.toggle("open");b.setAttribute("aria-expanded",o);b.textContent=o?"Show less":"Read more";if(o){el.style.maxHeight="";el.classList.remove("clamped")}else{runFit();var s=el.closest("section");if(s)s.scrollIntoView({block:"start"})}})});
function runFit(){setAvail();var av=availH();
 fits.forEach(function(el){if(el.classList.contains("open"))return;el.style.maxHeight="";el.classList.remove("clamped");el._btn.hidden=true});
 fits.forEach(function(el){if(el.classList.contains("open"))return;var s=el.closest("section");if(!s)return;if(innerWidth<=760&&el.closest(".pair-grid")){var cap=Math.round(av*0.42);if(el.scrollHeight>cap+40){el._btn.hidden=false;el.style.maxHeight=cap+"px";el.classList.add("clamped")}return}var over=s.offsetHeight-av;if(over>2){el._btn.hidden=false;over=s.offsetHeight-av;var mh=Math.max(120,el.offsetHeight-over-4);el.style.maxHeight=mh+"px";el.classList.add("clamped")}});}
/* media autofit: shrink photo blocks until each section fits one screen */
var FM=".jstory-media,.st,.scards[data-rail] .sc,.pb a,.pcard .ph,.gal,.ba figure,.crew2-ph,.amap,.fpanel img,.bloglist .ph,.tg-yard";
var fmEls=[].slice.call(document.querySelectorAll(FM)),bentos=[].slice.call(document.querySelectorAll(".pbento"));
function fvis(e){return e.offsetParent!==null&&e.getBoundingClientRect().height>0}
function fitMedia(){var av=availH();fmEls.forEach(function(e){e.style.height="";e.style.maxWidth=""});bentos.forEach(function(b){b.style.gridAutoRows=""});
 var secs=[].slice.call(document.querySelectorAll("main > section:not(.hero2):not(.phero):not(.lfsec):not(.pstrip):not(.pstory)"));
 secs.forEach(function(s){for(var k=0;k<3;k++){var over=s.getBoundingClientRect().height-av;if(over<=1)return;
  var bs=[].slice.call(s.querySelectorAll(".pbento")).filter(fvis),did=false;
  bs.forEach(function(b){if(getComputedStyle(b).display!=="grid")return;var rows=getComputedStyle(b).gridTemplateRows.split(" ").map(parseFloat).filter(function(x){return x>0});if(!rows.length)return;var rh=Math.max(90,rows[0]-over/rows.length-2);b.style.gridAutoRows=rh+"px";did=true});
  var ms=[].slice.call(s.querySelectorAll(FM)).filter(fvis).filter(function(e){return !e.closest(".pbento")||getComputedStyle(e.closest(".pbento")).display!=="grid"});
  var top=ms.filter(function(e){return !ms.some(function(o){return o!==e&&o.contains(e)})});
  top.forEach(function(e){var r=e.getBoundingClientRect();if(e.classList.contains("tg-yard")){var w=r.width*Math.max(.35,(r.height-over-2)/r.height);e.style.maxWidth=w+"px";did=true;return}
   var nh=Math.max(90,r.height-over-2);if(nh<r.height-1){e.style.height=nh+"px";did=true}});
  if(!did)return}})}
var _rf=runFit;runFit=function(){_rf();fitMedia();_rf()};
var rt;window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(runFit,120)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(runFit);window.addEventListener("load",runFit);runFit();

/* rails: prev/next buttons */
[].forEach.call(document.querySelectorAll("[data-rail]"),function(r){var nav=document.createElement("div");nav.className="rail-nav";
 nav.innerHTML='<button type="button" class="rn prev" aria-label="Previous"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><button type="button" class="rn next" aria-label="Next"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>';
 var sec=r.closest("section"),head=sec&&sec.querySelector(".sec-head, .rv-top");(head||r.parentNode).appendChild(nav);
 function step(d){var c=r.firstElementChild;var w=c?c.getBoundingClientRect().width+16:300;r.scrollBy({left:d*w*Math.max(1,Math.floor(r.clientWidth/w)),behavior:"smooth"})}
 function upd(){nav.hidden=r.scrollWidth<=r.clientWidth+4;nav.querySelector(".prev").disabled=r.scrollLeft<8;nav.querySelector(".next").disabled=r.scrollLeft+r.clientWidth>=r.scrollWidth-8}
 nav.querySelector(".prev").addEventListener("click",function(){step(-1)});nav.querySelector(".next").addEventListener("click",function(){step(1)});r.addEventListener("scroll",upd,{passive:true});window.addEventListener("resize",upd);window.addEventListener("load",upd);upd()});

/* footer columns collapse on phones */
var fcols=[].slice.call(document.querySelectorAll(".ftr details.fcol"));
function fsync(){var m=window.matchMedia("(max-width:760px)").matches;fcols.forEach(function(d){if(m&&!d._t)d.open=false;if(!m)d.open=true})}
fcols.forEach(function(d){d.querySelector("summary").addEventListener("click",function(){d._t=true})});fsync();window.addEventListener("resize",fsync);

/* find-the-tank game */
var tg=document.querySelector(".tgame");
if(tg){var cells=[].slice.call(tg.querySelectorAll(".tg-c")),C=10,R=6,n=0,tx,ty,done=false,nEl=tg.querySelector("[data-tg-n]"),mEl=tg.querySelector("[data-tg-msg]"),dn=tg.querySelector(".tg-done"),tk=tg.querySelector(".tg-tank");
 function hide(){tx=1+Math.floor(Math.random()*(C-3));ty=Math.floor(Math.random()*3);n=0;done=false;nEl.textContent="0";mEl.textContent="probes so far. Start near the house.";dn.hidden=true;tk.hidden=true;cells.forEach(function(c){c.className="tg-c";c.disabled=false;c.removeAttribute("data-d")})}
 function hit(x,y){return (x===tx||x===tx+1)&&y===ty}
 cells.forEach(function(c,i){c.addEventListener("click",function(){if(done)return;var x=i%C,y=Math.floor(i/C);n++;nEl.textContent=n;
  if(hit(x,y)){done=true;tk.style.gridColumn=(tx+1)+" / span 2";tk.style.gridRow=(ty+1);tk.hidden=false;mEl.textContent=(n===1?"probe. Lucky first try.":"probes. You hit concrete.");dn.hidden=false;cells.forEach(function(z){z.disabled=true});ev("tank_game_found",{probes:n});return}
  var d=Math.min(Math.abs(x-tx),Math.abs(x-tx-1))+Math.abs(y-ty);c.disabled=true;c.classList.add(d<=1?"hot":d<=3?"warm":"cold");
  mEl.textContent=n===1?"probe. ":"probes. ";mEl.textContent+=(d<=1?"Hot. The rod is right next to something solid.":d<=3?"Warmer. Keep going.":"Cold. Just soil here.");
  if(n===1)ev("tank_game_start",{})})});
 tg.querySelector(".tg-reset").addEventListener("click",hide);hide()}

/* lightbox */
var lb=document.getElementById("lb"),last=null;
function closeLb(){lb.classList.remove("open");lb.querySelector("img").src="";if(last)last.focus()}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button[data-full]");if(!b||!lb)return;last=b;var im=lb.querySelector("img");im.src=b.getAttribute("data-full");im.alt=(b.querySelector("img")||{}).alt||"";lb.classList.add("open");lb.querySelector("button").focus()});
if(lb){lb.addEventListener("click",function(e){if(e.target===lb||e.target.tagName==="BUTTON")closeLb()})}
})();

/* long-form: on-this-page highlight + close mobile toc on tap */
(function(){var links=[].slice.call(document.querySelectorAll(".lf-toc a"));if(!links.length||!("IntersectionObserver" in window))return;
 var map={};links.forEach(function(a){map[a.getAttribute("href").slice(1)]=a});
 var hs=[].slice.call(document.querySelectorAll(".lf-ch>h2[id]"));var cur=null;
 function set(id){if(cur===id)return;cur=id;links.forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#"+id)});var a=map[id],box=a&&a.closest(".lf-stick");if(box&&a){var r=a.getBoundingClientRect(),b=box.getBoundingClientRect();if(r.top<b.top||r.bottom>b.bottom)box.scrollTop+=r.top-b.top-b.height/2}}
 function upd(){var y=140,best=hs[0];hs.forEach(function(h){if(h.getBoundingClientRect().top<y)best=h});if(best)set(best.id)}
 window.addEventListener("scroll",function(){requestAnimationFrame(upd)},{passive:true});upd()})();
[].forEach.call(document.querySelectorAll(".lf-tocm a"),function(a){a.addEventListener("click",function(){var d=a.closest("details");if(d)d.open=false})});
/* job story stepper */
[].forEach.call(document.querySelectorAll(".jstory"),function(s){var bs=[].slice.call(s.querySelectorAll(".js-st")),ps=[].slice.call(s.querySelectorAll(".js-ph"));
 bs.forEach(function(b){b.addEventListener("click",function(){var i=b.getAttribute("data-i");bs.forEach(function(x){var on=x===b;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on?"true":"false")});ps.forEach(function(p){p.classList.toggle("on",p.getAttribute("data-i")===i)});if(window.gtag)gtag("event","job_story_step",{step:+i+1})})})});

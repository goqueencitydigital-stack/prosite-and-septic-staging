(function(){
"use strict";
var PS=window.PS||{};
function ev(name,params){params=params||{};params.page_path=location.pathname;
 try{if(window.gtag)gtag("event",name,params)}catch(e){}
 try{if(window.clarity)clarity("event",name)}catch(e){}}

/* tracking: phone clicks and Jobber outbound clicks are counted separately as clicks, never as bookings */
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;
 var h=a.getAttribute("href")||"",t=a.getAttribute("data-track")||(h.indexOf("tel:")===0?"phone":(h.indexOf("getjobber.com")>-1?"jobber":"")),loc=a.getAttribute("data-loc")||"content";if(!t)return;
 if(t==="phone")ev("phone_click",{link_location:loc,phone_number:"+19808882378"});
 if(t==="jobber")ev("jobber_click",{link_location:loc,outbound:true,link_url:a.href});
});

/* nav */
var nav=document.getElementById("nav"),mb=document.querySelector(".menu-btn");
if(mb&&nav){mb.addEventListener("click",function(){var o=nav.classList.toggle("open");mb.setAttribute("aria-expanded",o);mb.setAttribute("aria-label",o?"Close menu":"Open menu");document.body.style.overflow=o?"hidden":""});}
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
 [].forEach.call(document.querySelectorAll("form[data-lead-form], .ftr-bot, .hero .btn-row, .phero .btn-row"),function(n){io.observe(n)});}

/* lightbox */
var lb=document.getElementById("lb"),last=null;
function closeLb(){lb.classList.remove("open");lb.querySelector("img").src="";if(last)last.focus()}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button[data-full]");if(!b||!lb)return;last=b;var im=lb.querySelector("img");im.src=b.getAttribute("data-full");im.alt=(b.querySelector("img")||{}).alt||"";lb.classList.add("open");lb.querySelector("button").focus()});
if(lb){lb.addEventListener("click",function(e){if(e.target===lb||e.target.tagName==="BUTTON")closeLb()})}
})();

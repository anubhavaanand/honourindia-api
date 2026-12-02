"use strict";(()=>{var H=Object.defineProperty;var z=(n,e,t)=>e in n?H(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var d=(n,e,t)=>z(n,typeof e!="symbol"?e+"":e,t);var I="0.1.0";var D=5,O=2,$=8e3;var b=document.currentScript;function R(){return b&&/^https?:/.test(b.src)?new URL("api/v1",new URL(".",b.src)).toString():new URL("api/v1/",new URL(".",location.href)).toString()}function v(n){try{let e=new URL(n);return e.pathname=e.pathname.replace(/\/api\/v1\/?$/,"/api/v1/"),e.hash="",e.search="",e.toString()}catch(e){return n}}function T(n,e,t){return Math.min(t,Math.max(e,n))}function S(n){if(!n)return 6e4;let e=n.trim();if(/^\d+$/.test(e)){let i=parseInt(e,10);return i>0?i*1e3:6e4}let t=Date.parse(e);if(!Number.isNaN(t)){let i=t-Date.now();return i>0?i:6e4}return 6e4}function N(n){let e=[...n];for(let t=e.length-1;t>0;t--){let i=Math.floor(Math.random()*(t+1));[e[t],e[i]]=[e[i],e[t]]}return e}var C=`
:host { display: block; width: 100%; }

.hi {
  position: relative;
  width: 100%;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  border-radius: 12px;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
}
.hi--rectangle { max-width: 300px; aspect-ratio: 300 / 250; }
.hi--poster { max-width: 480px; aspect-ratio: 1 / 1; }
.hi--leaderboard { max-width: 728px; aspect-ratio: auto; height: 96px; }

/* themes */
.hi--dark { background: #0a0a0c; color: #f2efe9; }
.hi--light { background: #faf7f0; color: #1a1d21; }
.hi--dark .hi-card { box-shadow: 0 10px 30px rgba(0,0,0,.5); }
.hi--light .hi-card { box-shadow: 0 10px 30px rgba(20,20,30,.18); }

/* split-layout panels (leaderboard): solid text column beside the photo */
.hi--dark .hi-nameplate { background: #101013; border-top: 1px solid #24242b; }
.hi--dark .hi-panel { background: #101013; border-left: 1px solid #24242b; }
.hi--poster.hi--dark .hi-foot { background: #101013; border-top: 1px solid #24242b; }
.hi--light .hi-nameplate { background: #f3eee2; border-top: 1px solid #d9d0bd; }
.hi--light .hi-panel { background: #f3eee2; border-left: 1px solid #d9d0bd; }
.hi--poster.hi--light .hi-foot { background: #f3eee2; border-top: 1px solid #d9d0bd; }

.hi-card {
  position: absolute; inset: 0;
  display: block;
  text-decoration: none; color: inherit;
  border-radius: 12px; overflow: hidden;
}

.hi-layer {
  position: absolute; inset: 0;
  display: flex; flex-direction: column;
  opacity: 0; transform: scale(1.015);
  transition: opacity .55s ease, transform .55s ease;
  pointer-events: none;
}
.hi-layer.is-active { opacity: 1; transform: none; }

.hi-media { position: absolute; inset: 0; background-size: cover; background-position: 50% 22%; }
.hi-media img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; }
.hi-noimg {
  position: absolute; inset: 0;
  display: flex; align-items: center; justify-content: center;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 4.5rem; font-weight: 700; letter-spacing: .04em;
}
.hi--dark .hi-noimg { background: linear-gradient(150deg, #1c2733 0%, #2e1f14 60%, #3a2410 100%); color: rgba(244,241,234,.25); }
.hi--light .hi-noimg { background: linear-gradient(150deg, #efe7d8 0%, #e7d9c1 60%, #dfd0b4 100%); color: rgba(26,29,33,.25); }

.hi-scrim {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(8,10,12,.12) 0%, rgba(8,10,12,.34) 50%, rgba(8,10,12,.88) 76%, rgba(8,10,12,.95) 100%);
}
.hi--light .hi-scrim {
  background: linear-gradient(180deg, rgba(250,247,240,.12) 0%, rgba(250,247,240,.38) 50%, rgba(250,247,240,.93) 84%, rgba(250,247,240,.98) 100%);
}

.hi-info {
  position: relative; margin-top: auto;
  padding: 12px 14px 8px;
}
.hi-field {
  font-size: 10px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase;
  color: #ffb454; margin-bottom: 4px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.hi--light .hi-field { color: #995100; }
.hi-name {
  font-family: Georgia, 'Times New Roman', serif;
  font-weight: 700; line-height: 1.12;
  font-size: 1.22rem;
  margin: 0 0 5px;
}
.hi-tag {
  font-size: .74rem; line-height: 1.35; opacity: .88;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
}

/* RTL support: names/taglines/kickers auto-detect text direction so
   Devanagari, Latin, Arabic, Urdu, etc. all render correctly. */
.hi-name, .hi-tag, .hi-field, .hi-nameplate-sub {
  direction: auto;
}

/* ---- split layout (leaderboard): slim image column + text column ---- */
.hi-body { position: relative; display: flex; flex: 1; min-height: 0; }

.hi-panel {
  flex: 1; min-width: 0;
  padding: 14px 16px;
  display: flex; flex-direction: column; justify-content: center; gap: 8px;
}

/* ---- poster: square, image-dominant; info over scrim at the bottom ---- */
.hi--poster .hi-panel { display: none; }

.hi--poster .hi-scrim {
  background: linear-gradient(180deg, rgba(8,10,12,0) 0%, rgba(8,10,12,.45) 55%, rgba(8,10,12,.92) 100%);
}
.hi--light .hi--poster .hi-scrim {
  background: linear-gradient(180deg, rgba(250,247,240,0) 0%, rgba(250,247,240,.45) 55%, rgba(250,247,240,.96) 100%);
}

.hi--poster .hi-media { background-position: 50% 50%; }
.hi--poster .hi-media img { object-position: 50% 50%; }

.hi--poster .hi-info { margin-top: auto; padding: 14px 16px 12px; }
.hi--poster .hi-field { margin-bottom: 6px; }
.hi--poster .hi-name { font-size: 1.4rem; margin: 0 0 5px; line-height: 1.15; }
.hi--poster .hi-nameplate-sub { margin-top: 3px; font-size: .66rem; letter-spacing: .08em; opacity: .6; }
.hi--poster .hi-tag { font-size: .82rem; line-height: 1.4; -webkit-line-clamp: 3; }

.hi--poster .hi-foot { position: relative; padding: 8px 14px 10px; }

.hi--leaderboard .hi-media { right: auto; width: 96px; }
.hi--leaderboard .hi-panel { position: absolute; top: 0; bottom: 0; left: 96px; right: 0; padding: 8px 92px 8px 14px; gap: 2px; }
.hi--leaderboard .hi-field { font-size: 9px; margin-bottom: 0; }
.hi--leaderboard .hi-name { font-size: 1.02rem; margin: 0; }
.hi--leaderboard .hi-tag { font-size: .71rem; -webkit-line-clamp: 2; }
.hi--leaderboard .hi-foot {
  position: absolute; right: 10px; bottom: 7px; z-index: 3;
  padding: 0; flex-direction: column; align-items: flex-end; gap: 1px;
  max-width: 82px; font-size: 7px; line-height: 1.35; opacity: .55;
}
.hi--leaderboard .hi-brand { font-size: 7px; }
.hi--leaderboard .hi-noimg { font-size: 1.7rem; }
.hi--poster .hi-noimg { font-size: 3.5rem; }

.hi-foot {
  position: relative;
  display: flex; justify-content: space-between; align-items: center; gap: 8px;
  padding: 4px 14px 9px;
  font-size: 9px; letter-spacing: .02em; opacity: .62;
}
.hi-attr {
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0;
}
.hi-brand { flex-shrink: 0; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; }

.hi-progress {
  position: absolute; top: 0; left: 0; right: 0; height: 3px; z-index: 3;
}
.hi-progress i {
  display: block; height: 100%; width: 0;
  background: linear-gradient(90deg, #ff9933, #ffffff 55%, #138808);
  border-radius: 0 2px 2px 0;
}
@keyframes hi-progress { from { width: 0; } to { width: 100%; } }

.hi-nav {
  position: absolute; top: 50%; transform: translateY(-50%);
  z-index: 4;
  width: 26px; height: 26px; border-radius: 50%;
  border: 0; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  font-size: 15px; line-height: 1; color: #fff;
  background: rgba(10,12,14,.5);
  opacity: 0; transition: opacity .2s ease;
  backdrop-filter: blur(2px);
}
.hi:hover .hi-nav, .hi-nav:focus-visible { opacity: 1; }
/* Expand the tappable area to ~44px without changing the visible 26px button. */
.hi-nav::after { content: ''; position: absolute; inset: -9px; border-radius: 50%; }
.hi-prev { left: 6px; }
.hi-next { right: 6px; }
.hi-nav:hover { background: rgba(10,12,14,.75); }
.hi-nav:focus-visible, .hi-retry:focus-visible {
  outline: 2px solid #ff9933;
  outline-offset: 2px;
}
.hi-card:focus-visible {
  outline: 2px solid #ff9933;
  outline-offset: -2px;
}
.hi:focus-visible {
  outline: 2px solid #ff9933;
  outline-offset: 2px;
}

.hi-error {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 8px; padding: 16px; text-align: center;
}
.hi-error-title { font-family: Georgia, serif; font-size: 1.05rem; font-weight: 700; }
.hi-error-sub { font-size: .72rem; opacity: .7; }
.hi-retry {
  border: 1px solid currentColor; background: none; color: inherit;
  border-radius: 6px; padding: 5px 14px; font-size: .72rem; cursor: pointer;
}
.hi-retry:hover { opacity: .8; }

.hi-loading {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 10px; opacity: 1; transition: opacity .3s ease; pointer-events: none; z-index: 2;
}
.hi-loading-hidden { display: none !important; }
.hi-loading-brand {
  font-family: Georgia, 'Times New Roman', serif; font-weight: 700;
  letter-spacing: .08em; text-transform: uppercase; font-size: .72rem; opacity: .75;
}
.hi--dark .hi-loading-brand { color: #ffb454; }
.hi--light .hi-loading-brand { color: #995100; }
.hi-loading-pulse {
  width: 24px; height: 24px; border: 2px solid currentColor; border-bottom-color: transparent;
  border-radius: 50%; animation: hi-pulse .7s linear infinite;
}
@keyframes hi-pulse { to { transform: rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
  .hi-layer { transition: none; }
}

.hi-sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
}
`;function E(n,e){let t=document.createElement("div");t.className=`hi hi--${n} hi--${e}`,t.setAttribute("role","region"),t.setAttribute("aria-label","Honour India \u2014 billboards honouring Indian scientists"),t.setAttribute("tabindex","0");let i=document.createElement("a");i.className="hi-card",i.target="_blank",i.rel="noopener noreferrer";let a=[];for(let h=0;h<2;h++){let u=document.createElement("div");u.className="hi-layer",h===1&&u.setAttribute("aria-hidden","true"),n==="poster"?u.innerHTML='<div class="hi-media"></div><div class="hi-scrim"></div><div class="hi-info"><div class="hi-field"></div><h3 class="hi-name"></h3><div class="hi-nameplate-sub"></div><p class="hi-tag"></p></div><div class="hi-foot"><span class="hi-attr"></span><span class="hi-brand">\u0938\u092E\u094D\u092E\u093E\u0928 \xB7 Honour India</span></div>':n==="leaderboard"?u.innerHTML='<div class="hi-body"><div class="hi-media"></div><div class="hi-panel"><div class="hi-field"></div><h3 class="hi-name"></h3><p class="hi-tag"></p></div></div><div class="hi-foot"><span class="hi-attr"></span><span class="hi-brand">\u0938\u092E\u094D\u092E\u093E\u0928 \xB7 Honour India</span></div>':u.innerHTML='<div class="hi-media"></div><div class="hi-scrim"></div><div class="hi-info"><div class="hi-field"></div><h3 class="hi-name"></h3><p class="hi-tag"></p></div><div class="hi-foot"><span class="hi-attr"></span><span class="hi-brand">\u0938\u092E\u094D\u092E\u093E\u0928 \xB7 Honour India</span></div>',i.appendChild(u),a.push(u)}let o=document.createElement("div");o.className="hi-progress",o.innerHTML="<i></i>";let r=document.createElement("button");r.className="hi-nav hi-prev",r.setAttribute("type","button"),r.setAttribute("aria-label","Previous figure"),r.innerHTML="&#8249;";let s=document.createElement("button");s.className="hi-nav hi-next",s.setAttribute("type","button"),s.setAttribute("aria-label","Next figure"),s.innerHTML="&#8250;";let c=document.createElement("div");c.className="hi-error",c.style.display="none",c.innerHTML='<div class="hi-error-title">\u0938\u092E\u094D\u092E\u093E\u0928 \xB7 Honour India</div><div class="hi-error-sub">Could not reach the Honour India API. Retrying\u2026</div><button class="hi-retry" type="button">Try again</button>';let l=document.createElement("div");l.className="hi-loading",l.setAttribute("role","status"),l.setAttribute("aria-live","polite"),l.innerHTML='<div class="hi-loading-brand">\u0938\u092E\u094D\u092E\u093E\u0928 \xB7 Honour India</div><div class="hi-loading-pulse"></div>';let p=document.createElement("div");return p.className="hi-sr-only",p.setAttribute("aria-live","polite"),p.setAttribute("aria-atomic","true"),t.append(o,i,r,s,c,l,p),{root:t,progress:o,card:i,layers:[a[0],a[1]],navPrev:r,navNext:s,errorBox:c,loading:l,liveRegion:p}}function L(n){return n.split(/\s+/).filter(Boolean).slice(0,2).map(e=>e[0].toUpperCase()).join("")}function q(n,e,t,i=!0){var p;let a=n.querySelector(".hi-media"),o=n.querySelector(".hi-field"),r=n.querySelector(".hi-name"),s=n.querySelector(".hi-tag"),c=n.querySelector(".hi-attr"),l=n.querySelector(".hi-nameplate-sub");if(l?(o.textContent=e.field,l.textContent=(p=e.years)!=null?p:""):o.textContent=e.field+(e.years?` \xB7 ${e.years}`:""),r.textContent=e.name,s.textContent=e.tagline,e.image){let h=document.createElement("img");h.alt=`Portrait of ${e.name}`,h.loading=i?"lazy":"eager",h.decoding="async";let u=new URL(e.image.url,t).toString();h.src=u;let m=0;h.onerror=()=>{if(m<2){m++,setTimeout(()=>{h.src=`${u}${u.includes("?")?"&":"?"}retry=${m}_${Date.now()}`},300*m);return}a.innerHTML="";let g=document.createElement("div");g.className="hi-noimg",g.textContent=L(e.name),a.appendChild(g),c.textContent=""},a.innerHTML="",a.appendChild(h);let A=e.image.credit||"Wikimedia Commons",w=e.image.license||"";c.textContent=`Photo: ${A}${w?` \xB7 ${w}`:""}`}else{a.innerHTML="";let h=document.createElement("div");h.className="hi-noimg",h.textContent=L(e.name),a.appendChild(h),c.textContent=""}}function P(n,e,t=8e3){let i=n.image;return i?new Promise(a=>{let o=new Image,r=null,s=()=>{r!==null&&(clearTimeout(r),r=null),o.onload=null,o.onerror=null,a()};if(o.onload=s,o.onerror=s,o.src=new URL(i.url,e).toString(),o.complete){s();return}t>0&&(r=setTimeout(s,t))}):Promise.resolve()}var y=class{constructor(e,t){d(this,"queue",[]);d(this,"index",-1);d(this,"active",0);d(this,"timer",null);d(this,"fetching",!1);d(this,"destroyed",!1);d(this,"auto");d(this,"intervalMs");d(this,"preloadTimeout");d(this,"api");d(this,"apiKey");d(this,"theme");d(this,"size");d(this,"lazyLoad");d(this,"inView",!0);d(this,"observer",null);d(this,"dom");d(this,"shadow");d(this,"host");d(this,"onKeydown",e=>{e.key==="ArrowLeft"?(e.preventDefault(),this.step(-1)):e.key==="ArrowRight"&&(e.preventDefault(),this.step(1))});d(this,"onVisibility",()=>{document.hidden?this.pause():!this.destroyed&&this.queue.length>0&&this.show(this.index,!0)});var o,r,s,c,l,p;this.host=e,this.api=(o=t.api)!=null?o:R(),this.apiKey=(r=t.key)!=null?r:"",this.theme=(s=t.theme)!=null?s:"dark",this.size=(c=t.size)!=null?c:"rectangle",this.lazyLoad=t.lazyLoad!==!1;let i=T((l=t.interval)!=null?l:8,5,60);this.intervalMs=i*1e3,this.preloadTimeout=t.preloadTimeout!==void 0?Math.max(0,t.preloadTimeout):8e3,this.auto=!window.matchMedia("(prefers-reduced-motion: reduce)").matches,typeof IntersectionObserver!="undefined"&&(this.inView=!1,this.observer=new IntersectionObserver(h=>{for(let u of h)if(u.isIntersecting){let m=this.inView;this.inView=!0,!m&&!this.destroyed&&this.queue.length>0&&(this.index<0?this.show(0):this.schedule())}else this.inView=!1,this.pause()}),this.observer.observe(this.host)),this.shadow=(p=e.shadowRoot)!=null?p:e.attachShadow({mode:"open"}),this.shadow.innerHTML="";let a=document.createElement("style");a.textContent=C,this.shadow.appendChild(a),this.dom=E(this.size,this.theme),this.shadow.appendChild(this.dom.root),this.attachDomEvents(),this.dom.card.style.visibility="visible",document.addEventListener("visibilitychange",this.onVisibility),this.fetchBatch()}attachDomEvents(){this.dom.root.addEventListener("keydown",this.onKeydown),this.dom.navPrev.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),this.step(-1)}),this.dom.navNext.addEventListener("click",t=>{t.preventDefault(),t.stopPropagation(),this.step(1)});let e=this.dom.errorBox.querySelector(".hi-retry");e&&e.addEventListener("click",()=>{let t=this.dom.errorBox.querySelector(".hi-error-sub");t&&(t.textContent="Could not reach the Honour India API. Retrying\u2026"),this.fetchBatch()})}update(e){if(this.destroyed)return;if(e.theme&&e.theme!==this.theme&&(this.dom.root.classList.remove(`hi--${this.theme}`),this.theme=e.theme,this.dom.root.classList.add(`hi--${this.theme}`)),e.size&&e.size!==this.size){this.dom.root.removeEventListener("keydown",this.onKeydown),this.size=e.size;let i=this.dom.root;this.dom=E(this.size,this.theme),this.shadow.replaceChild(this.dom.root,i),this.attachDomEvents(),this.dom.card.style.visibility="visible",this.index>=0&&this.queue.length>0&&this.show(this.index,!0)}if(e.interval!==void 0){let i=T(e.interval,5,60);this.intervalMs=i*1e3,this.schedule()}e.preloadTimeout!==void 0&&(this.preloadTimeout=Math.max(0,e.preloadTimeout)),e.lazyLoad!==void 0&&(this.lazyLoad=e.lazyLoad);let t=!1;if(e.api!==void 0&&e.api!==this.api&&(this.api=v(e.api),t=!0),e.key!==void 0){let i=e.key;i!==this.apiKey&&(this.apiKey=i,t=!0)}t&&(this.queue=[],this.index=-1,this.fetching=!1,this.dom.loading.classList.remove("hi-loading-hidden"),this.fetchBatch())}async fetchBatch(){var i,a;if(this.fetching||this.destroyed)return;this.fetching=!0;let e=5e3,t=0;for(;t<5;){if(this.destroyed){this.fetching=!1;return}try{let o=await fetch(`${this.api}/billboards/random?count=14`,{headers:this.apiKey?{Authorization:`Bearer ${this.apiKey}`}:{}});if(o.status===429){t++;let c=S((a=(i=o.headers)==null?void 0:i.get)==null?void 0:a.call(i,"Retry-After"));if(this.dom.errorBox.style.display="flex",this.dom.card.style.visibility="hidden",this.dom.loading.classList.add("hi-loading-hidden"),t>=5){let l=this.dom.errorBox.querySelector(".hi-error-sub");l&&(l.textContent="Could not reach the Honour India API. Maximum retries exceeded.");break}await new Promise(l=>setTimeout(l,c));continue}if(!o.ok)throw new Error(`HTTP ${o.status}`);let r=await o.json();if(this.destroyed){this.fetching=!1;return}this.dom.errorBox.style.display="none",this.dom.card.style.visibility="visible",this.dom.loading.classList.add("hi-loading-hidden");let s=this.dom.errorBox.querySelector(".hi-error-sub");s&&(s.textContent="Could not reach the Honour India API. Retrying\u2026"),this.queue.push(...N(r.billboards)),this.index<0?this.show(0):this.schedule(),this.fetching=!1;return}catch(o){if(t++,this.dom.errorBox.style.display="flex",this.dom.card.style.visibility="hidden",this.dom.loading.classList.add("hi-loading-hidden"),t>=5){let r=this.dom.errorBox.querySelector(".hi-error-sub");r&&(r.textContent="Could not reach the Honour India API. Maximum retries exceeded.");break}if(await new Promise(r=>setTimeout(r,e)),this.destroyed){this.fetching=!1;return}e=Math.min(e*3,9e4)}}this.fetching=!1}step(e){if(this.queue.length===0)return;let t=(this.index+e+this.queue.length)%this.queue.length;this.show(t)}async show(e,t=!1){if(this.destroyed||this.queue.length===0)return;this.index=(e%this.queue.length+this.queue.length)%this.queue.length;let i=this.queue[this.index];if(!t&&(this.inView||!this.lazyLoad)&&await P(i,v(this.api),this.preloadTimeout),this.destroyed)return;let a=this.dom.layers[this.active===0?1:0],o=this.dom.layers[this.active];q(a,i,v(this.api),this.lazyLoad),this.dom.card.href=i.link,a.classList.add("is-active"),a.setAttribute("aria-hidden","false"),o.classList.remove("is-active"),o.setAttribute("aria-hidden","true"),this.active=this.active===0?1:0,this.dom.liveRegion.textContent=`${i.name}, ${i.field}`,this.queue.length-this.index<=3&&this.fetchBatch(),this.schedule()}schedule(){if(this.clearTimer(),!this.auto||document.hidden||this.destroyed)return;let e=this.dom.progress.firstElementChild;e&&(e.style.animation="none",e.offsetWidth,e.style.animation=`hi-progress ${this.intervalMs}ms linear forwards`),this.timer=setTimeout(()=>this.step(1),this.intervalMs)}pause(){this.clearTimer();let e=this.dom.progress.firstElementChild;e&&(e.style.animationPlayState="paused")}clearTimer(){this.timer!==null&&(clearTimeout(this.timer),this.timer=null)}destroy(){this.destroyed=!0,this.clearTimer(),this.observer&&(this.observer.disconnect(),this.observer=null),document.removeEventListener("visibilitychange",this.onVisibility),this.dom.root.removeEventListener("keydown",this.onKeydown),this.shadow.innerHTML=""}};function f(n,e={}){let t=typeof n=="string"?document.querySelector(n):n;if(!t)throw new Error("[honourindia] mount target not found");let i=new y(t,e);return{destroy:()=>i.destroy(),update:a=>i.update(a)}}function x(n){var o;let e=n.dataset,t=e.interval!==void 0?Number(e.interval):void 0,i=e.preloadTimeout!==void 0?Number(e.preloadTimeout):void 0,a=e.lazyLoad!==void 0?e.lazyLoad!=="false":void 0;return{api:e.api,theme:e.theme==="light"?"light":e.theme==="dark"?"dark":void 0,size:["rectangle","leaderboard","poster"].includes((o=e.size)!=null?o:"")?e.size:void 0,interval:Number.isFinite(t)?t:void 0,key:e.key,preloadTimeout:Number.isFinite(i)?i:void 0,lazyLoad:a}}function k(n=document){let e=[];return n.querySelectorAll("[data-honourindia]").forEach(t=>{t.getAttribute("data-honourindia-mounted")!=="1"&&(t.setAttribute("data-honourindia-mounted","1"),e.push(f(t,x(t))))}),e}function _(){if(typeof MutationObserver=="undefined"||typeof document=="undefined")return null;let n=new MutationObserver(t=>{for(let i of t)for(let a=0;a<i.addedNodes.length;a++){let o=i.addedNodes[a];if(o.nodeType===1){let r=o;r.hasAttribute("data-honourindia")&&r.getAttribute("data-honourindia-mounted")!=="1"&&(r.setAttribute("data-honourindia-mounted","1"),f(r,x(r))),r.querySelectorAll&&r.querySelectorAll("[data-honourindia]").forEach(s=>{s.getAttribute("data-honourindia-mounted")!=="1"&&(s.setAttribute("data-honourindia-mounted","1"),f(s,x(s)))})}}}),e=document.body||document.documentElement;return e&&n.observe(e,{childList:!0,subtree:!0}),n}window.HonourIndia={version:I,mount:f,mountAll:k};function M(){k(),_()}typeof document!="undefined"&&(document.readyState==="loading"?document.addEventListener("DOMContentLoaded",M,{once:!0}):M());})();
/*! Required Notice: Copyright (c) 2026 Anubhav Anand. Licensed under the PolyForm Noncommercial License 1.0.0 (https://polyformproject.org/licenses/noncommercial/1.0.0/). Commercial use requires a separate license from the copyright holder. */

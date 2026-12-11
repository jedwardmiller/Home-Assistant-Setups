/* soft-ui.js — "Soft Frost" card set for Home Assistant (v1.1)
   Cards: soft-panel-card, soft-stat-card, soft-list-card, soft-chip-card, soft-nav-card
   Colors come from the Soft Frost theme (--soft-*) with built-in light/dark fallbacks. */
const PAL = {
  light:{panel:'linear-gradient(180deg,#dbe4eb 0%,#e4eaf0 100%)',panelBorder:'rgba(255,255,255,.7)',raised:'linear-gradient(165deg,#f8fafc 0%,#ecf0f4 100%)',
    raisedBorder:'rgba(255,255,255,.95)',float:'rgba(242,245,248,.82)',text:'#18212f',text2:'#465364',muted:'#8a96a5',accent:'#131b2c',onAccent:'#ffffff',
    badge:'#d3dde6',row:'#eef2f6',line:'rgba(110,132,158,.11)',shadow:'72,96,128',hi:'#ffffff'},
  dark:{panel:'linear-gradient(180deg,#1a212b 0%,#1e2631 100%)',panelBorder:'rgba(255,255,255,.06)',raised:'linear-gradient(165deg,#29323e 0%,#212934 100%)',
    raisedBorder:'rgba(255,255,255,.08)',float:'rgba(33,41,52,.84)',text:'#e7ecf3',text2:'#b1bccb',muted:'#7a8799',accent:'#e4eaf2',onAccent:'#131b2c',
    badge:'#313b49',row:'#28313d',line:'rgba(255,255,255,.045)',shadow:'0,0,0',hi:'rgba(255,255,255,.09)'}};
const V=p=>`--s-panel:var(--soft-panel,${p.panel});--s-panel-border:var(--soft-panel-border,${p.panelBorder});--s-raised:var(--soft-raised,${p.raised});
--s-raised-border:var(--soft-raised-border,${p.raisedBorder});--s-float:var(--soft-float,${p.float});--s-text:var(--soft-text,${p.text});--s-text2:var(--soft-text-2,${p.text2});
--s-muted:var(--soft-muted,${p.muted});--s-accent:var(--soft-accent,${p.accent});--s-on-accent:var(--soft-on-accent,${p.onAccent});--s-badge:var(--soft-badge,${p.badge});
--s-row:var(--soft-row,${p.row});--s-line:var(--soft-line,${p.line});--s-shadow:var(--soft-shadow-rgb,${p.shadow});--s-hi:var(--soft-highlight,${p.hi});`;
const CSS=`
:host{${V(PAL.light)}display:block;color:var(--s-text);font-family:var(--ha-font-family-body,Inter,-apple-system,'SF Pro Text','Segoe UI',Roboto,sans-serif);-webkit-font-smoothing:antialiased}
:host([dark]){${V(PAL.dark)}}
*{box-sizing:border-box}
.raised{background:var(--s-raised);border:1px solid var(--s-raised-border);
 box-shadow:0 22px 34px -16px rgba(var(--s-shadow),.38),0 3px 7px rgba(var(--s-shadow),.10),inset 0 1px 0 var(--s-hi),inset 0 -3px 7px rgba(var(--s-shadow),.08)}
.recess{background:var(--s-panel);border:1px solid var(--s-panel-border);box-shadow:inset 0 1px 0 var(--s-hi),inset 0 3px 12px rgba(var(--s-shadow),.07)}
.hatch{background-image:repeating-linear-gradient(135deg,var(--s-line) 0 1px,transparent 1px 7px)}
.badge{min-width:30px;height:30px;padding:0 9px;border-radius:9px;background:var(--s-badge);display:inline-grid;place-items:center;font-size:15px;font-weight:600;color:var(--s-text);white-space:nowrap}
.badge.muted{background:transparent;color:var(--s-muted);box-shadow:inset 0 0 0 1px var(--s-badge)}
ha-icon{display:flex;--mdc-icon-size:24px}
.tap{cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;transition:transform .15s ease,background .25s ease,box-shadow .25s ease}
.tap:active{transform:scale(.98)}
.dim{opacity:.5}
.ell{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
`;
const ON=['on','open','opening','unlocked','unlocking','playing','home','heat','cool','heat_cool','auto','active'];
const isOn=s=>!!s&&ON.includes(s.state);
const bad=s=>!s||s.state==='unavailable'||s.state==='unknown';
const cap=t=>t==null?'':String(t).replace(/[_-]/g,' ').replace(/^./,m=>m.toUpperCase());
const nm=(s,c)=>c.name||(s&&s.attributes.friendly_name)||c.entity||'';
const fire=(n,el,d)=>el.dispatchEvent(new CustomEvent(n,{bubbles:true,composed:true,detail:d}));
const ago=t=>{const m=Math.round((Date.now()-new Date(t))/60000);return m<1?'just now':m<60?m+'m ago':m<1440?Math.round(m/60)+'h ago':Math.round(m/1440)+'d ago'};
const ICON={light:'mdi:lightbulb-outline',switch:'mdi:power-socket-us',lock:'mdi:lock-outline',cover:'mdi:garage',media_player:'mdi:speaker',climate:'mdi:thermostat',
 camera:'mdi:cctv',fan:'mdi:fan',person:'mdi:account-outline',weather:'mdi:weather-partly-cloudy',sensor:'mdi:gauge',binary_sensor:'mdi:checkbox-blank-circle-outline'};
const ico=(s,c)=>{if(c&&c.icon)return c.icon;if(!s)return 'mdi:help-circle-outline';if(s.attributes.icon)return s.attributes.icon;const d=s.entity_id.split('.')[0];
 if(d==='lock')return s.state==='locked'?'mdi:lock-outline':'mdi:lock-open-variant-outline';if(d==='cover')return s.state==='closed'?'mdi:garage':'mdi:garage-open';
 if(d==='light')return isOn(s)?'mdi:lightbulb-on-outline':'mdi:lightbulb-outline';return ICON[d]||'mdi:circle-outline'};
const navigate=p=>{history.pushState(null,'',p);fire('location-changed',window,{replace:false})};
const pathActive=(p,mode)=>!!p&&(mode==='prefix'?location.pathname.startsWith(p):location.pathname===p);

function runAction(el,hass,a,ent,cfg){
  a=a||{action:'toggle'};if(a.confirmation&&!window.confirm(a.confirmation.text||'Are you sure?'))return;ent=a.entity||ent;
  switch(a.action){
    case 'none':return;
    case 'more-info':return ent&&fire('hass-more-info',el,{entityId:ent});
    case 'navigate':return navigate(a.navigation_path);
    case 'url':return window.open(a.url_path,'_blank');
    case 'perform-action':case 'call-service':{const [d,sv]=(a.perform_action||a.service).split('.');return hass.callService(d,sv,a.data||a.service_data||{},a.target)}
    default:{const list=(cfg&&cfg.entities)||(ent?[ent]:[]);if(!list.length)return;const any=list.some(e=>isOn(hass.states[e]));const d=list[0].split('.')[0];
      if(d==='lock')return hass.callService('lock',any?'lock':'unlock',{entity_id:list});
      if(d==='cover')return hass.callService('cover','toggle',{entity_id:list});
      if(['sensor','binary_sensor','weather','person','camera'].includes(d))return fire('hass-more-info',el,{entityId:list[0]});
      return hass.callService('homeassistant',any?'turn_off':'turn_on',{entity_id:list})}}
}

class SBase extends HTMLElement{
  constructor(){super();this.attachShadow({mode:'open'})}
  setConfig(c){if(!c)throw new Error('Invalid configuration');this.check&&this.check(c);this._c=c;this._built=false;this._sig=null}
  get ents(){const c=this._c;return [c.entity,...(c.entities||[])].filter(Boolean)}
  set hass(h){this._h=h;this.toggleAttribute('dark',!!(h.themes&&h.themes.darkMode));
    if(!this._built){this.shadowRoot.innerHTML=`<style>${CSS}${this.css||''}</style>${this.tpl()}`;this._built=true;this.bind&&this.bind()}
    const sig=this.ents.map(e=>{const s=h.states[e];return s?s.state+s.last_updated:'-'}).join('|')+location.pathname;
    if(sig!==this._sig){this._sig=sig;this.update()}}
  get hass(){return this._h}
  $(q){return this.shadowRoot.querySelector(q)}
  s(e){return e&&this._h?this._h.states[e]:undefined}
  run(a,ent,cfg){runAction(this,this._h,a,ent,cfg||this._c)}
  getCardSize(){return 2}
}

/* ================= soft-panel-card: recessed container for other cards ================= */
class SoftPanel extends HTMLElement{
  constructor(){super();this.attachShadow({mode:'open'});this._kids=[]}
  setConfig(c){if(!c)throw new Error('Invalid configuration');this._c=c;this._render()}
  async _render(){const c=this._c;
    this.shadowRoot.innerHTML=`<style>${CSS}
      .p{border-radius:var(--soft-panel-radius,34px);padding:${c.padding??'26px 24px 24px'}}
      .hd{display:flex;align-items:center;gap:12px;margin:0 4px 22px}.hd ha-icon{--mdc-icon-size:26px;color:var(--s-text2)}
      .t{font-size:${c.title_size||26}px;font-weight:500;letter-spacing:-.3px;flex:1}.st{font-size:14px;color:var(--s-muted)}
      .body{display:grid;grid-template-columns:repeat(${c.columns||1},minmax(0,1fr));gap:${c.gap??14}px}
      </style><div class="p recess">${c.title?`<div class="hd">${c.icon?`<ha-icon icon="${c.icon}"></ha-icon>`:''}<span class="t ell"></span>${c.subtitle?'<span class="st"></span>':''}</div>`:''}<div class="body"></div></div>`;
    if(c.title)this.shadowRoot.querySelector('.t').textContent=c.title;
    if(c.subtitle)this.shadowRoot.querySelector('.st').textContent=c.subtitle;
    const helpers=await window.loadCardHelpers();const body=this.shadowRoot.querySelector('.body');
    this._kids=(c.cards||[]).map(cc=>{const {span,...rest}=cc;const el=helpers.createCardElement(rest);if(this._h)el.hass=this._h;
      const w=document.createElement('div');if(span)w.style.gridColumn=`span ${span}`;w.appendChild(el);body.appendChild(w);return el})}
  set hass(h){this._h=h;this.toggleAttribute('dark',!!(h.themes&&h.themes.darkMode));this._kids.forEach(k=>k.hass=h)}
  getCardSize(){return 6}
  getGridOptions(){return {columns:'full',rows:'auto'}}
}

/* ================= soft-stat-card: raised 3D tile with dial ================= */
class SoftStat extends SBase{
  check(c){if(!c.entity)throw new Error('entity is required')}
  get css(){return `.c{height:100%;min-height:${this._c.compact?120:176}px;border-radius:30px;display:flex;align-items:center;gap:${this._c.compact?16:26}px;padding:16px 26px 16px 18px}
   .dial{flex:none;width:${this._c.compact?92:142}px;aspect-ratio:1;position:relative;display:grid;place-items:center}.dial svg{position:absolute;inset:0;width:100%;height:100%}
   .well{position:relative;width:52%;height:52%;border-radius:50%;display:none;place-items:center}.dial.icon .well{display:grid;background:var(--s-panel);box-shadow:inset 0 2px 6px rgba(var(--s-shadow),.15),0 1px 0 var(--s-hi)}
   .well ha-icon{--mdc-icon-size:${this._c.compact?26:34}px;color:var(--s-text2)}
   .tx{min-width:0;flex:1}.v{font-size:${this._c.compact?26:32}px;font-weight:600;letter-spacing:-.5px;line-height:1.1}
   .n{font-size:18px;color:var(--s-text2);margin-top:8px}.i{font-size:14px;color:var(--s-muted);margin-top:4px}`}
  tpl(){return `<div class="c raised tap"><div class="dial"><svg viewBox="0 0 120 120"></svg><span class="well"><ha-icon></ha-icon></span></div><div class="tx"><div class="v ell"></div><div class="n ell"></div><div class="i ell"></div></div></div>`}
  bind(){this.$('.c').addEventListener('click',()=>this.run(this._c.tap_action||{action:'more-info'},this._c.entity))}
  update(){const c=this._c,s=this.s(c.entity),box=this.$('.c');if(!s){box.classList.add('dim');this.$('.v').textContent='Not found';return}
    box.classList.toggle('dim',bad(s));const a=s.attributes,d=s.entity_id.split('.')[0];
    let raw=c.attribute?a[c.attribute]:(d==='climate'?a.current_temperature:d==='weather'?a.temperature:s.state);
    const num=raw!==''&&raw!=null&&!isNaN(Number(raw));
    const unit=c.unit??(c.attribute&&/temp/.test(c.attribute)||d==='climate'||d==='weather'?'°':(a.unit_of_measurement?' '+a.unit_of_measurement:''));
    this.$('.v').textContent=num?Number(raw).toFixed(c.decimals??0)+unit:cap(raw);
    this.$('.n').textContent=nm(s,c);
    let info=c.info;if(info==null){if(d==='climate')info=[cap(a.hvac_action||s.state),a.temperature!=null?`Target ${a.temperature}°`:null].filter(Boolean).join(' · ');
      else if(d==='weather')info=[cap(s.state==='partlycloudy'?'partly cloudy':s.state),a.humidity!=null?a.humidity+'% humidity':null].filter(Boolean).join(' · ');
      else info=(num?'':'')+'Updated '+ago(s.last_changed)}
    this.$('.i').textContent=info;
    const hasRange=num&&c.min!=null&&c.max!=null,dial=this.$('.dial');dial.classList.toggle('icon',!hasRange);
    if(!hasRange)this.$('.well ha-icon').icon=ico(s,c);
    let t='';for(let k=0;k<60;k++){const ang=k*6*Math.PI/180,long=k%5===0,r1=long?47:50,r2=54;
      t+=`<line x1="${60+r1*Math.sin(ang)}" y1="${60-r1*Math.cos(ang)}" x2="${60+r2*Math.sin(ang)}" y2="${60-r2*Math.cos(ang)}" stroke="var(--s-${long?'text2':'muted'})" stroke-opacity="${long?.8:.35}" stroke-width="${long?1.6:1}" stroke-linecap="round"/>`}
    if(hasRange){const f=Math.max(0,Math.min(1,(Number(raw)-c.min)/(c.max-c.min))),deg=-135+270*f,rad=deg*Math.PI/180;
      const tgt=d==='climate'&&a.temperature!=null?Math.max(0,Math.min(1,(a.temperature-c.min)/(c.max-c.min))):null;
      if(tgt!=null){const tr=(-135+270*tgt)*Math.PI/180;t+=`<line x1="60" y1="60" x2="${60+40*Math.sin(tr)}" y2="${60-40*Math.cos(tr)}" stroke="#8fb2e6" stroke-width="1.2" stroke-linecap="round"/>`}
      const px=Math.cos(rad),py=Math.sin(rad);
      t+=`<polygon points="${60+3*px},${60+3*py} ${60+36*Math.sin(rad)},${60-36*Math.cos(rad)} ${60-3*px},${60-3*py}" fill="var(--s-accent)"/>`;
      t+=`<circle cx="60" cy="60" r="5.5" fill="var(--s-accent)"/><circle cx="60" cy="60" r="2" fill="var(--s-raised-border)"/>`}
    this.$('svg').innerHTML=t}
  getGridOptions(){return {columns:12,rows:this._c&&this._c.compact?2:3}}
}

/* ================= soft-list-card: rows like Unplanned / Planned / All ================= */
class SoftList extends SBase{
  check(c){if(!Array.isArray(c.rows))throw new Error('rows: [...] is required')}
  get ents(){const out=[];(this._c.rows||[]).forEach(r=>{if(r.entity)out.push(r.entity);if(typeof r.badge==='string'&&r.badge.includes('.'))out.push(r.badge)});return out}
  get css(){return `.l{display:flex;flex-direction:column;gap:6px}
   .r{display:flex;align-items:center;gap:14px;height:64px;padding:0 16px 0 20px;border-radius:18px;border:1px solid transparent}
   .r ha-icon{--mdc-icon-size:27px;color:var(--s-text2)}.r .nm{flex:1;min-width:0;font-size:18.5px;color:var(--s-text2);font-weight:500}
   .r.on{background-color:var(--s-row);border-color:var(--s-raised-border);box-shadow:0 8px 18px -12px rgba(var(--s-shadow),.35),inset 0 1px 0 var(--s-hi)}
   .r.on .nm,.r.on ha-icon{color:var(--s-text)}.r:not(.on):hover{background:rgba(var(--s-shadow),.04)}
   .chev{--mdc-icon-size:22px!important;color:var(--s-text2)!important;margin-left:4px}`}
  tpl(){return `<div class="l">${(this._c.rows||[]).map((r,i)=>`<div class="r tap hatch" data-i="${i}"><ha-icon class="ic"></ha-icon><span class="nm ell"></span><span class="bd"></span>${r.navigation_path?'<ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>':''}</div>`).join('')}</div>`}
  bind(){this.shadowRoot.querySelectorAll('.r').forEach(el=>el.addEventListener('click',()=>{const r=this._c.rows[+el.dataset.i];
    if(r.navigation_path&&!r.tap_action)return navigate(r.navigation_path);this.run(r.tap_action,r.entity,r)}))}
  update(){(this._c.rows||[]).forEach((r,i)=>{const el=this.shadowRoot.querySelector(`.r[data-i="${i}"]`),s=this.s(r.entity);
    const active=r.navigation_path?pathActive(r.navigation_path,r.match):(r.highlight!==false&&isOn(s));
    el.className=`r tap${active?' on hatch':''}${r.entity&&bad(s)?' dim':''}`;
    el.querySelector('.ic').icon=r.icon||ico(s,r);el.querySelector('.nm').textContent=r.name||nm(s,r);
    let b=r.badge;if(b===undefined&&s&&r.show_state!==false)b='state';
    let txt='';if(b==='state'&&s)txt=cap(s.state)+(s.attributes.unit_of_measurement?' '+s.attributes.unit_of_measurement:'');
    else if(typeof b==='string'&&b.includes('.')){const bs=this.s(b);txt=bs?bs.state:''}else if(b!=null&&b!=='state')txt=String(b);
    const zero=txt===''||txt==='0'||(s&&b==='state'&&!isOn(s));el.querySelector('.bd').innerHTML=txt?`<span class="badge${zero?' muted':''}"></span>`:'';
    if(txt)el.querySelector('.badge').textContent=txt})}
  getGridOptions(){return {columns:12,rows:'auto'}}
}

/* ================= soft-chip-card: raised chips with check icons ================= */
class SoftChips extends SBase{
  check(c){if(!Array.isArray(c.chips))throw new Error('chips: [...] is required')}
  get ents(){return (this._c.chips||[]).map(x=>typeof x==='string'?x:x.entity).filter(Boolean)}
  chip(i){const x=this._c.chips[i];return typeof x==='string'?{entity:x}:x}
  get css(){return `.lb{font-size:18px;color:var(--s-text2);margin:4px 2px 10px}
   .lb .badge{margin-left:8px;height:26px;min-width:26px;font-size:14px}
   .w{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
   .w.strip{padding:9px 10px;border-radius:18px;background-color:var(--s-row);border:1px solid var(--s-raised-border);box-shadow:0 10px 20px -14px rgba(var(--s-shadow),.4),inset 0 1px 0 var(--s-hi)}
   .dots{--mdc-icon-size:24px;color:var(--s-muted);margin:0 2px 0 -2px}
   .ch{display:flex;align-items:center;gap:9px;height:44px;padding:0 16px 0 12px;border-radius:12px;font-size:17.5px;font-weight:500;color:var(--s-text2)}
   .ch ha-icon{--mdc-icon-size:22px;color:var(--s-muted)}.ch.on{color:var(--s-text)}.ch.on ha-icon{color:var(--s-accent)}
   .ch .tx{max-width:180px}`}
  tpl(){const c=this._c;return `${c.title?`<div class="lb"><span class="t"></span>${c.show_count!==false?'<span class="badge muted cnt"></span>':''}</div>`:''}
   <div class="w ${c.strip===false?'':'strip hatch'}">${c.dots?'<ha-icon class="dots" icon="mdi:dots-grid"></ha-icon>':''}${(c.chips||[]).map((_,i)=>`<div class="ch raised tap" data-i="${i}"><ha-icon></ha-icon><span class="tx ell"></span></div>`).join('')}</div>`}
  bind(){if(this._c.title)this.$('.t').textContent=this._c.title;
    this.shadowRoot.querySelectorAll('.ch').forEach(el=>el.addEventListener('click',()=>{const x=this.chip(+el.dataset.i);this.run(x.tap_action,x.entity,x)}))}
  update(){let n=0;this.shadowRoot.querySelectorAll('.ch').forEach(el=>{const x=this.chip(+el.dataset.i),s=this.s(x.entity),on=isOn(s);if(on)n++;
    el.classList.toggle('on',on);el.classList.toggle('dim',!!x.entity&&bad(s));el.querySelector('ha-icon').icon=x.icon||(on?'mdi:check-circle':'mdi:check-circle-outline');
    el.querySelector('.tx').textContent=x.name||nm(s,x)});
    const cnt=this.$('.cnt');if(cnt){cnt.textContent=n;cnt.classList.toggle('muted',!n)}}
  getGridOptions(){return {columns:12,rows:'auto'}}
}

/* ================= soft-nav-card: fixed sidebar on desktop, floating bar on phones ================= */
/* true when the card sits in the card picker or card editor preview */
function inEditor(el){let n=el;for(let i=0;i<60&&n;i++){const t=n.tagName;if(t&&/^(HUI-CARD-PICKER|HUI-CARD-PREVIEW|HUI-DIALOG-EDIT-CARD|HUI-CARD-ELEMENT-EDITOR|HUI-DIALOG-CREATE-CARD)$/.test(t))return true;n=n.parentNode||n.host}return false}
function huiRoot(){try{const m=document.querySelector('home-assistant').shadowRoot.querySelector('home-assistant-main').shadowRoot;
  return m.querySelector('partial-panel-resolver ha-panel-lovelace').shadowRoot.querySelector('hui-root')}catch(_){return null}}
/* Optional: hide HA's own sidebar on desktop while a soft-nav-card with hide_ha_sidebar is on screen.
   CSS only (no event blocking). A global watcher removes it on every navigation that leaves the dashboard. */
const HIDE_ID='soft-nav-hide-ha-sidebar',HIDERS=new Set();
function haMain(){try{return document.querySelector('home-assistant').shadowRoot.querySelector('home-assistant-main')}catch(_){return null}}
function setHaSidebarHidden(on){const m=haMain();if(!m||!m.shadowRoot)return;const roots=[m.shadowRoot],dr=m.shadowRoot.querySelector('ha-drawer');if(dr&&dr.shadowRoot)roots.push(dr.shadowRoot);
  roots.forEach((r,i)=>{let st=r.getElementById(HIDE_ID);if(!on){if(st)st.remove();return}
    if(!st){st=document.createElement('style');st.id=HIDE_ID;r.appendChild(st)}
    st.textContent=i?'.mdc-drawer{display:none!important}.mdc-drawer-app-content{margin-left:0!important;margin-right:0!important;margin-inline-start:0!important;margin-inline-end:0!important}.sidebar-shell{display:none!important}.app-content{padding-left:0!important;padding-inline-start:0!important}'
      :'ha-drawer{--mdc-drawer-width:0px!important;--ha-sidebar-width:0px!important;--ha-top-app-bar-width:100%!important}ha-sidebar{display:none!important}'})}
function syncHaSidebar(){const seg=location.pathname.split('/')[1]||'';setHaSidebarHidden([...HIDERS].some(c=>c.isConnected&&c._seg===seg&&c.wantsHide()))}
if(!window.__softNavSidebarWatch){window.__softNavSidebarWatch=true;const later=()=>setTimeout(syncHaSidebar,0);
  window.addEventListener('location-changed',later);window.addEventListener('popstate',later);setInterval(syncHaSidebar,2000)}
class SoftNav extends SBase{
  check(c){if(!Array.isArray(c.items))throw new Error('items: [...] is required')}
  get ents(){return (this._c.items||[]).map(i=>i.badge).filter(b=>typeof b==='string'&&b.includes('.'))}
  get css(){return `:host{height:0;overflow:visible}
   .rail{position:fixed;z-index:6;width:92px;padding:14px 12px;display:flex;flex-direction:column;align-items:center;gap:8px;border-radius:30px}
   .brand{flex:none;width:66px;height:66px;border-radius:19px;background:var(--s-accent);color:var(--s-on-accent);display:grid;place-items:center;margin-bottom:12px;
    box-shadow:0 12px 20px -8px rgba(var(--s-shadow),.55),inset 0 1px 0 rgba(255,255,255,.18),inset 0 -2px 4px rgba(0,0,0,.25)}
   .brand ha-icon{--mdc-icon-size:30px}
   .list{display:flex;flex-direction:column;align-items:center;gap:10px;flex:1;width:100%;overflow-y:auto;overflow-x:visible;scrollbar-width:none}.list::-webkit-scrollbar{display:none}
   .list.end{flex:none}
   .it{position:relative;flex:none;width:64px;height:64px;border-radius:19px;display:grid;place-items:center;color:var(--s-text2)}
   .it ha-icon{--mdc-icon-size:28px}.it:hover{background:rgba(var(--s-shadow),.06)}
   .it.on{background-color:var(--s-row);color:var(--s-text);box-shadow:inset 0 2px 6px rgba(var(--s-shadow),.14),0 1px 0 var(--s-hi)}
   .dot{position:absolute;top:9px;right:9px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--s-accent);color:var(--s-on-accent);font-size:11px;font-weight:700;display:grid;place-items:center}
   .dot[hidden]{display:none}.dot.e{min-width:10px;width:10px;height:10px;padding:0;top:13px;right:13px}
   .tip{position:fixed;z-index:7;pointer-events:none;background:var(--s-accent);color:var(--s-on-accent);font-size:13px;font-weight:500;padding:7px 11px;border-radius:9px;opacity:0;transition:opacity .15s;white-space:nowrap}
   .rail.bar{width:auto;flex-direction:row;padding:8px 10px;border-radius:28px;background:var(--s-float);-webkit-backdrop-filter:blur(18px) saturate(160%);backdrop-filter:blur(18px) saturate(160%)}
   .bar .brand{width:56px;height:56px;border-radius:18px;margin:0 4px 0 0}.bar .brand ha-icon{--mdc-icon-size:26px}
   .bar .list{flex-direction:row;justify-content:space-around;overflow-x:auto;overflow-y:hidden;gap:2px}.bar .list.end{display:none}
   .bar .it{width:54px;height:56px;border-radius:17px;flex-direction:column;gap:2px}.bar .it ha-icon{--mdc-icon-size:25px}
   .lbl{display:none;font-size:10px;font-weight:600;letter-spacing:.2px}.bar.labels .lbl{display:block}.bar.labels .it{display:flex;align-items:center;justify-content:center}
   .ph{display:none;height:48px;border-radius:16px;align-items:center;justify-content:center;gap:8px;font-size:14px;color:var(--s-text2)}:host([editing]){height:auto}:host([editing]) .ph{display:flex}
   .inline{position:relative!important;inset:auto!important;margin:auto}:host([inline]){height:auto}:host([inline]) .tip{display:none}`}
  tpl(){const c=this._c,item=(it,i,end)=>`<div class="it tap" data-i="${i}" data-end="${end?1:0}"><ha-icon icon="${it.icon||'mdi:circle-outline'}"></ha-icon><span class="lbl"></span><span class="dot" hidden></span></div>`;
    return `<div class="ph recess"><ha-icon icon="mdi:dock-left"></ha-icon>Soft navigation (shown fixed on screen)</div>
     <nav class="rail raised">${c.brand!==false?`<div class="brand tap"><ha-icon icon="${(c.brand&&c.brand.icon)||'mdi:home-outline'}"></ha-icon></div>`:''}
     <div class="list">${(c.items||[]).map((it,i)=>item(it,i)).join('')}</div>
     ${(c.end_items||[]).length?`<div class="list end">${c.end_items.map((it,i)=>item(it,i,1)).join('')}</div>`:''}</nav><div class="tip"></div>`}
  itemCfg(el){return (el.dataset.end==='1'?this._c.end_items:this._c.items)[+el.dataset.i]}
  bind(){const b=this.$('.brand');if(b)b.addEventListener('click',()=>{const br=this._c.brand||{};br.navigation_path?navigate(br.navigation_path):this.run(br.tap_action||{action:'none'})});
    this.shadowRoot.querySelectorAll('.it').forEach(el=>{const it=this.itemCfg(el);el.querySelector('.lbl').textContent=it.name||'';
      el.addEventListener('click',()=>it.navigation_path&&!it.tap_action?navigate(it.navigation_path):this.run(it.tap_action,it.entity,it));
      el.addEventListener('mouseenter',()=>{if(this._mobile||!it.name)return;const r=el.getBoundingClientRect(),t=this.$('.tip');t.textContent=it.name;t.style.left=(r.right+12)+'px';t.style.top=(r.top+r.height/2-15)+'px';t.style.opacity=1});
      el.addEventListener('mouseleave',()=>{this.$('.tip').style.opacity=0})})}
  wantsHide(){const c=this._c||{};if(!c.hide_ha_sidebar||this.preview||inEditor(this))return false;
    if(/[?&]soft_sidebar=show/.test(location.search))return false;
    const root=huiRoot();if(root&&root.lovelace&&root.lovelace.editMode)return false;
    return !window.matchMedia(`(max-width:${c.mobile_breakpoint||768}px)`).matches}
  connectedCallback(){this._seg=location.pathname.split('/')[1]||'';HIDERS.add(this);
    this._onLoc=()=>{this._sig=null;if(this._h)this.hass=this._h;this.place()};
    window.addEventListener('location-changed',this._onLoc);window.addEventListener('popstate',this._onLoc);window.addEventListener('resize',this._onLoc);
    this._iv=setInterval(()=>this.place(),1500);requestAnimationFrame(()=>this.place())}
  disconnectedCallback(){window.removeEventListener('location-changed',this._onLoc);window.removeEventListener('popstate',this._onLoc);window.removeEventListener('resize',this._onLoc);
    clearInterval(this._iv);this.pad(null);HIDERS.delete(this);syncHaSidebar()}
  pad(css){const root=huiRoot();if(!root||!root.shadowRoot)return;let st=root.shadowRoot.getElementById('soft-nav-pad');
    if(!css){if(st)st.remove();return}if(!st){st=document.createElement('style');st.id='soft-nav-pad';root.shadowRoot.appendChild(st)}if(st.textContent!==css)st.textContent=css}
  place(){if(!this._built)return;syncHaSidebar();const rail=this.$('.rail'),c=this._c,root=huiRoot();
    const editing=!!(root&&root.lovelace&&root.lovelace.editMode);this.toggleAttribute('editing',editing);
    if(this.preview||inEditor(this)){this._inline=true;this.toggleAttribute('inline',true);rail.classList.add('inline','bar');rail.style.cssText='';return}
    if(this._inline){this._inline=false;this.toggleAttribute('inline',false)}rail.classList.remove('inline');
    this._mobile=window.matchMedia(`(max-width:${c.mobile_breakpoint||768}px)`).matches;
    rail.classList.toggle('bar',this._mobile);rail.classList.toggle('labels',this._mobile&&!!c.mobile_labels);
    const rr=root?root.getBoundingClientRect():{left:0,top:0},hd=root&&root.shadowRoot&&root.shadowRoot.querySelector('.header');
    const hb=hd&&hd.offsetHeight&&getComputedStyle(hd).display!=='none'?hd.getBoundingClientRect().bottom:rr.top,g=c.gap??16;
    if(this._mobile){rail.style.cssText=`left:${rr.left+12}px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));top:auto`;this.pad(`#view{padding-bottom:110px!important}`)}
    else{rail.style.cssText=`left:${rr.left+g}px;top:${hb+g}px;bottom:${g}px`;this.pad(`#view{padding-left:${92+g*2}px!important}`)}}
  update(){const c=this._c;this.place();
    this.shadowRoot.querySelectorAll('.it').forEach(el=>{const it=this.itemCfg(el);el.classList.toggle('on',pathActive(it.navigation_path,it.match));
      const dot=el.querySelector('.dot');let v=null;if(typeof it.badge==='string'&&it.badge.includes('.')){const s=this.s(it.badge);if(s&&!bad(s)){const n=Number(s.state);v=!isNaN(n)?(n>0?(n>99?'99+':String(n)):null):(isOn(s)?'':null)}}
      else if(it.badge!=null)v=String(it.badge);
      dot.hidden=v===null;dot.classList.toggle('e',v==='');dot.textContent=v||''})}
  getCardSize(){return 0}
  getGridOptions(){return {columns:'full',rows:'auto'}}
}

/* sample configs for the card picker preview */
const pickS=(h,doms,n=1)=>Object.keys((h&&h.states)||{}).filter(e=>doms.includes(e.split('.')[0])&&!['unavailable','unknown'].includes(h.states[e].state)).slice(0,n);
SoftPanel.getStubConfig=()=>({title:'Panel',cards:[{type:'custom:soft-list-card',rows:[{name:'Unplanned',icon:'mdi:tray-arrow-down',badge:2},{name:'Planned',icon:'mdi:check-circle-outline'},{name:'All',icon:'mdi:layers-outline'}]}]});
SoftStat.getStubConfig=h=>{const c=pickS(h,['climate'])[0];return c?{entity:c,min:50,max:90}:{entity:pickS(h,['sensor','weather','person'])[0]||'sensor.example',compact:true}};
SoftList.getStubConfig=h=>({rows:pickS(h,['lock','cover','light','switch'],3).map(e=>({entity:e}))});
SoftChips.getStubConfig=h=>({title:'Lights',dots:true,chips:pickS(h,['light','switch'],3)});
SoftNav.getStubConfig=()=>({brand:{icon:'mdi:home-variant-outline'},items:[{icon:'mdi:view-dashboard-outline',name:'Home',navigation_path:'/lovelace/0'},{icon:'mdi:lightbulb-outline',name:'Lights'},{icon:'mdi:play-circle-outline',name:'Media'},{icon:'mdi:cog-outline',name:'Settings',navigation_path:'/config',match:'prefix'}]});
const DEFS=[['soft-panel-card',SoftPanel,'Soft Panel','Recessed frosted container that holds other cards'],
 ['soft-stat-card',SoftStat,'Soft Stat','Raised 3D tile with a dial, value and label'],
 ['soft-list-card',SoftList,'Soft List','Rows with icon, badge and chevron'],
 ['soft-chip-card',SoftChips,'Soft Chips','Raised check chips for switches and lights'],
 ['soft-nav-card',SoftNav,'Soft Navigation','Fixed sidebar on desktop, floating bottom bar on phones']];
window.customCards=window.customCards||[];
for(const [t,k,n,d] of DEFS){if(!customElements.get(t)){customElements.define(t,k);window.customCards.push({type:t,name:n,description:d,preview:true})}}
console.info('%c SOFT-UI %c v1.3 ','background:#131b2c;color:#fff;border-radius:4px 0 0 4px;padding:2px','background:#e7edf2;color:#131b2c;border-radius:0 4px 4px 0;padding:2px');

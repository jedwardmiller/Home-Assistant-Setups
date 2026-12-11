/* glass-ui.js — frosted, iridescent glass cards for Home Assistant (v1.0) */
const ON = ['on','open','opening','unlocked','unlocking','playing','home','heat','cool','heat_cool','auto'];
const CSS = `
:host{display:block;height:100%;--g-text:#2a3142;--g-sub:#6a7488;--o1:#ff9b6a;--o2:#f0501d;--b1:#5ea4ff;--b2:#1d5ce6;--t1:#52deb6;--t2:#13a27d;
font-family:var(--ha-font-family-body,-apple-system,'SF Pro Text','Segoe UI',Roboto,sans-serif);color:var(--g-text)}
*{box-sizing:border-box}
.glass{position:relative;isolation:isolate;background:linear-gradient(160deg,rgba(255,255,255,.66),rgba(255,255,255,.24) 58%,rgba(255,255,255,.4));
-webkit-backdrop-filter:blur(18px) saturate(170%);backdrop-filter:blur(18px) saturate(170%);border:1px solid rgba(255,255,255,.8);
box-shadow:inset 0 1.5px 0 rgba(255,255,255,.95),inset 0 -1px 1px rgba(110,120,145,.2),0 14px 28px -10px rgba(40,50,75,.28),0 3px 8px rgba(40,50,75,.08);
transition:transform .18s ease,background .3s ease,box-shadow .3s ease}
.glass::before{content:"";position:absolute;inset:-1px;border-radius:inherit;padding:1.5px;pointer-events:none;opacity:.9;
background:conic-gradient(from 210deg,rgba(255,255,255,.95),rgba(150,195,255,.75),rgba(255,175,215,.6),rgba(255,225,150,.65),rgba(160,255,215,.6),rgba(255,255,255,.95));
-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.glass::after{content:"";position:absolute;right:-4%;bottom:-30%;width:40%;height:75%;border-radius:50%;z-index:-1;pointer-events:none;opacity:.4;filter:blur(16px);
background:conic-gradient(from 90deg,#ffb36b,#ff6fa8,#8f7bff,#4fc3ff,#5fffc0,#ffe46b,#ffb36b)}
.pill{border-radius:999px}
.tap{cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none}
.tap:active{transform:scale(.97)}
.sheen{position:absolute;left:7%;right:7%;top:3px;height:44%;border-radius:999px;pointer-events:none;background:linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,0))}
.fill-orange{background:linear-gradient(180deg,var(--o1),var(--o2) 72%,#ff7c48);color:#fff;border-color:rgba(255,205,175,.95)}
.fill-blue{background:linear-gradient(180deg,var(--b1),var(--b2) 72%,#3a7cff);color:#fff;border-color:rgba(185,215,255,.95)}
.fill-teal{background:linear-gradient(180deg,var(--t1),var(--t2) 72%,#2cc495);color:#fff;border-color:rgba(175,245,220,.95)}
.fill-orange,.fill-blue,.fill-teal{text-shadow:0 1px 2px rgba(0,0,0,.18)}
.fill-orange::after,.fill-blue::after,.fill-teal::after{opacity:.6}
.dim{opacity:.5;filter:grayscale(.7)}
ha-icon{--mdc-icon-size:22px;display:flex}
.n{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:12.5px;color:var(--g-sub);font-weight:400}
`;
const DOMAIN_ICON={light:'mdi:lightbulb',switch:'mdi:power-socket-us',lock:'mdi:lock',cover:'mdi:garage',media_player:'mdi:speaker',climate:'mdi:thermostat',camera:'mdi:cctv',fan:'mdi:fan'};
const WX={'clear-night':'weather-night',cloudy:'weather-cloudy',fog:'weather-fog',hail:'weather-hail',lightning:'weather-lightning','lightning-rainy':'weather-lightning-rainy',
partlycloudy:'weather-partly-cloudy',pouring:'weather-pouring',rainy:'weather-rainy',snowy:'weather-snowy','snowy-rainy':'weather-snowy-rainy',sunny:'weather-sunny',windy:'weather-windy','windy-variant':'weather-windy-variant',exceptional:'alert-circle-outline'};
const fire=(n,el,d)=>el.dispatchEvent(new CustomEvent(n,{bubbles:true,composed:true,detail:d}));
const isOn=s=>!!s&&ON.includes(s.state);
const bad=s=>!s||s.state==='unavailable'||s.state==='unknown';
const cap=t=>t==null?'':String(t).replace(/[_-]/g,' ').replace(/^./,m=>m.toUpperCase());
const nm=(s,c)=>c.name||(s&&s.attributes.friendly_name)||c.entity||'';
const ico=(s,c)=>{if(c.icon)return c.icon;if(!s)return 'mdi:help-circle-outline';if(s.attributes.icon)return s.attributes.icon;
  const d=s.entity_id.split('.')[0];if(d==='lock')return s.state==='locked'?'mdi:lock':'mdi:lock-open-variant';
  if(d==='cover')return s.state==='closed'?'mdi:garage':'mdi:garage-open';if(d==='light')return isOn(s)?'mdi:lightbulb-on':'mdi:lightbulb-outline';
  return DOMAIN_ICON[d]||'mdi:circle-outline'};
const CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
const BANG='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M12 6v8M12 18.5v.1"/></svg>';

class GBase extends HTMLElement{
  constructor(){super();this.attachShadow({mode:'open'})}
  setConfig(c){if(!c)throw new Error('Invalid configuration');this.check&&this.check(c);this._c=c;this._built=false;this._sig=null}
  get ents(){const c=this._c;return [c.entity,...(c.entities||[])].filter(Boolean)}
  set hass(h){this._h=h;
    if(!this._built){this.shadowRoot.innerHTML=`<style>${CSS}${this.css||''}</style>${this.tpl()}`;this._built=true;this.bind&&this.bind()}
    const sig=this.ents.map(e=>{const s=h.states[e];return s?s.state+s.last_updated:'-'}).join('|');
    if(sig!==this._sig){this._sig=sig;this.update()}}
  get hass(){return this._h}
  $(q){return this.shadowRoot.querySelector(q)}
  s(e){return e?this._h.states[e]:undefined}
  getCardSize(){return 1}
  run(a,ent){
    a=a||{action:'toggle'};if(a.confirmation&&!window.confirm(a.confirmation.text||'Are you sure?'))return;
    const h=this._h;ent=a.entity||ent;
    switch(a.action){
      case 'none':return;
      case 'more-info':return ent&&fire('hass-more-info',this,{entityId:ent});
      case 'navigate':history.pushState(null,'',a.navigation_path);return fire('location-changed',window,{replace:false});
      case 'url':return window.open(a.url_path,'_blank');
      case 'perform-action':case 'call-service':{const [d,sv]=(a.perform_action||a.service).split('.');return h.callService(d,sv,a.data||a.service_data||{},a.target)}
      default:{const list=this._c.entities||(ent?[ent]:[]);if(!list.length)return;const any=list.some(e=>isOn(h.states[e]));const d=list[0].split('.')[0];
        if(d==='lock')return h.callService('lock',any?'lock':'unlock',{entity_id:list});
        if(d==='cover')return h.callService('cover','toggle',{entity_id:list});
        return h.callService('homeassistant',any?'turn_off':'turn_on',{entity_id:list})}
    }}
}

/* ---------- pill / square button ---------- */
class GlassButton extends GBase{
  get css(){return `:host{height:auto}.b{display:flex;align-items:center;justify-content:center;gap:10px;height:56px;padding:0 22px;font-size:17px;font-weight:500}
  .b.sq{width:56px;padding:0;border-radius:18px;margin:0 auto}.b.sq ha-icon{--mdc-icon-size:28px}`}
  tpl(){const sq=this._c.shape==='square';return `<div class="b glass tap ${sq?'sq':'pill'}"><span class="sheen"></span>${sq||this._c.icon?'<ha-icon></ha-icon>':''}${sq?'':'<span class="n"></span>'}</div>`}
  bind(){this.$('.b').addEventListener('click',()=>this.run(this._c.tap_action,this.ents[0]))}
  update(){const c=this._c,s=this.s(this.ents[0]),sq=c.shape==='square';
    const on=c.filled||this.ents.some(e=>isOn(this.s(e))),dead=this.ents.length&&this.ents.every(e=>bad(this.s(e)));
    this.$('.b').className=`b glass tap ${sq?'sq':'pill'}${on&&c.color?' fill-'+c.color:''}${dead?' dim':''}`;
    const i=this.$('ha-icon');if(i)i.icon=c.icon||(sq?'mdi:power':ico(s,c));
    const n=this.$('.n');if(n)n.textContent=nm(s,c)+(c.show_state&&s?` · ${cap(s.state)}`:'')}
  getGridOptions(){return {columns:this._c&&this._c.shape==='square'?3:6,rows:1}}
}

/* ---------- row with teal switch ---------- */
class GlassToggle extends GBase{
  get css(){return `:host{height:auto}.r{display:flex;align-items:center;gap:12px;height:56px;padding:0 9px 0 18px}
  .r .n{flex:1;font-size:16px;font-weight:500;line-height:1.2}.r .sub{display:block}.ic{color:var(--g-sub);transition:color .3s}.on .ic{color:var(--t2)}
  .sw{position:relative;width:66px;height:38px;border-radius:999px;flex:none;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(215,222,234,.55));
  box-shadow:inset 0 1px 3px rgba(40,50,70,.2),inset 0 -1px 0 rgba(255,255,255,.85);transition:background .3s,box-shadow .3s}
  .on .sw{background:linear-gradient(180deg,var(--t1),var(--t2));box-shadow:inset 0 1px 2px rgba(0,60,40,.3),0 0 16px rgba(40,200,150,.4)}
  .k{position:absolute;top:3px;left:3px;width:32px;height:32px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#eef1f6 60%,#d6dce7);
  box-shadow:0 2px 6px rgba(30,40,60,.3),inset 0 1px 0 #fff;transition:transform .34s cubic-bezier(.3,1.45,.5,1)}.on .k{transform:translateX(28px)}`}
  tpl(){return `<div class="r glass pill tap"><ha-icon class="ic"></ha-icon><div class="n"><span class="t"></span><span class="sub"></span></div><div class="sw"><div class="k"></div></div></div>`}
  bind(){this.$('.r').addEventListener('click',()=>this.run(this._c.tap_action,this._c.entity))}
  update(){const c=this._c,s=this.s(c.entity);this.$('.r').className=`r glass pill tap${isOn(s)?' on':''}${bad(s)?' dim':''}`;
    this.$('.ic').icon=ico(s,c);this.$('.t').textContent=nm(s,c);this.$('.sub').textContent=c.show_state===false?'':(s?cap(s.state):'Not found')}
  getGridOptions(){return {columns:12,rows:1}}
}

/* ---------- "select" row with check badge (locks, covers, sensors) ---------- */
class GlassCheck extends GBase{
  get css(){return `:host{height:auto}.r{display:flex;align-items:center;gap:12px;height:56px;padding:0 0 0 18px}.r .n{flex:1;font-size:16px;font-weight:500;line-height:1.2}.r .sub{display:block}
  .ic{color:var(--g-sub)}.chk{width:64px;height:100%;display:flex;align-items:center;justify-content:center;border-left:1px solid rgba(255,255,255,.8);
  border-radius:0 999px 999px 0;background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,.08))}
  .box{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:rgba(255,255,255,.55);box-shadow:inset 0 1px 3px rgba(40,50,70,.22);transition:background .3s}
  .box svg{width:18px;height:18px;grid-area:1/1;opacity:0;transform:scale(.5);transition:.25s}
  .ok .box{background:linear-gradient(180deg,var(--t1),var(--t2));box-shadow:0 0 0 2px rgba(255,255,255,.85),0 4px 10px rgba(20,160,120,.35)}.ok .box .c{opacity:1;transform:none}
  .warn .box{background:linear-gradient(180deg,var(--o1),var(--o2));box-shadow:0 0 0 2px rgba(255,255,255,.85),0 4px 10px rgba(240,80,30,.35)}.warn .box .w{opacity:1;transform:none}
  .ok .ic{color:var(--t2)}.warn .ic{color:var(--o2)}`}
  tpl(){return `<div class="r glass pill tap"><ha-icon class="ic"></ha-icon><div class="n"><span class="t"></span><span class="sub"></span></div><div class="chk"><div class="box"><span class="c">${CHECK}</span><span class="w">${BANG}</span></div></div></div>`}
  bind(){this.$('.r').addEventListener('click',()=>this.run(this._c.tap_action||{action:'more-info'},this._c.entity))}
  update(){const c=this._c,s=this.s(c.entity),d=(c.entity||'').split('.')[0];
    const okS=c.ok_state||(d==='lock'?'locked':d==='cover'?'closed':'off');const st=bad(s)?'dim':(s.state===okS?'ok':'warn');
    this.$('.r').className=`r glass pill tap ${st}`;this.$('.ic').icon=ico(s,c);this.$('.t').textContent=nm(s,c);this.$('.sub').textContent=s?cap(s.state):'Not found'}
  getGridOptions(){return {columns:12,rows:1}}
}

/* ---------- climate "search bar" with − target + ---------- */
class GlassClimate extends GBase{
  check(c){if(!c.entity)throw new Error('entity is required')}
  get css(){return `:host{height:auto}.r{display:flex;align-items:center;gap:14px;height:56px;padding:0 0 0 18px}.ic{--mdc-icon-size:26px;color:var(--g-sub)}
  .heat .ic{color:var(--o2)}.cool .ic{color:var(--b2)}.mid{flex:1;min-width:0;cursor:pointer}.cur{font-size:16.5px;font-weight:500}
  .ctl{display:flex;align-items:center;height:100%;border-left:1px solid rgba(255,255,255,.8);border-radius:0 999px 999px 0;background:linear-gradient(180deg,rgba(255,255,255,.38),rgba(255,255,255,.08))}
  .ctl button{all:unset;cursor:pointer;width:46px;height:100%;display:grid;place-items:center;color:var(--g-text)}.ctl button:active{transform:scale(.88)}
  .tgt{font-size:21px;font-weight:600;min-width:52px;text-align:center;font-variant-numeric:tabular-nums}`}
  tpl(){return `<div class="r glass pill"><ha-icon class="ic"></ha-icon><div class="mid"><div class="cur n"></div><div class="sub n"></div></div>
   <div class="ctl"><button class="dn"><ha-icon icon="mdi:minus"></ha-icon></button><span class="tgt"></span><button class="up"><ha-icon icon="mdi:plus"></ha-icon></button></div></div>`}
  bind(){this.$('.mid').addEventListener('click',()=>this.run({action:'more-info'},this._c.entity));
    this.$('.up').addEventListener('click',()=>this.step(1));this.$('.dn').addEventListener('click',()=>this.step(-1))}
  step(dir){const s=this.s(this._c.entity);if(!s||s.attributes.temperature==null)return this.run({action:'more-info'},this._c.entity);
    const unit=this._h.config.unit_system.temperature,st=s.attributes.target_temp_step||(unit==='°F'?1:0.5);
    this._t=Math.round(((this._t??s.attributes.temperature)+dir*st)*10)/10;
    this._t=Math.min(s.attributes.max_temp??99,Math.max(s.attributes.min_temp??0,this._t));this.$('.tgt').textContent=this._t+'°';
    clearTimeout(this._db);this._db=setTimeout(()=>{this._h.callService('climate','set_temperature',{entity_id:this._c.entity,temperature:this._t});this._t=undefined},800)}
  update(){const c=this._c,s=this.s(c.entity);if(!s)return;const a=s.attributes,act=a.hvac_action||s.state;
    this.$('.r').className=`r glass pill${/heat/.test(act)?' heat':/cool/.test(act)?' cool':''}${bad(s)?' dim':''}`;
    this.$('.ic').icon=c.icon||'mdi:thermostat';
    this.$('.cur').textContent=`${c.name||a.friendly_name} · ${a.current_temperature??'–'}°`;
    this.$('.sub').textContent=[cap(act),a.current_humidity!=null?a.current_humidity+'% humidity':null].filter(Boolean).join(' · ');
    if(this._t===undefined)this.$('.tgt').textContent=a.temperature!=null?a.temperature+'°':(a.target_temp_low!=null?`${a.target_temp_low}–${a.target_temp_high}`:'–')}
  getGridOptions(){return {columns:12,rows:1}}
}

/* ---------- media "popover" card ---------- */
class GlassMedia extends GBase{
  check(c){if(!c.entity)throw new Error('entity is required')}
  get css(){return `.m{height:100%;border-radius:26px;padding:16px 16px 14px 18px;display:flex;flex-direction:column;gap:2px}
  .top{display:flex;align-items:center;gap:10px}.art{width:38px;height:38px;border-radius:10px;flex:none;background:center/cover no-repeat;box-shadow:0 2px 6px rgba(0,0,0,.15);display:none}
  .t{flex:1;min-width:0;font-size:18px;font-weight:600}.x{all:unset;cursor:pointer;opacity:.7;display:grid;place-items:center}.x:active{transform:scale(.85)}
  .m>.sub{font-size:14.5px;margin-top:2px}.go{margin-top:auto;height:46px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:16px;font-weight:500}`}
  tpl(){return `<div class="m glass"><div class="top"><div class="art"></div><div class="t n"></div><button class="x"><ha-icon icon="mdi:close"></ha-icon></button></div>
   <div class="sub n"></div><div class="go pill glass fill-blue tap"><span class="sheen"></span><ha-icon class="gi"></ha-icon><span class="gl"></span></div></div>`}
  bind(){this.$('.t').addEventListener('click',()=>this.run({action:'more-info'},this._c.entity));
    this.$('.x').addEventListener('click',()=>this._h.callService('media_player','turn_off',{entity_id:this._c.entity}));
    this.$('.go').addEventListener('click',()=>{const s=this.s(this._c.entity);if(!s)return;
      const off=['off','standby'].includes(s.state);this._h.callService('media_player',off?'turn_on':'media_play_pause',{entity_id:this._c.entity})})}
  update(){const c=this._c,s=this.s(c.entity),m=this.$('.m');if(!s){m.classList.add('dim');return}
    const a=s.attributes,f=a.supported_features||0,off=['off','standby'].includes(s.state);m.classList.toggle('dim',bad(s));
    this.$('.t').textContent=nm(s,c);
    this.$('.sub').textContent=a.media_title?[a.media_title,a.media_artist||a.app_name].filter(Boolean).join(' — '):(a.app_name||cap(s.state));
    this.$('.x').style.visibility=(!off&&!bad(s)&&(f&256))?'visible':'hidden';
    const art=this.$('.art');if(a.entity_picture&&!off){art.style.display='block';art.style.backgroundImage=`url("${a.entity_picture}")`}else art.style.display='none';
    const [gi,gl]=off?['mdi:power','Turn on']:s.state==='playing'?['mdi:pause','Pause']:['mdi:play','Play'];
    this.$('.gi').icon=gi;this.$('.gl').textContent=gl;this.$('.go').classList.toggle('dim',off&&!(f&128))}
  getGridOptions(){return {columns:6,rows:3}}
}

/* ---------- camera inside a glass slab ---------- */
class GlassCamera extends GBase{
  check(c){if(!c.entity)throw new Error('entity is required')}
  get css(){return `.c{height:100%;border-radius:28px;padding:9px;display:flex;cursor:pointer}
  .img{flex:1;border-radius:20px;background:#cfd6e0 center/cover no-repeat;position:relative;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.6)}
  .lbl{position:absolute;right:12px;bottom:12px;height:36px;padding:0 16px;display:flex;align-items:center;gap:6px;font-size:15px;font-weight:500}
  .live{width:8px;height:8px;border-radius:50%;background:#2fd59f;box-shadow:0 0 8px #2fd59f}`}
  tpl(){return `<div class="c glass"><div class="img"><div class="lbl glass pill"><span class="live"></span><span class="n"></span></div></div></div>`}
  bind(){this.$('.c').addEventListener('click',()=>this.run({action:'more-info'},this._c.entity))}
  connectedCallback(){this._iv=setInterval(()=>this.refresh(),(this._c&&this._c.refresh||10)*1000)}
  disconnectedCallback(){clearInterval(this._iv)}
  refresh(){const s=this._h&&this.s(this._c.entity);if(!s||!s.attributes.entity_picture)return;
    const u=s.attributes.entity_picture+'&t='+Date.now(),im=new Image();im.onload=()=>{this.$('.img').style.backgroundImage=`url("${u}")`};im.src=u}
  update(){const s=this.s(this._c.entity);this.$('.n').textContent=nm(s,this._c);this.$('.c').classList.toggle('dim',bad(s));this.refresh()}
  getGridOptions(){return {columns:12,rows:4}}
}

/* ---------- header: clock, greeting, chips ---------- */
class GlassHeader extends GBase{
  get ents(){const c=this._c;return [c.weather,...(c.persons||[]),...(c.chips||[])].filter(Boolean)}
  get css(){return `.h{display:flex;align-items:flex-end;justify-content:space-between;gap:14px 20px;flex-wrap:wrap;padding:6px 4px 2px}
  .time{font-size:56px;font-weight:300;letter-spacing:-2px;line-height:1}.greet{font-size:19px;font-weight:500;margin-top:8px}.date{font-size:14px;color:var(--g-sub);margin-top:2px}
  .chips{display:flex;gap:10px;flex-wrap:wrap}.chip{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px 0 13px;font-size:15px;font-weight:500}
  .chip ha-icon{color:var(--g-sub)}.chip.on ha-icon{color:var(--t2)}`}
  tpl(){return `<div class="h"><div><div class="time"></div><div class="greet"></div><div class="date"></div></div><div class="chips"></div></div>`}
  connectedCallback(){this._iv=setInterval(()=>this.clock(),15000)}
  disconnectedCallback(){clearInterval(this._iv)}
  clock(){if(!this._built)return;const d=new Date(),hr=d.getHours();
    this.$('.time').textContent=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}).replace(/\s?[AP]M/i,'');
    const p=this.s((this._c.persons||[])[0]),who=this._c.name||(p&&p.attributes.friendly_name);
    this.$('.greet').textContent=`Good ${hr<5?'evening':hr<12?'morning':hr<17?'afternoon':'evening'}${who?', '+who:''}`;
    this.$('.date').textContent=d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'})}
  update(){this.clock();const c=this._c,out=[];const w=this.s(c.weather);
    if(w)out.push(`<div class="chip glass pill"><ha-icon icon="mdi:${WX[w.state]||'weather-cloudy'}"></ha-icon>${Math.round(w.attributes.temperature)}${w.attributes.temperature_unit||'°'} · ${w.state==='partlycloudy'?'Partly cloudy':w.state==='clear-night'?'Clear':cap(w.state)}</div>`);
    (c.persons||[]).forEach(e=>{const s=this.s(e);if(s)out.push(`<div class="chip glass pill ${s.state==='home'?'on':''}"><ha-icon icon="${s.state==='home'?'mdi:home-account':'mdi:account-arrow-right'}"></ha-icon>${s.state==='home'?'Home':cap(s.state)}</div>`)});
    (c.chips||[]).forEach(e=>{const s=this.s(e);if(s)out.push(`<div class="chip glass pill ${isOn(s)?'on':''}"><ha-icon icon="${ico(s,{})}"></ha-icon>${s.attributes.friendly_name}: ${cap(s.state)}${s.attributes.unit_of_measurement?' '+s.attributes.unit_of_measurement:''}</div>`)});
    this.$('.chips').innerHTML=out.join('')}
  getGridOptions(){return {columns:'full',rows:'auto'}}
}

/* ---------- section label ---------- */
class GlassHeading extends GBase{
  get css(){return `:host{height:auto}.l{font-size:13px;font-weight:600;letter-spacing:1.4px;text-transform:uppercase;color:var(--g-sub);padding:14px 6px 0;display:flex;align-items:center;gap:8px}.l ha-icon{--mdc-icon-size:18px}`}
  tpl(){return `<div class="l">${this._c.icon?`<ha-icon icon="${this._c.icon}"></ha-icon>`:''}<span></span></div>`}
  update(){this.$('span').textContent=this._c.heading||''}
  getGridOptions(){return {columns:'full',rows:'auto'}}
}

/* sample configs for the card picker preview */
const pickE=(h,doms,n=1)=>Object.keys((h&&h.states)||{}).filter(e=>doms.includes(e.split('.')[0])&&!['unavailable','unknown'].includes(h.states[e].state)).slice(0,n);
GlassHeader.getStubConfig=h=>({weather:pickE(h,['weather'])[0],persons:pickE(h,['person'])});
GlassHeading.getStubConfig=()=>({heading:'Section title',icon:'mdi:star-four-points-outline'});
GlassButton.getStubConfig=h=>({entity:pickE(h,['light','switch'])[0],color:'orange'});
GlassToggle.getStubConfig=h=>({entity:pickE(h,['switch','light','input_boolean'])[0]});
GlassCheck.getStubConfig=h=>({entity:pickE(h,['lock','cover','binary_sensor'])[0]});
GlassClimate.getStubConfig=h=>({entity:pickE(h,['climate'])[0]||'climate.example'});
GlassMedia.getStubConfig=h=>({entity:pickE(h,['media_player'])[0]||'media_player.example'});
GlassCamera.getStubConfig=h=>({entity:pickE(h,['camera'])[0]||'camera.example'});
const DEFS=[['glass-header-card',GlassHeader,'Glass Header'],['glass-heading-card',GlassHeading,'Glass Heading'],['glass-button-card',GlassButton,'Glass Button'],
 ['glass-toggle-card',GlassToggle,'Glass Toggle'],['glass-check-card',GlassCheck,'Glass Check Row'],['glass-climate-card',GlassClimate,'Glass Climate Bar'],
 ['glass-media-card',GlassMedia,'Glass Media'],['glass-camera-card',GlassCamera,'Glass Camera']];
window.customCards=window.customCards||[];
for(const [t,k,n] of DEFS){if(!customElements.get(t)){customElements.define(t,k);window.customCards.push({type:t,name:n,description:'Frosted iridescent glass UI',preview:true})}}
console.info('%c GLASS-UI %c v1.1 ','background:#1d5ce6;color:#fff;border-radius:4px 0 0 4px;padding:2px','background:#fff;color:#1d5ce6;border-radius:0 4px 4px 0;padding:2px');

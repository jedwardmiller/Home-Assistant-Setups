/* folio-card.js — paper card with a colored side tab (v1.0)
   type: custom:folio-card
   Pick one color; the lower part of the tab is derived from it (tint, deep, complement or analogous). */
const FOLIO_PRESETS={yellow:'#f5b324',orange:'#f2643a',brown:'#7a6555',green:'#4caf50',teal:'#2bb3c8',blue:'#1f5c99',
  slate:'#4a5b80',purple:'#7e3fa0',pink:'#e8388a',red:'#d9443b',emerald:'#0f6b4f',apricot:'#f08a3c',gray:'#6e7681'};
const SHADES=['tint','deep','complement','analogous'];
const ON_STATES=['on','open','opening','unlocked','unlocking','playing','home','heat','cool','heat_cool','auto','active','cleaning'];
const DIM_DOMAINS=['light','switch','fan','input_boolean','media_player','humidifier','siren','automation','binary_sensor'];
const TOGGLE_DOMAINS=['light','switch','fan','input_boolean','automation','script','cover','lock','media_player','siren','humidifier','group'];

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function toRgb(c){if(Array.isArray(c))return c.map(Number);c=String(c||'').trim().toLowerCase();if(FOLIO_PRESETS[c])c=FOLIO_PRESETS[c];
  const m=c.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/);if(!m)return [245,179,36];let h=m[1];if(h.length===3)h=h.split('').map(x=>x+x).join('');
  return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
function rgbToHsl([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return [h,s*100,l*100]}
function hsl(h,s,l){h=((h%360)+360)%360;s=clamp(s,0,100)/100;l=clamp(l,0,100)/100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),
  f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return '#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')}
function lum(hex){const [r,g,b]=toRgb(hex).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
function palette(color,shade,color2){const base=toRgb(color),[h,s,l]=rgbToHsl(base),top=hsl(h,s,l);let bottom;
  if(color2)bottom=hsl(...rgbToHsl(toRgb(color2)));
  else switch(shade){case 'deep':bottom=hsl(h,s,l-14);break;case 'complement':bottom=hsl(h+180,s*.9,clamp(l+6,30,70));break;
    case 'analogous':bottom=hsl(h+28,s,clamp(l+6,30,72));break;default:bottom=hsl(h,Math.min(100,s*1.05),Math.min(l+13,80))}
  return {top,bottom,fold:hsl(h,s,l-22),ink:lum(top)>.45?'#1f2328':'#ffffff'}}

const fire=(n,el,d)=>el.dispatchEvent(new CustomEvent(n,{bubbles:true,composed:true,detail:d}));
const cap=t=>t==null?'':String(t).replace(/[_-]/g,' ').replace(/^./,m=>m.toUpperCase());
const ago=t=>{const m=Math.round((Date.now()-new Date(t))/60000);return m<1?'just now':m<60?m+'m ago':m<1440?Math.round(m/60)+'h ago':Math.round(m/1440)+'d ago'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

class FolioCard extends HTMLElement{
  constructor(){super();this.attachShadow({mode:'open'})}
  static getStubConfig(hass){const e=Object.keys(hass.states).find(k=>/^(light|switch|climate|lock)\./.test(k));return {entity:e||'',color:'teal'}}
  static getConfigElement(){return document.createElement('folio-card-editor')}
  setConfig(c){if(!c)throw new Error('Invalid configuration');this._c={color:'yellow',shade:'tint',uppercase:true,dim_when_off:true,...c};this._built=false;this._sig=null;if(this._h)this.hass=this._h}
  set hass(h){this._h=h;const s=this._c.entity?h.states[this._c.entity]:null;
    const sig=s?s.state+s.last_updated+JSON.stringify(s.attributes).length:'none';
    if(!this._built){this.build();this._built=true}
    if(sig!==this._sig){this._sig=sig;this.update()}}
  get hass(){return this._h}
  build(){const c=this._c,p=palette(c.color,c.shade,c.color2);
    this.shadowRoot.innerHTML=`<style>
    :host{display:block;height:100%;--top:${p.top};--bottom:${p.bottom};--fold:${p.fold};--ink:${p.ink}}
    *{box-sizing:border-box}
    .card{position:relative;height:100%;min-height:150px;display:flex;border-radius:var(--folio-radius,16px);overflow:visible;cursor:pointer;
      background:var(--folio-background,var(--ha-card-background,var(--card-background-color,#f6f7f9)));color:var(--primary-text-color,#2b2f36);
      border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,rgba(255,255,255,.7));
      box-shadow:0 14px 22px -14px rgba(20,30,50,.35),0 2px 5px rgba(20,30,50,.08),inset 0 1px 0 rgba(255,255,255,.7);
      -webkit-tap-highlight-color:transparent;user-select:none;transition:transform .15s ease}
    .card:active{transform:scale(.985)}
    .body{flex:1;min-width:0;padding:18px 14px 16px 20px;display:flex;flex-direction:column}
    .ic{--mdc-icon-size:${c.icon_size||30}px;display:flex;color:${c.icon_color==='tab'?'var(--top)':'var(--primary-text-color,#2b2f36)'};margin-bottom:12px}
    .nm{font-size:${c.name_size||15}px;font-weight:700;letter-spacing:${c.uppercase?'.4px':'0'};${c.uppercase?'text-transform:uppercase;':''}
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-bottom:7px;border-bottom:1px solid var(--divider-color,rgba(0,0,0,.12));margin-bottom:8px}
    .in{font-size:12.5px;line-height:1.5;color:var(--secondary-text-color,#6b7280);display:-webkit-box;-webkit-line-clamp:${c.info_lines||4};-webkit-box-orient:vertical;overflow:hidden}
    .in b{color:var(--primary-text-color,#2b2f36);font-weight:600}
    .tab{position:relative;flex:none;width:${c.tab_width||28}px;margin:-1px -1px -1px 0;border-radius:0 var(--folio-radius,16px) var(--folio-radius,16px) 0;
      display:flex;flex-direction:column;box-shadow:-3px 0 6px -2px rgba(0,0,0,.22);transition:filter .4s ease}
    .t1{flex:none;height:${c.top_height||42}px;background:var(--top);border-radius:0 var(--folio-radius,16px) 0 0;display:grid;place-items:center;
      color:var(--ink);font-size:13px;font-weight:700;box-shadow:inset 0 -1px 0 rgba(0,0,0,.08),inset 0 1px 0 rgba(255,255,255,.25)}
    .t1 ha-icon{--mdc-icon-size:16px;display:flex}
    .t2{flex:1;background:linear-gradient(180deg,var(--bottom),color-mix(in srgb,var(--bottom) 95%,#000));box-shadow:inset 0 1px 0 rgba(255,255,255,.18);border-radius:0 0 var(--folio-radius,16px) 0}
    .off .tab{filter:${c.dim_when_off?'saturate(.35) brightness(1.05)':'none'}}
    .dead{opacity:.55}
    </style>
    <div class="card"><div class="body"><ha-icon class="ic"></ha-icon><div class="nm"></div><div class="in"></div></div>
     <div class="tab"><div class="t1"></div><div class="t2"></div></div></div>`;
    const card=this.shadowRoot.querySelector('.card');let timer=null,held=false;
    card.addEventListener('pointerdown',()=>{held=false;timer=setTimeout(()=>{held=true;this.act(this._c.hold_action||{action:'more-info'})},500)});
    const cancel=()=>clearTimeout(timer);card.addEventListener('pointerleave',cancel);card.addEventListener('pointercancel',cancel);
    card.addEventListener('pointerup',()=>{cancel();if(!held)this.act(this._c.tap_action)});
    card.addEventListener('contextmenu',e=>e.preventDefault())}
  act(a){const c=this._c,ent=c.entity,h=this._h;const d=ent?ent.split('.')[0]:'';
    if(!a)a=TOGGLE_DOMAINS.includes(d)?{action:'toggle'}:{action:'more-info'};
    if(a.confirmation&&!window.confirm(a.confirmation.text||'Are you sure?'))return;
    switch(a.action){
      case 'none':return;
      case 'more-info':return ent&&fire('hass-more-info',this,{entityId:a.entity||ent});
      case 'navigate':history.pushState(null,'',a.navigation_path);return fire('location-changed',window,{replace:false});
      case 'url':return window.open(a.url_path,'_blank');
      case 'perform-action':case 'call-service':{const [dm,sv]=(a.perform_action||a.service).split('.');return h.callService(dm,sv,a.data||a.service_data||{},a.target)}
      case 'toggle':{const s=h.states[ent];if(!s)return;
        if(d==='lock')return h.callService('lock',s.state==='locked'?'unlock':'lock',{entity_id:ent});
        if(d==='cover')return h.callService('cover','toggle',{entity_id:ent});
        if(d==='script'||d==='scene')return h.callService(d,'turn_on',{entity_id:ent});
        return h.callService('homeassistant','toggle',{entity_id:ent})}}}
  autoInfo(s){const a=s.attributes,d=s.entity_id.split('.')[0],st=cap(s.state),parts=[];
    if(d==='climate'){parts.push(`<b>${cap(a.hvac_action||s.state)}</b>`);if(a.current_temperature!=null)parts.push(`${a.current_temperature}° inside`);if(a.temperature!=null)parts.push(`set to ${a.temperature}°`)}
    else if(d==='light'){parts.push(`<b>${st}</b>`);if(s.state==='on'&&a.brightness!=null)parts.push(Math.round(a.brightness/2.55)+'% brightness')}
    else if(d==='media_player'){parts.push(`<b>${st}</b>`);if(a.media_title)parts.push(esc(a.media_title)+(a.media_artist?' — '+esc(a.media_artist):''));else if(a.app_name)parts.push(esc(a.app_name))}
    else if(d==='weather'){parts.push(`<b>${a.temperature}${a.temperature_unit||'°'}</b>`,cap(s.state==='partlycloudy'?'partly cloudy':s.state));if(a.humidity!=null)parts.push(a.humidity+'% humidity')}
    else if(d==='sensor'||d==='number'||d==='input_number')parts.push(`<b>${esc(s.state)}${a.unit_of_measurement?' '+esc(a.unit_of_measurement):''}</b>`);
    else parts.push(`<b>${esc(st)}</b>`);
    parts.push('Updated '+ago(s.last_changed));return parts.join('<br>')}
  fmt(tpl,s){return esc(tpl).replace(/\{(\w+)(?::([\w.]+))?\}/g,(m,k,arg)=>{if(!s)return '';const a=s.attributes;
    if(k==='state')return esc(cap(s.state));if(k==='raw')return esc(s.state);if(k==='unit')return esc(a.unit_of_measurement||'');
    if(k==='last_changed')return ago(s.last_changed);if(k==='last_updated')return ago(s.last_updated);if(k==='name')return esc(a.friendly_name||'');
    if(k==='attr'&&arg){let v=a[arg];if(arg==='brightness'&&v!=null)v=Math.round(v/2.55);return v==null?'–':esc(v)}
    if(k==='entity'&&arg){const o=this._h.states[arg];return o?esc(o.state)+(o.attributes.unit_of_measurement?' '+esc(o.attributes.unit_of_measurement):''):'–'}return m}).replace(/\\n|\n/g,'<br>')}
  update(){const c=this._c,s=c.entity?this._h.states[c.entity]:null,r=this.shadowRoot,card=r.querySelector('.card');
    const d=s?s.entity_id.split('.')[0]:'';const off=s&&!ON_STATES.includes(s.state)&&DIM_DOMAINS.includes(d);
    card.classList.toggle('off',!!off);card.classList.toggle('dead',!!(c.entity&&(!s||['unavailable','unknown'].includes(s.state))));
    r.querySelector('.ic').icon=c.icon||(s&&s.attributes.icon)||({light:'mdi:lightbulb-outline',switch:'mdi:power-socket-us',climate:'mdi:thermostat',lock:'mdi:lock-outline',
      cover:'mdi:garage',media_player:'mdi:speaker',weather:'mdi:weather-partly-cloudy',person:'mdi:account-outline',sensor:'mdi:gauge',binary_sensor:'mdi:checkbox-blank-circle-outline'}[d]||'mdi:information-outline');
    r.querySelector('.nm').textContent=c.name||(s?s.attributes.friendly_name:c.entity)||'Folio';
    r.querySelector('.in').innerHTML=c.info?this.fmt(c.info,s):(s?this.autoInfo(s):(c.entity?'Entity not found':''));
    const t1=r.querySelector('.t1');if(c.badge_icon)t1.innerHTML=`<ha-icon icon="${esc(c.badge_icon)}"></ha-icon>`;else t1.textContent=c.badge!=null?String(c.badge):''}
  getCardSize(){return 3}
  getGridOptions(){return {columns:6,rows:3,min_columns:4,min_rows:2}}
}

/* ---------- visual editor (uses HA's own ha-form) ---------- */
const PRESET_OPTS=Object.keys(FOLIO_PRESETS).map(k=>({value:k,label:cap(k)})).concat([{value:'custom',label:'Custom…'}]);
const SCHEMA=[
  {name:'entity',selector:{entity:{}}},
  {type:'grid',name:'',schema:[{name:'name',selector:{text:{}}},{name:'icon',selector:{icon:{}},context:{icon_entity:'entity'}}]},
  {type:'grid',name:'',schema:[{name:'preset',selector:{select:{mode:'dropdown',options:PRESET_OPTS}}},
    {name:'shade',selector:{select:{mode:'dropdown',options:[{value:'tint',label:'Lighter tint (like the picture)'},{value:'deep',label:'Deeper shade'},{value:'complement',label:'Complementary'},{value:'analogous',label:'Analogous (neighbor hue)'}]}}}]},
  {name:'custom_color',selector:{color_rgb:{}}},
  {type:'grid',name:'',schema:[{name:'badge',selector:{text:{}}},{name:'badge_icon',selector:{icon:{}}}]},
  {name:'info',selector:{text:{multiline:true}}},
  {type:'grid',name:'',schema:[{name:'uppercase',selector:{boolean:{}}},{name:'dim_when_off',selector:{boolean:{}}}]},
  {name:'tap_action',selector:{ui_action:{}}},{name:'hold_action',selector:{ui_action:{}}}];
const LABELS={entity:'Entity',name:'Name (optional)',icon:'Icon (optional)',preset:'Tab color',shade:'Lower tab color',custom_color:'Custom color (when Tab color is Custom…)',
  badge:'Tab text (e.g. 1)',badge_icon:'Tab icon (instead of text)',info:'Info text — blank for automatic. Use {state}, {attr:brightness}, {last_changed}, {unit}, {entity:sensor.x}',
  uppercase:'Uppercase name',dim_when_off:'Fade tab when off',tap_action:'Tap action',hold_action:'Hold action'};
class FolioCardEditor extends HTMLElement{
  setConfig(c){this._c=c;this.render()}
  set hass(h){this._h=h;if(this._f)this._f.hass=h;else this.render()}
  toForm(c){const isPreset=typeof c.color==='string'&&FOLIO_PRESETS[c.color.toLowerCase()];
    return {...c,preset:isPreset?c.color.toLowerCase():(c.color?'custom':'yellow'),custom_color:isPreset?undefined:(c.color?toRgb(c.color):undefined),uppercase:c.uppercase!==false,dim_when_off:c.dim_when_off!==false}}
  render(){if(!this._h||!this._c)return;
    if(!customElements.get('ha-form')){this.innerHTML='<p style="padding:8px">Open the code editor to configure this card.</p>';return}
    if(!this._f){this._f=document.createElement('ha-form');this._f.computeLabel=s=>LABELS[s.name]||s.name;
      this._f.addEventListener('value-changed',e=>{const v={...e.detail.value};const out={...v};
        out.color=v.preset==='custom'?(Array.isArray(v.custom_color)?'#'+v.custom_color.map(x=>Number(x).toString(16).padStart(2,'0')).join(''):(this._c.color||'#2bb3c8')):v.preset;
        delete out.preset;delete out.custom_color;['name','icon','badge','badge_icon','info'].forEach(k=>{if(out[k]===''||out[k]==null)delete out[k]});
        if(out.uppercase===true)delete out.uppercase;if(out.dim_when_off===true)delete out.dim_when_off;
        this._c=out;fire('config-changed',this,{config:out})});
      this.innerHTML='';this.appendChild(this._f)}
    this._f.hass=this._h;this._f.schema=SCHEMA;this._f.data=this.toForm(this._c)}
}

if(!customElements.get('folio-card'))customElements.define('folio-card',FolioCard);
if(!customElements.get('folio-card-editor'))customElements.define('folio-card-editor',FolioCardEditor);
window.customCards=window.customCards||[];
if(!window.customCards.some(x=>x.type==='folio-card'))window.customCards.push({type:'folio-card',name:'Folio Card',description:'Paper card with a colored side tab; pick one color and the lower tab color is derived',preview:true});
console.info('%c FOLIO-CARD %c v1.0 ','background:#2bb3c8;color:#fff;border-radius:4px 0 0 4px;padding:2px','background:#fff;color:#2bb3c8;border-radius:0 4px 4px 0;padding:2px');

/* capsule-card.js — white pill over a colored side tab, with a matching accent line (v1.4)
   type: custom:capsule-card
   side: left|right · color: preset or hex · tab: icon|state|picture|text */
const CAP_PRESETS={sky:'#5bbbe6',blue:'#2f78b7',teal:'#127d7d',petrol:'#1d5a6e',sage:'#7fb7b4',navy:'#1f3b5b',green:'#4caf50',yellow:'#f5b324',
  orange:'#f2643a',red:'#d9443b',pink:'#e8388a',purple:'#7e3fa0',emerald:'#0f6b4f',apricot:'#f08a3c',slate:'#4a5b80',gray:'#6e7681'};
const CAP_ON=['on','open','opening','unlocked','unlocking','playing','home','heat','cool','heat_cool','auto','active','cleaning'];
const CAP_DIM=['light','switch','fan','input_boolean','media_player','humidifier','siren','automation','binary_sensor'];
const CAP_TOGGLE=['light','switch','fan','input_boolean','automation','script','cover','lock','media_player','siren','humidifier','group'];
const capClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function capRgb(c){if(Array.isArray(c))return c.map(Number);c=String(c||'').trim().toLowerCase();if(CAP_PRESETS[c])c=CAP_PRESETS[c];
  const m=c.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/);if(!m)return [47,120,183];let h=m[1];if(h.length===3)h=h.split('').map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
function capHsl([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return [h,s*100,l*100]}
function capHex(h,s,l){h=((h%360)+360)%360;s=capClamp(s,0,100)/100;l=capClamp(l,0,100)/100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),
  f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return '#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')}
function capLum(hex){const [r,g,b]=capRgb(hex).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
function capPalette(color){const [h,s,l]=capHsl(capRgb(color));const base=capHex(h,s,l);
  return {base,light:capHex(h,Math.min(100,s*1.05),Math.min(l+12,82)),deep:capHex(h,s,Math.max(l-10,8)),ink:capLum(base)>.5?'#1f2328':'#ffffff'}}
const capFire=(n,el,d)=>el.dispatchEvent(new CustomEvent(n,{bubbles:true,composed:true,detail:d}));
const capCap=t=>t==null?'':String(t).replace(/[_-]/g,' ').replace(/^./,m=>m.toUpperCase());
const capAgo=t=>{const m=Math.round((Date.now()-new Date(t))/60000);return m<1?'just now':m<60?m+'m ago':m<1440?Math.round(m/60)+'h ago':Math.round(m/1440)+'d ago'};
const capEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CAP_ICON={light:'mdi:lightbulb-outline',switch:'mdi:power-socket-us',climate:'mdi:thermostat',lock:'mdi:lock-outline',cover:'mdi:garage',
  media_player:'mdi:speaker',weather:'mdi:weather-partly-cloudy',person:'mdi:account-outline',sensor:'mdi:gauge',binary_sensor:'mdi:checkbox-blank-circle-outline',camera:'mdi:cctv'};

class CapsuleCard extends HTMLElement{
  constructor(){super();this.attachShadow({mode:'open'})}
  static getStubConfig(hass){const e=Object.keys(hass.states).find(k=>/^(climate|light|lock|switch)\./.test(k));return {entity:e||'',color:'blue',side:'right'}}
  static getConfigElement(){return document.createElement('capsule-card-editor')}
  setConfig(c){if(!c)throw new Error('Invalid configuration');this._c={color:'blue',side:'right',tab:'icon',dim_when_off:true,...c};this._built=false;this._sig=null;if(this._h)this.hass=this._h}
  set hass(h){this._h=h;this.toggleAttribute('dark',!!(h.themes&&h.themes.darkMode));const s=this._c.entity?h.states[this._c.entity]:null;
    const sig=s?s.state+s.last_updated+JSON.stringify(s.attributes).length:'none';
    if(!this._built){this.build();this._built=true}if(sig!==this._sig){this._sig=sig;this.update()}}
  get hass(){return this._h}
  build(){const c=this._c,p=capPalette(c.color),left=c.side==='left',tw=c.tab_width||92,rad=c.radius??44,ov=rad+6,ir=`calc(${rad}px - var(--capsule-inset,4px))`,tabR=left?`${rad}px 0 0 ${rad}px`:`0 ${rad}px ${rad}px 0`,pillR=`${rad}px`,innerR=ir;
    this.shadowRoot.innerHTML=`<style>
    :host{display:block;height:100%;--base:${p.base};--light:${p.light};--deep:${p.deep};--ink:${p.ink}}
    *{box-sizing:border-box}
    .wrap{position:relative;height:100%;min-height:${c.compact?84:104}px;padding-top:12px;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none}
    .wrap:active .pill{transform:scale(.99)}
    .tab{position:absolute;top:12px;bottom:0;${left?'left':'right'}:0;width:${tw+ov}px;border-radius:${tabR};
      background:linear-gradient(${left?'225deg':'135deg'},var(--light) 0%,var(--base) 55%,var(--deep) 100%);
      box-shadow:0 10px 18px -10px color-mix(in srgb,var(--deep) 70%,transparent),inset 0 1px 0 rgba(255,255,255,.25);transition:filter .4s ease}
    .tc{position:absolute;top:12px;bottom:0;${left?'left':'right'}:0;width:${tw}px;display:grid;place-items:center;color:var(--ink);z-index:2;pointer-events:none}
    .tc ha-icon{--mdc-icon-size:${c.tab_icon_size||34}px;display:flex}
    .tc .tx{font-size:${c.tab_text_size||32}px;font-weight:700;letter-spacing:-.5px;text-shadow:0 1px 2px rgba(0,0,0,.15);white-space:nowrap;max-width:${tw-12}px;overflow:hidden;text-overflow:ellipsis}
    .tc .pic{width:${Math.min(tw-26,60)}px;aspect-ratio:1;border-radius:50%;background:center/cover no-repeat;box-shadow:0 0 0 2px rgba(255,255,255,.85),0 4px 10px rgba(0,0,0,.25)}
    .pill{position:absolute;top:12px;bottom:0;${left?`left:${tw}px;right:0`:`right:${tw}px;left:0`};border-radius:${pillR};z-index:1;
      background:linear-gradient(180deg,var(--capsule-rim-top,#fafbfc),var(--capsule-rim-bottom,#f0f2f5));
      border:1px solid var(--capsule-rim-border,rgba(255,255,255,.95));
      box-shadow:0 16px 26px -14px rgba(20,30,50,.30),${left?'-3px':'3px'} 4px 10px -2px rgba(20,30,50,.16),inset 0 1px 0 rgba(255,255,255,.8);
      display:flex;flex-direction:column;justify-content:center;padding:0 ${left?32:34}px 0 ${left?34:32}px;transition:transform .15s ease}
    .pill::before{content:"";position:absolute;inset:var(--capsule-inset,4px);border-radius:${innerR};z-index:0;pointer-events:none;
      background:linear-gradient(180deg,var(--capsule-inner-top,#ffffff),var(--capsule-inner-bottom,#f9fafb));
      box-shadow:0 2px 4px rgba(20,30,50,.06),0 1px 1px rgba(20,30,50,.04),inset 0 1px 0 rgba(255,255,255,1),inset 0 -1px 2px rgba(20,30,50,.02)}
    .pill>*{position:relative;z-index:1}
    .line{position:absolute;top:2px;height:2px;border-radius:2px;background:var(--base);z-index:1;opacity:.85;
      ${left?`left:calc(${tw}px + 14%);right:12%`:`left:12%;right:calc(${tw}px + 14%)`}}
    .nm{font-size:${c.name_size||17}px;font-weight:600;color:var(--primary-text-color,#2b2f36);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25}
    .in{font-size:13.5px;line-height:1.4;color:var(--secondary-text-color,#6b7280);margin-top:3px;display:-webkit-box;-webkit-line-clamp:${c.info_lines||2};-webkit-box-orient:vertical;overflow:hidden}
    .in b{color:var(--primary-text-color,#2b2f36);font-weight:600}
    .shade{position:absolute;z-index:0;pointer-events:none;top:calc(12px + 55%);height:85%;${left?`left:calc(${tw}px + 18%);right:6%`:`left:18%;right:calc(${tw}px - 4%)`};
      background:linear-gradient(180deg,rgba(20,30,50,var(--capsule-shade,.07)),rgba(20,30,50,0) 85%);transform:skewX(-42deg);transform-origin:top;filter:blur(3px);border-radius:0 0 30px 30px}
    :host([dark]) .pill{box-shadow:0 16px 26px -12px rgba(0,0,0,.55),0 3px 8px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.05)}
    :host([dark]) .shade{--capsule-shade:.22}
    :host([dark]){--capsule-rim-top:#26292d;--capsule-rim-bottom:#212428;--capsule-rim-border:rgba(255,255,255,.05);--capsule-inner-top:#2c3035;--capsule-inner-bottom:#292c31}
    :host([dark]) .pill::before{box-shadow:0 2px 5px rgba(0,0,0,.25),0 1px 1px rgba(0,0,0,.18),inset 0 1px 0 rgba(255,255,255,.04),inset 0 -1px 2px rgba(0,0,0,.08)}
    .off .tab{filter:${c.dim_when_off?'saturate(.3) brightness(1.08)':'none'}}
    .dead{opacity:.55}
    </style>
    <div class="wrap"><div class="shade"></div><div class="line"></div><div class="tab"></div><div class="tc"></div><div class="pill"><div class="nm"></div><div class="in"></div></div></div>`;
    const w=this.shadowRoot.querySelector('.wrap');let timer=null,held=false;
    w.addEventListener('pointerdown',()=>{held=false;timer=setTimeout(()=>{held=true;this.act(this._c.hold_action||{action:'more-info'})},500)});
    const cancel=()=>clearTimeout(timer);w.addEventListener('pointerleave',cancel);w.addEventListener('pointercancel',cancel);
    w.addEventListener('pointerup',()=>{cancel();if(!held)this.act(this._c.tap_action)});w.addEventListener('contextmenu',e=>e.preventDefault())}
  act(a){const c=this._c,ent=c.entity,h=this._h,d=ent?ent.split('.')[0]:'';
    if(!a)a=CAP_TOGGLE.includes(d)?{action:'toggle'}:{action:'more-info'};
    if(a.confirmation&&!window.confirm(a.confirmation.text||'Are you sure?'))return;
    switch(a.action){
      case 'none':return;
      case 'more-info':return ent&&capFire('hass-more-info',this,{entityId:a.entity||ent});
      case 'navigate':history.pushState(null,'',a.navigation_path);return capFire('location-changed',window,{replace:false});
      case 'url':return window.open(a.url_path,'_blank');
      case 'perform-action':case 'call-service':{const [dm,sv]=(a.perform_action||a.service).split('.');return h.callService(dm,sv,a.data||a.service_data||{},a.target)}
      case 'toggle':{const s=h.states[ent];if(!s)return;
        if(d==='lock')return h.callService('lock',s.state==='locked'?'unlock':'lock',{entity_id:ent});
        if(d==='cover')return h.callService('cover','toggle',{entity_id:ent});
        if(d==='script'||d==='scene')return h.callService(d,'turn_on',{entity_id:ent});
        return h.callService('homeassistant','toggle',{entity_id:ent})}}}
  stateText(s){if(!s)return '–';const a=s.attributes,d=s.entity_id.split('.')[0];
    if(d==='climate'&&a.current_temperature!=null)return Math.round(a.current_temperature)+'°';
    if(d==='weather'&&a.temperature!=null)return Math.round(a.temperature)+'°';
    if(d==='light'&&s.state==='on'&&a.brightness!=null)return Math.round(a.brightness/2.55)+'%';
    const n=Number(s.state);if(s.state!==''&&!isNaN(n)){const u=a.unit_of_measurement||'';return (Math.abs(n)>=100?Math.round(n):Math.round(n*10)/10)+(u==='%'||u.startsWith('°')?u:'')}
    return capCap(s.state)}
  autoInfo(s){const a=s.attributes,d=s.entity_id.split('.')[0],st=capCap(s.state),parts=[];
    if(d==='climate'){parts.push(`<b>${capCap(a.hvac_action||s.state)}</b>`);if(a.current_temperature!=null)parts.push(`${a.current_temperature}° inside`);if(a.temperature!=null)parts.push(`set to ${a.temperature}°`)}
    else if(d==='light'){parts.push(`<b>${st}</b>`);if(s.state==='on'&&a.brightness!=null)parts.push(Math.round(a.brightness/2.55)+'% brightness')}
    else if(d==='media_player'){parts.push(`<b>${st}</b>`);if(a.media_title)parts.push(capEsc(a.media_title)+(a.media_artist?' — '+capEsc(a.media_artist):''));else if(a.app_name)parts.push(capEsc(a.app_name))}
    else if(d==='weather'){parts.push(`<b>${a.temperature}${a.temperature_unit||'°'}</b>`,capCap(s.state==='partlycloudy'?'partly cloudy':s.state));if(a.humidity!=null)parts.push(a.humidity+'% humidity')}
    else if(['sensor','number','input_number'].includes(d))parts.push(`<b>${capEsc(s.state)}${a.unit_of_measurement?' '+capEsc(a.unit_of_measurement):''}</b>`);
    else parts.push(`<b>${capEsc(st)}</b>`);
    parts.push('updated '+capAgo(s.last_changed));return parts.join(' · ')}
  fmt(tpl,s){return capEsc(tpl).replace(/\{(\w+)(?::([\w.]+))?\}/g,(m,k,arg)=>{if(!s)return '';const a=s.attributes;
    if(k==='state')return capEsc(capCap(s.state));if(k==='raw')return capEsc(s.state);if(k==='unit')return capEsc(a.unit_of_measurement||'');
    if(k==='last_changed')return capAgo(s.last_changed);if(k==='last_updated')return capAgo(s.last_updated);if(k==='name')return capEsc(a.friendly_name||'');
    if(k==='attr'&&arg){let v=a[arg];if(arg==='brightness'&&v!=null)v=Math.round(v/2.55);return v==null?'–':capEsc(v)}
    if(k==='entity'&&arg){const o=this._h.states[arg];return o?capEsc(o.state)+(o.attributes.unit_of_measurement?' '+capEsc(o.attributes.unit_of_measurement):''):'–'}return m}).replace(/\\n|\n/g,'<br>')}
  update(){const c=this._c,r=this.shadowRoot,s=c.entity?this._h.states[c.entity]:null,d=s?s.entity_id.split('.')[0]:'',w=r.querySelector('.wrap');
    w.classList.toggle('off',!!(s&&!CAP_ON.includes(s.state)&&CAP_DIM.includes(d)));
    w.classList.toggle('dead',!!(c.entity&&(!s||['unavailable','unknown'].includes(s.state))));
    r.querySelector('.nm').textContent=c.name||(s?s.attributes.friendly_name:c.entity)||'Capsule';
    r.querySelector('.in').innerHTML=c.info?this.fmt(c.info,s):(s?this.autoInfo(s):(c.entity?'Entity not found':''));
    const tc=r.querySelector('.tc'),icon=c.icon||(s&&s.attributes.icon)||CAP_ICON[d]||'mdi:information-outline';
    if(c.tab==='text')tc.innerHTML=`<span class="tx">${capEsc(c.tab_text??'')}</span>`;
    else if(c.tab==='state')tc.innerHTML=`<span class="tx">${capEsc(this.stateText(s))}</span>`;
    else if(c.tab==='picture'&&(c.image||(s&&s.attributes.entity_picture)))tc.innerHTML=`<span class="pic" style="background-image:url('${capEsc(c.image||s.attributes.entity_picture)}')"></span>`;
    else tc.innerHTML=`<ha-icon icon="${capEsc(icon)}"></ha-icon>`}
  getCardSize(){return 2}
  getGridOptions(){return {columns:12,rows:2,min_columns:6,min_rows:2}}
}

/* ---------- visual editor ---------- */
const CAP_OPTS=Object.keys(CAP_PRESETS).map(k=>({value:k,label:capCap(k)})).concat([{value:'custom',label:'Custom…'}]);
const CAP_SCHEMA=[
  {name:'entity',selector:{entity:{}}},
  {type:'grid',name:'',schema:[{name:'name',selector:{text:{}}},{name:'icon',selector:{icon:{}},context:{icon_entity:'entity'}}]},
  {type:'grid',name:'',schema:[{name:'side',selector:{select:{mode:'dropdown',options:[{value:'right',label:'Right'},{value:'left',label:'Left'}]}}},
    {name:'preset',selector:{select:{mode:'dropdown',options:CAP_OPTS}}}]},
  {name:'custom_color',selector:{color_rgb:{}}},
  {type:'grid',name:'',schema:[{name:'tab',selector:{select:{mode:'dropdown',options:[{value:'icon',label:'Icon'},{value:'state',label:'Live value (72°, 85%, Locked)'},{value:'picture',label:'Entity picture (person, album art)'},{value:'text',label:'My own text'}]}}},
    {name:'tab_text',selector:{text:{}}}]},
  {name:'info',selector:{text:{multiline:true}}},
  {name:'dim_when_off',selector:{boolean:{}}},
  {name:'tap_action',selector:{ui_action:{}}},{name:'hold_action',selector:{ui_action:{}}}];
const CAP_LABELS={entity:'Entity',name:'Name (optional)',icon:'Icon (optional)',side:'Tab side',preset:'Color',custom_color:'Custom color (when Color is Custom…)',
  tab:'In the colored tab',tab_text:'Tab text (for "My own text")',info:'Info text — blank for automatic. Use {state}, {attr:brightness}, {last_changed}, {unit}, {entity:sensor.x}',
  dim_when_off:'Fade the tab when off',tap_action:'Tap action',hold_action:'Hold action'};
class CapsuleCardEditor extends HTMLElement{
  setConfig(c){this._c=c;this.render()}
  set hass(h){this._h=h;if(this._f)this._f.hass=h;else this.render()}
  toForm(c){const isP=typeof c.color==='string'&&CAP_PRESETS[c.color.toLowerCase()];
    return {...c,side:c.side||'right',tab:c.tab||'icon',preset:isP?c.color.toLowerCase():(c.color?'custom':'blue'),custom_color:isP?undefined:(c.color?capRgb(c.color):undefined),dim_when_off:c.dim_when_off!==false}}
  render(){if(!this._h||!this._c)return;
    if(!customElements.get('ha-form')){this.innerHTML='<p style="padding:8px">Open the code editor to configure this card.</p>';return}
    if(!this._f){this._f=document.createElement('ha-form');this._f.computeLabel=s=>CAP_LABELS[s.name]||s.name;
      this._f.addEventListener('value-changed',e=>{const v={...e.detail.value},out={...v};
        out.color=v.preset==='custom'?(Array.isArray(v.custom_color)?'#'+v.custom_color.map(x=>Number(x).toString(16).padStart(2,'0')).join(''):(this._c.color||'#2f78b7')):v.preset;
        delete out.preset;delete out.custom_color;['name','icon','tab_text','info'].forEach(k=>{if(out[k]===''||out[k]==null)delete out[k]});
        if(out.dim_when_off===true)delete out.dim_when_off;if(out.tab==='icon')delete out.tab;
        this._c=out;capFire('config-changed',this,{config:out})});
      this.innerHTML='';this.appendChild(this._f)}
    this._f.hass=this._h;this._f.schema=CAP_SCHEMA;this._f.data=this.toForm(this._c)}
}
if(!customElements.get('capsule-card'))customElements.define('capsule-card',CapsuleCard);
if(!customElements.get('capsule-card-editor'))customElements.define('capsule-card-editor',CapsuleCardEditor);
window.customCards=window.customCards||[];
if(!window.customCards.some(x=>x.type==='capsule-card'))window.customCards.push({type:'capsule-card',name:'Capsule Card',description:'White pill over a colored side tab (left or right) holding an icon, live value, picture or text',preview:true});
console.info('%c CAPSULE-CARD %c v1.4 ','background:#2f78b7;color:#fff;border-radius:4px 0 0 4px;padding:2px','background:#fff;color:#2f78b7;border-radius:0 4px 4px 0;padding:2px');

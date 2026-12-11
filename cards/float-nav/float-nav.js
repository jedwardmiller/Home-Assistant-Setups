/* float-nav.js — floating, rounded "card" look for Home Assistant's own sidebar and dashboard top bar (v1.3)
   Also moves the profile picture from the bottom of the sidebar to the right end of the dashboard top bar.
   Styling only: no events are intercepted. Tune it from any theme with these variables:
     float-nav: "off"                      turn the effect off for that theme
     float-nav-gap: 12px                   space around the sidebar and top bar
     float-nav-radius: 20px                corner radius
     float-nav-shadow: <box-shadow>        card shadow
     float-nav-border: <border>            sidebar outline (default: 1px divider color)
     float-nav-profile: "sidebar"         keep the profile link in the sidebar instead of the top bar
     float-nav-sidebar-background / float-nav-header-background   override the colors */
(()=>{
if(window.__floatNav)return;window.__floatNav=true;
const ID='float-nav-style',G='var(--float-nav-gap,12px)',R='var(--float-nav-radius,20px)',
  S='var(--float-nav-shadow,0 12px 30px -14px rgba(20,30,50,.30),0 2px 6px rgba(20,30,50,.07))';
const CSS={
  // widen the docked sidebar area by the gap on both sides so the inner sidebar keeps its normal width
  ha:`home-assistant-main:not([modal]){--ha-sidebar-width:calc(56px + var(--safe-area-inset-left,0px) + 2 * ${G})}
home-assistant-main[expanded]:not([modal]){--ha-sidebar-width:calc(var(--ha-sidebar-expanded-width,256px) + var(--safe-area-inset-left,0px) + 2 * ${G})}`,
  main:`ha-sidebar{margin:${G};width:calc(100% - 2 * ${G})!important;height:calc(100% - 2 * ${G})!important;border-radius:${R};box-shadow:${S};
background-color:var(--float-nav-sidebar-background,var(--sidebar-background-color))!important;border:var(--float-nav-border,1px solid var(--divider-color,transparent))}`,
  sidebar:`ha-list-item-button.user,#sidebar-profile,ha-tooltip[for="sidebar-profile"]{display:none!important}`,
  drawer:`.sidebar-shell{border:0!important;border-inline-end:0!important;background:transparent!important;box-shadow:none!important}
wa-drawer::part(dialog){background:transparent!important;box-shadow:none!important}`,
  root:`.header{top:${G}!important;width:calc(var(--ha-top-app-bar-width,100%) - var(--float-nav-header-inset,${G}))!important;
margin-inline-start:var(--float-nav-header-ml,0px);border-radius:${R};overflow:hidden;box-shadow:${S}!important;
background-color:var(--float-nav-header-background,var(--app-header-background-color))}
.toolbar{border-bottom:none!important}
.fn-profile{display:inline-flex;align-items:center;justify-content:center;flex:none;width:40px;height:40px;margin-inline-start:4px;border-radius:50%;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s ease}
.fn-profile:hover{transform:scale(1.06)}.fn-profile:active{transform:scale(.94)}
.fn-profile ha-user-badge{display:block;width:32px;height:32px;--ha-user-badge-size:32px}
hui-view-container:not(.has-tab-bar){padding-top:calc(var(--header-height,56px) + var(--safe-area-inset-top,0px) + var(--view-container-padding-top,0px) + ${G})!important}
hui-view-container.has-tab-bar{padding-top:calc(var(--header-height,56px) + var(--tab-bar-height,56px) - 2px + var(--safe-area-inset-top,0px) + ${G})!important}`};
const sr=el=>el&&el.shadowRoot;
/* profile picture button at the end of the dashboard top bar; HA's own ha-user-badge draws the picture or initials */
function profileButton(root,on){const rS=sr(root);if(!rS)return;let b=rS.querySelector('.fn-profile');
  const box=rS.querySelector('.action-items'),edit=!!(root.lovelace&&root.lovelace.editMode);
  const hass=document.querySelector('home-assistant')&&document.querySelector('home-assistant').hass,user=hass&&hass.user;
  if(!on||edit||!box||!user){if(b)b.remove();return}
  if(!b||b.parentNode!==box){if(b)b.remove();b=document.createElement('a');b.className='fn-profile';b.href='/profile';b.setAttribute('aria-label','Profile');
    b.appendChild(document.createElement('ha-user-badge'));
    b.addEventListener('click',e=>{e.preventDefault();history.pushState(null,'','/profile');window.dispatchEvent(new CustomEvent('location-changed',{detail:{replace:false}}))});
    box.appendChild(b)}
  const badge=b.firstChild;if(badge.user!==user)badge.user=user;if(b.title!==(user.name||'Profile'))b.title=user.name||'Profile'}
function put(root,css){if(!root)return;let s=root.getElementById(ID);if(css==null){if(s)s.remove();return}
  if(!s){s=document.createElement('style');s.id=ID;root.appendChild(s)}if(s.textContent!==css)s.textContent=css}
function tick(){try{
  const haS=sr(document.querySelector('home-assistant'));if(!haS)return;const main=haS.querySelector('home-assistant-main'),mS=sr(main);if(!mS)return;
  const off=getComputedStyle(document.documentElement).getPropertyValue('--float-nav').trim().toLowerCase()==='off';
  put(haS,off?null:CSS.ha);put(mS,off?null:CSS.main);put(sr(mS.querySelector('ha-drawer')),off?null:CSS.drawer);
  const profileTop=!off&&getComputedStyle(document.documentElement).getPropertyValue('--float-nav-profile').trim().toLowerCase()!=='sidebar';
  put(sr(mS.querySelector('ha-sidebar')),profileTop?CSS.sidebar:null);
  // sidebar overlays (phone/narrow, kiosk) or is hidden by soft-nav-card: give the top bar a gap on both sides
  const floating=main.hasAttribute('modal')||!!mS.getElementById('soft-nav-hide-ha-sidebar');
  mS.querySelectorAll('ha-panel-lovelace').forEach(p=>{const root=sr(p)&&sr(p).querySelector('hui-root');if(!root)return;put(sr(root),off?null:CSS.root);profileButton(root,profileTop);
    if(off){root.style.removeProperty('--float-nav-header-ml');root.style.removeProperty('--float-nav-header-inset');return}
    root.style.setProperty('--float-nav-header-ml',floating?G:'0px');root.style.setProperty('--float-nav-header-inset',floating?`calc(2 * ${G})`:G)})
}catch(e){}}
const later=()=>setTimeout(tick,0);
window.addEventListener('location-changed',later);window.addEventListener('popstate',later);window.addEventListener('resize',later);
setInterval(tick,1000);tick();
console.info('%c FLOAT-NAV %c v1.3 ','background:#1f2a3a;color:#fff;border-radius:4px 0 0 4px;padding:2px','background:#fff;color:#1f2a3a;border-radius:0 4px 4px 0;padding:2px');
})();

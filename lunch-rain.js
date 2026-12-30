(() => {
 'use strict';
 // The same local-clock lunch hour as the mascot. No animation on touch screens.
 const desktop = matchMedia('screen and (min-width:1024px) and (hover:hover) and (pointer:fine)');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const calculator = document.getElementById('calculator');
 const sprites = {
  burger: `<path fill="#72434e" d="M8 5h16v2h4v4h2v5H2v-5h2V7h4zM2 17h28v8h-3v3H5v-3H2z"/>
  <path fill="#e69a50" d="M8 7h16v2h4v5H4V9h4zM4 23h24v3H4z"/>
  <path fill="#ffce78" d="M8 7h16v2h4v3H4V9h4zM6 23h20v2H6z"/>
  <path fill="#fff0b5" d="M10 8h2v2h-2zm7 1h2v2h-2zm5-1h2v2h-2z"/>
  <path fill="#6fae70" d="M3 15h26v3h-5v1h-4v-1h-5v1h-5v-1H3z"/>
  <path fill="#f17471" d="M4 19h24v2H4z"/>
  <path fill="#99554a" d="M4 21h24v2H4z"/>
  <path fill="#ffd663" d="M5 18h21v2h-7v2h-3v-2H5z"/>`,
  pizza: `<path fill="#80504f" d="M3 8h4V5h6V3h8v2h6v3h3v4h-3v5h-3v4h-3v4h-3v5h-4v-5h-3v-4H8v-4H5v-5H3z"/>
  <path fill="#e6a05d" d="M5 8h3V6h6V5h6v1h6v2h2v3H5z"/>
  <path fill="#f8c87a" d="M6 8h3V6h14v2h3v2H6z"/>
  <path fill="#f68d57" d="M7 12h18v5h-3v4h-3v4h-3v2h-1v-2h-3v-4h-2v-4H7z"/>
  <path fill="#ffdf81" d="M8 12h16v5h-3v4h-3v3h-4v-3h-3v-4H8z"/>
  <path fill="#ce5a61" d="M10 13h4v4h-4zm9 1h4v4h-4zm-4 5h4v4h-4z"/>
  <path fill="#f58b80" d="M11 13h2v1h-2zm9 1h2v1h-2zm-4 5h2v1h-2z"/>
  <path fill="#78a96c" d="M16 12h2v2h-2zm-3 6h2v1h-2zm5 5h2v1h-2z"/>`,
  fries: `<path fill="#af7448" d="M5 6h5V3h5v3h3V2h5v5h5v12H5z"/>
  <path fill="#ffd36f" d="M6 7h3v11H6zm5-3h3v14h-3zm5 3h3v11h-3zm4-4h2v15h-2zm4 5h3v10h-3z"/>
  <path fill="#fff0a5" d="M6 7h1v9H6zm5-3h1v12h-1zm9-1h1v13h-1zm4 5h1v8h-1z"/>
  <path fill="#874657" d="M3 13h26v4h-2v9h-3v4H8v-4H5v-9H3z"/>
  <path fill="#df6c77" d="M5 15h22v3h-2v8h-3v2H10v-2H7v-8H5z"/>
  <path fill="#ff9d98" d="M6 15h4v11H8v-8H6z"/>
  <path fill="#fff0c7" d="M12 19h8v2h2v4H10v-4h2z"/>
  <path fill="#eeb578" d="M13 21h6v2h-6z"/>`
 };
 let rain, timer;
 function start(){
  rain = document.createElement('div');
  rain.id = 'lunch-rain';
  rain.setAttribute('aria-hidden','true');
  rain.inert = true;
  const kinds = Object.keys(sprites);
  for(let side=0;side<2;side++){
   const lane = document.createElement('div');
   lane.className = 'lunch-lane '+(side?'right':'left');
   for(let i=0;i<6;i++){
    const kind = kinds[(i+side)%3];
    const item = document.createElement('span');
    item.className = 'lunch-food';
    item.dataset.food = kind;
    // Stagger the drops so the sides never move as a synchronized curtain.
    const positions = [21,70,43,82,30,58];
    const sizes = [49,58,43,54,46,52];
    const duration = [15,18,17,20,16,19];
    item.style.cssText = '--x:'+positions[(i+side*2)%6]+'%;--size:'+sizes[(i+side)%6]+'px;--fall:'+duration[(i+side)%6]+'s;--delay:-'+(i*2.7+side*1.35)+'s;--drift:'+((i%2?-1:1)*(10+i*3))+'px;--tilt:'+(i%2?'-24deg':'22deg');
    item.innerHTML = '<svg viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">'+sprites[kind]+'</svg>';
    lane.append(item);
   }
   rain.append(lane);
  }
  document.body.append(rain);
 }
 function sync(){
  clearTimeout(timer);
  const now = new Date();
  const active = desktop.matches && !reduced.matches && !document.hidden &&
   !calculator.hidden && now.getHours() === 13;
  if(active && !rain) start();
  else if(!active && rain){rain.remove();rain=null;}
  // Recheck at the next minute, including exactly 13:00 and 14:00.
  if(desktop.matches && !reduced.matches && !document.hidden)
   timer = setTimeout(sync,60000-now.getSeconds()*1000-now.getMilliseconds());
 }
 desktop.addEventListener('change',sync);
 reduced.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pageshow',sync);
 new MutationObserver(sync).observe(calculator,{attributes:true,attributeFilter:['hidden']});
 sync();
})();

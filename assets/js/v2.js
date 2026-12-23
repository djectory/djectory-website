(() => {
 const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('#main-nav'), mq=matchMedia('(max-width:1150px)');
 function setMenu(open){nav.hidden=mq.matches&&!open;menu.setAttribute('aria-expanded',String(mq.matches&&open));}
 setMenu(false); mq.addEventListener('change',()=>setMenu(false));
 menu.addEventListener('click',()=>setMenu(nav.hidden));
 nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mq.matches&&!nav.hidden){setMenu(false);menu.focus();}});
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const svg=document.querySelector('.stack-map svg');
 function syncMotion(){if(!svg)return;if(motion.matches||document.hidden)svg.pauseAnimations();else svg.unpauseAnimations();}
 motion.addEventListener('change',syncMotion);document.addEventListener('visibilitychange',syncMotion);syncMotion();
})();

'use strict'
const $=(q,root=document)=>root.querySelector(q),all=(q,root=document)=>[...root.querySelectorAll(q)]
const mast=$('.mast'),menu=$('#nav-panel'),toggle=$('[data-act="menu"]'),panel=$('#detail-panel')
const solid=()=>mast.classList.toggle('solid',document.body.hasAttribute('data-solid')||scrollY>55)
solid();addEventListener('scroll',solid,{passive:true})
toggle.onclick=()=>{menu.showModal();toggle.setAttribute('aria-expanded','true')}
menu.onclose=()=>toggle.setAttribute('aria-expanded','false')
all('dialog').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-dismiss]'))d.close()})})
function dialog(title,text,photo){
  const h=document.createElement('h3'),p=document.createElement('p')
  h.id='detail-title';h.textContent=title;p.textContent=text
  $('#detail-panel-content').replaceChildren(...(photo?[photo.cloneNode(true)]:[]),h,p)
  panel.showModal()
}
all('.ap-property').forEach(b=>b.onclick=()=>dialog($('strong',b).textContent,$('b',b).textContent+' · '+$('.ap-meta span',b).textContent+'. This is a sample home. Real listings, photos and details will show here once the site is live.',$('img',b)))
all('[data-act^="slide:"]').forEach((b,i,group)=>b.onclick=()=>{group.forEach((el,j)=>el.classList.toggle('current',i===j));all('.backdrop img').forEach((img,j)=>img.classList.toggle('active',i===j))})
const rail=$('.rail')
all('[data-dir]').forEach(b=>b.onclick=()=>{
  const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft
  const dir=Number(b.dataset.dir),end=rail.scrollWidth-rail.clientWidth
  const left=dir>0&&rail.scrollLeft>=end-1?0:dir<0&&rail.scrollLeft<=1?end:rail.scrollLeft+step*dir
  rail.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
})
all('.district-row button').forEach((b,i,group)=>b.onclick=()=>{
  group.forEach((el,j)=>el.setAttribute('aria-pressed',i===j?'true':'false'))
  all('#district-window img').forEach((el,j)=>el.hidden=i!==j)
  all('.district-tip').forEach((el,j)=>el.setAttribute('aria-hidden',i===j?'false':'true'))
})
const updateRail=()=>{
 if(rail){const c=$('[data-dir]')?.parentElement;if(c)c.hidden=rail.scrollWidth<=rail.clientWidth+2}
}
updateRail();addEventListener('resize',updateRail)
const quick=$('[data-form=search]')
if(quick){
 const link=$('[data-find]',quick)
 function go(ev){
  ev.preventDefault();const dest=new URL(link.getAttribute('href'),location.href)
  for(const [key,value] of new FormData(quick))if(value.trim())dest.searchParams.set(key,value.trim())
  location.href=dest.href
 }
 link.onclick=go;quick.onsubmit=go
}


all('[data-preview]').forEach(form=>{
 const done=ev=>{
  ev.preventDefault()
  const value=form.dataset.preview==='valuation'
  const status=value?$('[role=status]',form):$('#message-result')
  status.textContent=value?'Thanks. On the finished site, the estimate shows here.':'Thanks. This is a design preview, so nothing was sent.'
  if(value)$('input',form).value='';else form.reset()
 }
 if(form.tagName==='FORM')form.onsubmit=done
 else{$('button',form).onclick=done;$('input',form).onkeydown=ev=>{if(ev.key==='Enter')done(ev)}}
})
const filter=$('.ap-filters')
if(filter){
 const results=$('.ap-inventory')
 const target=new URL(filter.dataset.region,location.href)
 const params=new URLSearchParams(location.search)
 const fields=['query','price','beds','baths']
 const state=()=>new URLSearchParams([...new FormData(filter)].filter(([k,v])=>v.trim().length).map(([k,v])=>[k,v.trim()]))
 function update(){
   const q=state()
   const term=(q.get('query')||'').toLowerCase().replace(/,\s*(fl|florida)$/,'').trim()
   const cards=all('.ap-property',results)
   let count=0
   for(const card of cards){
     const row=card.dataset
     const match=(!term||row.area.toLowerCase().includes(term)||row.zip===term)
         &&(!q.has('price')||Number(row.price)<=Number(q.get('price')))
         &&Number(row.beds)>=Number(q.get('beds'))&&Number(row.baths)>=Number(q.get('baths'))
     card.hidden=!match
     if(match)count++
   }
   $('#zero').hidden=Boolean(count)
   $('#total').textContent=count+' sample '+(count===1?'home':'homes')
   $('#chosen').replaceChildren()
   for(const [key,value] of q){
      const button=document.createElement('button')
      const label=key==='query'?value:filter.elements[key].selectedOptions[0].textContent
      button.textContent=label+'  ×';button.setAttribute('aria-label','Remove '+label)
      button.onclick=()=>{filter.elements[key].value='';apply()}
      $('#chosen').append(button)
   }
 }
 function apply(){
   target.search=state().toString()
   if(!results){location.href=target.href;return}
   if(location.protocol!=='file:')history.replaceState(null,'',target.href)
   update()
 }
 filter.onsubmit=ev=>{ev.preventDefault();apply()}
 if(results){
  for(const key of fields){
    const input=filter.elements[key]
    if(params.has(key))input.value=params.get(key)
    if(input.selectedIndex===-1)input.selectedIndex=0
  }
  const button=$('#view-toggle')
  button.onclick=()=>{
   const active=results.classList.toggle('map-on')
   button.setAttribute('aria-pressed',String(active))
   button.textContent=active?'Show list':'Show map'
  }
  function reset(ev){ev.preventDefault();filter.reset();apply();filter.elements.query.focus()}
  $('.ap-summary .ap-text').onclick=reset
  $('#reset-search').onclick=reset
  update()
 }
}


/* One controller for the full High Tide review. Keyboard and touch do not require hover. */
;(() => {
  const groups = [...document.querySelectorAll('.mast .ks-dropdown')]
  const pointer = matchMedia('(hover:hover) and (pointer:fine)')
  let active, pinned, timer
  const open = (group, pin = false) => {
    clearTimeout(timer)
    for (const g of groups) {
      g.querySelector('button').setAttribute('aria-expanded', String(g === group))
      g.querySelector('.ks-list').hidden = g !== group
    }
    active = group
    pinned = pin
  }
  for (const group of groups) {
    const button = group.querySelector('button')
    const links = [...group.querySelectorAll('a')]
    button.addEventListener('click', () => open(group === active && pinned ? null : group, true))
    group.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || !pointer.matches) return
      clearTimeout(timer)
      if (group !== active) open(group)
    })
    group.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && !pinned && !group.querySelector(".ks-list").contains(document.activeElement)) {
        timer = setTimeout(() => { if (group === active) open(null) }, 140)
      }
    })
    group.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        open(group,true)
        const current = links.indexOf(document.activeElement)
        const next = event.key === 'ArrowDown' ? current + 1 : current < 1 ? links.length - 1 : current - 1
        links[next % links.length].focus()
      }
    })
    group.addEventListener('focusout', event => {
      if (active === group && !group.contains(event.relatedTarget)) open(null)
    })
  }
  document.addEventListener('keydown',event => {
    if (active && event.key === 'Escape') {
      const button = active.querySelector('button')
      open(null)
      button.focus({preventScroll:true})
    }
  })
  document.addEventListener('pointerdown',event => {
    if (active && !active.contains(event.target)) open(null)
  })
  document.addEventListener('focusin',event => {
    if (active && !active.contains(event.target)) open(null)
  })
  matchMedia('(max-width:1110px)').addEventListener('change',()=>open(null))
  const page = location.pathname.split('/').pop() || '01-home.html'
  document.querySelectorAll('.ks-list a, #nav-panel a, nav[aria-label="Main"] > a').forEach(link => {
    if (link.getAttribute('href') === page) link.setAttribute('aria-current','page')
  })
})()

;(()=>{
 const scenes=[...document.querySelectorAll('.ks-reader .chapter')].map(el=>({steps:[...el.querySelectorAll('.action')],photos:[...el.querySelectorAll('figure img')],last:-1}))
 const backgrounds=[...document.querySelectorAll('.drift')]
 const motion=matchMedia('(prefers-reduced-motion:no-preference) and (min-width:761px)')
 let pending=false
 function paint(){
  pending=false
  for(const scene of scenes){
   let active=0
   for(const [index,step] of scene.steps.entries())if(step.getBoundingClientRect().top<innerHeight*.52)active=index
   if(scene.last===active)continue
   scene.photos.forEach((el,i)=>el.classList.toggle('show',i===active))
   scene.last=active
  }
  for(const photo of backgrounds){
   const rect=photo.parentNode.getBoundingClientRect()
   const travel=Math.max(-.125,Math.min(.125,(innerHeight/2-rect.top-rect.height/2)/(innerHeight+rect.height)*.23))
   photo.style.transform=motion.matches?'translateY('+travel*rect.height+'px)':'none'
  }
 }
 function tick(){if(!pending){pending=true;requestAnimationFrame(paint)}}
 if(scenes.length||backgrounds.length){
  window.addEventListener('scroll',tick,{passive:true})
  window.addEventListener('resize',tick)
  window.addEventListener('load',tick)
  motion.addEventListener('change',tick)
  paint()
 }
})()

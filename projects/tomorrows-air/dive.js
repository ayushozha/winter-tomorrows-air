(() => {
  'use strict'
  const $=q=>document.querySelector(q),main=$('main')
  const {dives,need,fresh,docked,last,mayBorrow,borrow,option,sail,settle,ending}=Tide
  const sea=$('#ocean'),g=sea.getContext('2d'),map=$('#map'),loan=$('#loan')
  const report=$('#report'),guide=$('#instructions'),undo=$('#undo'),sound=$('#sound')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let s=fresh(),past=[],pending=null,ready=false,frame=0,toast=0,w,h,M,audio
  const im={},nodes=[]
  for(let col=0;col<3;col++)for(let lane=0;lane<2;lane++){
    const b=document.createElement('button')
    b.className='node';b.disabled=true
    b.dataset.col=col;b.dataset.lane=lane
    b.appendChild(document.createElement('span'))
    b.addEventListener('click',()=>{if(col===s.path.length)choose(lane)})
    map.appendChild(b);nodes.push({b,col,lane})
  }
  function callSound(kind){
    if(sound.getAttribute('aria-pressed')!=='true'||!window.AudioContext)return
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
    const [from,to,duration]={
      tap:[380,150,.065],borrow:[160,830,.29],dive:[590,86,.23],
      crystal:[760,1110,.11],debt:[380,70,.42],surface:[130,470,.54]
    }[kind]
    const start=audio.currentTime,hull=audio.createOscillator(),amp=audio.createGain()
    hull.type='sine';hull.frequency.setValueAtTime(from,start)
    hull.frequency.exponentialRampToValueAtTime(to,start+duration)
    amp.gain.setValueAtTime(.0002,start)
    amp.gain.exponentialRampToValueAtTime(.105,start+.008)
    amp.gain.exponentialRampToValueAtTime(.0001,start+duration)
    hull.connect(amp).connect(audio.destination)
    hull.start(start);hull.stop(start+duration+.01)
  }
  function flash(message){
    clearTimeout(toast);$('#feedback').textContent=message
    if(message)toast=setTimeout(()=>$('#feedback').textContent='',3400)
  }
  function resize(){
    w=sea.clientWidth;h=sea.clientHeight
    const d=Math.min(2.3,devicePixelRatio||1,2580/Math.max(w,h))
    sea.width=Math.round(w*d);sea.height=Math.round(h*d)
    g.setTransform(sea.width/w,0,0,sea.height/h,0,0)
    M=Ocean.layout(w,h)
    main.style.setProperty('--r',M.radius+'px')
    for(const {b,col,lane} of nodes){
      const [x,y]=M.stages[col][lane]
      b.style.left=x+'px';b.style.top=y+'px'
    }
    if(ready){refresh();paint(performance.now())}
  }
  function refresh(){
    const stop=docked(s),open=!!pending
    main.dataset.mode=open?'sailing':stop?last(s)?'complete':'bell':'choose'
    main.dataset.dive=s.day+1
    main.dataset.fork=s.path.length+1
    $('#day').textContent='Dive 0'+(s.day+1)+' / 03'
    $('#place').textContent=dives[s.day].name
    $('#air').textContent='Air '+s.air
    $('#pips').replaceChildren(...Array.from({length:s.air},()=>document.createElement('i')))
    $('#stones').textContent=s.stones+' / '+need
    for(const {b,col,lane} of nodes){
      const [cost,gain]=dives[s.day].forks[col][lane]
      const current=col===s.path.length
      const short=current?option(s,lane).short:0
      b.hidden=col<s.path.length
      b.disabled=!current||open
      b.dataset.short=String(!!short)
      b.firstChild.textContent=cost+' air · +'+gain
      const name=M.vertical?['Left','Right'][lane]:['Upper','Lower'][lane]
      b.setAttribute('aria-label',name+' route. Spend '+cost+' air for '+gain+' sunstones.'+(short?' Short by '+short+' air.':''))
    }
    undo.disabled=!past.length||open
    loan.disabled=!mayBorrow(s)||open
    loan.textContent=s.borrowed?'3 air borrowed':last(s)?'Final dive':'Borrow 3 air'
    $('#forecast').textContent=last(s)?'Return with 25 sunstones':s.borrowed?'Next dive starts with 3 air':'Tomorrow starts with 3 less'
    $('#spoken').textContent=dives[s.day].name+'. '+s.air+' air, '+s.stones+' sunstones. '+$('#forecast').textContent
  }
  function summary(){
    if(!docked(s)||report.open)return
    const done=last(s),trading=s.borrowed&&!done
    $('#eyebrow').textContent=done?'Expedition complete':dives[s.day].name+' · At the bell'
    $('#head').textContent=done?ending(s):trading?'Settle the loan':'Safe at the bell'
    let copy=s.stones+' sunstones aboard. '
    if(done)copy+=s.stones>=need?'The lighthouse has the 25 stones it needs.':'The beacon needs '+(need-s.stones)+' more. Try a richer route.'
    else if(trading)copy+='You borrowed 3 air. Take a smaller tank on the next dive or trade 3 sunstones to refill it.'
    else copy+='Your next tank holds all 6 air. No repayment due.'
    $('#summary').textContent=copy
    $('#continue').textContent=done?'Play again':trading?'Start with 3 air':'Next dive · 6 air'
    $('#trade').hidden=!trading
    $('#trade').textContent='Trade 3 stones for a full tank'
    report.showModal()
  }
  function paint(now){
    if(!ready)return
    let u=1
    if(pending){
      u=reduced.matches?1:Math.max(0,Math.min(1,(now-pending.start)/580))
      if(u>=1){
        pending=null
        callSound(docked(s)?'surface':'crystal')
        refresh()
        if(docked(s))summary()
      }
    }
    Ocean.dive(g,im,w,h,reduced.matches?0:now/1000,s,u*u*(3-2*u))
  }
  function loop(now){
    if(!!pending||(!reduced.matches&&now-frame>=42)){
      paint(now);frame=now
    }
    requestAnimationFrame(loop)
  }
  function blocked(){return !ready||!!pending||guide.open||report.open}
  function choose(lane){
    if(blocked()||docked(s))return
    const {short}=option(s,lane)
    if(short){
      flash('Need '+short+' more air. '+(mayBorrow(s)?'Borrow or take the other path.':'Try the other path.'))
      callSound('debt');return
    }
    flash('');callSound('dive')
    past.push(s);s=sail(s,lane);pending={start:performance.now()}
    refresh();paint(pending.start)
  }
  function advance(){
    if(blocked()||!mayBorrow(s))return
    callSound('borrow')
    past.push(s);s=borrow(s)
    flash('3 extra air now. Repay at the bell.')
    refresh();paint(performance.now())
  }
  function back(){
    if(!past.length||pending||guide.open)return
    report.close();callSound('tap');flash('')
    s=past.pop();refresh();paint(performance.now())
  }
  function start(next,notice=''){
    s=next;past=[];pending=null
    if(report.open)report.close()
    if(guide.open)guide.close()
    flash(notice);refresh();paint(performance.now())
  }
  function nextDive(trade){
    if(last(s)){start(fresh());return}
    const next=settle(s,trade)
    if(next===s)return
    callSound(next.air<6?'debt':'surface')
    start(next,trade?'3 stones paid. All 6 air restored.':next.air===3?'3 air repaid. You have 3 left.':'A full tank of 6 air.')
  }
  undo.onclick=back
  loan.onclick=advance
  $('#continue').onclick=()=>nextDive(false)
  $('#trade').onclick=()=>nextDive(true)
  $('#rethink').onclick=back
  report.oncancel=e=>{e.preventDefault();back()}
  $('#help').onclick=()=>{if(!blocked())guide.showModal()}
  $('#close').onclick=()=>guide.close()
  $('#reset').onclick=()=>start(fresh())
  sound.onclick=()=>{
    sound.setAttribute('aria-pressed',String(sound.getAttribute('aria-pressed')!=='true'))
    callSound('tap')
  }
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||guide.open)return
    const key=e.key.toLowerCase()
    if(key==='1'||key==='2')choose(Number(key)-1)
    else if(key==='z')back()
    else if(key==='b')advance()
  })
  window.addEventListener('resize',resize)
  Promise.all(['nautilus','reef','treasures'].map(n=>{
    const img=im[n]=new Image()
    img.src='assets/'+n+'.png'
    return img.decode()
  })).then(()=>{
    ready=true;resize();requestAnimationFrame(loop)
  }).catch(()=>{loan.textContent='Reload to try again'})
})()

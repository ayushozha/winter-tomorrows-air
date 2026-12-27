(() => {
  'use strict'
  const pi=Math.PI,TAU=pi*2
  const pieces={
    pilot:[34,45,1196,1145],cluster:[65,74,509,464],sun:[798,52,295,485],
    bubble:[92,709,452,454],bell:[726,589,430,620]
  }
  function sprite(g,im,which,x,y,w,angle=0){
    const [ix,iy,iw,ih]=pieces[which],dh=w*ih/iw
    g.save();g.translate(x,y);g.rotate(angle)
    g.drawImage(which==='pilot'?im.nautilus:im.treasures,ix,iy,iw,ih,-w/2,-dh/2,w,dh)
    g.restore()
  }
  const mix=(a,b,p)=>a+(b-a)*p
  function layout(w,h){
    const vertical=w/h<1.04
    const frame=Math.min(w,1.93*h)
    const x=u=>w*.5+(u-.5)*frame
    const stages=[0,1,2].map(i=>[0,1].map(lane=>vertical?
      [(.238+.524*lane)*w,(.306+.147*i)*h]:
      [x(.343+.192*i),(.319+.238*lane)*h]))
    const radius=vertical?Math.min(w*.083,h*.047):Math.min(w*.042,h*.078)
    const launch=vertical?[w*.5,h*.177]:[x(.142),h*.442]
    const end=vertical?[w*.5,h*.751]:[x(.899),h*.442]
    return {vertical,stages,radius,launch,end}
  }
  function route(M,index,lane=0){
    return index<0?M.launch:index===3?M.end:M.stages[index][lane]
  }
  function curve(a,b,p,vertical){
    const s=p*p*(3-2*p)
    return [mix(a[0],b[0],vertical?s:p),mix(a[1],b[1],vertical?p:s)]
  }
  function trail(g,a,b,vertical,r,color,width){
    g.strokeStyle=color;g.lineWidth=width;g.lineCap='round'
    g.setLineDash([width*.32,width*2.75])
    const dist=Math.hypot(a[0]-b[0],a[1]-b[1])
    const gap=Math.min(.45,1.14*r/dist)
    g.beginPath()
    for(let i=0;i<=30;i++){
      const [x,y]=curve(a,b,gap+(1-2*gap)*i/30,vertical)
      if(!i)g.moveTo(x,y)
      else g.lineTo(x,y)
    }
    g.stroke();g.setLineDash([])
  }
  function backdrop(g,im,w,h,t,day=0){
    const dw=Math.max(w,h*1.599),dh=dw/1.599
    g.drawImage(im.reef,(w-dw)*.5,(h-dh)*.43,dw,dh)
    g.fillStyle=['#01122512','#0526533f','#28055042'][day]
    g.fillRect(0,0,w,h)
    const shade=g.createLinearGradient(0,0,0,h*.215)
    shade.addColorStop(0,w/h<1.04?'#00161dd4':'#00161d55')
    shade.addColorStop(1,'#021b2100')
    g.fillStyle=shade;g.fillRect(0,0,w,h*.215)
    const u=Math.min(w/920,h/545)
    g.save()
    for(let i=0;i<85;i++){
      const x=w*((i*.618+.02*Math.sin(i+t*.34)+1)%1)
      const y=h*(1-((i*.11547+t*(.01+.011*(i%3)))%1))
      g.globalAlpha=(.34+.23*Math.sin(i+t))*Math.min(1,y/h*6)
      if(i%7===0)sprite(g,im,'bubble',x,y,u*(3+i%8))
      else{
        g.fillStyle='#e3fbfc';g.beginPath();g.arc(x,y,u*(.7+i%4*.3),0,TAU);g.fill()
      }
    }
    g.restore()
  }
  function glow(g,x,y,r,alpha){
    const light=g.createRadialGradient(x,y,r*.1,x,y,r)
    light.addColorStop(0,'rgba(255,188,28,'+alpha+')')
    light.addColorStop(1,'rgba(251,159,28,0)')
    g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2)
  }
  function chamber(g,im,M,t){
    const [x,y]=M.end,r=M.radius
    if(!M.vertical){
      g.save();g.strokeStyle='#493622';g.lineWidth=.074*r
      for(let h=y-1.61*r,i=0;h>-r;h-=.255*r,i++){
        g.globalAlpha=Math.min(1,Math.max(0,(h-y*.22)/(y*.17)))
        g.beginPath();g.ellipse(x,h,r*(i%2?.043:.122),r*.18,0,0,TAU);g.stroke()
      }
      g.restore()
    }
    glow(g,x,y+r*.63,r*1.34,.39)
    sprite(g,im,'bell',x,y,r*(M.vertical?1.27:2.42),.016*Math.cos(t*1.01))
  }
  function vessel(g,im,x,y,w,t,dy=0){
    g.save();g.translate(x,y+Math.sin(t*1.73)*w*.018);g.rotate(dy*.11+.023*Math.sin(t*1.3))
    const lamp=g.createLinearGradient(.4*w,0,w*1.02,0)
    lamp.addColorStop(0,'#ffc05f64');lamp.addColorStop(1,'#ffd07800')
    g.beginPath();g.moveTo(w*.45,w*.183);g.lineTo(w*1.06,w*.066);g.lineTo(w*1.03,w*.435)
    g.closePath();g.fillStyle=lamp;g.fill()
    for(let i=0;i<9;i++){
      const age=(i/9+t*.76)%1
      g.globalAlpha=.68*(1-age)
      sprite(g,im,'bubble',-w*(.426+.162*age+.071*Math.sin(i+t)),-w*(.005+age*.77),w*(.04+.012*(i%3)))
    }
    g.globalAlpha=1
    sprite(g,im,'pilot',0,0,w)
    g.restore()
  }
  function dive(g,im,w,h,t,s,progress=1){
    const M=layout(w,h)
    const {radius:r,vertical}=M
    backdrop(g,im,w,h,t,s.day)
    chamber(g,im,M,t)
    for(let col=0;col<=3;col++){
      const start=col===0?[0]:[0,1],end=col===3?[0]:[0,1]
      for(const a of start)for(const b of end){
        const previous=col===0||s.path[col-1]===a
        const taken=col<s.path.length&&previous&&s.path[col]===b
        const available=col===s.path.length&&previous
        const color=taken?'#70e8efc4':available?'#fff6d9ea':col>s.path.length?'#f2eeca88':'#bbc9d121'
        trail(g,route(M,col-1,a),route(M,col,b),vertical,r,color,Math.max(1.6,r*.063))
      }
    }
    for(let i=s.path.length;i<3;i++)for(let lane=0;lane<2;lane++){
      const [x,y]=M.stages[i][lane],now=i===s.path.length
      const need=now?Tide.option(s,lane).short:0
      if(now){
        glow(g,x,y,r*1.34,.34)
        g.beginPath();g.arc(x,y,r*(1+.018*Math.sin(t*2.1+lane)),0,TAU)
        g.lineWidth=Math.max(2,r*.051);g.strokeStyle=need?'#ef8766':'#fff0c5'
        g.stroke()
      }
      g.save();g.globalAlpha=now?1:.79
      sprite(g,im,'cluster',x,y-r*.03,r*(now?1.54:1.34),.024*Math.cos(t*1.7+i))
      g.restore()
    }
    const n=s.path.length
    const b=route(M,n-1,s.path[n-1])
    const a=n?route(M,n-2,s.path[n-2]):M.launch
    const [px,py]=curve(a,b,progress,vertical)
    const adjust=vertical?2.13:n?2.33:3.52
    vessel(g,im,px,py,r*adjust,t,Math.sign(b[1]-a[1])*Math.sin(pi*progress))
    return M
  }
  globalThis.Ocean={layout,backdrop,sprite,vessel,dive,glow}
})()

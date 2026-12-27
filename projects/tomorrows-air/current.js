(() => {
  'use strict'
  const need=25, tanks=6, loan=3, exchange=3
  // Each pair [air, sunstones] describes the upper or lower route at a fork.
  const dives=[
    {name:'Kelp Hollow',forks:[[[3,5],[1,1]],[[1,1],[3,4]],[[3,5],[1,1]]]},
    {name:'Sunken Arch',forks:[[[1,2],[3,5]],[[2,4],[1,1]],[[1,1],[4,7]]]},
    {name:'Lantern Trench',forks:[[[3,6],[1,1]],[[1,2],[4,8]],[[3,5],[1,1]]]}
  ]
  const fresh=()=>({day:0,air:tanks,stones:0,path:[],borrowed:false,records:[]})
  const docked=s=>s.path.length===dives[s.day].forks.length
  const last=s=>s.day===dives.length-1
  const mayBorrow=s=>!last(s)&&!docked(s)&&!s.borrowed
  const borrow=s=>mayBorrow(s)?{...s,air:s.air+loan,borrowed:true}:s
  function option(s,lane){
    if(docked(s)||![0,1].includes(lane))return null
    const forks=dives[s.day].forks
    const [cost,prize]=forks[s.path.length][lane]
    const reserve=forks.slice(s.path.length+1).reduce((a,choices)=>a+Math.min(...choices.map(c=>c[0])),0)
    return {cost,prize,reserve,short:Math.max(0,cost+reserve-s.air)}
  }
  function sail(s,lane){
    const fork=option(s,lane)
    if(!fork||fork.short)return s
    return {...s,air:s.air-fork.cost,stones:s.stones+fork.prize,path:[...s.path,lane]}
  }
  function settle(s,trade=false){
    if(!docked(s)||last(s)||trade&&(!s.borrowed||s.stones<exchange))return s
    const air=s.borrowed&&!trade?tanks-loan:tanks
    const stones=s.stones-(trade?exchange:0)
    const report={path:s.path,banked:stones,borrowed:s.borrowed,trade,air}
    return {day:s.day+1,air,stones,path:[],borrowed:false,records:[...s.records,report]}
  }
  function ending(s) {
    if(!docked(s)||!last(s))return null
    return s.stones===34?'A perfect beacon':s.stones>=need?'The beacon shines':'A lantern at dusk'
  }
  globalThis.Tide={dives,need,tanks,loan,exchange,fresh,docked,last,mayBorrow,borrow,option,sail,settle,ending}
})()

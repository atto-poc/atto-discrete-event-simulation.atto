// Independent bounded reference; not a compiled guest or runtime refinement proof.
function simulation(){
  // Three events; insertion order breaks ties. Independent permutation oracle.
  const timestamps=[0,1,2,3];let cases=0,steps=0,mutants=0;
  const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  function execute(times,mutant){
    const pending=[0,1,2],order=[];let clock=0;
    while(pending.length){
      let selected=0;
      for(let i=1;i<pending.length;i++)if(mutant?times[pending[i]]<=times[pending[selected]]:times[pending[i]]<times[pending[selected]])selected=i;
      const id=pending.splice(selected,1)[0];
      if(times[id]<clock)throw Error("time regression");clock=times[id];order.push(id);
    }return order;
  }
  for(const a of timestamps)for(const b of timestamps)for(const c of timestamps){
    const times=[a,b,c],expected=permutations.filter(p=>p.every((id,i)=>i===0||times[p[i-1]]<times[id]||times[p[i-1]]===times[id]&&p[i-1]<id));
    if(expected.length!==1||JSON.stringify(execute(times,false))!==JSON.stringify(expected[0]))throw Error("stable order");
    if(JSON.stringify(execute(times,true))!==JSON.stringify(expected[0]))mutants++;
    cases++;steps+=3;
  }
  // Exact piecewise constant dynamics with tick-aligned mode switch.
  let trajectories=0;for(let switchAt=0;switchAt<=4;switchAt++)for(let end=switchAt;end<=6;end++)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
    let x=0;for(let t=0;t<end;t++)x+=t<switchAt?a:b;
    if(x!==a*switchAt+b*(end-switchAt))throw Error("trajectory");trajectories++;
  }
  if(cases!==64||mutants!==40||trajectories!==625)throw Error("coverage");return {cases,steps,mutants,trajectories};
}
console.log(JSON.stringify(simulation()));

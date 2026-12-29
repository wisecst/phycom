// Shared pin and route data for the DC/servo lessons; common/circuit.js draws the circuit.
(()=>{
const servo=document.body.dataset.motor==='servo';
const route=(x,y)=>({via:[{x,y:'start'},{x,y},{x:'end',y}]});
window.lessonCircuitConfig={
 layout:{mode:'separated',labelPlacement:'on-wire',labelDirection:'auto',labelGap:6},
 board:{widthRatio:.52,heightRatio:.68,pins:[{name:'D3',x:.79468,y:.06550},{name:'5V',x:.55263,y:.91500},{name:'GND2',x:.62169,y:.91500}]},
 module:{widthRatio:servo?.34:.44,heightRatio:.66,maxWidth:Infinity,pins:(servo?[['S',.902,.490],['V',.902,.548],['G',.902,.606]]:[['S',.941,.475],['V',.941,.544],['G',.941,.614]]).map(([name,x,y])=>({name,x,y}))},
 connections:[
  {from:'V',to:'5V',route:route(servo?.391:.49,servo?.86:.85),label:{position:.65}},
  {from:'G',to:'GND2',color:servo?'#795548':'#222222',route:route(servo?.377:.476,servo?.94:.928),label:{position:.65}},
  {from:'S',to:'D3',color:'#d4ae00',route:route(servo?.405:.504,.081),label:{position:.65}}
 ]
};
})();

// Buzzer pin coordinates and connection order; rendering is shared.
window.lessonCircuitConfig={
 layout:{mode:'separated',labelPlacement:'on-wire',labelDirection:'auto',labelGap:6},
 board:{pins:[{name:"D3",x:.79468,y:.06550},{name:"5V",x:.55263,y:.91500},{name:"GND2",x:.62169,y:.91500}]},
 module:{pins:[{name:"IN",x:.947,y:.294},{name:"VCC",x:.950,y:.402},{name:"GND",x:.953,y:.511}]},
 connections:[
  {from:"VCC",to:"5V",route:{via:[{x:"exit",y:"start"},{x:"exit",y:.842},{x:"end",y:.842}]},label:{position:.65}},
  {from:"GND",to:"GND2",route:{via:[{x:"exit",y:"start"},{x:"exit",y:.925},{x:"end",y:.925}]},label:{position:.65}},
  {from:"IN",to:"D3"}
 ]
};

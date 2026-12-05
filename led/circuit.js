// Existing LED terminals and connection order, using on-wire labels from the common renderer.
window.lessonCircuitConfig={
 layout:{mode:'separated',labelPlacement:'on-wire',labelDirection:'auto',labelGap:6},
 board:{pins:[{name:'D3',x:.79468,y:.06550},{name:'5V',x:.55263,y:.91500},{name:'GND2',x:.62169,y:.91500}]},
 module:{pins:[{name:'IN',x:.77279,y:.39963},{name:'VCC',x:.77538,y:.51097},{name:'GND',x:.77675,y:.62098}]},
 connections:[
  {from:'VCC',to:'5V',route:{via:[{x:'exit',y:'start'},{x:'exit',y:.886},{x:'end',y:.886}]},label:{position:.55}},
  {from:'GND',to:'GND2',route:{via:[{x:'exit',y:'start'},{x:'exit',y:.946},{x:'end',y:.946}]},label:{position:.7}},
  {from:'IN',to:'D3'}
 ]
};

/* Project lesson data helpers only; construction, reuse and animation belong to EntryEngine. */
(()=>{'use strict';const E=EntryEngine,t=text=>({text}),s=(id,value,kind=typeof value==='number'?'number':'dropdown')=>({slot:{id,value:{kind,value}}}),v=(id,block)=>({slot:{id,value:{kind:'block',block}}}),b=(id,category,parts,type='command',branches)=>({id,category,parts,type,...(branches?{branches}:{})});
const variable=(id,name)=>b(id,'data',[s('name',name),t('값')],'reporter');
const analog=id=>b(id,'hardware',[t('아날로그'),s('pin','A0'),t('센서값')],'reporter');
const distance=id=>b(id,'hardware',[t('울트라소닉 Trig'),s('trig','3'),t('Echo'),s('echo','2'),t('센서값')],'reporter');
const map=(id,max)=>b(id,'hardware',[t('아날로그'),s('pin','A0'),t('번 센서값의 범위를'),s('inMin',0),t('~'),s('inMax',1023),t('에서'),s('outMin',0),t('~'),s('outMax',max),t('로 바꾼 값')],'reporter');
const tone=(id,pin,note,seconds)=>b(id,'hardware',[t('디지털'),s('pin',String(pin)),t('번 핀의 피에조 부저를'),s('octave','4'),t('옥타브'),s('note',note),t('음으로'),s('seconds',seconds),t('초 연주하기')]);
const servo=(id,value)=>b(id,'hardware',[t('디지털'),s('pin','3'),t('번 핀에 연결된 서보모터를'),...(typeof value==='object'?[v('angle',value)]:[s('angle',value)]),t('도로 회전하기')]);
function builder(){const states=E.startStates(),scripts=E.clone(states.at(-1).scripts);let inLoop=false;const branch=()=>inLoop?scripts[0].blocks.find(n=>n.id==='repeat').branches[0]:scripts[0].blocks;
 const save=(current,extra={})=>states.push({scripts:E.clone(scripts),current,...extra});
 return{states,scripts,save,add(node){branch().push(node);save(node.id);return node},loop(){const node=b('repeat','flow',[t('계속 반복하기')],'c',[[]]);branch().push(node);save(node.id);inLoop=true;return node},reuse(source,parent,slot){scripts.push({id:'reuse-source',blocks:[source]});save(source.id,{guide:'기존 코드에서 재사용할 전체 수식 블록을 살펴보세요.'});const copied=E.CodeReuse.clone(E.CodeReuse.capture(scripts,source.id,'project'),null,'project-copy'),copy=copied[0].blocks[0];save(source.id,{progression:'exact',reuse:{demonstrate:true,object:'project',source:source.id,template:copied,target:{block:parent.id,slot}},guide:'같은 오브젝트의 수식을 복제하여 새 코드의 입력칸에 결합합니다.'});const next=E.CodeReuse.insert(scripts,copied,{block:parent.id,slot});scripts.splice(0,scripts.length,...next);save(copy.id,{progression:'exact'});return copy},removeSource(){const i=scripts.findIndex(s=>s.id==='reuse-source');if(i>=0)scripts.splice(i,1)},finish(current){this.removeSource();const loop=scripts[0].blocks.find(n=>n.id==='repeat');loop.run='project';save(current,{result:'project',progression:'exact'});return states}};
}
function moduleChecks(modules,guide){const states=E.startStates(),scripts=E.clone(states.at(-1).scripts);for(const [i,module] of modules.entries()){let script=scripts[0];if(i){const blocks=E.startBlocks();E.walk([{id:'check-'+i,blocks}],node=>{node.id='check-'+i+'-'+node.id;delete node.run});script={id:'check-'+i,blocks};scripts.push(script);states.push({scripts:E.clone(scripts),current:blocks[0].id})}for(const block of module.blocks){script.blocks.push(block);states.push({scripts:E.clone(scripts),current:block.id})}const end=module.blocks.at(-1),key='moduleChecks-'+(i+1);end.run=key;states.push({scripts:E.clone(scripts),current:end.id,result:key,progression:'exact',guide:i===modules.length-1?guide:'연결 확인 결과를 확인한 뒤 팝업을 닫으세요.'})}return states}

const standardCheckViews={
 'dial-input':{kind:'angle',mode:'inputCheck',title:'가변저항 입력 확인'},
 'servo-output':{kind:'angle',mode:'outputCheck',title:'서보모터 회전 확인'},
 'sonar-input':{kind:'alarm',mode:'inputCheck',title:'초음파 센서 거리 확인'},
 'buzzer-output':{kind:'alarm',mode:'outputCheck',title:'수동버저 소리 확인'}
};
function basicCheckMeta(name){const {title}=standardCheckViews[name];return{mode:name,title};}
function basicCheckView(name){return standardCheckViews[name]??null;}
function basicCheckBlocks(name,{prefix='',trig='3',echo='2'}={}){
 const id=value=>prefix+value;
 if(name==='dial-input'||name==='sonar-input'){
  const input=name==='dial-input'?analog(id('check-a0')):distance(id('check-distance'));
  if(name==='sonar-input'){
   input.parts.find(p=>p.slot?.id==='trig').slot.value.value=String(trig);
   input.parts.find(p=>p.slot?.id==='echo').slot.value.value=String(echo);
  }
  return [b(id('input-loop'),'flow',[t('계속 반복하기')],'c',[[b(id('input-check'),'looks',[v('message',input),t('을(를) 말하기')]),b(id('check-wait'),'flow',[s('seconds',.1),t('초 기다리기')])]])];
 }
 if(name==='servo-output')return [90,180,90,0].flatMap((angle,i)=>[servo(id('output-'+i),angle),...(i<3?[b(id('output-wait-'+i),'flow',[s('seconds',.5),t('초 기다리기')])]:[])]);
 if(name==='buzzer-output')return ['도','미','솔'].map((note,i)=>tone(id('check-tone-'+i),11,note,.5));
 throw new Error('Unknown basic check '+name);
}
window.ProjectBlockData={moduleChecks,basicCheckMeta,basicCheckView,basicCheckBlocks,t,s,v,b,variable,analog,distance,map,tone,servo,builder};
})();

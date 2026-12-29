/* Local educational similarity classifier. No external service or storage. */
const labels=['선플','악플'];
const initial=[
 ['잘했어요','대단해요','추천합니다','잘 보고 갑니다','감동이에요','재밌었어요','재미있었어요','꿀잼이에요','멋져요','훌륭해요','맛나요','정말 멋있어요','예쁘다','예쁨','천사 같아요','즐거워요','감사합니다','좋아요','구독합니다','굿입니다','짱이에요','대박이에요','즐감했어요','맛있어요','또 올게요'],
 ['짜증나','장난하니','꺼져','너랑 말하기 싫어','못생겼어','잘난 척하지 마','넌 아무것도 못해','꼴 보기 싫어','못한다며 놀리기','넌 별로야','넌 하지 마','에이 정말 싫어','웃기고 있네','너만 빼고 놀자','재수 없어','비웃기만 하네','아무도 널 좋아하지 않아','이게 뭐야','그만 좀 해','너 때문에 짜증나','널 무시할 거야','같이 안 놀 거야','넌 필요 없어']
];
function splitRows(text){return [...new Set(text.split(/[\n,]+/).map(s=>s.trim()).filter(Boolean))]}
function features(text){
 const chars=[...text.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]/gu,'')];
 const v=new Map();for(let n=1;n<=3;n++){for(let i=0;i+n<=chars.length;i++){const k=chars.slice(i,i+n).join('');v.set(k,(v.get(k)||0)+n*n)}}
 return v
}
function similarity(a,b){let xy=0,xx=0,yy=0;for(const [k,v] of a){xx+=v*v;xy+=v*(b.get(k)||0)}for(const v of b.values())yy+=v*v;return xx&&yy?xy/Math.sqrt(xx*yy):0}
function train(rows){
 if(rows.some(r=>r.length<5))throw Error('클래스별로 서로 다른 예시를 5개 이상 입력하세요.');
 const used=new Set();for(const row of rows){for(const text of row){if(used.has(text))throw Error('같은 문장이 여러 클래스에 있습니다. 분류 기준을 다시 확인하세요.');used.add(text)}}
 return rows.map(r=>r.map(text=>({text,vector:features(text)})))
}
function classify(model,text){
 const v=features(text);const matches=model.map(r=>r.map(x=>({text:x.text,s:similarity(v,x.vector)})).sort((a,b)=>b.s-a.s));
 const scores=matches.map(r=>r[0]?.s||0);const order=scores.map((score,i)=>({score,i})).sort((a,b)=>b.score-a.score);const winner=order[0].i;
 return {label:scores[winner]<.10||Math.abs(order[0].score-(order[1]?.score||0))<.035?'판단 보류':(labels[winner]||'클래스 '+(winner+1)),scores,matches:matches.map(r=>r[0]),winner}
}
if(typeof module==='object')module.exports={initial,splitRows,features,train,classify,similarity};

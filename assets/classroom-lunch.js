(function(root){'use strict';
  function clean(text){return String(text||'').replace(/^\s*오늘의\s*식단\s*\(\s*\d{1,2}\s*\/\s*\d{1,2}\s*\)[ \t]*(?:\r?\n|$)/,'').trim();}
  function lines(text){return clean(text).split(/\r?\n/).map(line=>line.replace(/^\s*[-•]\s*/, '').trim()).filter(Boolean);}
  // 12-11: '런천미트슬라이스/애호박부침'처럼 '/'로 붙은 반찬은 같은 칸 안에서 한 줄씩 보여요.
  function parts(line){return String(line||'').split(/\s*\/\s*/).map(part=>part.trim()).filter(Boolean);}
  // 긴 반찬 이름은 글자 중간이 아니라 '메추리알새우볼|조림', '꽃게|된장국'처럼 요리 이름 앞에서만 줄이 바뀌어요(보이지 않는 줄바꿈 자리).
  const DISH=/^(.{2,}?)(된장국|미역국|볶음밥|비빔밥|덮밥|떡볶이|조림|무침|볶음|구이|튀김|부침|김치|샐러드|나물|강정|찌개|스틱|주스|요거트|케이크|카레|국|탕|찜|전)$/;
  // 요리 이름이 안 보이는 긴 낱말(7자 이상, 예: 런천미트슬라이스)은 가운데에서만 줄이 바뀔 수 있어요.
  const half=word=>word.length>=7?word.slice(0,Math.ceil(word.length/2))+'\u200B'+word.slice(Math.ceil(word.length/2)):word;
  function soft(text){return String(text||'').split(' ').map(word=>{const m=word.length>=4&&word.match(DISH);return m?half(m[1])+'\u200B'+m[2]:half(word);}).join(' ');}
  function tray(items){
    const remaining=items.map((text,index)=>({text,index})),wells=[{id:'a',kind:'side',icon:'🥬',items:[]},{id:'b',kind:'side',icon:'🥕',items:[]},{id:'c',kind:'side',icon:'🍓',items:[]},{id:'d',kind:'rice',icon:'🍚',items:[]},{id:'e',kind:'soup',icon:'🥣',items:[]}];
    const take=(well,predicate,fallback)=>{let index=remaining.findIndex(row=>predicate(row.text));if(index<0&&fallback)index=0;if(index>=0){const row=remaining.splice(index,1)[0];well.items.push(row.text);}};
    take(wells[3],text=>/(밥|죽|리조또|비빔면|볶음면|국수|파스타)/.test(text),false);
    take(wells[4],text=>/(국|탕|찌개|전골|수프|스프)/.test(text),false);
    for(const well of wells.slice(0,3))take(well,()=>true,false);
    for(const row of remaining){const score=well=>(well.items.reduce((n,text)=>n+text.length+4,0))/(well.kind==='side'?1:1.8);let target=wells[0];for(const well of wells)if(score(well)<score(target))target=well;target.items.push(row.text);}
    return wells;
  }
  function fitTray(element,baseFont){
    const maximum=Math.max(14,Math.min(24,Math.round(baseFont)));let result;
    const wells=Array.from(element.querySelectorAll('[data-lunch-well]')),over=well=>well.scrollHeight>well.clientHeight+1||well.scrollWidth>well.clientWidth+1;
    const set=(size,icons)=>{element.style.fontSize=size+'px';element.style.setProperty('--tray-icons',icons?'flex':'none');element.style.setProperty('--tray-icon-size',(size>=18?20:16)+'px');};
    for(const well of wells)well.style.fontSize='';
    for(let size=maximum;size>=14;size--)for(const icons of [true,false]){
      set(size,icons);
      const fits=element.scrollHeight<=element.clientHeight+1&&element.scrollWidth<=element.clientWidth+1&&wells.every(well=>!over(well));
      result={fontSize:size,columns:5,icons,fits};if(fits){element.dataset.trayFit='fit';return result;}
    }
    // 12-11: 한 칸 때문에 급식판 전체 글씨가 작아지지 않게, 칸마다 들어가는 가장 큰 크기를 재요.
    // 가장 빽빽한 한 칸만 따로 작게, 나머지 칸은 같은 크기로 맞춰요.
    const best=new Map();
    for(let size=maximum;size>=11;size--){set(size,false);for(const well of wells)if(!best.has(well)&&!over(well))best.set(well,size);}
    const sizes=wells.map(well=>best.get(well)||11),worst=sizes.indexOf(Math.min(...sizes));
    // 칸끼리 글씨 크기 차이는 4px까지만 둬요(너무 달라 보이지 않게).
    const shared=Math.max(11,Math.min(sizes[worst]+4,...sizes.filter((_,i)=>i!==worst)));
    set(shared,false);if(sizes[worst]<shared)wells[worst].style.fontSize=sizes[worst]+'px';
    const fits=wells.every(well=>!over(well));element.dataset.trayFit=fits?'fit':'overflow';
    return {fontSize:shared,columns:5,icons:false,fits};
  }
  // Measure actual wrapping after fonts load. Try columns before making classroom text smaller.
  function fit(element,baseFont=20){
    if(!element||element.clientHeight<1||element.clientWidth<1)return null;
    if(element.classList?.contains('pk-lunch-tray'))return fitTray(element,baseFont);
    const maximum=Math.max(16,Math.min(28,Math.round(baseFont))),columns=element.clientWidth>=200&&element.children.length>3?[1,2]:[1];
    let result;
    for(let size=maximum;size>=11;size--){
      for(const count of columns){
        element.style.fontSize=size+'px';element.style.gridTemplateColumns=`repeat(${count},minmax(0,1fr))`;
        element.style.rowGap=(size>=16?7:4)+'px';element.style.lineHeight=size>=16?'1.45':'1.3';
        result={fontSize:size,columns:count,fits:element.scrollHeight<=element.clientHeight+1&&element.scrollWidth<=element.clientWidth+1};
        if(result.fits){element.dataset.columns=String(count);return result;}
      }
    }
    element.dataset.columns=String(result.columns);return result;
  }
  root.PicklingLunchLayout={clean,lines,parts,soft,fit,tray};
  if(typeof module!=='undefined')module.exports=root.PicklingLunchLayout;
})(typeof window==='undefined'?globalThis:window);

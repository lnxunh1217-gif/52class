(function(root){'use strict';
 const MAX=12;
 function normalize(value){
  if(!Array.isArray(value)||!value.length)return Array.from({length:6},()=>({name:'',leader:''}));
  return value.slice(0,MAX).map(row=>({name:typeof row?.name==='string'?row.name.slice(0,30):'',leader:typeof row?.leader==='string'?row.leader.slice(0,30):''}));
 }
 const api={normalize,MAX};root.PicklingClassroomGroups=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);

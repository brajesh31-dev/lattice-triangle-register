export const initial=[[0,0],[4,0],[0,4]];
export const presets=[initial,[[0,0],[1,0],[0,1]],[[1,1],[5,1],[3,4]],
 [[0,4],[4,0],[0,0]],[[0,0],[5,0],[0,5]]];
const validPoint=p=>Array.isArray(p)&&p.length===2&&[0,1].every(i=>
 Number.isInteger(p[i])&&p[i]>=0&&p[i]<=5);
const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
export function valid(s){
 return Array.isArray(s)&&s.length===3&&[0,1,2].every(i=>validPoint(s[i]))&&
  cross(s[0],s[1],s[2])!==0;
}
const gcd=(a,b)=>b?gcd(b,a%b):a;
export function inspect(s){
 if(!valid(s))return null;
 const area2=Math.abs(cross(s[0],s[1],s[2])),points=[];
 let interior=0,boundary=0;
 for(let y=0;y<=5;y++)for(let x=0;x<=5;x++){
  const p=[x,y],v=s.map((a,i)=>cross(a,s[(i+1)%3],p));
  const inside=v.every(t=>t>=0)||v.every(t=>t<=0);
  const kind=!inside?"outside":v.includes(0)?"boundary":"interior";
  if(kind==="interior")interior++;
  if(kind==="boundary")boundary++;
  points.push({x,y,kind});
 }
 const edgeCounts=s.map((a,i)=>{
  const b=s[(i+1)%3];return gcd(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));
 });
 return {area2,interior,boundary,points,edgeCounts,pick2:2*interior+boundary-2};
}
export const formatArea=a=>a%2?Math.floor(a/2)+".5":String(a/2);
export const project=(x,y)=>[20+32*x,180-32*y];
const clone=s=>s.map(p=>[...p]);
export const equal=(a,b)=>valid(a)&&valid(b)&&a.every((p,i)=>p.every((v,j)=>v===b[i][j]));
export function commit(applied,draft,history){
 if(!valid(draft)||equal(applied,draft))return {applied,history};
 return {applied:clone(draft),history:[...history,clone(applied)].slice(-32)};
}
export function undo(applied,history){
 if(!history.length)return {applied,history};
 return {applied:clone(history.at(-1)),history:history.slice(0,-1)};
}

import {initial,presets,valid,inspect,project,formatArea,commit,undo,equal} from "./model.mjs";
const $=id=>document.getElementById(id);
const clone=s=>s.map(p=>[...p]);
let applied=clone(initial),draft=clone(initial),history=[];
const text=(id,s)=>{$(id).textContent=s};
const ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
 const el=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
}
function draw(id,r,s){
 const svg=$(id);svg.replaceChildren();
 for(let i=0;i<=5;i++){
  const [x,y]=project(i,i);
  svg.append(node("line",{x1:x,x2:x,y1:20,y2:180,class:"grid"}));
  svg.append(node("line",{x1:20,x2:180,y1:y,y2:y,class:"grid"}));
 }
 if(!r)return;
 const points=s.map(p=>project(...p).join(",")).join(" ");
 svg.append(node("polygon",{points,class:"triangle"}));
 for(const p of r.points){
  const [cx,cy]=project(p.x,p.y),attrs={"data-x":p.x,"data-y":p.y,class:p.kind};
  if(p.kind==="boundary")svg.append(node("rect",{...attrs,x:cx-4,y:cy-4,width:8,height:8}));
  else svg.append(node("circle",{...attrs,cx,cy,r:p.kind==="interior"?4:2}));
 }
}
const receipt=r=>"area "+formatArea(r.area2)+" · interior "+r.interior+
 " · boundary "+r.boundary+" · Pick "+formatArea(r.pick2);
function table(r){
 $("rows").replaceChildren();
 const list=kind=>r.points.filter(p=>p.kind===kind).map(p=>"("+p.x+","+p.y+")").join(" ")||"None";
 for(const [name,value] of [["Interior",list("interior")],["Boundary",list("boundary")],
  ["Edge gcd counts",r.edgeCounts.join(", ")]]){
  const tr=document.createElement("tr"),th=document.createElement("th");
  th.scope="row";th.textContent=name;
  const td=document.createElement("td");td.textContent=value;tr.append(th,td);$("rows").append(tr);
 }
}
function sync(){draft.forEach((p,i)=>p.forEach((v,j)=>$("v-"+i+"-"+j).value=String(v)));}
function refresh(message){
 const a=inspect(applied),d=inspect(draft);draw("graph",a,applied);draw("draft-graph",d,draft);
 table(a);text("applied-receipt",receipt(a));
 if(d){
  text("draft-receipt",receipt(d));$("apply").disabled=equal(applied,draft);text("status",message);
 }else{
  text("draft-receipt","Invalid draft");$("apply").disabled=true;
  text("status","Use integer coordinates 0–5 and noncollinear vertices");
 }
 $("undo").disabled=!history.length;text("history",history.length);
}
for(let i=0;i<3;i++){
 const row=document.createElement("div");row.className="coordinates";
 for(let j=0;j<2;j++){
  const box=document.createElement("div"),label=document.createElement("label");
  const el=document.createElement("input");el.id="v-"+i+"-"+j;el.type="number";
  el.min="0";el.max="5";el.step="1";label.htmlFor=el.id;
  label.textContent=["A","B","C"][i]+" "+["x","y"][j];
  el.addEventListener("input",()=>{
   draft[i][j]=el.value===""?NaN:Number(el.value);refresh("Vertex changed");
  });
  box.append(label,el);row.append(box);
 }
 $("vertices").append(row);
}
const labels=["Right triangle","Half unit","Offset triangle","Reverse order","Large triangle"];
presets.forEach((s,i)=>{
 const b=document.createElement("button");b.id="preset-"+i;b.textContent=labels[i];
 b.addEventListener("click",()=>{draft=clone(s);sync();refresh("Preset drafted");});
 $("presets").append(b);
});
$("apply").addEventListener("click",()=>{
 ({applied,history}=commit(applied,draft,history));refresh("Applied");
});
$("undo").addEventListener("click",()=>{
 ({applied,history}=undo(applied,history));draft=clone(applied);sync();refresh("Undone");
});
$("reset").addEventListener("click",()=>{
 applied=clone(initial);draft=clone(initial);history=[];sync();refresh("Reset");
});
sync();refresh("Ready");

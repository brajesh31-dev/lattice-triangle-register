import assert from "node:assert/strict";
import test from "node:test";
import {initial,valid,inspect,project,commit,undo,formatArea} from "../site/model.mjs";
const area=(a,b,c)=>Math.abs(a[0]*b[1]+b[0]*c[1]+c[0]*a[1]-
 a[1]*b[0]-b[1]*c[0]-c[1]*a[0]);
test("all 46656 vertex triples via independent area partition",()=>{
 const grid=Array.from({length:36},(_,i)=>[i%6,Math.floor(i/6)]);
 for(const a of grid)for(const b of grid)for(const c of grid){
  const s=[a,b,c],whole=area(a,b,c),r=inspect(s);
  assert.equal(valid(s),whole>0);
  if(!whole){assert.equal(r,null);continue;}
  assert.equal(r.area2,whole);
  let interior=0,boundary=0;
  for(let i=0;i<grid.length;i++){
   const p=grid[i],parts=[area(a,b,p),area(b,c,p),area(c,a,p)];
   const kind=parts.reduce((x,y)=>x+y,0)!==whole?"outside":
    parts.includes(0)?"boundary":"interior";
   assert.deepEqual(r.points[i],{x:p[0],y:p[1],kind});
   if(kind==="interior")interior++;if(kind==="boundary")boundary++;
  }
  assert.equal(r.interior,interior);assert.equal(r.boundary,boundary);
  assert.equal(r.edgeCounts.reduce((x,y)=>x+y,0),boundary);
  assert.equal(r.pick2,whole);
 }
});
test("exact geometry, degenerate and invalid",()=>{
 const a=inspect(initial);
 assert.equal(a.area2,16);assert.equal(a.interior,3);assert.equal(a.boundary,12);
 assert.deepEqual(a.edgeCounts,[4,4,4]);
 assert.equal(formatArea(25),"12.5");assert.equal(formatArea(16),"8");
 assert.deepEqual(project(0,0),[20,180]);assert.deepEqual(project(5,5),[180,20]);
 assert.equal(inspect([[0,0],[1,0],[0,1]]).area2,1);
 for(const s of [null,[],Array(3),[[0,0],[1,1],[2,2]],[[0,0],[0,0],[1,1]],
  [[0,0],[6,0],[0,1]],[[0,0],[1,0],[0,.5]],[[0,0],[1,0],Array(2)]]){
  assert.equal(valid(s),false);assert.equal(inspect(s),null);
 }
});
test("snapshot transactions",()=>{
 let applied=initial,history=[];
 const d=[[0,0],[1,0],[0,1]];
 ({applied,history}=commit(applied,d,history));assert.deepEqual(applied,d);
 d[1][0]=2;assert.equal(applied[1][0],1);
 ({applied,history}=commit(applied,[[0,0],[1,1],[2,2]],history));assert.equal(history.length,1);
 ({applied,history}=undo(applied,history));assert.deepEqual(applied,initial);
 for(let i=0;i<40;i++)({applied,history}=commit(applied,[[0,0],[1+i%2,0],[0,1]],history));
 assert.equal(history.length,32);
});

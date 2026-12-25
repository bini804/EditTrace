'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {align,tokens}=require('./engine.js');
test('all three error categories',()=>{
  const r=align('a b c d e f','a c x e y f');
  assert.deepEqual(r.counts,{hit:4,sub:1,del:1,ins:1});
  assert.equal(r.wer,.5);
});
test('empty transcript scores all deletions',()=>assert.equal(align('one two','').wer,1));
test('insertions can exceed 100 percent',()=>assert.equal(align('a','a b c').wer,2));
test('unicode, case and punctuation settings',()=>{
  assert.equal(align('HELLO, دنیا!','hello دنیا').wer,0);
  assert.equal(align('A','a',false).edits,1);
  assert.equal(align('word.','word',true,false).edits,1);
});
test('empty references and overlong sequences are rejected',()=>{
  assert.throws(()=>align('','yes'));
  assert.throws(()=>tokens('a '.repeat(401)));
});
test('repeat tokens break ties deterministically',()=>assert.equal(align('a a','a').pairs[0].kind,'del'));
test('exhaustive binary sequences up to length four agree with recursive search',()=>{
  function dist(x,y) {
    if(!x.length||!y.length) return x.length+y.length;
    return Math.min(Number(x[0]!==y[0])+dist(x.slice(1),y.slice(1)),1+dist(x.slice(1),y),1+dist(x,y.slice(1)));
  }
  const seq=Array.from({length:31},(_,i)=>(i+1).toString(2).slice(1));
  for(const x of seq.slice(1)) for(const y of seq){
    const r=align([...x].join(' '),[...y].join(' '));
    assert.equal(r.edits,dist(x,y));
    assert.equal(r.pairs.map(p=>p.ref).join(''),x);
    assert.equal(r.pairs.map(p=>p.hyp).join(''),y);
  }
});

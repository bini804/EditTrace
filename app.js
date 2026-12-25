'use strict';
const $ = id => document.getElementById(id);
const esc = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const percent = n => (100*n).toFixed(1)+'%';
let report;

function metrics(stats) {
  $('metrics').innerHTML = Object.entries(stats).map(([title,number]) =>
    '<div><small>'+esc(title)+'</small><strong>'+esc(number)+'</strong></div>').join('');
}
function run(action) {
  $('notice').textContent = '';
  try {
    report = action();
    $('save').disabled = false;
  } catch (error) {
    report = null;
    $('save').disabled = true;
    $('notice').textContent = error.message+' The last results remain on screen.';
  }
}
$('save').onclick = () => {
  if (!report) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  a.download = document.title+'.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),2000);
};

const labels={hit:'Match',sub:'Substitution',del:'Deletion',ins:'Insertion'};
let errorsOnly=false;
function selectPair(r,i) {
  const p=r.pairs[i];
  for(const button of $('alignment').children)
    button.setAttribute('aria-pressed',String(Number(button.dataset.i)===i));
  const box=$('explain');
  const words=v=>'“'+esc(v)+'”';
  const note={hit:'Both texts contain '+words(p.ref)+'.',
    sub:'The reference has '+words(p.ref)+'. The transcript has '+words(p.hyp)+'.',
    del:'The transcript omits '+words(p.ref)+'.',
    ins:'The transcript adds '+words(p.hyp)+'.'};
  box.innerHTML='<b>'+labels[p.kind]+' · Pair '+(i+1)+'</b><p>'+note[p.kind]+'</p><small>'+
    r.edits+' edits ÷ '+r.a.length+' reference words = '+percent(r.wer)+' WER</small>';
}
function displayPairs(r) {
  $('filter').textContent=errorsOnly?'All words':'Errors only';
  $('alignment').innerHTML=r.pairs.map((p,i)=>errorsOnly&&p.kind==='hit'?'':
    '<button class="'+p.kind+'" data-i="'+i+'" title="'+labels[p.kind]+'"><span>'+esc(p.ref||'—')+
    '</span><span>'+esc(p.hyp||'—')+'</span></button>').join('');
  const first=r.pairs.findIndex(p=>p.kind!=='hit');
  if (first<0&&errorsOnly) $('explain').textContent='No errors found.';
  else selectPair(r,Math.max(0,first));
}
function render() {
  run(()=>{
    const r=align($('reference').value,$('transcript').value,$('case').checked,$('punct').checked);
    metrics({'Word error rate':percent(r.wer),'Total edits':r.edits,'Reference words':r.a.length});
    const entries=Object.entries(r.counts);
    $('breakdown').innerHTML='<div id="strip">'+entries.map(([k,n])=>
      '<span class="'+k+'" style="flex:'+n+'"></span>').join('')+'</div><div id="legend">'+
      entries.map(([k,n])=>'<small class="'+k+'"><i></i>'+labels[k]+' · '+n+'</small>').join('')+'</div>';
    errorsOnly=false;
    displayPairs(r);
    const path=new Set(['0,0',...r.pairs.map(p=>p.row+','+p.col)]);
    $('matrix').innerHTML='<table><tr><th></th><th>∅</th>'+r.b.slice(0,20).map(w=>'<th>'+esc(w)+'</th>').join('')+
      '</tr>'+r.matrix.slice(0,21).map((row,i)=>'<tr><th>'+esc(r.a[i-1]||'∅')+'</th>'+
        row.slice(0,21).map((d,j)=>'<td class="'+(path.has(i+','+j)?'path':'')+'">'+d+'</td>').join('')+'</tr>').join('')+'</table>';
    $('filter').disabled=false;
    return r;
  });
  if(!report) $('filter').disabled=true;
}
$('alignment').onclick=e=>{
  const button=e.target.closest('button');
  if (button&&report) selectPair(report,Number(button.dataset.i));
};
$('filter').onclick=()=>{errorsOnly=!errorsOnly;displayPairs(report);};
$('go').onclick=$('case').onchange=$('punct').onchange=render;
for(const id of ['reference','transcript']) $(id).oninput=()=>{
  $('save').disabled=true;
  $('notice').textContent='Align again to refresh results.';
};
$('reset').onclick=()=>{
  $('reference').value='The new library opens on Friday at nine. Please bring your student card to borrow books.';
  $('transcript').value='The library opens on Monday at nine. Please bring your blue student card to borrow books.';
  $('case').checked=$('punct').checked=true;
  render();
};
$('reset').click();

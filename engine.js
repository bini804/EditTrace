'use strict';
function tokens(text,ignoreCase,ignorePunctuation) {
  let value = text.normalize('NFC');
  if (ignoreCase) value=value.toLowerCase();
  if (ignorePunctuation) value=value.replace(/\p{P}+/gu,' ');
  const words=value.trim().split(/\s+/).filter(Boolean);
  if (words.length>400) throw Error('Limit each text to 400 words.');
  return words;
}

// Unit-cost Levenshtein distance with a deterministic traceback.
// Prefer diagonal on ties, followed by deletion and insertion.
function align(reference,transcript,ignoreCase=true,ignorePunctuation=true) {
  const a=tokens(reference,ignoreCase,ignorePunctuation);
  const b=tokens(transcript,ignoreCase,ignorePunctuation);
  if (!a.length) throw Error('The reference must contain at least one word.');
  const matrix=Array.from({length:a.length+1},(_,i)=>
    Array.from({length:b.length+1},(_,j)=>i===0?j:i));
  for (let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++) {
    matrix[i][j]=Math.min(matrix[i-1][j-1]+Number(a[i-1]!==b[j-1]),
      matrix[i-1][j]+1,matrix[i][j-1]+1);
  }
  const counts={hit:0,sub:0,del:0,ins:0}, pairs=[];
  let i=a.length,j=b.length;
  while (i||j) {
    const row=i,col=j;
    let kind;
    if (i&&j&&matrix[i][j]===matrix[i-1][j-1]+Number(a[i-1]!==b[j-1])) {
      kind=a[i-1]===b[j-1]?'hit':'sub'; i--; j--;
    } else if (i&&matrix[i][j]===matrix[i-1][j]+1) {
      kind='del'; i--;
    } else {
      kind='ins'; j--;
    }
    counts[kind]++;
    pairs.push({row,col,kind,ref:row===i?null:a[i],hyp:col===j?null:b[j]});
  }
  const edits=matrix[a.length][b.length];
  return {a,b,counts,pairs:pairs.reverse(),edits,wer:edits/a.length,matrix,ignoreCase,ignorePunctuation};
}
if (typeof module!=='undefined') module.exports={align,tokens};

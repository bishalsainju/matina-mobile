import React from 'react';
export function Radio({label,checked,onChange}){
  return React.createElement('label',{style:{display:'inline-flex',alignItems:'center',gap:10,fontFamily:'var(--font-body)',cursor:'pointer'}},
    React.createElement('span',{
      onClick:()=>onChange&&onChange(),
      style:{width:20,height:20,borderRadius:'50%',border:checked?'6px solid var(--color-primary-500)':'1px solid var(--border-subtle)',background:'#fff',display:'inline-block',boxSizing:'border-box'}
    }),
    React.createElement('span',{style:{fontSize:'var(--text-sm)',color:'var(--text-body)'}},label)
  );
}

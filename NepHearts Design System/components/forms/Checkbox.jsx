import React from 'react';
export function Checkbox({label,checked,onChange}){
  return React.createElement('label',{style:{display:'inline-flex',alignItems:'center',gap:10,fontFamily:'var(--font-body)',cursor:'pointer'}},
    React.createElement('span',{
      onClick:()=>onChange&&onChange(!checked),
      style:{width:20,height:20,borderRadius:6,border:checked?'none':'1px solid var(--border-subtle)',background:checked?'var(--gradient-heart)':'#fff',display:'inline-flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:13}
    },checked?'✓':''),
    React.createElement('span',{style:{fontSize:'var(--text-sm)',color:'var(--text-body)'}},label)
  );
}

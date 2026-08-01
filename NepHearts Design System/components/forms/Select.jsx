import React from 'react';
export function Select({label,options=[],value,onChange}){
  return React.createElement('label',{style:{display:'flex',flexDirection:'column',gap:6,fontFamily:'var(--font-body)'}},
    label&&React.createElement('span',{style:{fontSize:'var(--text-sm)',fontWeight:600,color:'var(--text-heading)'}},label),
    React.createElement('select',{value,onChange,
      style:{fontFamily:'var(--font-body)',fontSize:'var(--text-base)',padding:'12px 16px',borderRadius:'var(--radius-md)',border:'1px solid var(--border-subtle)',background:'#fff',color:'var(--text-heading)'}
    },options.map(o=>React.createElement('option',{key:o,value:o},o)))
  );
}

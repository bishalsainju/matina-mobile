import React from 'react';
export function Input({label,placeholder,type='text',value,onChange,error}){
  return React.createElement('label',{style:{display:'flex',flexDirection:'column',gap:6,fontFamily:'var(--font-body)'}},
    label&&React.createElement('span',{style:{fontSize:'var(--text-sm)',fontWeight:600,color:'var(--text-heading)'}},label),
    React.createElement('input',{type,placeholder,value,onChange,
      style:{fontFamily:'var(--font-body)',fontSize:'var(--text-base)',padding:'12px 16px',borderRadius:'var(--radius-md)',border:`1px solid ${error?'var(--color-danger)':'var(--border-subtle)'}`,outline:'none',background:'#fff',color:'var(--text-heading)'}
    }),
    error&&React.createElement('span',{style:{fontSize:'var(--text-xs)',color:'var(--color-danger)'}},error)
  );
}

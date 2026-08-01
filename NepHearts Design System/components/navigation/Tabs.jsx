import React from 'react';
export function Tabs({tabs=[],active,onChange}){
  return React.createElement('div',{style:{display:'flex',gap:'var(--space-6)',borderBottom:'1px solid var(--border-subtle)',fontFamily:'var(--font-body)'}},
    tabs.map(t=>React.createElement('button',{
      key:t,onClick:()=>onChange&&onChange(t),
      style:{background:'none',border:'none',padding:'10px 2px',cursor:'pointer',fontSize:'var(--text-base)',fontWeight:600,color:active===t?'var(--color-primary-500)':'var(--text-muted)',borderBottom:active===t?'2px solid var(--color-primary-500)':'2px solid transparent'}
    },t))
  );
}

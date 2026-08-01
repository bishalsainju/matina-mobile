import React from 'react';
export function Tag({selected=false,children,onClick}){
  return React.createElement('button',{
    onClick,
    style:{fontFamily:'var(--font-body)',fontSize:'var(--text-sm)',fontWeight:500,padding:'8px 16px',borderRadius:'var(--radius-pill)',border:selected?'1px solid transparent':'1px solid var(--border-subtle)',background:selected?'var(--gradient-heart)':'#fff',color:selected?'#fff':'var(--text-body)',cursor:'pointer',transition:'all .15s ease'}
  },children);
}

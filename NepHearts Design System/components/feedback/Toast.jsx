import React from 'react';
export function Toast({tone='navy',children}){
  const tones={navy:'var(--color-navy-900)',success:'var(--color-success)',danger:'var(--color-danger)'};
  return React.createElement('div',{style:{display:'inline-flex',alignItems:'center',gap:10,background:tones[tone],color:'#fff',padding:'12px 18px',borderRadius:'var(--radius-md)',fontFamily:'var(--font-body)',fontSize:'var(--text-sm)',fontWeight:500,boxShadow:'var(--shadow-md)'}},children);
}

import React from 'react';
export function Badge({tone='primary',children}){
  const tones={primary:{background:'var(--color-primary-500)',color:'#fff'},success:{background:'var(--color-success)',color:'#fff'},navy:{background:'var(--color-navy-900)',color:'#fff'},mist:{background:'var(--color-mist-100)',color:'var(--text-body)'}};
  return React.createElement('span',{style:{display:'inline-flex',alignItems:'center',padding:'2px 10px',borderRadius:'var(--radius-pill)',fontSize:'var(--text-xs)',fontWeight:600,fontFamily:'var(--font-body)',...tones[tone]}},children);
}

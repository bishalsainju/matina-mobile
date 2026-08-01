import React from 'react';
export function Button({variant='primary',size='md',disabled=false,icon=null,children,onClick}){
  const sizes={sm:{padding:'8px 16px',fontSize:'var(--text-sm)'},md:{padding:'12px 22px',fontSize:'var(--text-base)'},lg:{padding:'16px 28px',fontSize:'var(--text-md)'}};
  const base={fontFamily:'var(--font-body)',fontWeight:600,borderRadius:'var(--radius-pill)',border:'none',cursor:disabled?'default':'pointer',display:'inline-flex',alignItems:'center',justifyContent:'center',gap:8,transition:'transform .15s ease, box-shadow .15s ease, background .15s ease',opacity:disabled?0.5:1,...sizes[size]};
  const variants={
    primary:{background:'var(--gradient-heart)',color:'#fff',boxShadow:'var(--shadow-glow)'},
    secondary:{background:'var(--color-navy-900)',color:'#fff',boxShadow:'var(--shadow-sm)'},
    ghost:{background:'transparent',color:'var(--color-primary-500)',boxShadow:'none'},
    outline:{background:'#fff',color:'var(--text-heading)',boxShadow:'none',border:'1px solid var(--border-subtle)'}
  };
  const style={...base,...variants[variant]};
  return React.createElement('button',{
    style,disabled,onClick,
    onMouseDown:e=>{if(!disabled)e.currentTarget.style.transform='scale(0.97)'},
    onMouseUp:e=>{e.currentTarget.style.transform='scale(1)'},
    onMouseLeave:e=>{e.currentTarget.style.transform='scale(1)'}
  },icon,children);
}

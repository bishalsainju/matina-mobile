import React from 'react';
export function IconButton({icon,variant='ghost',size=40,onClick,label}){
  const variants={
    ghost:{background:'var(--color-mist-100)',color:'var(--text-heading)'},
    primary:{background:'var(--gradient-heart)',color:'#fff',boxShadow:'var(--shadow-glow)'},
    inverse:{background:'rgba(255,255,255,0.18)',color:'#fff'}
  };
  return React.createElement('button',{
    'aria-label':label,onClick,
    style:{width:size,height:size,borderRadius:'50%',border:'none',display:'inline-flex',alignItems:'center',justifyContent:'center',cursor:'pointer',transition:'transform .15s ease',...variants[variant]},
    onMouseDown:e=>e.currentTarget.style.transform='scale(0.92)',
    onMouseUp:e=>e.currentTarget.style.transform='scale(1)',
    onMouseLeave:e=>e.currentTarget.style.transform='scale(1)'
  },icon);
}

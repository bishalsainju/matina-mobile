import React from 'react';
export function Switch({checked,onChange}){
  return React.createElement('span',{
    onClick:()=>onChange&&onChange(!checked),
    style:{width:44,height:26,borderRadius:'var(--radius-pill)',background:checked?'var(--gradient-heart)':'var(--color-mist-100)',border:checked?'none':'1px solid var(--border-subtle)',display:'inline-flex',alignItems:'center',padding:2,cursor:'pointer',transition:'background .15s ease',boxSizing:'border-box'}
  },React.createElement('span',{style:{width:20,height:20,borderRadius:'50%',background:'#fff',boxShadow:'var(--shadow-sm)',transform:checked?'translateX(18px)':'translateX(0)',transition:'transform .15s ease'}}));
}

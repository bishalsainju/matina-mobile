import React from 'react';
export function Dialog({open,title,children,onClose}){
  if(!open) return null;
  return React.createElement('div',{style:{position:'absolute',inset:0,background:'rgba(13,27,42,0.45)',backdropFilter:'blur(4px)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50}},
    React.createElement('div',{style:{background:'#fff',borderRadius:'var(--radius-xl)',padding:'var(--space-8)',maxWidth:340,width:'90%',boxShadow:'var(--shadow-lg)',fontFamily:'var(--font-body)',textAlign:'center'}},
      title&&React.createElement('h3',{style:{margin:'0 0 8px',fontSize:'var(--text-xl)',color:'var(--text-heading)'}},title),
      React.createElement('div',{style:{color:'var(--text-body)',fontSize:'var(--text-base)'}},children),
      React.createElement('button',{onClick:onClose,style:{marginTop:20,background:'var(--gradient-heart)',color:'#fff',border:'none',borderRadius:'var(--radius-pill)',padding:'10px 24px',fontWeight:600,cursor:'pointer'}},'Close')
    )
  );
}

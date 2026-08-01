import React from 'react';
export function Avatar({src,name='',size=48,online=false}){
  const initials=name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
  return React.createElement('div',{style:{position:'relative',width:size,height:size}},
    src?React.createElement('img',{src,style:{width:size,height:size,borderRadius:'50%',objectFit:'cover'}}):
    React.createElement('div',{style:{width:size,height:size,borderRadius:'50%',background:'var(--gradient-heart)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:600,fontFamily:'var(--font-body)',fontSize:size*0.36}},initials),
    online&&React.createElement('span',{style:{position:'absolute',bottom:0,right:0,width:size*0.28,height:size*0.28,borderRadius:'50%',background:'var(--color-success)',border:'2px solid #fff'}})
  );
}

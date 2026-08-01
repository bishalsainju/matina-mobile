function OnboardingScreen({onContinue}){
  return (
    <div style={{position:'relative',height:'100%',background:'linear-gradient(160deg,#FF7A59 0%,#FF4D6D 55%,#C22A48 100%)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'flex-end',padding:'0 28px 48px',boxSizing:'border-box',fontFamily:'var(--font-body)',overflow:'hidden'}}>
      <svg style={{position:'absolute',bottom:0,left:0,width:'100%',opacity:0.15}} viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M0,120 L0,80 L30,80 L30,40 L50,40 L50,70 L80,70 L80,20 L100,20 L100,60 L140,60 L140,90 L170,90 L170,30 L190,30 L190,80 L400,80 L400,120 Z" fill="#fff"/></svg>
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:14}}>
        <img src="../../assets/logo-mark.png" style={{width:88,height:88,filter:'drop-shadow(0 8px 24px rgba(0,0,0,0.25))'}}/>
        <div style={{fontSize:32,fontWeight:700,color:'#fff'}}>NepHearts</div>
        <div style={{fontSize:15,color:'rgba(255,255,255,0.9)',letterSpacing:0.5}}>— Where Nepali Hearts Meet —</div>
      </div>
      <div style={{width:'100%',display:'flex',flexDirection:'column',gap:12,position:'relative',zIndex:2}}>
        <button onClick={onContinue} style={{background:'#fff',color:'var(--color-primary-600)',border:'none',borderRadius:999,padding:'16px',fontSize:16,fontWeight:700,fontFamily:'var(--font-body)',cursor:'pointer'}}>Continue with phone</button>
        <button onClick={onContinue} style={{background:'rgba(255,255,255,0.18)',color:'#fff',border:'1px solid rgba(255,255,255,0.5)',borderRadius:999,padding:'16px',fontSize:16,fontWeight:600,fontFamily:'var(--font-body)',cursor:'pointer'}}>Continue with email</button>
        <div style={{textAlign:'center',fontSize:12,color:'rgba(255,255,255,0.75)',marginTop:4}}>By continuing you agree to our Terms & Privacy Policy</div>
      </div>
    </div>
  );
}
window.OnboardingScreen = OnboardingScreen;

const PROFILES = [
  {name:'Sujata', age:27, city:'Kathmandu · living in Sydney', tags:['Hiking','Photography','Dashain'], bio:'Software engineer who still calls home every Sunday.'},
  {name:'Bikash', age:30, city:'Pokhara · living in Toronto', tags:['Cooking','Football','Momo dates'], bio:'Looking for someone to explore the city and cook dal bhat with.'},
  {name:'Anisha', age:25, city:'Chitwan · living in London', tags:['Dance','Trekking','Nepali music'], bio:'Bharatanatyam on weekends, spreadsheets on weekdays.'}
];
function DiscoveryScreen(){
  const [i,setI]=React.useState(0);
  const [showMatch,setShowMatch]=React.useState(false);
  const {Badge} = window.NepHeartsDesignSystem_f8770a || {};
  const p = PROFILES[i % PROFILES.length];
  const next = () => setI(v=>v+1);
  const like = () => { setShowMatch(true); };
  return (
    <div style={{position:'relative',height:'100%',background:'var(--surface-page)',display:'flex',flexDirection:'column',fontFamily:'var(--font-body)'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'8px 20px'}}>
        <img src="../../assets/logo-mark.png" style={{width:28,height:28}}/>
        <div style={{fontSize:18,fontWeight:700,color:'var(--text-heading)'}}>Discover</div>
        <div style={{width:28,height:28,borderRadius:14,background:'var(--color-mist-100)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14}}>⚙</div>
      </div>
      <div style={{flex:1,padding:'8px 20px 0',position:'relative'}}>
        <div style={{position:'relative',height:'100%',borderRadius:20,overflow:'hidden',boxShadow:'var(--shadow-md)'}}>
          <image-slot id={"discover-photo-"+p.name} placeholder={p.name+"'s photo"} style={{position:'absolute',inset:0}}></image-slot>
          <div style={{position:'absolute',left:0,right:0,bottom:0,padding:'60px 18px 18px',background:'linear-gradient(to top, rgba(13,27,42,0.85), rgba(13,27,42,0))'}}>
            <div style={{color:'#fff',fontSize:22,fontWeight:700}}>{p.name}, {p.age}</div>
            <div style={{color:'rgba(255,255,255,0.85)',fontSize:13,marginBottom:8}}>{p.city}</div>
            <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:8}}>
              {p.tags.map(t=><span key={t} style={{background:'rgba(255,255,255,0.2)',color:'#fff',fontSize:11,fontWeight:600,padding:'4px 10px',borderRadius:999}}>{t}</span>)}
            </div>
            <div style={{color:'rgba(255,255,255,0.9)',fontSize:13}}>{p.bio}</div>
          </div>
        </div>
      </div>
      <div style={{display:'flex',justifyContent:'center',gap:20,padding:'18px 0 10px'}}>
        <button onClick={next} aria-label="Pass" style={{width:56,height:56,borderRadius:'50%',border:'1px solid var(--border-subtle)',background:'#fff',color:'var(--text-muted)',fontSize:22,cursor:'pointer',boxShadow:'var(--shadow-sm)'}}>✕</button>
        <button onClick={()=>{like();next();}} aria-label="Like" style={{width:64,height:64,borderRadius:'50%',border:'none',background:'var(--gradient-heart)',color:'#fff',fontSize:26,cursor:'pointer',boxShadow:'var(--shadow-glow)'}}>♥</button>
      </div>
      {showMatch && (
        <div style={{position:'absolute',inset:0,background:'rgba(13,27,42,0.6)',backdropFilter:'blur(6px)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50}}>
          <div style={{background:'#fff',borderRadius:24,padding:'32px 24px',width:'80%',textAlign:'center',boxShadow:'var(--shadow-lg)'}}>
            <div style={{fontSize:40}}>💞</div>
            <div style={{fontSize:22,fontWeight:700,color:'var(--text-heading)',margin:'8px 0 4px'}}>It's a match!</div>
            <div style={{fontSize:13,color:'var(--text-muted)',marginBottom:20}}>You and {p.name} liked each other</div>
            <button onClick={()=>setShowMatch(false)} style={{background:'var(--gradient-heart)',color:'#fff',border:'none',borderRadius:999,padding:'12px 28px',fontWeight:700,cursor:'pointer',fontFamily:'var(--font-body)'}}>Say hello</button>
          </div>
        </div>
      )}
    </div>
  );
}
window.DiscoveryScreen = DiscoveryScreen;

function ProfileScreen(){
  const {Switch,Tabs} = window.NepHeartsDesignSystem_f8770a || {};
  if(!Switch || !Tabs) return null;
  const [tab,setTab]=React.useState('Photos');
  const [visible,setVisible]=React.useState(true);
  const [notifs,setNotifs]=React.useState(true);
  return (
    <div style={{height:'100%',background:'var(--surface-page)',fontFamily:'var(--font-body)',display:'flex',flexDirection:'column'}}>
      <div style={{background:'linear-gradient(160deg,#FF7A59,#FF4D6D)',padding:'20px 20px 40px',display:'flex',flexDirection:'column',alignItems:'center',position:'relative'}}>
        <image-slot id="profile-photo" placeholder="Your photo" shape="circle" style={{width:84,height:84,border:'3px solid #fff'}}></image-slot>
        <div style={{color:'#fff',fontWeight:700,fontSize:20,marginTop:10}}>Sushant R., 29</div>
        <div style={{color:'rgba(255,255,255,0.85)',fontSize:13}}>Kathmandu · living in Sydney</div>
      </div>
      <div style={{padding:'0 20px',marginTop:-20}}>
        <Tabs tabs={['Photos','About','Preferences']} active={tab} onChange={setTab}/>
      </div>
      <div style={{flex:1,padding:'16px 20px',overflow:'auto'}}>
        {tab==='Photos' && (
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8}}>
            {[1,2,3,4,5,6].map(n=><image-slot key={n} id={"gallery-"+n} placeholder={"Photo "+n} style={{aspectRatio:'1',borderRadius:12}}></image-slot>)}
          </div>
        )}
        {tab==='About' && (
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            <div style={{background:'#fff',borderRadius:16,padding:16,boxShadow:'var(--shadow-sm)'}}>
              <div style={{fontWeight:600,color:'var(--text-heading)',marginBottom:6}}>Bio</div>
              <div style={{fontSize:14,color:'var(--text-body)'}}>Software engineer in Sydney, originally from Kathmandu. Looking for someone who still misses home the way I do.</div>
            </div>
            <div style={{background:'#fff',borderRadius:16,padding:16,boxShadow:'var(--shadow-sm)'}}>
              <div style={{fontWeight:600,color:'var(--text-heading)',marginBottom:10}}>Interests</div>
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {['Hiking','Momo','Football','Dashain','Photography'].map(t=><span key={t} style={{background:'var(--color-mist-100)',fontSize:12,fontWeight:600,padding:'6px 12px',borderRadius:999,color:'var(--text-body)'}}>{t}</span>)}
              </div>
            </div>
          </div>
        )}
        {tab==='Preferences' && (
          <div style={{display:'flex',flexDirection:'column',gap:16}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',background:'#fff',borderRadius:16,padding:'14px 16px',boxShadow:'var(--shadow-sm)'}}>
              <span style={{fontSize:14,color:'var(--text-heading)',fontWeight:500}}>Show me on Discovery</span>
              <Switch checked={visible} onChange={setVisible}/>
            </div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',background:'#fff',borderRadius:16,padding:'14px 16px',boxShadow:'var(--shadow-sm)'}}>
              <span style={{fontSize:14,color:'var(--text-heading)',fontWeight:500}}>Push notifications</span>
              <Switch checked={notifs} onChange={setNotifs}/>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
window.ProfileScreen = ProfileScreen;

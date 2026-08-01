const MATCHES = [
  {name:'Sujata', last:"Namaste! I saw you're into hiking too 🥾", time:'2m', online:true},
  {name:'Bikash', last:'Haha yes, momo places in Toronto are underrated', time:'1h', online:false},
  {name:'Anisha', last:'That show was in London last month, missed it!', time:'1d', online:false}
];
function ChatScreen(){
  const [active,setActive]=React.useState(null);
  const [messages,setMessages]=React.useState([
    {from:'them',text:"Namaste! I saw you're into hiking too 🥾"},
    {from:'me',text:'Yes! Just got back from Annapurna base camp actually'},
    {from:'them',text:'No way, how was it?'}
  ]);
  const [draft,setDraft]=React.useState('');
  const send = () => { if(!draft.trim())return; setMessages(m=>[...m,{from:'me',text:draft}]); setDraft(''); };
  if(active===null){
    return (
      <div style={{height:'100%',background:'var(--surface-page)',fontFamily:'var(--font-body)',display:'flex',flexDirection:'column'}}>
        <div style={{padding:'8px 20px',fontSize:18,fontWeight:700,color:'var(--text-heading)'}}>Matches</div>
        <div style={{flex:1,overflow:'auto'}}>
          {MATCHES.map((m,idx)=>(
            <div key={m.name} onClick={()=>setActive(idx)} style={{display:'flex',alignItems:'center',gap:12,padding:'12px 20px',cursor:'pointer',borderBottom:'1px solid var(--border-subtle)'}}>
              <div style={{position:'relative',width:48,height:48}}>
                <image-slot id={"chat-avatar-"+m.name} placeholder={m.name} shape="circle" style={{width:48,height:48}}></image-slot>
                {m.online && <span style={{position:'absolute',bottom:0,right:0,width:12,height:12,borderRadius:'50%',background:'var(--color-success)',border:'2px solid #fff'}}></span>}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,color:'var(--text-heading)',fontSize:15}}>{m.name}</div>
                <div style={{fontSize:13,color:'var(--text-muted)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{m.last}</div>
              </div>
              <div style={{fontSize:11,color:'var(--text-muted)'}}>{m.time}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  const person = MATCHES[active];
  return (
    <div style={{height:'100%',background:'var(--surface-page)',fontFamily:'var(--font-body)',display:'flex',flexDirection:'column'}}>
      <div style={{display:'flex',alignItems:'center',gap:10,padding:'8px 16px',borderBottom:'1px solid var(--border-subtle)',background:'#fff'}}>
        <button onClick={()=>setActive(null)} style={{border:'none',background:'none',fontSize:18,cursor:'pointer',color:'var(--text-heading)'}}>←</button>
        <image-slot id={"chat-avatar-"+person.name} placeholder={person.name} shape="circle" style={{width:34,height:34}}></image-slot>
        <div style={{fontWeight:600,color:'var(--text-heading)'}}>{person.name}</div>
      </div>
      <div style={{flex:1,padding:'16px',display:'flex',flexDirection:'column',gap:8,overflow:'auto'}}>
        {messages.map((m,i)=>(
          <div key={i} style={{alignSelf:m.from==='me'?'flex-end':'flex-start',background:m.from==='me'?'var(--gradient-heart)':'#fff',color:m.from==='me'?'#fff':'var(--text-body)',padding:'10px 14px',borderRadius:16,maxWidth:'75%',fontSize:14,boxShadow:m.from==='me'?'none':'var(--shadow-sm)'}}>{m.text}</div>
        ))}
      </div>
      <div style={{display:'flex',gap:8,padding:'10px 14px',borderTop:'1px solid var(--border-subtle)',background:'#fff'}}>
        <input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Type a message" style={{flex:1,border:'1px solid var(--border-subtle)',borderRadius:999,padding:'10px 16px',fontFamily:'var(--font-body)',fontSize:14,outline:'none'}}/>
        <button onClick={send} style={{background:'var(--gradient-heart)',color:'#fff',border:'none',borderRadius:'50%',width:40,height:40,cursor:'pointer',fontSize:16}}>↑</button>
      </div>
    </div>
  );
}
window.ChatScreen = ChatScreen;

import { useState, useRef, useEffect, useCallback } from "react";
import html2canvas from "html2canvas";
import { auth, db, isFirebaseConfigured, signInWithGoogle, signInWithEmail, registerWithEmail, logOut, onAuthChange, saveLiveMatch, clearLiveMatch, saveMatch, getMatchHistory, deleteMatch } from "./firebase.js";

const FontLink = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Saira+Condensed:wght@500;600;700;800&family=Sora:wght@600;700;800&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --bg:#07110d; --bg2:#0d1b15; --bg3:#13251c; --card:#10221a;
      --border:#254233; --border2:#355946;
      --accent:#6ee76a; --accent-dim:#35b85b;
      --accent2:#f37a45; --accent3:#52bdd6;
      --gold:#f4c95d; --gold2:#c9972c;
      --danger:#ef4b62; --purple:#8d7cf0;
      --text:#f4fbf6; --text2:#d5e5da;
      --muted:#9db3a4; --muted2:#516d5b;
      --shadow:0 14px 34px rgba(0,0,0,0.28);
      --shadow-soft:0 8px 22px rgba(0,0,0,0.2);
      --surface-grad:linear-gradient(180deg,rgba(255,255,255,0.035),rgba(255,255,255,0));
      --rad:8px; --rad2:12px; --rad3:18px;
    }
    body[data-theme="classic"] {
      --bg:#07110d; --bg2:#0d1b15; --bg3:#13251c; --card:#10221a;
      --border:#254233; --border2:#355946; --accent:#6ee76a; --accent-dim:#35b85b;
      --accent2:#ff7a45; --accent3:#5fd8ff; --gold:#f4c95d; --gold2:#c9972c;
      --text:#f4fbf6; --text2:#d5e5da; --muted:#9db3a4; --muted2:#516d5b;
    }
    body[data-theme="stadium"] {
      --bg:#05070d; --bg2:#0a0f1a; --bg3:#111827; --card:#101725;
      --border:#28364f; --border2:#405679; --accent:#54d7ff; --accent-dim:#1fa4cf;
      --accent2:#ff4f8b; --accent3:#8fff6b; --gold:#ffd166; --gold2:#d79d20;
      --text:#f2f8ff; --text2:#c7d8ea; --muted:#8ea4ba; --muted2:#3b4d63;
    }
    body[data-theme="worldcup"] {
      --bg:#13070a; --bg2:#21100d; --bg3:#2b1710; --card:#29160f;
      --border:#69402d; --border2:#9b6540; --accent:#ffcf33; --accent-dim:#d99a12;
      --accent2:#25d366; --accent3:#4fc3ff; --gold:#ffe082; --gold2:#c98918;
      --text:#fff8e8; --text2:#f0d6ad; --muted:#c49f72; --muted2:#6b4a31;
    }
    body[data-theme="minimal"] {
      --bg:#f6faf7; --bg2:#eaf1ec; --bg3:#ffffff; --card:#ffffff;
      --border:#cfded4; --border2:#afc7b8; --accent:#168a4a; --accent-dim:#0f6d38;
      --accent2:#d85b21; --accent3:#1677a3; --gold:#b8860b; --gold2:#8f6505;
      --danger:#c8324d; --text:#102017; --text2:#33483b; --muted:#667a6d; --muted2:#d9e5dd;
    }
    html{min-height:100%;background:#06110d}
    body {
      min-height:100vh;
      background:
        radial-gradient(circle at 50% -14%, color-mix(in srgb,var(--accent) 18%, transparent), transparent 32%),
        linear-gradient(180deg,var(--bg2) 0%,var(--bg) 54%,#030604 100%);
      color:var(--text);
      font-family:"Manrope",sans-serif;
      overflow-x:hidden;
      font-feature-settings:"ss01" 1,"cv05" 1;
    }
    body::before {
      content:"";
      position:fixed;
      inset:0;
      z-index:-2;
      pointer-events:none;
      background:
        linear-gradient(115deg,rgba(255,255,255,0.035) 0 12%,transparent 12% 24%,rgba(244,201,93,0.035) 24% 36%,transparent 36% 48%),
        radial-gradient(circle at 18% 8%,color-mix(in srgb,var(--accent) 10%, transparent),transparent 30%),
        radial-gradient(circle at 85% 0%,color-mix(in srgb,var(--accent3) 8%, transparent),transparent 28%),
        linear-gradient(180deg,var(--bg2) 0%,var(--bg) 52%,#030604 100%);
      background-size:260px 260px,100% 100%,100% 100%,100% 100%;
    }
    body::after {
      content:"";
      position:fixed;
      inset:0;
      z-index:-1;
      pointer-events:none;
      background:
        linear-gradient(rgba(236,255,246,0.018) 1px,transparent 1px),
        linear-gradient(90deg,rgba(236,255,246,0.014) 1px,transparent 1px);
      background-size:28px 28px;
      mask-image:linear-gradient(to bottom,rgba(0,0,0,0.75),transparent 80%);
    }
    #root{min-height:100vh;background:#06110d}
    button{border-radius:10px!important;transition:background .16s ease,border-color .16s ease,color .16s ease,transform .1s ease,box-shadow .16s ease}
    input,select{border-radius:10px!important}
    ::selection{background:rgba(124,255,107,0.3);color:var(--text)}
    ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:var(--bg2)} ::-webkit-scrollbar-thumb{background:linear-gradient(var(--accent),var(--gold));border-radius:2px}
    .glow{text-shadow:0 0 16px color-mix(in srgb,var(--accent) 52%, transparent)}
    .glow-gold{text-shadow:0 0 14px color-mix(in srgb,var(--gold) 45%, transparent)}
    .glow-green{text-shadow:0 0 14px color-mix(in srgb,var(--accent) 42%, transparent)}
    .glow-o{text-shadow:0 0 12px color-mix(in srgb,var(--accent2) 36%, transparent)}
    .card-glow{box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,0.045)}
    .card-glow-accent{box-shadow:0 0 0 1px color-mix(in srgb,var(--accent) 55%, transparent),var(--shadow-soft),inset 0 1px 0 rgba(255,255,255,0.05)}
    .grad-text{background:linear-gradient(135deg,var(--accent) 0%,var(--accent3) 55%,var(--gold) 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
    .grad-text-gold{background:linear-gradient(135deg,var(--gold) 0%,var(--accent2) 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
    .glass{background:rgba(16,37,28,0.72);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
    @keyframes fadeInUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    @keyframes pulse-glow{0%,100%{box-shadow:0 0 0 0 rgba(124,255,107,0.45)}50%{box-shadow:0 0 0 10px rgba(124,255,107,0)}}
    @keyframes pulse-gold{0%,100%{box-shadow:0 0 0 0 rgba(244,201,93,0.38)}50%{box-shadow:0 0 0 8px rgba(244,201,93,0)}}
    @keyframes pulse-border{0%,100%{box-shadow:0 0 0 0 rgba(124,255,107,0.4)}50%{box-shadow:0 0 0 6px rgba(124,255,107,0)}}
    @keyframes spin{from{transform:rotateY(0)}to{transform:rotateY(360deg)}}
    @keyframes bounce-in{0%{transform:scale(0.75);opacity:0}60%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}
    @keyframes blink{0%,100%{opacity:1}50%{opacity:0.2}}
    @keyframes shimmer{0%{background-position:200% center}100%{background-position:-200% center}}
    @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
    @keyframes score-pop{0%{transform:scale(1)}40%{transform:scale(1.18)}100%{transform:scale(1)}}
    @keyframes drawerIn{from{transform:translateX(100%)}to{transform:translateX(0)}}
    .blink{animation:blink 1.4s infinite}
    .bounce-in{animation:bounce-in 0.4s cubic-bezier(0.175,0.885,0.32,1.275) forwards}
    .float{animation:float 3s ease-in-out infinite}
    .fade-in{animation:fadeIn 0.4s ease}
    .pulse{animation:pulse-glow 2s infinite}
    .pulse-gold{animation:pulse-gold 2s infinite}
    button:active{transform:scale(0.96);transition:transform 0.1s}
    @media (hover:hover){button:hover{filter:brightness(1.08);box-shadow:0 8px 22px rgba(0,0,0,0.18)}}
    input,select{outline:none;appearance:none;-webkit-appearance:none}
    input:focus,select:focus{border-color:var(--accent)!important;box-shadow:0 0 0 2px rgba(124,255,107,0.18)}
    [style*="Orbitron"],[style*="Bebas Neue"]{font-family:"Sora",sans-serif!important}
    [style*="Barlow Condensed"],[style*="Rajdhani"],[style*="DM Sans"],[style*="Space Mono"]{font-family:"Saira Condensed",sans-serif!important}
    button,input,select{font-family:"Saira Condensed",sans-serif}
    *{letter-spacing:0!important}
  `}</style>
);


const overStr = b => `${Math.floor(b/6)}.${b%6}`;
const calcRR = (score,balls) => balls>0?((score/balls)*6).toFixed(2):"0.00";
const calcRRR = (target,score,ballsLeft) => ballsLeft<=0?"—":(((target-score)/ballsLeft)*6).toFixed(2);

function mkPlayer(name){ return {name,runs:0,balls:0,fours:0,sixes:0,dismissed:false,dismissal:"",catchBy:"",ballsBowled:0,runsConceded:0,wickets:0,maidens:0,catches:0,runOuts:0,stumpings:0}; }
function mkTeam(name,playerNames){ return {name,players:playerNames.map(mkPlayer),score:0,wickets:0,balls:0,extras:{wide:0,noBall:0,bye:0,legBye:0},overs:[],fow:[],commentary:[]}; }

// ── Shared UI ─────────────────────────────────────────────────────────────────
const Card = ({title,children,style={}}) => (
  <div style={{background:"var(--surface-grad),var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:16,boxShadow:"var(--shadow-soft)",...style}}>
    {title&&<div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:2,fontSize:11,color:"var(--muted)",marginBottom:10}}>{title}</div>}
    {children}
  </div>
);
const Label = ({children,style={}}) => <div style={{fontSize:11,color:"var(--muted)",letterSpacing:1,marginBottom:4,...style}}>{children}</div>;
const NavBtn = ({label,onClick,active}) => (
  <button onClick={onClick} style={{flex:1,padding:"12px 0",background:active?"rgba(255,255,255,0.035)":"transparent",color:active?"var(--accent)":"var(--muted)",border:"none",borderBottom:active?"2px solid var(--accent)":"2px solid transparent",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:12,letterSpacing:0.5,cursor:"pointer"}}>{label}</button>
);
const SectionHead = ({children}) => <div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:2,fontSize:11,color:"var(--muted)",marginBottom:5}}>{children}</div>;
const TableRow = ({cells,header}) => (
  <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr 1fr 1fr",padding:"7px 10px",borderBottom:"1px solid var(--border)",background:header?"var(--bg2)":"transparent",alignItems:"center"}}>
    {cells.map((c,i)=><div key={i} style={{fontFamily:"Barlow Condensed",fontSize:header?10:13,fontWeight:header?700:400,color:header?"var(--muted)":i===0?"var(--text)":"var(--muted)",textAlign:i>0?"center":"left",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c}</div>)}
  </div>
);
function BallDot({ball}){
  const c=ball.type==="wide"||ball.type==="noBall"?"var(--accent2)":ball.type==="wicket"?"var(--danger)":ball.runs===4?"var(--gold)":ball.runs===6?"var(--accent3)":ball.runs===0?"var(--muted2)":"var(--accent)";
  const bg=ball.type==="wicket"?"rgba(255,64,96,0.2)":ball.runs===4?"rgba(255,201,77,0.15)":ball.runs===6?"rgba(0,255,157,0.15)":"rgba(255,255,255,0.04)";
  const label=ball.type==="wide"?"Wd":ball.type==="noBall"?"NB":ball.type==="wicket"?"W":ball.runs;
  return <div style={{width:26,height:26,borderRadius:"50%",border:`2px solid ${c}`,background:`${c}22`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Orbitron",fontSize:8,fontWeight:700,color:c,flexShrink:0}}>{label}</div>;
}
function AwardCard({icon,title,name,stat,color}){
  return (
    <div style={{background:"var(--bg3)",border:`1px solid ${color}33`,borderRadius:"var(--rad)",padding:"10px 12px"}}>
      <div style={{fontSize:20,marginBottom:4}}>{icon}</div>
      <div style={{fontSize:10,color:"var(--muted)",letterSpacing:1,fontWeight:700,marginBottom:2}}>{title}</div>
      <div style={{fontSize:14,color:"var(--text)",fontFamily:"Rajdhani",fontWeight:700}}>{name||"—"}</div>
      <div style={{fontSize:11,color}}>{stat}</div>
    </div>
  );
}

// ── LOGIN SCREEN ─────────────────────────────────────────────────────────────
const THEMES = [
  {id:"classic",name:"Classic Green",swatch:"#7CFF6B"},
  {id:"stadium",name:"Night Stadium",swatch:"#54d7ff"},
  {id:"worldcup",name:"World Cup",swatch:"#ffcf33"},
  {id:"minimal",name:"Minimal White",swatch:"#168a4a"},
];

function ThemeSettings({theme,onThemeChange,compact=false}){
  return (
    <div style={{background:compact?"transparent":"var(--surface-grad),var(--card)",border:compact?"none":"1px solid var(--border)",borderRadius:"var(--rad2)",padding:compact?0:14,marginBottom:compact?0:12,boxShadow:compact?"none":"var(--shadow-soft)"}}>
      {!compact&&<div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:1.5,fontSize:11,color:"var(--muted)",marginBottom:10}}>APPEARANCE</div>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:8}}>
        {THEMES.map(t=>(
          <button key={t.id} onClick={()=>onThemeChange(t.id)}
            style={{display:"flex",alignItems:"center",gap:8,padding:compact?"7px 8px":"10px 9px",background:theme===t.id?"rgba(255,255,255,0.07)":"var(--bg3)",color:theme===t.id?"var(--text)":"var(--muted)",border:`1px solid ${theme===t.id?"var(--accent)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:compact?11:12,cursor:"pointer",letterSpacing:0.5,textAlign:"left"}}>
            <span style={{width:13,height:13,borderRadius:"50%",background:t.swatch,boxShadow:theme===t.id?`0 0 10px ${t.swatch}`:"none",flexShrink:0}}/>
            <span>{t.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function LoginScreen({onLogin}){
  const [mode,setMode]=useState("login"); // login | register
  const [email,setEmail]=useState("");
  const [pass,setPass]=useState("");
  const [confirmPass,setConfirmPass]=useState("");
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);

  const handleEmail=async()=>{
    setError(""); setLoading(true);
    try{
      if(mode==="register"){
        if(pass!==confirmPass){setError("Passwords don't match");setLoading(false);return;}
        if(pass.length<6){setError("Password must be at least 6 characters");setLoading(false);return;}
        await registerWithEmail(email,pass);
      } else {
        await signInWithEmail(email,pass);
      }
      onLogin();
    } catch(e){
      const msg=e.code==="auth/user-not-found"?"No account found with this email":
                e.code==="auth/wrong-password"?"Incorrect password":
                e.code==="auth/email-already-in-use"?"Email already registered":
                e.code==="auth/invalid-email"?"Invalid email address":
                e.message||"Something went wrong";
      setError(msg);
    }
    setLoading(false);
  };

  const handleGoogle=async()=>{
    setError(""); setLoading(true);
    try{ await signInWithGoogle(); onLogin(); }
    catch(e){ setError("Google sign-in failed. Try again."); }
    setLoading(false);
  };

  return (
    <div style={{minHeight:"100vh",background:"radial-gradient(ellipse at center,#10281d 0%,#07100c 70%)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"24px 20px"}}>
      <div style={{width:"100%",maxWidth:380,animation:"fadeInUp 0.5s ease"}}>
        {/* Logo */}
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{fontSize:48,marginBottom:8}}>🏏</div>
          <div style={{fontFamily:"Orbitron",fontSize:22,color:"var(--accent)",letterSpacing:3}} className="glow">CRICSCAN</div>
          <div style={{color:"var(--muted)",fontSize:12,marginTop:4,letterSpacing:2}}>{mode==="register"?"CREATE ACCOUNT":"SIGN IN TO CONTINUE"}</div>
        </div>

        {/* Google button */}
        <button onClick={handleGoogle} disabled={loading} style={{width:"100%",padding:"13px 0",background:"#fff",color:"#333",border:"none",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:15,cursor:loading?"not-allowed":"pointer",marginBottom:16,display:"flex",alignItems:"center",justifyContent:"center",gap:10,opacity:loading?0.7:1}}>
          <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
          Continue with Google
        </button>

        {/* Divider */}
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
          <div style={{flex:1,height:1,background:"var(--border)"}}/>
          <span style={{color:"var(--muted)",fontSize:12,fontFamily:"Barlow Condensed"}}>OR</span>
          <div style={{flex:1,height:1,background:"var(--border)"}}/>
        </div>

        {/* Email/Pass form */}
        <div style={{marginBottom:10}}>
          <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address"
            style={{width:"100%",padding:"12px 14px",background:"var(--bg3)",color:"var(--text)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontSize:15,marginBottom:8}} />
          <input type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="Password"
            style={{width:"100%",padding:"12px 14px",background:"var(--bg3)",color:"var(--text)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontSize:15,marginBottom:mode==="register"?8:0}} />
          {mode==="register"&&<input type="password" value={confirmPass} onChange={e=>setConfirmPass(e.target.value)} placeholder="Confirm Password"
            style={{width:"100%",padding:"12px 14px",background:"var(--bg3)",color:"var(--text)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontSize:15}} />}
        </div>

        {error&&<div style={{color:"var(--danger)",fontSize:13,fontFamily:"Barlow Condensed",marginBottom:10,padding:"8px 12px",background:"rgba(255,61,90,0.1)",borderRadius:"var(--rad)",border:"1px solid rgba(255,61,90,0.3)"}}>{error}</div>}

        <button onClick={handleEmail} disabled={loading||!email||!pass} style={{width:"100%",padding:"13px 0",background:email&&pass?"linear-gradient(135deg,var(--accent),#43d84e)":"var(--bg3)",color:email&&pass?"#000":"var(--muted)",border:"none",borderRadius:"var(--rad)",fontFamily:"Orbitron",fontWeight:700,fontSize:13,letterSpacing:2,cursor:email&&pass?"pointer":"default",marginBottom:16,opacity:loading?0.7:1}}>
          {loading?"LOADING...":(mode==="register"?"CREATE ACCOUNT →":"SIGN IN →")}
        </button>

        <div style={{textAlign:"center",color:"var(--muted)",fontSize:13,fontFamily:"Barlow Condensed"}}>
          {mode==="login"?"Don't have an account? ":"Already have an account? "}
          <span onClick={()=>{setMode(mode==="login"?"register":"login");setError("");}} style={{color:"var(--accent)",cursor:"pointer",fontWeight:700}}>
            {mode==="login"?"Register":"Sign In"}
          </span>
        </div>
      </div>
    </div>
  );
}


// ── SPLASH SCREEN ────────────────────────────────────────────────────────────
function SplashScreen({onStart,onSettings,user}){
  const [visible,setVisible]=useState(false);
  useEffect(()=>{setTimeout(()=>setVisible(true),100);},[]);
  return (
    <div style={{minHeight:"100vh",background:"radial-gradient(ellipse at 50% 30%,var(--bg3) 0%,var(--bg) 65%)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24,position:"relative",overflow:"hidden"}}>
      {/* Grid overlay */}
      <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(124,255,107,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(124,255,107,0.03) 1px,transparent 1px)",backgroundSize:"40px 40px",pointerEvents:"none"}}/>
      {/* Glow orbs */}
      <div style={{position:"absolute",width:500,height:500,borderRadius:"50%",background:"radial-gradient(circle,rgba(124,255,107,0.06) 0%,transparent 70%)",top:-100,left:"50%",transform:"translateX(-50%)",pointerEvents:"none"}}/>
      <div style={{position:"absolute",width:300,height:300,borderRadius:"50%",background:"radial-gradient(circle,rgba(177,107,255,0.05) 0%,transparent 70%)",bottom:50,right:-50,pointerEvents:"none"}}/>
      {/* background glow orbs */}
      <div style={{position:"absolute",width:300,height:300,borderRadius:"50%",background:"rgba(124,255,107,0.04)",top:"10%",left:"50%",transform:"translateX(-50%)",filter:"blur(60px)",pointerEvents:"none"}}/>
      <div style={{position:"absolute",width:200,height:200,borderRadius:"50%",background:"rgba(255,107,53,0.05)",bottom:"20%",right:"10%",filter:"blur(40px)",pointerEvents:"none"}}/>

      <div style={{textAlign:"center",opacity:visible?1:0,transform:visible?"translateY(0)":"translateY(30px)",transition:"all 0.8s ease"}}>
        {/* Cricket bat icon */}
        <div style={{fontSize:80,marginBottom:16,filter:"drop-shadow(0 0 30px rgba(124,255,107,0.8)) drop-shadow(0 0 60px rgba(124,255,107,0.3))"}} className="float">🏏</div>

        {/* CRICSCAN title */}
        <div style={{fontFamily:"Bebas Neue",fontSize:46,letterSpacing:5,color:"var(--accent)",marginBottom:4,textShadow:"0 0 40px rgba(124,255,107,0.7),0 0 80px rgba(124,255,107,0.3)",lineHeight:1,whiteSpace:"nowrap"}}>CRICSCAN</div>

        {/* Tagline */}
        <div style={{fontFamily:"Space Mono",fontSize:10,letterSpacing:5,color:"var(--muted)",marginBottom:6,textTransform:"uppercase",background:"linear-gradient(135deg,var(--accent),var(--purple))",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>AI · POWERED · CRICKET · SCORER</div>

        {/* Divider */}
        <div style={{width:60,height:2,background:"linear-gradient(90deg,transparent,var(--accent),transparent)",margin:"16px auto 20px"}}/>

        {/* Made by */}
        <div style={{fontFamily:"Barlow Condensed",fontSize:15,color:"var(--muted)",letterSpacing:2,marginBottom:48}}>
          Made by <span style={{color:"var(--text)",fontWeight:700,letterSpacing:1}}>Advaith Madhogaria</span>
        </div>

        {/* CTA Button */}
        <button onClick={onStart} style={{padding:"16px 44px",background:"linear-gradient(135deg,#f4c95d,#c9972c)",color:"#000",fontFamily:"Orbitron",fontWeight:900,fontSize:15,letterSpacing:3,border:"none",borderRadius:50,cursor:"pointer",boxShadow:"0 0 30px rgba(244,201,93,0.4),0 4px 20px rgba(0,0,0,0.4)",transform:"scale(1)",transition:"transform 0.15s,box-shadow 0.15s",animation:"pulse-border 2s infinite"}}
          onMouseEnter={e=>{e.target.style.transform="scale(1.05)";e.target.style.boxShadow="0 0 40px rgba(244,201,93,0.6),0 6px 24px rgba(0,0,0,0.5)";}}
          onMouseLeave={e=>{e.target.style.transform="scale(1)";e.target.style.boxShadow="0 0 30px rgba(244,201,93,0.4),0 4px 20px rgba(0,0,0,0.4)";}}>
          LET'S GET STARTED! ▶
        </button>

        {/* Version tag */}
        <div style={{marginTop:32,fontSize:11,color:"var(--border)",fontFamily:"Barlow Condensed",letterSpacing:2}}>v2.0 · CRICSCAN</div>
        {user&&<div style={{marginTop:12,display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
          <div style={{fontSize:11,color:"var(--muted)",fontFamily:"Barlow Condensed"}}>{user.email}</div>
          <button onClick={onSettings} style={{fontSize:11,color:"var(--accent)",background:"none",border:"1px solid var(--border)",borderRadius:20,padding:"4px 14px",fontFamily:"Barlow Condensed",fontWeight:700,cursor:"pointer",letterSpacing:1}}>SETTINGS</button>
        </div>}
      </div>
    </div>
  );
}


// ── COIN TOSS SCREEN ──────────────────────────────────────────────────────────
function CoinTossScreen({ team1, team2, onComplete }) {
  const [step, setStep] = useState("who"); // who | flip | result
  const [caller, setCaller] = useState(null); // 0=team1, 1=team2
  const [flipping, setFlipping] = useState(false);
  const [coinResult, setCoinResult] = useState(null); // heads | tails
  const [callerChoice, setCallerChoice] = useState(null); // heads | tails
  const [won, setWon] = useState(false);
  const [choice, setChoice] = useState(null); // bat | bowl

  const flipCoin = () => {
    setFlipping(true);
    setTimeout(() => {
      const result = Math.random() > 0.5 ? "heads" : "tails";
      setCoinResult(result);
      const didWin = result === callerChoice;
      setWon(didWin);
      setFlipping(false);
      setStep("result");
    }, 2000);
  };

  const handleChoice = (c) => {
    setChoice(c);
    // determine batting first
    const callerTeam = caller;
    const otherTeam = 1 - caller;
    let battingFirst;
    if (won) {
      battingFirst = c === "bat" ? callerTeam : otherTeam;
    } else {
      battingFirst = c === "bat" ? otherTeam : callerTeam;
    }
    const winnerName = won ? [team1, team2][callerTeam] : [team1, team2][otherTeam];
    const tossMsg = `${winnerName} won the toss and elected to ${won ? (c === "bat" ? "bat" : "bowl") : (c === "bat" ? "bowl" : "bat")} first`;
    onComplete({ tossWinner: won ? callerTeam : otherTeam, tossChoice: won ? c : (c === "bat" ? "bowl" : "bat"), tossMsg, battingFirst });
  };

  return (
    <div style={{ minHeight: "100vh", background: "radial-gradient(ellipse at center,#10281d 0%,#07100c 80%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ fontFamily: "Orbitron", color: "var(--accent)", fontSize: 16, letterSpacing: 3, marginBottom: 24 }} className="glow">🪙 TOSS</div>

      {step === "who" && (
        <div style={{ width: "100%", maxWidth: 340, animation: "fadeInUp 0.3s ease" }}>
          <div style={{ color: "var(--muted)", fontSize: 14, textAlign: "center", marginBottom: 20, fontFamily: "Barlow Condensed", letterSpacing: 1 }}>WHO IS CALLING THE TOSS?</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[team1, team2].map((t, i) => (
              <button key={i} onClick={() => setCaller(i)} style={{ padding: "16px 0", background: caller === i ? "rgba(124,255,107,0.12)" : "var(--card)", color: caller === i ? "var(--accent)" : "var(--text)", border: `2px solid ${caller === i ? "var(--accent)" : "var(--border)"}`, borderRadius: "var(--rad2)", fontFamily: "Orbitron", fontWeight: 700, fontSize: 14, cursor: "pointer", letterSpacing: 2 }}>{t}</button>
            ))}
          </div>
          {caller !== null && (
            <div style={{ marginTop: 20 }}>
              <div style={{ color: "var(--muted)", fontSize: 13, textAlign: "center", marginBottom: 14, fontFamily: "Barlow Condensed", letterSpacing: 1 }}>{[team1, team2][caller].toUpperCase()} CALLS:</div>
              <div style={{ display: "flex", gap: 12 }}>
                {["heads", "tails"].map(c => (
                  <button key={c} onClick={() => setCallerChoice(c)} style={{ flex: 1, padding: "14px 0", background: callerChoice === c ? "rgba(244,201,93,0.15)" : "var(--bg3)", color: callerChoice === c ? "var(--gold)" : "var(--muted)", border: `2px solid ${callerChoice === c ? "var(--gold)" : "var(--border)"}`, borderRadius: "var(--rad2)", fontFamily: "Barlow Condensed", fontWeight: 700, fontSize: 15, cursor: "pointer", letterSpacing: 1, textTransform: "uppercase" }}>{c === "heads" ? "👑 HEADS" : "🔵 TAILS"}</button>
                ))}
              </div>
            </div>
          )}
          {caller !== null && callerChoice && (
            <button onClick={() => setStep("flip")} style={{ width: "100%", marginTop: 20, padding: "14px 0", background: "linear-gradient(135deg,var(--gold),#c9972c)", color: "#000", fontFamily: "Orbitron", fontWeight: 700, fontSize: 14, letterSpacing: 2, border: "none", borderRadius: "var(--rad)", cursor: "pointer" }}>
              FLIP THE COIN →
            </button>
          )}
        </div>
      )}

      {step === "flip" && (
        <div style={{ textAlign: "center", animation: "fadeInUp 0.3s ease" }}>
          <div style={{ fontSize: 14, color: "var(--muted)", fontFamily: "Barlow Condensed", marginBottom: 30, letterSpacing: 1 }}>{[team1, team2][caller]} called <b style={{ color: "var(--gold)" }}>{callerChoice?.toUpperCase()}</b></div>
          <div onClick={!flipping ? flipCoin : undefined}
            style={{ width: 140, height: 140, borderRadius: "50%", background: flipping ? "conic-gradient(var(--gold),#c9972c,var(--gold))" : "linear-gradient(135deg,var(--gold),#c9972c)", margin: "0 auto 30px", display: "flex", alignItems: "center", justifyContent: "center", cursor: flipping ? "default" : "pointer", fontSize: 60, boxShadow: "0 0 40px rgba(244,201,93,0.4)", animation: flipping ? "spin 0.3s linear infinite" : "none", transition: "transform 0.2s" }}>
            {flipping ? "🌀" : "🪙"}
          </div>
          <style>{`@keyframes spin { from{transform:rotateY(0)} to{transform:rotateY(360deg)} }`}</style>
          {!flipping && <div style={{ color: "var(--muted)", fontSize: 14, fontFamily: "Barlow Condensed", letterSpacing: 1 }}>TAP THE COIN TO FLIP!</div>}
          {flipping && <div style={{ color: "var(--gold)", fontSize: 14, fontFamily: "Orbitron", letterSpacing: 2 }} className="blink">FLIPPING...</div>}
        </div>
      )}

      {step === "result" && (
        <div style={{ textAlign: "center", width: "100%", maxWidth: 340, animation: "fadeInUp 0.3s ease" }}>
          <div style={{ fontSize: 60, marginBottom: 12 }}>{coinResult === "heads" ? "👑" : "🔵"}</div>
          <div style={{ fontFamily: "Orbitron", fontSize: 20, color: "var(--gold)", marginBottom: 8 }}>{coinResult?.toUpperCase()}!</div>
          <div style={{ color: won ? "var(--accent3)" : "var(--danger)", fontSize: 16, fontFamily: "Barlow Condensed", fontWeight: 700, letterSpacing: 1, marginBottom: 4 }}>
            {won ? `${[team1, team2][caller]} WON THE TOSS! 🎉` : `${[team1, team2][1 - caller]} WON THE TOSS!`}
          </div>
          <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 24, fontFamily: "Barlow Condensed" }}>
            {won ? `${[team1, team2][caller]} called ${callerChoice} — correct!` : `${[team1, team2][caller]} called ${callerChoice} — incorrect!`}
          </div>
          <div style={{ color: "var(--text)", fontSize: 14, fontFamily: "Barlow Condensed", fontWeight: 700, letterSpacing: 1, marginBottom: 14 }}>
            {won ? [team1, team2][caller] : [team1, team2][1 - caller]} — CHOOSE TO:
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button onClick={() => handleChoice("bat")} style={{ flex: 1, padding: "16px 0", background: "rgba(124,255,107,0.1)", color: "var(--accent)", border: "2px solid var(--accent)", borderRadius: "var(--rad2)", fontFamily: "Orbitron", fontWeight: 700, fontSize: 13, cursor: "pointer", letterSpacing: 1 }}>🏏 BAT FIRST</button>
            <button onClick={() => handleChoice("bowl")} style={{ flex: 1, padding: "16px 0", background: "rgba(255,107,53,0.1)", color: "var(--accent2)", border: "2px solid var(--accent2)", borderRadius: "var(--rad2)", fontFamily: "Orbitron", fontWeight: 700, fontSize: 13, cursor: "pointer", letterSpacing: 1 }}>🎳 BOWL FIRST</button>
          </div>
        </div>
      )}
    </div>
  );
}




// ── LIVE MATCHES BROWSER ─────────────────────────────────────────────────────
function LiveMatchesBrowser({ currentUser, onWatch, onClose }) {
  const [liveMatches, setLiveMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const fetchLive = async () => {
    try {
      const { getDocs, collection, query, where } = await import("firebase/firestore");
      // Simple query - no compound index needed
      const q = query(collection(db, "live_matches"), where("status", "==", "live"));
      const snap = await getDocs(q);
      const matches = snap.docs
        .map(d => ({ ...d.data(), docId: d.id }))
        // Sort client-side by most recent
        .sort((a,b) => (b.updatedAt||"").localeCompare(a.updatedAt||""));
      setLiveMatches(matches);
      setError("");
    } catch (e) {
      console.log("Live fetch error", e);
      // Fallback: try without any filter
      try {
        const { getDocs, collection } = await import("firebase/firestore");
        const snap = await getDocs(collection(db, "live_matches"));
        const matches = snap.docs
          .map(d => ({ ...d.data(), docId: d.id }))
          .filter(m => m.status === "live")
          .sort((a,b) => (b.updatedAt||"").localeCompare(a.updatedAt||""));
        setLiveMatches(matches);
      } catch(e2) { console.log("Fallback failed", e2); }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLive();
    const interval = setInterval(fetchLive, 8000);
    return () => clearInterval(interval);
  }, []);

  const filtered = liveMatches.filter(m =>
    !search ||
    m.teams?.[0]?.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.teams?.[1]?.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.hostName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ position: "fixed", inset: 0, background: "var(--bg)", zIndex: 400, display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg,#0d1a14,#10281d)", borderBottom: "1px solid var(--border)", padding: "12px 14px", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--accent)", fontSize: 22, cursor: "pointer", lineHeight: 1 }}>←</button>
        <div>
          <div style={{ fontFamily: "Orbitron", color: "var(--accent)", fontSize: 13, letterSpacing: 2 }}>📡 LIVE MATCHES</div>
          <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "Barlow Condensed", marginTop: 1 }}>Matches happening right now</div>
        </div>
        <button onClick={fetchLive} style={{ marginLeft: "auto", background: "none", border: "1px solid var(--border)", color: "var(--muted)", borderRadius: "var(--rad)", padding: "5px 10px", fontFamily: "Barlow Condensed", fontWeight: 700, fontSize: 11, cursor: "pointer", letterSpacing: 1 }}>↺ REFRESH</button>
      </div>

      {/* Search */}
      <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", background: "var(--bg3)", borderRadius: "var(--rad)", border: "1px solid var(--border)", padding: "8px 12px", gap: 8 }}>
          <span style={{ color: "var(--muted)", fontSize: 14 }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by team or player name..."
            style={{ flex: 1, background: "none", border: "none", color: "var(--text)", fontFamily: "Barlow Condensed", fontSize: 15, outline: "none" }} />
          {search && <button onClick={() => setSearch("")} style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontSize: 16 }}>✕</button>}
        </div>
      </div>

      {/* Live indicator */}
      <div style={{ padding: "6px 14px", background: "rgba(57,255,20,0.05)", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
        <span style={{ fontSize: 8, color: "var(--accent3)" }} className="blink">●</span>
        <span style={{ fontSize: 11, color: "var(--accent3)", fontFamily: "Barlow Condensed", fontWeight: 700, letterSpacing: 1 }}>{filtered.length} LIVE {filtered.length === 1 ? "MATCH" : "MATCHES"} · Auto-refreshes every 8s</span>
      </div>

      {/* Matches list */}
      <div style={{ flex: 1, overflowY: "auto", padding: 14 }}>
        {loading ? (
          <div style={{ textAlign: "center", color: "var(--muted)", marginTop: 60, fontFamily: "Barlow Condensed", fontSize: 15 }} className="blink">Loading live matches...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", marginTop: 80 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🏏</div>
            <div style={{ color: "var(--muted)", fontFamily: "Barlow Condensed", fontSize: 15, marginBottom: 6 }}>
              {search ? `No matches found for "${search}"` : "No live matches right now"}
            </div>
            <div style={{ color: "var(--muted)", fontSize: 12, fontFamily: "Barlow Condensed" }}>Check back when someone starts a match!</div>
          </div>
        ) : filtered.map(m => {
          const bt = m.teams?.[m.batting];
          const bw = m.teams?.[1 - m.batting];
          const target = m.inning > 0 ? (m.teams?.[0]?.score + 1) : null;
          const runsLeft = target ? Math.max(0, target - bt?.score) : null;
          const ballsLeft = Math.max(0, (m.overs * 6) - (bt?.balls || 0));

          return (
            <div key={m.docId} style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--rad2)", padding: 16, marginBottom: 14, cursor: "pointer" }}
              onClick={() => onWatch(m.docId)}>
              {/* Live badge + host */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 8, color: "var(--accent3)" }} className="blink">●</span>
                  <span style={{ fontSize: 10, color: "var(--accent3)", fontFamily: "Barlow Condensed", fontWeight: 700, letterSpacing: 1 }}>LIVE</span>
                  <span style={{ fontSize: 10, color: "var(--muted)", fontFamily: "Barlow Condensed" }}>· by {m.hostName || "Unknown"}</span>
                </div>
                <div style={{ display: "flex", gap: 5 }}>
                  {m.format && <span style={{ fontSize: 9, color: "var(--muted)", background: "var(--bg3)", padding: "2px 7px", borderRadius: 10, fontFamily: "Barlow Condensed", fontWeight: 700 }}>{m.format?.toUpperCase()}</span>}
                  {m.ballType && <span style={{ fontSize: 9, color: "var(--muted)", background: "var(--bg3)", padding: "2px 7px", borderRadius: 10, fontFamily: "Barlow Condensed", fontWeight: 700 }}>{m.ballType}</span>}
                </div>
              </div>

              {/* Score display */}
              <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                {m.teams?.map((t, i) => (
                  <div key={i} style={{ flex: 1, background: m.batting === i ? "rgba(124,255,107,0.06)" : "var(--bg3)", borderRadius: "var(--rad)", padding: "10px 12px", border: `1px solid ${m.batting === i ? "var(--accent)" : "var(--border)"}` }}>
                    <div style={{ fontSize: 10, color: m.batting === i ? "var(--accent)" : "var(--muted)", fontFamily: "Barlow Condensed", fontWeight: 700, letterSpacing: 1, marginBottom: 2 }}>
                      {t.name} {m.batting === i ? "🏏" : "🎳"}
                    </div>
                    <div style={{ fontFamily: "Orbitron", fontSize: 20, fontWeight: 900, color: "#fff" }}>
                      {t.score}<span style={{ color: "var(--danger)", fontSize: 12 }}>/{t.wickets}</span>
                    </div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>{overStr(t.balls || 0)} ov</div>
                  </div>
                ))}
              </div>

              {/* Chase info */}
              {target && (
                <div style={{ background: "rgba(255,107,53,0.08)", borderRadius: "var(--rad)", padding: "6px 10px", marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: "var(--accent2)", fontFamily: "Barlow Condensed", fontWeight: 700 }}>Need {runsLeft} runs</span>
                  <span style={{ fontSize: 12, color: "var(--muted)", fontFamily: "Barlow Condensed" }}>in {ballsLeft} balls · RRR {calcRRR(target, bt?.score||0, ballsLeft)}</span>
                </div>
              )}

              {/* Current ball */}
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
                {(bt?.overs?.[bt.overs.length - 1] || []).map((b, i) => <BallDot key={i} ball={b} />)}
              </div>

              {/* Watch button */}
              <button style={{ width: "100%", padding: "9px 0", background: "rgba(124,255,107,0.08)", color: "var(--accent)", border: "1px solid rgba(124,255,107,0.3)", borderRadius: "var(--rad)", fontFamily: "Orbitron", fontWeight: 700, fontSize: 11, cursor: "pointer", letterSpacing: 1 }}>
                📺 WATCH LIVE
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── LIVE SCORE VIEWER (for spectators) ───────────────────────────────────────
function LiveScoreViewer({ matchId, onClose }) {
  const [liveMatch, setLiveMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!matchId) { setError("Invalid match ID"); setLoading(false); return; }
    // Poll Firestore every 5 seconds for live updates
    const fetchLive = async () => {
      try {
        const { getDoc, doc } = await import("firebase/firestore");
        const snap = await getDoc(doc(db, "live_matches", matchId));
        if (snap.exists()) {
          setLiveMatch(snap.data());
          setError("");
        } else {
          setError("Match not found or ended.");
        }
      } catch (e) { setError("Could not load live score."); }
      setLoading(false);
    };
    fetchLive();
    const interval = setInterval(fetchLive, 5000);
    return () => clearInterval(interval);
  }, [matchId]);

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: "Orbitron", color: "var(--accent)", fontSize: 14, letterSpacing: 2 }} className="blink">LOADING LIVE SCORE...</div>
    </div>
  );

  if (error) return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>😕</div>
      <div style={{ fontFamily: "Barlow Condensed", color: "var(--muted)", fontSize: 16, marginBottom: 20 }}>{error}</div>
      <button onClick={onClose} style={{ padding: "10px 24px", background: "var(--accent)", color: "#000", border: "none", borderRadius: "var(--rad)", fontFamily: "Orbitron", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>GO BACK</button>
    </div>
  );

  const bt = liveMatch?.teams?.[liveMatch.batting];
  const target = liveMatch?.inning > 0 ? (liveMatch.teams[0].score + 1) : null;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", flexDirection: "column" }}>
      <div style={{ background: "linear-gradient(135deg,#0d1a14,#10281d)", borderBottom: "1px solid var(--border)", padding: "12px 14px", display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--accent)", fontSize: 22, cursor: "pointer" }}>←</button>
        <div style={{ fontFamily: "Orbitron", color: "var(--accent)", fontSize: 13, letterSpacing: 2 }}>📡 LIVE SCORE</div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, fontSize: 10, color: "var(--accent3)", fontFamily: "Barlow Condensed", fontWeight: 700 }}>
          <span className="blink">●</span> LIVE · updates every 5s
        </div>
      </div>
      <div style={{ padding: 16 }}>
        {/* Score */}
        <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--rad2)", padding: 20, marginBottom: 14, textAlign: "center" }}>
          <div style={{ fontFamily: "Orbitron", color: "var(--accent)", fontSize: 11, letterSpacing: 2, marginBottom: 4 }}>{bt?.name} BATTING</div>
          <div style={{ fontFamily: "Orbitron", fontSize: 48, fontWeight: 900, color: "#fff" }}>{bt?.score}<span style={{ color: "var(--danger)", fontSize: 24 }}>/{bt?.wickets}</span></div>
          <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 4 }}>{overStr(bt?.balls||0)} overs · RR {calcRR(bt?.score||0, bt?.balls||0)}</div>
          {target && <div style={{ color: "var(--accent2)", fontSize: 16, fontWeight: 700, marginTop: 8, fontFamily: "Barlow Condensed" }}>Need {Math.max(0,target-bt.score)} in {Math.max(0,(liveMatch.overs*6)-bt.balls)} balls · RRR {calcRRR(target,bt.score||0,Math.max(0,(liveMatch.overs*6)-bt.balls))}</div>}
        </div>

        {/* Current batters */}
        <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
          {[{label:"ON STRIKE",p:liveMatch?.striker,color:"var(--accent)"},{label:"NON-STRIKE",p:liveMatch?.nonStriker,color:"var(--muted)"}].map(({label,p,color},i)=>(
            <div key={i} style={{ flex: 1, background: "var(--bg3)", borderRadius: "var(--rad)", padding: "10px 12px", border: `1px solid ${color}44` }}>
              <div style={{ fontSize: 9, color, fontFamily: "Barlow Condensed", fontWeight: 700, letterSpacing: 1, marginBottom: 3 }}>{label}</div>
              <div style={{ fontSize: 14, color: "var(--text)", fontFamily: "Rajdhani", fontWeight: 700 }}>{p?.name||"—"}</div>
              <div style={{ fontSize: 12, color, fontWeight: 700 }}>{p?.runs||0}<span style={{ color: "var(--muted)", fontWeight: 400 }}>({p?.balls||0}b)</span></div>
            </div>
          ))}
        </div>

        {/* Current over */}
        <div style={{ background: "var(--bg3)", borderRadius: "var(--rad)", padding: "10px 14px", marginBottom: 14 }}>
          <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "Barlow Condensed", fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>THIS OVER</div>
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
            {(bt?.overs?.[bt.overs.length-1]||[]).map((b,i)=><BallDot key={i} ball={b}/>)}
          </div>
        </div>

        {/* Both teams summary */}
        <div style={{ display: "flex", gap: 10 }}>
          {liveMatch?.teams?.map((t,i)=>(
            <div key={i} style={{ flex: 1, background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--rad)", padding: "10px 12px" }}>
              <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "Barlow Condensed", fontWeight: 700, letterSpacing: 1 }}>{t.name}</div>
              <div style={{ fontFamily: "Orbitron", fontSize: 18, color: liveMatch.batting===i?"var(--accent)":"var(--text)", fontWeight: 700, marginTop: 3 }}>{t.score}/{t.wickets}</div>
              <div style={{ fontSize: 11, color: "var(--muted)" }}>{overStr(t.balls||0)} ov</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── SHARE SCORECARD ───────────────────────────────────────────────────────────
function ShareScorecard({ match, onClose }) {
  const cardRef = useRef(null);
  const [sharing, setSharing] = useState(false);
  const [shared, setShared] = useState(false);
  const [t0, t1] = match.teams || [{}, {}];

  const doShare = async () => {
    setSharing(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: "#07100c",
        scale: 2,
        logging: false,
        useCORS: true,
      });
      const blob = await new Promise(res => canvas.toBlob(res, "image/png"));
      const file = new File([blob], "cricscan-scorecard.png", { type: "image/png" });

      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${t0?.name} vs ${t1?.name} - CricScan`,
          text: `${t0?.name} ${t0?.score}/${t0?.wickets} vs ${t1?.name} ${t1?.score}/${t1?.wickets}`,
          files: [file],
        });
        setShared(true);
      } else {
        // Fallback: download
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "cricscan-scorecard.png"; a.click();
        URL.revokeObjectURL(url);
        setShared(true);
      }
    } catch (e) { console.log("Share failed", e); }
    setSharing(false);
  };

  const copyLink = async () => {
    const text = `🏏 CricScan Match Result\n${t0?.name}: ${t0?.score}/${t0?.wickets} (${overStr(t0?.balls||0)} ov)\n${t1?.name}: ${t1?.score}/${t1?.wickets} (${overStr(t1?.balls||0)} ov)\n\nScored on CricScan - cricscan-advaith.vercel.app`;
    try { await navigator.clipboard.writeText(text); setShared(true); } catch {}
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)", zIndex: 400, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ width: "100%", maxWidth: 380 }}>
        <div style={{ fontFamily: "Orbitron", color: "var(--accent)", fontSize: 13, letterSpacing: 2, marginBottom: 14, textAlign: "center" }}>SHARE SCORECARD</div>

        {/* Scorecard preview card */}
        <div ref={cardRef} style={{ background: "linear-gradient(135deg,#10281d,#07100c)", border: "1px solid var(--border)", borderRadius: 16, padding: 20, marginBottom: 16 }}>
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <div style={{ fontFamily: "Orbitron", fontSize: 18, color: "var(--accent)", letterSpacing: 3, marginBottom: 4 }}>🏏 CRICSCAN</div>
            {match.toss && <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "Barlow Condensed", letterSpacing: 1 }}>🪙 {match.toss}</div>}
          </div>

          {/* Scores */}
          <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
            {[t0, t1].map((t, i) => (
              <div key={i} style={{ flex: 1, background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: "12px 10px", textAlign: "center", border: "1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ fontSize: 11, color: "var(--muted)", fontFamily: "Barlow Condensed", fontWeight: 700, letterSpacing: 1, marginBottom: 4 }}>{t?.name}</div>
                <div style={{ fontFamily: "Orbitron", fontSize: 24, fontWeight: 900, color: "#fff" }}>{t?.score}<span style={{ color: "var(--danger)", fontSize: 14 }}>/{t?.wickets}</span></div>
                <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 3 }}>{overStr(t?.balls||0)} ov · RR {t?.balls>0?((t.score/t.balls)*6).toFixed(2):"0.00"}</div>
              </div>
            ))}
          </div>

          {/* Top performers */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "Barlow Condensed", letterSpacing: 2, marginBottom: 6 }}>TOP PERFORMERS</div>
            {[...t0?.players||[], ...t1?.players||[]].sort((a,b)=>(b.runs||0)-(a.runs||0)).slice(0,2).map((p,i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <span style={{ fontSize: 12, color: "var(--text)", fontFamily: "Barlow Condensed" }}>🏏 {p.name}</span>
                <span style={{ fontSize: 12, color: "var(--accent)", fontFamily: "Barlow Condensed", fontWeight: 700 }}>{p.runs}({p.balls}b)</span>
              </div>
            ))}
            {[...t0?.players||[], ...t1?.players||[]].filter(p=>(p.wickets||0)>0).sort((a,b)=>(b.wickets||0)-(a.wickets||0)).slice(0,1).map((p,i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}>
                <span style={{ fontSize: 12, color: "var(--text)", fontFamily: "Barlow Condensed" }}>🎳 {p.name}</span>
                <span style={{ fontSize: 12, color: "var(--accent2)", fontFamily: "Barlow Condensed", fontWeight: 700 }}>{p.wickets}w/{p.runsConceded}r</span>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div style={{ textAlign: "center", fontSize: 9, color: "rgba(255,255,255,0.2)", fontFamily: "Barlow Condensed", letterSpacing: 2 }}>cricscan-advaith.vercel.app</div>
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
          <button onClick={doShare} disabled={sharing} style={{ flex: 1, padding: "13px 0", background: sharing ? "var(--bg3)" : "linear-gradient(135deg,var(--accent),#43d84e)", color: sharing ? "var(--muted)" : "#000", border: "none", borderRadius: "var(--rad)", fontFamily: "Orbitron", fontWeight: 700, fontSize: 12, cursor: sharing ? "default" : "pointer", letterSpacing: 1 }}>
            {sharing ? "..." : shared ? "✓ SHARED!" : "📤 SHARE"}
          </button>
          <button onClick={copyLink} style={{ flex: 1, padding: "13px 0", background: "var(--bg3)", color: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--rad)", fontFamily: "Barlow Condensed", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
            📋 COPY TEXT
          </button>
        </div>
        <button onClick={onClose} style={{ width: "100%", padding: "11px 0", background: "transparent", color: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--rad)", fontFamily: "Barlow Condensed", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>CLOSE</button>
      </div>
    </div>
  );
}

// ── RULES SCREEN ──────────────────────────────────────────────────────────────
const CRICKET_RULES = [
  { cat: "Basic Rules", icon: "📋", rules: [
    { title: "Objective", text: "The batting team scores runs while the fielding team tries to dismiss batters. The team with more runs wins." },
    { title: "Players", text: "Each team has 11 players. One team bats while the other fields and bowls." },
    { title: "Innings", text: "In limited overs cricket, each team bats once. In Test cricket, each team bats twice." },
    { title: "Winning", text: "The team that scores more runs wins. In limited overs, if scores are tied, a Super Over or DLS method decides." },
  ]},
  { cat: "Batting Rules", icon: "🏏", rules: [
    { title: "Scoring Runs", text: "Batters score by running between wickets. Each completed run scores 1 point." },
    { title: "Boundaries", text: "Hitting the ball to the boundary scores 4 runs. Clearing the boundary on the full scores 6 runs." },
    { title: "Running Between Wickets", text: "Both batters must cross and ground their bat beyond the popping crease to complete a run." },
    { title: "No Ball Batting", text: "A batter cannot be dismissed off a No Ball except by run out, handling the ball, or obstructing the field." },
    { title: "Free Hit", text: "In limited overs cricket, a No Ball results in a Free Hit — the batter can only be dismissed by run out on the next delivery." },
  ]},
  { cat: "Bowling Rules", icon: "🎳", rules: [
    { title: "Over", text: "An over consists of 6 legal deliveries bowled by the same bowler from one end." },
    { title: "Consecutive Overs", text: "The same bowler cannot bowl consecutive overs." },
    { title: "No Ball", text: "A No Ball is called when the bowler oversteps the crease, bowls a full toss above waist height, or bowls with a dangerous action." },
    { title: "Wide Ball", text: "A delivery is called Wide if it passes too far from the batter's reach or above the batter's head (unless aimed at the body)." },
    { title: "Bouncers", text: "In Test cricket, 2 bouncers per over are allowed. In ODIs and T20s, 1 bouncer per over is allowed." },
    { title: "Powerplay", text: "In ODIs, the first 10 overs are mandatory powerplay with only 2 fielders outside the ring. T20s have a 6-over powerplay." },
  ]},
  { cat: "Fielding Rules", icon: "🧤", rules: [
    { title: "Fielding Restrictions", text: "In limited overs cricket, no more than 4 fielders can be outside the 30-yard circle outside of powerplay overs." },
    { title: "Wicketkeeper", text: "The wicketkeeper must stay behind the stumps until the ball passes the bat or the batter leaves the crease." },
    { title: "Dropped Catch", text: "If a catch is dropped, the ball remains in play. A batter cannot be caught out if the ball bounces before being caught." },
    { title: "Boundary Catch", text: "A fielder taking a catch must remain inside the boundary. If a fielder steps on or over the boundary while taking a catch, it counts as a Six." },
  ]},
  { cat: "Dismissals", icon: "🔴", rules: [
    { title: "Bowled", text: "The batter is out if the ball hits the stumps and dislodges a bail." },
    { title: "Caught", text: "The batter is out if a fielder catches the ball before it touches the ground." },
    { title: "LBW", text: "Out LBW if the ball would have hit the stumps but struck the batter's body first, with no shot played or the ball pitching in line." },
    { title: "Run Out", text: "A batter is run out if, while running, the fielding side breaks the stumps with the ball while the batter is out of their crease." },
    { title: "Stumped", text: "The wicketkeeper can stump a batter who is out of their crease while playing a shot, by breaking the stumps with the ball." },
    { title: "Hit Wicket", text: "A batter is out if they dislodge a bail with their bat, body or clothing while playing a shot or setting off for a run." },
    { title: "Handled Ball / Obstructing Field", text: "A batter is out if they deliberately handle the ball or obstruct a fielder." },
    { title: "Timed Out", text: "An incoming batter must be ready to face the next ball within 3 minutes, otherwise they can be given out timed out." },
  ]},
  { cat: "Extras", icon: "➕", rules: [
    { title: "No Ball", text: "1 extra run + the delivery must be rebowled. Batter cannot be dismissed (except run out)." },
    { title: "Wide", text: "1 extra run + the delivery must be rebowled. Wides count towards the bowling figures." },
    { title: "Bye", text: "Runs scored when the ball misses both bat and body and the batters run. Charged to extras, not the bowler." },
    { title: "Leg Bye", text: "Runs scored when the ball hits the batter's body (not the bat) and they run. Must have attempted a shot or avoided being hit." },
    { title: "Penalty Runs", text: "5 penalty runs are awarded for deliberate time wasting, damaging the pitch, or ball tampering." },
  ]},
  { cat: "DLS Method", icon: "🌧", rules: [
    { title: "What is DLS?", text: "The Duckworth-Lewis-Stern (DLS) method recalculates target scores in rain-affected matches based on overs remaining and wickets in hand." },
    { title: "Minimum Overs", text: "In ODIs, a minimum of 20 overs per side are needed for a result. In T20s, a minimum of 5 overs per side." },
    { title: "Revised Target", text: "If the chasing team's innings is interrupted, their target is revised using the DLS par score at the time of interruption." },
  ]},
  { cat: "Test Cricket", icon: "📋", rules: [
    { title: "Duration", text: "A Test match is played over a maximum of 5 days, with 90 overs scheduled per day." },
    { title: "Innings", text: "Each team has 2 innings. A team can be asked to follow-on if they are 200+ runs behind (2-3 day Tests: 150, 1-day: 75)." },
    { title: "Draw", text: "If neither team wins after 5 days, the match is a draw." },
    { title: "Stumps", text: "Play stops for the day when the umpires call Stumps, usually after 90 overs or at the scheduled close of play." },
    { title: "Day/Night Tests", text: "Day/Night Tests use a pink ball and have a dinner break instead of tea." },
    { title: "New Ball", text: "The fielding team can take a new ball after 80 overs in Tests." },
  ]},
  { cat: "Umpiring", icon: "⚖️", rules: [
    { title: "Two Umpires", text: "Two on-field umpires officiate in all matches. In international cricket, a third umpire reviews decisions using TV replays." },
    { title: "DRS", text: "Decision Review System (DRS) allows each team 2 reviews per innings in Tests (1 in ODIs/T20s) to challenge on-field decisions." },
    { title: "Ball Change", text: "The batting team can request a new ball if the ball is lost or becomes unfit for play." },
    { title: "Bad Light", text: "Umpires can offer batters the option to go off for bad light if conditions are unsafe for batting." },
  ]},
];

function RulesScreen({ onBack }) {
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const filtered = CRICKET_RULES.map(cat => ({
    ...cat,
    rules: cat.rules.filter(r =>
      !search || r.title.toLowerCase().includes(search.toLowerCase()) || r.text.toLowerCase().includes(search.toLowerCase())
    )
  })).filter(cat => (!selectedCat || cat.cat === selectedCat) && cat.rules.length > 0);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", flexDirection: "column" }}>
      <div style={{ background: "linear-gradient(135deg,#0d1a14,#10281d)", borderBottom: "1px solid var(--border)", padding: "12px 14px", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: "var(--accent)", fontSize: 22, cursor: "pointer", lineHeight: 1 }}>←</button>
        <div style={{ fontFamily: "Orbitron", color: "var(--accent)", fontSize: 13, letterSpacing: 2 }}>📖 CRICKET RULES</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: "var(--muted)", fontFamily: "Barlow Condensed" }}>BCCI / ICC</div>
      </div>

      {/* Search */}
      <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", background: "var(--bg3)", borderRadius: "var(--rad)", border: "1px solid var(--border)", padding: "8px 12px", gap: 8 }}>
          <span style={{ color: "var(--muted)", fontSize: 14 }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search rules..."
            style={{ flex: 1, background: "none", border: "none", color: "var(--text)", fontFamily: "Barlow Condensed", fontSize: 15, outline: "none" }} />
          {search && <button onClick={() => setSearch("")} style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontSize: 16 }}>✕</button>}
        </div>
      </div>

      {/* Category pills */}
      <div style={{ display: "flex", gap: 6, padding: "8px 14px", overflowX: "auto", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
        <button onClick={() => setSelectedCat(null)} style={{ padding: "5px 12px", borderRadius: 20, border: `1px solid ${!selectedCat ? "var(--accent)" : "var(--border)"}`, background: !selectedCat ? "rgba(124,255,107,0.1)" : "var(--bg3)", color: !selectedCat ? "var(--accent)" : "var(--muted)", fontFamily: "Barlow Condensed", fontWeight: 700, fontSize: 12, cursor: "pointer", whiteSpace: "nowrap", letterSpacing: 1 }}>ALL</button>
        {CRICKET_RULES.map(cat => (
          <button key={cat.cat} onClick={() => setSelectedCat(selectedCat === cat.cat ? null : cat.cat)} style={{ padding: "5px 12px", borderRadius: 20, border: `1px solid ${selectedCat === cat.cat ? "var(--accent2)" : "var(--border)"}`, background: selectedCat === cat.cat ? "rgba(255,107,53,0.1)" : "var(--bg3)", color: selectedCat === cat.cat ? "var(--accent2)" : "var(--muted)", fontFamily: "Barlow Condensed", fontWeight: 700, fontSize: 12, cursor: "pointer", whiteSpace: "nowrap", letterSpacing: 1 }}>{cat.icon} {cat.cat}</button>
        ))}
      </div>

      {/* Rules list */}
      <div style={{ flex: 1, overflowY: "auto", padding: 14 }}>
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", color: "var(--muted)", marginTop: 60, fontFamily: "Barlow Condensed", fontSize: 15 }}>No rules found for "{search}"</div>
        )}
        {filtered.map(cat => (
          <div key={cat.cat} style={{ marginBottom: 16 }}>
            <div style={{ fontFamily: "Barlow Condensed", fontWeight: 700, letterSpacing: 2, fontSize: 12, color: "var(--accent2)", marginBottom: 8 }}>{cat.icon} {cat.cat.toUpperCase()}</div>
            {cat.rules.map((rule, i) => (
              <div key={i} onClick={() => setExpanded(expanded === `${cat.cat}-${i}` ? null : `${cat.cat}-${i}`)}
                style={{ background: "var(--card)", border: `1px solid ${expanded === `${cat.cat}-${i}` ? "var(--accent)" : "var(--border)"}`, borderRadius: "var(--rad)", padding: "10px 14px", marginBottom: 6, cursor: "pointer" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontFamily: "Barlow Condensed", fontWeight: 700, fontSize: 14, color: expanded === `${cat.cat}-${i}` ? "var(--accent)" : "var(--text)" }}>{rule.title}</div>
                  <div style={{ color: "var(--muted)", fontSize: 12 }}>{expanded === `${cat.cat}-${i}` ? "▲" : "▼"}</div>
                </div>
                {expanded === `${cat.cat}-${i}` && (
                  <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 8, lineHeight: 1.6, fontFamily: "Barlow Condensed" }}>{rule.text}</div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SETUP SCREEN ──────────────────────────────────────────────────────────────
function SetupScreen({onStart}){
  const [step,setStep]=useState(0);
  const [team1,setTeam1]=useState("Team Alpha");
  const [team2,setTeam2]=useState("Team Bravo");
  const [overs,setOvers]=useState(10);
  const [format,setFormat]=useState("limited");
  const [ballType,setBallType]=useState("tennis");
  const [players1,setPlayers1]=useState(Array(11).fill("").map((_,i)=>`Player ${i+1}`));
  const [players2,setPlayers2]=useState(Array(11).fill("").map((_,i)=>`Player ${i+1}`));
  // numPlayers controls how many inputs show AND how many are used in match
  const [captain1,setCaptain1]=useState(0);
  const [captain2,setCaptain2]=useState(0);
  const [wk1,setWk1]=useState(6);
  const [wk2,setWk2]=useState(6);
  const [tossResult,setTossResult]=useState(null);
  const [showToss,setShowToss]=useState(false);
  const [isPublic,setIsPublic]=useState(true);
  const [numPlayers,setNumPlayers]=useState(11);
  const [tab,setTab]=useState(0);
  const [savedMsg,setSavedMsg]=useState("");

  const setupPayload = () => ({team1,team2,overs,format,ballType,players1,players2,captain1,captain2,wk1,wk2,numPlayers,isPublic});
  const saveSetupData = () => {
    try{
      localStorage.setItem("cricscan_teams",JSON.stringify(setupPayload()));
      setSavedMsg("Saved");
      setTimeout(()=>setSavedMsg(""),1400);
    }catch{}
  };

  // Load saved data
  useEffect(()=>{
    try{
      const saved=JSON.parse(localStorage.getItem("cricscan_teams")||"{}");
      if(saved.team1)setTeam1(saved.team1);
      if(saved.team2)setTeam2(saved.team2);
      if(saved.players1)setPlayers1(saved.players1);
      if(saved.players2)setPlayers2(saved.players2);
      if(saved.captain1!=null)setCaptain1(saved.captain1);
      if(saved.captain2!=null)setCaptain2(saved.captain2);
      if(saved.wk1!=null)setWk1(saved.wk1);
      if(saved.wk2!=null)setWk2(saved.wk2);
      if(saved.overs!=null)setOvers(saved.overs);
      if(saved.format)setFormat(saved.format);
      if(saved.ballType)setBallType(saved.ballType);
      if(saved.numPlayers!=null)setNumPlayers(saved.numPlayers);
      if(saved.isPublic!=null)setIsPublic(saved.isPublic);
    }catch{}
  },[]);

  // Auto-save
  useEffect(()=>{
    try{ localStorage.setItem("cricscan_teams",JSON.stringify(setupPayload())); }catch{}
  },[team1,team2,overs,format,ballType,players1,players2,captain1,captain2,wk1,wk2,numPlayers,isPublic]);

  const upd=(team,idx,val)=>{
    if(team===0){const a=[...players1];a[idx]=val;setPlayers1(a);}
    else{const a=[...players2];a[idx]=val;setPlayers2(a);}
  };

  const clearSaved=()=>{
    localStorage.removeItem("cricscan_teams");
    setTeam1("Team Alpha");setTeam2("Team Bravo");
    setPlayers1(Array(11).fill("").map((_,i)=>`Player ${i+1}`));
    setPlayers2(Array(11).fill("").map((_,i)=>`Player ${i+1}`));
    setCaptain1(0);setCaptain2(0);setWk1(6);setWk2(6);
    setOvers(10);setFormat("limited");setBallType("tennis");setNumPlayers(11);setIsPublic(true);
  };

  if(showToss) return <CoinTossScreen team1={team1} team2={team2} onComplete={r=>{setTossResult(r);setShowToss(false);}}/>;

  return (
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",padding:"20px 16px",background:"radial-gradient(ellipse at top,var(--bg3) 0%,var(--bg) 70%)"}}>
      <div style={{width:"100%",maxWidth:460}}>
        {/* Logo */}
        <div style={{textAlign:"center",marginBottom:24,animation:"fadeInUp 0.6s ease"}}>
          <div style={{fontFamily:"Orbitron",fontSize:26,letterSpacing:3,color:"var(--accent)"}} className="glow">🏏 CRICSCAN</div>
          <div style={{color:"var(--muted)",fontSize:11,letterSpacing:2,marginTop:3}}>AI POWERED SCORER</div>
        </div>

        {/* Step indicator */}
        <div style={{display:"flex",gap:8,marginBottom:20,justifyContent:"center"}}>
          {["Match Info","Squads & Toss"].map((s,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
              <div style={{width:22,height:22,borderRadius:"50%",background:step>=i?"var(--accent)":"var(--bg3)",border:`1px solid ${step>=i?"var(--accent)":"var(--border)"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:step>=i?"#000":"var(--muted)",fontFamily:"Orbitron"}}>{i+1}</div>
              <span style={{fontSize:12,color:step===i?"var(--accent)":"var(--muted)",fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:1}}>{s}</span>
              {i<1&&<span style={{color:"var(--border)"}}>›</span>}
            </div>
          ))}
        </div>

        {/* STEP 0 — Match Info */}
        {step===0&&(
          <div style={{animation:"fadeInUp 0.3s ease"}}>
            <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:16,marginBottom:12}}>
              <div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:2,fontSize:11,color:"var(--muted)",marginBottom:10}}>TEAM NAMES</div>
              <div style={{fontSize:11,color:"var(--muted)",marginBottom:4,letterSpacing:1}}>TEAM 1</div>
              <input value={team1} onChange={e=>setTeam1(e.target.value)} style={{width:"100%",padding:"9px 12px",background:"var(--bg3)",color:"var(--text)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontSize:15,marginBottom:10}}/>
              <div style={{fontSize:11,color:"var(--muted)",marginBottom:4,letterSpacing:1}}>TEAM 2</div>
              <input value={team2} onChange={e=>setTeam2(e.target.value)} style={{width:"100%",padding:"9px 12px",background:"var(--bg3)",color:"var(--text)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontSize:15}}/>
            </div>

            <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:16,marginBottom:12}}>
              <div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:2,fontSize:11,color:"var(--muted)",marginBottom:10}}>MATCH FORMAT</div>
              <div style={{display:"flex",gap:8,marginBottom:12}}>
                {[["limited","🏏 Limited Overs"],["test","📋 Test Match"]].map(([v,l])=>(
                  <button key={v} onClick={()=>setFormat(v)} style={{flex:1,padding:"10px 0",background:format===v?"rgba(124,255,107,0.12)":"var(--bg3)",color:format===v?"var(--accent)":"var(--muted)",border:`2px solid ${format===v?"var(--accent)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:13,cursor:"pointer",letterSpacing:1}}>{l}</button>
                ))}
              </div>
              {format==="limited"&&<>
                <div style={{fontSize:11,color:"var(--muted)",marginBottom:6,letterSpacing:1}}>OVERS</div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {[5,10,20,50].map(o=>(<button key={o} onClick={()=>setOvers(o)} style={{flex:1,padding:"9px 0",background:overs===o?"var(--accent)":"var(--bg3)",color:overs===o?"#000":"var(--text)",border:`1px solid ${overs===o?"var(--accent)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:14,cursor:"pointer"}}>{o}</button>))}
                  <input type="number" value={overs} onChange={e=>setOvers(Number(e.target.value))} style={{width:60,padding:"9px 8px",background:"var(--bg3)",color:"var(--text)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontSize:14,textAlign:"center"}}/>
                </div>
              </>}
              {format==="test"&&<div style={{padding:"8px 12px",background:"rgba(124,255,107,0.05)",borderRadius:"var(--rad)",color:"var(--muted)",fontSize:12}}>4 innings · Unlimited overs · Stumps/Tea/Lunch available</div>}
            </div>

            <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:16,marginBottom:12}}>
              <div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:2,fontSize:11,color:"var(--muted)",marginBottom:10}}>BALL TYPE</div>
              <div style={{display:"flex",gap:8}}>
                {[["tennis","🎾 Tennis"],["rubber","⚫ Rubber"],["hard","🔴 Hard Ball"]].map(([v,l])=>(
                  <button key={v} onClick={()=>setBallType(v)} style={{flex:1,padding:"10px 0",background:ballType===v?"rgba(124,255,107,0.12)":"var(--bg3)",color:ballType===v?"var(--accent)":"var(--muted)",border:`2px solid ${ballType===v?"var(--accent)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:12,cursor:"pointer",letterSpacing:1}}>{l}</button>
                ))}
              </div>
            </div>

            <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:16,marginBottom:20}}>
              <div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:2,fontSize:11,color:"var(--muted)",marginBottom:10}}>PLAYERS PER TEAM</div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {[2,3,4,5,6,7,8,9,10,11].map(n=>(
                  <button key={n} onClick={()=>setNumPlayers(n)} style={{flex:1,minWidth:28,padding:"9px 0",background:numPlayers===n?"var(--accent)":"var(--bg3)",color:numPlayers===n?"#000":"var(--text)",border:`1px solid ${numPlayers===n?"var(--accent)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Orbitron",fontWeight:700,fontSize:13,cursor:"pointer"}}>{n}</button>
                ))}
              </div>
              <div style={{fontSize:10,color:"var(--muted)",marginTop:6,fontFamily:"Barlow Condensed"}}>Innings ends when {numPlayers-1} wickets fall</div>
            </div>

            <button onClick={()=>setStep(1)} style={{width:"100%",padding:"13px 0",background:"linear-gradient(135deg,var(--accent),#43d84e)",color:"#000",fontFamily:"Orbitron",fontWeight:700,fontSize:13,letterSpacing:2,border:"none",borderRadius:"var(--rad)",cursor:"pointer"}}>
              NEXT: ADD PLAYERS →
            </button>
          </div>
        )}

        {/* STEP 1 — Squads + Toss + Privacy */}
        {step===1&&(
          <div style={{animation:"fadeInUp 0.3s ease"}}>

            {/* Squad */}
            <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:16,marginBottom:12}}>
              <div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:2,fontSize:11,color:"var(--muted)",marginBottom:10}}>SQUAD SETUP</div>
              <div style={{display:"flex",gap:8,marginBottom:12}}>
                {[team1,team2].map((t,i)=>(<button key={i} onClick={()=>setTab(i)} style={{flex:1,padding:"8px 0",background:tab===i?"var(--accent2)":"var(--bg3)",color:tab===i?"#fff":"var(--muted)",border:`1px solid ${tab===i?"var(--accent2)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:13,cursor:"pointer"}}>{t}</button>))}
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                {(tab===0?players1:players2).slice(0,numPlayers).map((p,i)=>{
                  const isCap=tab===0?captain1===i:captain2===i;
                  const isWk=tab===0?wk1===i:wk2===i;
                  const setCap=tab===0?setCaptain1:setCaptain2;
                  const setWkFn=tab===0?setWk1:setWk2;
                  return (
                    <div key={i} style={{display:"flex",alignItems:"center",gap:5}}>
                      <span style={{color:"var(--muted)",fontSize:10,minWidth:14,fontFamily:"Orbitron",textAlign:"center"}}>{i+1}</span>
                      <input value={p} onChange={e=>upd(tab,i,e.target.value)} style={{flex:1,padding:"6px 8px",background:"var(--bg3)",color:"var(--text)",border:`1px solid ${isCap||isWk?"var(--accent2)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontSize:13}}/>
                      <button onClick={()=>setCap(i)} style={{width:28,height:28,background:isCap?"rgba(244,201,93,0.25)":"var(--bg3)",color:isCap?"var(--gold)":"var(--muted)",border:`1px solid ${isCap?"var(--gold)":"var(--border)"}`,borderRadius:"var(--rad)",fontSize:11,fontFamily:"Barlow Condensed",fontWeight:700,cursor:"pointer",flexShrink:0}}>C</button>
                      <button onClick={()=>setWkFn(i)} style={{width:28,height:28,background:isWk?"rgba(124,255,107,0.2)":"var(--bg3)",color:isWk?"var(--accent)":"var(--muted)",border:`1px solid ${isWk?"var(--accent)":"var(--border)"}`,borderRadius:"var(--rad)",fontSize:9,fontFamily:"Barlow Condensed",fontWeight:700,cursor:"pointer",flexShrink:0}}>WK</button>
                    </div>
                  );
                })}
              </div>
              <div style={{marginTop:8,fontSize:11,color:"var(--muted)",fontFamily:"Barlow Condensed"}}>Tap <b style={{color:"var(--gold)"}}>C</b> = Captain &nbsp;·&nbsp; <b style={{color:"var(--accent)"}}>WK</b> = Wicketkeeper</div>
            </div>

            {/* Toss */}
            <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:16,marginBottom:12}}>
              <div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:2,fontSize:11,color:"var(--muted)",marginBottom:10}}>🪙 TOSS</div>
              {tossResult?(
                <div>
                  <div style={{background:"rgba(244,201,93,0.08)",border:"1px solid rgba(244,201,93,0.25)",borderRadius:"var(--rad)",padding:"10px 14px",textAlign:"center",marginBottom:8}}>
                    <div style={{fontFamily:"Barlow Condensed",color:"var(--gold)",fontSize:14,fontWeight:700}}>{tossResult.tossMsg}</div>
                    <div style={{color:"var(--muted)",fontSize:11,marginTop:3}}>Batting first: {[team1,team2][tossResult.battingFirst]}</div>
                  </div>
                  <button onClick={()=>setTossResult(null)} style={{width:"100%",padding:"8px 0",background:"transparent",color:"var(--muted)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:13,cursor:"pointer"}}>↺ Redo Toss</button>
                </div>
              ):(
                <div>
                  <button onClick={()=>setShowToss(true)} style={{width:"100%",padding:"14px 0",background:"linear-gradient(135deg,rgba(244,201,93,0.15),rgba(244,201,93,0.05))",color:"var(--gold)",border:"2px solid rgba(244,201,93,0.4)",borderRadius:"var(--rad2)",fontFamily:"Orbitron",fontWeight:700,fontSize:14,cursor:"pointer",letterSpacing:2}}>
                    🪙 FLIP THE COIN
                  </button>
                  <div style={{textAlign:"center",color:"var(--muted)",fontSize:11,marginTop:6,fontFamily:"Barlow Condensed"}}>Tap to do the toss — or skip and start directly</div>
                </div>
              )}
            </div>

            {/* Privacy */}
            <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:16,marginBottom:12}}>
              <div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:2,fontSize:11,color:"var(--muted)",marginBottom:10}}>MATCH VISIBILITY</div>
              <div style={{display:"flex",gap:8}}>
                <button onClick={()=>setIsPublic(true)} style={{flex:1,padding:"12px 0",background:isPublic?"rgba(57,255,20,0.1)":"var(--bg3)",color:isPublic?"var(--accent3)":"var(--muted)",border:`2px solid ${isPublic?"var(--accent3)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:13,cursor:"pointer",letterSpacing:1}}>
                  📡 PUBLIC<br/><span style={{fontSize:9,fontWeight:400}}>Others can watch live</span>
                </button>
                <button onClick={()=>setIsPublic(false)} style={{flex:1,padding:"12px 0",background:!isPublic?"rgba(255,61,90,0.1)":"var(--bg3)",color:!isPublic?"var(--danger)":"var(--muted)",border:`2px solid ${!isPublic?"var(--danger)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:13,cursor:"pointer",letterSpacing:1}}>
                  🔒 PRIVATE<br/><span style={{fontSize:9,fontWeight:400}}>Only visible to you</span>
                </button>
              </div>
            </div>

            {/* Buttons */}
            <div style={{display:"flex",gap:8,marginBottom:10}}>
              <button onClick={()=>setStep(0)} style={{flex:1,padding:"13px 0",background:"var(--bg3)",color:"var(--muted)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:14,cursor:"pointer"}}>← BACK</button>
              <button onClick={()=>onStart({
                  team1,team2,overs:format==="test"?9999:overs,format,ballType,
                  players1:players1.slice(0,numPlayers).filter(Boolean),players2:players2.slice(0,numPlayers).filter(Boolean),
                  captain1,captain2,wk1,wk2,
                  tossWinner:tossResult?.tossWinner??0,
                  tossChoice:tossResult?.tossChoice??"bat",
                  tossMsg:tossResult?.tossMsg??"",
                  battingFirst:tossResult?.battingFirst??0,
                  isPublic,
                  numPlayers
                })}
                style={{flex:2,padding:"13px 0",background:"linear-gradient(135deg,var(--accent),#43d84e)",color:"#000",fontFamily:"Orbitron",fontWeight:700,fontSize:13,letterSpacing:2,border:"none",borderRadius:"var(--rad)",cursor:"pointer",animation:"pulse-border 2s infinite"}}>
                START MATCH ▶
              </button>
            </div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={saveSetupData} style={{flex:1,padding:"9px 0",background:"rgba(124,255,107,0.08)",color:"var(--accent)",border:"1px solid rgba(124,255,107,0.28)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:12,letterSpacing:1,cursor:"pointer"}}>{savedMsg||"SAVE NAMES & DATA"}</button>
              <button onClick={clearSaved} style={{flex:1,padding:"9px 0",background:"transparent",color:"rgba(255,61,90,0.5)",border:"1px solid rgba(255,61,90,0.2)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:12,letterSpacing:1,cursor:"pointer"}}>🗑 CLEAR SAVED DATA</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── PITCH MAP ZONE SETUP ─────────────────────────────────────────────────────
function PitchMapSetup({ onDone, onSkip }) {
  const [zones, setZones] = useState([
    { id: 0, label: "SIX", runs: 6, color: "#39ff14", x: 5, y: 5, w: 90, h: 12 },
    { id: 1, label: "4 (OFF)", runs: 4, color: "#f4c95d", x: 5, y: 18, w: 42, h: 14 },
    { id: 2, label: "4 (LEG)", runs: 4, color: "#f4c95d", x: 53, y: 18, w: 42, h: 14 },
    { id: 3, label: "3 RUNS", runs: 3, color: "#7CFF6B", x: 5, y: 33, w: 42, h: 14 },
    { id: 4, label: "3 RUNS", runs: 3, color: "#7CFF6B", x: 53, y: 33, w: 42, h: 14 },
    { id: 5, label: "2 RUNS", runs: 2, color: "#ff6b35", x: 15, y: 48, w: 32, h: 12 },
    { id: 6, label: "2 RUNS", runs: 2, color: "#ff6b35", x: 53, y: 48, w: 32, h: 12 },
    { id: 7, label: "1 RUN", runs: 1, color: "#e8f4f8", x: 25, y: 61, w: 20, h: 12 },
    { id: 8, label: "1 RUN", runs: 1, color: "#e8f4f8", x: 55, y: 61, w: 20, h: 12 },
    { id: 9, label: "DOT", runs: 0, color: "#4a6278", x: 35, y: 74, w: 30, h: 14 },
  ]);
  const [editing, setEditing] = useState(null);

  const updateZone = (id, field, val) => {
    setZones(z => z.map(zone => zone.id === id ? { ...zone, [field]: val } : zone));
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", flexDirection: "column", padding: 16 }}>
      <div style={{ fontFamily: "Orbitron", color: "var(--accent)", fontSize: 14, marginBottom: 6, letterSpacing: 2 }}>🏏 PITCH MAP SETUP</div>
      <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 14, lineHeight: 1.5 }}>
        Tap any zone on the pitch map during scoring to instantly record runs. Customise zones below.
      </div>

      {/* Pitch map preview */}
      <div style={{ position: "relative", width: "100%", paddingBottom: "95%", background: "linear-gradient(180deg,#1a3a1a 0%,#2d5a1b 40%,#3a7a20 70%,#2d5a1b 100%)", borderRadius: 12, border: "2px solid var(--border)", marginBottom: 14, overflow: "hidden" }}>
        {/* Pitch strip */}
        <div style={{ position: "absolute", left: "38%", top: "15%", width: "24%", height: "70%", background: "#c8a96e", borderRadius: 4, border: "1px solid #a08050" }} />
        {/* Crease lines */}
        <div style={{ position: "absolute", left: "35%", top: "22%", width: "30%", height: "2px", background: "rgba(255,255,255,0.6)" }} />
        <div style={{ position: "absolute", left: "35%", top: "76%", width: "30%", height: "2px", background: "rgba(255,255,255,0.6)" }} />
        {/* Stumps */}
        <div style={{ position: "absolute", left: "48%", top: "23%", width: "4%", height: "8px", background: "#fff", borderRadius: 1 }} />
        <div style={{ position: "absolute", left: "48%", top: "69%", width: "4%", height: "8px", background: "#fff", borderRadius: 1 }} />
        {/* 30-yard circle */}
        <div style={{ position: "absolute", left: "15%", top: "20%", width: "70%", height: "60%", borderRadius: "50%", border: "1px dashed rgba(255,255,255,0.3)" }} />

        {/* Zone overlays */}
        {zones.map(z => (
          <div key={z.id} onClick={() => setEditing(editing === z.id ? null : z.id)}
            style={{ position: "absolute", left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%`,
              background: `${z.color}22`, border: `2px solid ${z.color}88`,
              borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
              transition: "all 0.15s", boxShadow: editing === z.id ? `0 0 12px ${z.color}` : "none" }}>
            <span style={{ fontFamily: "Orbitron", fontSize: 9, fontWeight: 700, color: z.color, textShadow: "0 0 6px #000" }}>{z.label}</span>
          </div>
        ))}
      </div>

      {/* Edit selected zone */}
      {editing !== null && (
        <div style={{ background: "var(--card)", border: "1px solid var(--accent)", borderRadius: "var(--rad)", padding: 12, marginBottom: 12, animation: "fadeInUp 0.2s ease" }}>
          <div style={{ fontFamily: "Barlow Condensed", color: "var(--accent)", fontSize: 12, letterSpacing: 2, marginBottom: 8 }}>
            EDITING: {zones.find(z => z.id === editing)?.label}
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ color: "var(--muted)", fontSize: 12, fontFamily: "Barlow Condensed" }}>Runs:</span>
            {[0, 1, 2, 3, 4, 6].map(r => (
              <button key={r} onClick={() => updateZone(editing, "runs", r)}
                style={{ width: 32, height: 32, background: zones.find(z=>z.id===editing)?.runs===r ? "var(--accent)" : "var(--bg3)",
                  color: zones.find(z=>z.id===editing)?.runs===r ? "#000" : "var(--text)",
                  border: `1px solid ${zones.find(z=>z.id===editing)?.runs===r?"var(--accent)":"var(--border)"}`,
                  borderRadius: "var(--rad)", fontFamily: "Orbitron", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>{r===0?"•":r}</button>
            ))}
          </div>
        </div>
      )}

      <div style={{ color: "var(--muted)", fontSize: 11, fontFamily: "Barlow Condensed", marginBottom: 12, textAlign: "center" }}>
        Tap a zone to edit its run value · Zones auto-saved for this match
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={onSkip} style={{ flex: 1, padding: 11, background: "var(--bg3)", color: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--rad)", fontFamily: "Barlow Condensed", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Skip →</button>
        <button onClick={() => onDone(zones)} style={{ flex: 2, padding: 11, background: "var(--accent)", color: "#000", border: "none", borderRadius: "var(--rad)", fontFamily: "Orbitron", fontWeight: 700, fontSize: 12, cursor: "pointer", letterSpacing: 1 }}>USE THIS MAP ✓</button>
      </div>
    </div>
  );
}

// ── PITCH MAP SCORER (replaces CameraTracker) ─────────────────────────────────
const DEFAULT_ZONES = [
  { id: 0, label: "SIX", runs: 6, color: "#39ff14", x: 5, y: 5, w: 90, h: 12 },
  { id: 1, label: "4 (OFF)", runs: 4, color: "#f4c95d", x: 5, y: 18, w: 42, h: 14 },
  { id: 2, label: "4 (LEG)", runs: 4, color: "#f4c95d", x: 53, y: 18, w: 42, h: 14 },
  { id: 3, label: "3 RUNS", runs: 3, color: "#7CFF6B", x: 5, y: 33, w: 42, h: 14 },
  { id: 4, label: "3 RUNS", runs: 3, color: "#7CFF6B", x: 53, y: 33, w: 42, h: 14 },
  { id: 5, label: "2 RUNS", runs: 2, color: "#ff6b35", x: 15, y: 48, w: 32, h: 12 },
  { id: 6, label: "2 RUNS", runs: 2, color: "#ff6b35", x: 53, y: 48, w: 32, h: 12 },
  { id: 7, label: "1 RUN", runs: 1, color: "#e8f4f8", x: 25, y: 61, w: 20, h: 12 },
  { id: 8, label: "1 RUN", runs: 1, color: "#e8f4f8", x: 55, y: 61, w: 20, h: 12 },
  { id: 9, label: "DOT", runs: 0, color: "#4a6278", x: 35, y: 74, w: 30, h: 14 },
];

function PitchMapScorer({ zones, onDetect, active }) {
  const [lastHit, setLastHit] = useState(null);
  const activeZones = (zones && zones.length > 0) ? zones : DEFAULT_ZONES;

  const handleZoneTap = (zone) => {
    setLastHit(zone.id);
    onDetect(zone.runs);
    setTimeout(() => setLastHit(null), 800);
  };

  if (!active) return null;

  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 11, color: "var(--accent)", fontFamily: "Barlow Condensed", fontWeight: 700, letterSpacing: 2, marginBottom: 8, textAlign: "center" }}>
        🏏 TAP WHERE THE BALL LANDED
      </div>

      {/* Pitch map */}
      <div style={{ position: "relative", width: "100%", paddingBottom: "95%", background: "linear-gradient(180deg,#1a3a1a 0%,#2d5a1b 40%,#3a7a20 70%,#2d5a1b 100%)", borderRadius: 12, border: "1px solid var(--border)", overflow: "hidden" }}>
        {/* Pitch strip */}
        <div style={{ position: "absolute", left: "38%", top: "15%", width: "24%", height: "70%", background: "#c8a96e", borderRadius: 4, border: "1px solid #a08050" }} />
        <div style={{ position: "absolute", left: "35%", top: "22%", width: "30%", height: "2px", background: "rgba(255,255,255,0.6)" }} />
        <div style={{ position: "absolute", left: "35%", top: "76%", width: "30%", height: "2px", background: "rgba(255,255,255,0.6)" }} />
        <div style={{ position: "absolute", left: "48%", top: "23%", width: "4%", height: "8px", background: "#fff", borderRadius: 1 }} />
        <div style={{ position: "absolute", left: "48%", top: "69%", width: "4%", height: "8px", background: "#fff", borderRadius: 1 }} />
        <div style={{ position: "absolute", left: "15%", top: "20%", width: "70%", height: "60%", borderRadius: "50%", border: "1px dashed rgba(255,255,255,0.2)" }} />

        {/* Tappable zones */}
        {activeZones.map(z => (
          <div key={z.id} onClick={() => handleZoneTap(z)}
            style={{ position: "absolute", left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%`,
              background: lastHit === z.id ? `${z.color}55` : `${z.color}18`,
              border: `2px solid ${lastHit === z.id ? z.color : z.color+"55"}`,
              borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", transition: "all 0.1s",
              transform: lastHit === z.id ? "scale(1.05)" : "scale(1)",
              boxShadow: lastHit === z.id ? `0 0 16px ${z.color}` : "none" }}>
            <span style={{ fontFamily: "Orbitron", fontSize: 9, fontWeight: 700, color: lastHit === z.id ? z.color : z.color+"99", textShadow: "0 0 6px #000" }}>
              {lastHit === z.id ? `+${z.runs}` : z.label}
            </span>
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", fontSize: 10, color: "var(--muted)", fontFamily: "Barlow Condensed", marginTop: 5, letterSpacing: 1 }}>
        Tap a zone → runs recorded instantly
      </div>
    </div>
  );
}

// ── BATTER CHANGE DIALOG (shown after wicket) ────────────────────────────────
function BatterChangeDialog({title,players,currentStrikerIdx,currentNonStrikerIdx,showBowlerChange,bowlerPlayers,currentBowlerName,onConfirm,onCancel}){
  const [strikerIdx,setStrikerIdx]=useState(currentStrikerIdx);
  const [nonStrikerIdx,setNonStrikerIdx]=useState(currentNonStrikerIdx);
  const [newBowler,setNewBowler]=useState(null);
  const safePlayers=(players||[]).filter(Boolean);
  const safeBowlers=(bowlerPlayers||[]).filter(Boolean);

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:16,overflowY:"auto"}}>
      <div style={{background:"var(--card)",border:"1px solid var(--accent)",borderRadius:"var(--rad2)",padding:20,width:"100%",maxWidth:380,animation:"fadeInUp 0.25s ease"}}>
        <div style={{fontFamily:"Orbitron",color:"var(--accent)",fontSize:13,letterSpacing:2,marginBottom:14}}>{title||"SELECT BATTER"}</div>

        <div style={{fontSize:11,color:"var(--muted)",letterSpacing:1,marginBottom:6,fontFamily:"Barlow Condensed",fontWeight:700}}>SELECT STRIKER (ON STRIKE)</div>
        <div style={{maxHeight:160,overflowY:"auto",marginBottom:12}}>
          {safePlayers.map((p,i)=>(
            <div key={i} onClick={()=>!p.dismissed&&setStrikerIdx(i)}
              style={{padding:"8px 12px",marginBottom:4,background:strikerIdx===i?"rgba(124,255,107,0.12)":p.dismissed?"rgba(255,61,90,0.04)":"var(--bg3)",
                border:`1px solid ${strikerIdx===i?"var(--accent)":p.dismissed?"rgba(255,61,90,0.15)":"var(--border)"}`,
                borderRadius:"var(--rad)",cursor:p.dismissed?"default":"pointer",opacity:p.dismissed?0.4:1,
                display:"flex",justifyContent:"space-between"}}>
              <span style={{fontFamily:"Barlow Condensed",fontSize:14,color:strikerIdx===i?"var(--accent)":"var(--text)",fontWeight:strikerIdx===i?700:400}}>
                {p.name}
                {p.isCaptain&&<span style={{marginLeft:5,fontSize:8,background:"rgba(244,201,93,0.2)",color:"var(--gold)",borderRadius:3,padding:"1px 4px"}}>C</span>}
                {p.isWK&&<span style={{marginLeft:3,fontSize:8,background:"rgba(124,255,107,0.15)",color:"var(--accent)",borderRadius:3,padding:"1px 4px"}}>WK</span>}
              </span>
              <span style={{fontSize:11,color:"var(--muted)",fontFamily:"Barlow Condensed"}}>
                {p.dismissed?"OUT":`${p.runs||0}(${p.balls||0}b)`}
                {strikerIdx===i&&<span style={{color:"var(--accent)",marginLeft:4}}>✓</span>}
              </span>
            </div>
          ))}
        </div>

        {showBowlerChange&&(
          <>
            <div style={{fontSize:11,color:"var(--muted)",letterSpacing:1,marginBottom:6,fontFamily:"Barlow Condensed",fontWeight:700}}>SELECT BOWLER (OPTIONAL)</div>
            <div style={{maxHeight:140,overflowY:"auto",marginBottom:12}}>
              {safeBowlers.filter(p=>p.name!==currentBowlerName).map((p,i)=>(
                <div key={i} onClick={()=>setNewBowler(newBowler===p.name?null:p.name)}
                  style={{padding:"8px 12px",marginBottom:4,background:newBowler===p.name?"rgba(255,107,53,0.12)":"var(--bg3)",
                    border:`1px solid ${newBowler===p.name?"var(--accent2)":"var(--border)"}`,
                    borderRadius:"var(--rad)",cursor:"pointer",display:"flex",justifyContent:"space-between"}}>
                  <span style={{fontFamily:"Barlow Condensed",fontSize:14,color:newBowler===p.name?"var(--accent2)":"var(--text)"}}>{p.name}</span>
                  <span style={{fontSize:11,color:"var(--muted)",fontFamily:"Barlow Condensed"}}>{p.wickets||0}w {p.runsConceded||0}r</span>
                </div>
              ))}
            </div>
          </>
        )}

        <div style={{display:"flex",gap:8}}>
          <button onClick={onCancel} style={{flex:1,padding:10,background:"var(--bg3)",color:"var(--muted)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:14,cursor:"pointer"}}>Skip</button>
          <button onClick={()=>onConfirm({strikerIdx,nonStrikerIdx,newBowler})}
            style={{flex:2,padding:10,background:"var(--accent)",color:"#000",border:"none",borderRadius:"var(--rad)",fontFamily:"Orbitron",fontWeight:700,fontSize:12,cursor:"pointer",letterSpacing:1}}>CONFIRM ✓</button>
        </div>
      </div>
    </div>
  );
}

// ── CHANGE PLAYER DIALOG ─────────────────────────────────────────────────────
function ChangePlayerDialog({ title, players, currentIdx, onSelect, onCancel }) {
  if (!players || players.length === 0) return null;
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.92)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:500, padding:16 }}>
      <div style={{ background:"var(--card)", border:"1px solid var(--accent)", borderRadius:"var(--rad2)", padding:20, width:"100%", maxWidth:340, animation:"fadeInUp 0.25s ease" }}>
        <div style={{ fontFamily:"Orbitron", color:"var(--accent)", fontSize:12, letterSpacing:2, marginBottom:14 }}>{title}</div>
        <div style={{ maxHeight:320, overflowY:"auto" }}>
          {players.map((p, i) => (
            <div key={i} onClick={() => !p.dismissed && onSelect(i)}
              style={{ padding:"11px 14px", marginBottom:6,
                background: currentIdx===i ? "rgba(124,255,107,0.12)" : p.dismissed ? "rgba(255,61,90,0.04)" : "var(--bg3)",
                border:`1px solid ${currentIdx===i?"var(--accent)":p.dismissed?"rgba(255,61,90,0.15)":"var(--border)"}`,
                borderRadius:"var(--rad)", cursor:p.dismissed?"default":"pointer",
                display:"flex", justifyContent:"space-between", alignItems:"center",
                opacity: p.dismissed ? 0.4 : 1 }}>
              <div>
                <span style={{ fontFamily:"Barlow Condensed", fontSize:15, color:currentIdx===i?"var(--accent)":"var(--text)", fontWeight:currentIdx===i?700:400 }}>{p.name}</span>
                {p.isCaptain&&<span style={{ marginLeft:6, fontSize:9, background:"rgba(244,201,93,0.2)", color:"var(--gold)", borderRadius:3, padding:"1px 5px", fontFamily:"Barlow Condensed", fontWeight:700 }}>C</span>}
                {p.isWK&&<span style={{ marginLeft:4, fontSize:9, background:"rgba(124,255,107,0.15)", color:"var(--accent)", borderRadius:3, padding:"1px 5px", fontFamily:"Barlow Condensed", fontWeight:700 }}>WK</span>}
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:12, color:"var(--muted)", fontFamily:"Barlow Condensed" }}>{p.runs||0}({p.balls||0}b)</div>
                {p.dismissed && <div style={{ fontSize:9, color:"var(--danger)", fontFamily:"Barlow Condensed" }}>OUT</div>}
                {currentIdx===i && <div style={{ fontSize:9, color:"var(--accent)", fontFamily:"Barlow Condensed" }}>CURRENT</div>}
                {/* bowler stats */}
                {p.ballsBowled>0 && !p.dismissed && currentIdx!==i && <div style={{ fontSize:10, color:"var(--accent2)", fontFamily:"Barlow Condensed" }}>{p.wickets||0}w {p.runsConceded||0}r</div>}
              </div>
            </div>
          ))}
        </div>
        <button onClick={onCancel} style={{ width:"100%", marginTop:10, padding:"10px 0", background:"var(--bg3)", color:"var(--muted)", border:"1px solid var(--border)", borderRadius:"var(--rad)", fontFamily:"Barlow Condensed", fontWeight:700, fontSize:14, cursor:"pointer" }}>Cancel</button>
      </div>
    </div>
  );
}

// ── SCORING SCREEN ────────────────────────────────────────────────────────────
function ScoringScreen({match,onBall,onWicket,onUndo,onEndInnings,onStumps,onManualStrikeSwap,onLeave,onChangePlayer,onOpenDeclare}){
  if(!match||!match.teams||!match.teams[match.batting]||!match.striker||!match.nonStriker) return null;
  const bt=match.teams[match.batting];
  const isChasing=match.inning>0&&match.format!=="test";
  const target=isChasing?(match.teams[0]?.score||0)+1:null;
  const totalBalls=match.overs*6;
  const ballsLeft=Math.max(0,totalBalls-bt.balls);
  const runsNeeded=target?Math.max(0,target-bt.score):null;
  const currentOver=bt.overs?.[bt.overs.length-1]||[];

  const [showCamera,setShowCamera]=useState(false);
  const [notif,setNotif]=useState(null);
  const [extraType,setExtraType]=useState(null);
  const [showMenu,setShowMenu]=useState(false);
  const [showComm,setShowComm]=useState(false);
  const [changeDialog,setChangeDialog]=useState(null);
  const bt_players=bt.players||[];
  const bw_players=match.teams[match.bowling]?.players||[];

  const notify=(msg,color="var(--accent)")=>{setNotif({msg,color});setTimeout(()=>setNotif(null),1800);};

  const handleRun=(r,type="normal")=>{
    onBall(r,type||extraType||"normal");
    setExtraType(null);
    const msg=type==="wide"?`Wide +${r+1}`:type==="noBall"?`No Ball`:r===4?"FOUR! 🏏":r===6?"SIX! 🚀":r===0?"• Dot ball":`${r} run${r>1?"s":""}`;
    notify(msg,r===6?"var(--accent3)":r===4?"var(--gold)":"var(--accent)");
  };

  const extraMap={"Wide":"wide","No Ball":"noBall","Bye":"bye","Leg Bye":"legBye"};

  return (
    <div style={{minHeight:"100vh",background:"var(--bg)",display:"flex",flexDirection:"column"}}>

      {/* Toast */}
      {notif&&<div style={{position:"fixed",top:16,left:"50%",transform:"translateX(-50%)",background:notif.color,color:["var(--gold)","var(--accent3)"].includes(notif.color)?"#000":"#fff",padding:"9px 20px",borderRadius:30,fontFamily:"Orbitron",fontWeight:700,fontSize:14,zIndex:999,whiteSpace:"nowrap",boxShadow:"0 4px 20px rgba(0,0,0,0.5)"}} className="bounce-in">{notif.msg}</div>}

      {/* ── HEADER ── */}
      <div style={{background:"var(--surface-grad),var(--bg2)",borderBottom:"1px solid var(--border)",padding:"12px 14px 10px",flexShrink:0,boxShadow:"var(--shadow-soft)"}}>
        {/* Toss strip */}
        {match.toss&&<div style={{fontSize:10,color:"var(--muted)",background:"rgba(244,201,93,0.05)",borderRadius:4,padding:"3px 8px",marginBottom:6,fontFamily:"Barlow Condensed",letterSpacing:1}}>🪙 {match.toss}</div>}

        {/* Team + tags */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8,gap:10}}>
          <div style={{fontFamily:"Orbitron",color:"var(--accent)",fontSize:11,letterSpacing:1.5,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{bt.name}</div>
          <div style={{display:"flex",gap:5}}>
            <span style={{fontSize:9,color:"var(--muted)",background:"var(--bg3)",padding:"2px 7px",borderRadius:10,fontFamily:"Barlow Condensed",fontWeight:700}}>{match.format==="test"?`TEST ${["1ST","2ND","3RD","4TH"][match.inning]||`INN ${match.inning+1}`} INN`:`${match.overs}ov`}</span>
            <span style={{fontSize:9,color:"var(--muted)",background:"var(--bg3)",padding:"2px 7px",borderRadius:10,fontFamily:"Barlow Condensed",fontWeight:700}}>{match.ballType?.toUpperCase()}</span>
            {match.isPublic
              ?<span style={{fontSize:9,color:"var(--accent3)",background:"rgba(57,255,20,0.1)",padding:"2px 7px",borderRadius:10,fontFamily:"Barlow Condensed",fontWeight:700}}>📡</span>
              :<span style={{fontSize:9,color:"var(--danger)",background:"rgba(255,61,90,0.1)",padding:"2px 7px",borderRadius:10,fontFamily:"Barlow Condensed",fontWeight:700}}>🔒</span>}
          </div>
        </div>

        {/* Score */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginBottom:8,gap:12}}>
          <div>
            <div style={{fontFamily:"Bebas Neue",fontSize:58,color:"var(--text)",lineHeight:0.9,letterSpacing:1,textShadow:"0 1px 16px rgba(0,0,0,0.25)"}}>
              {bt.score}<span style={{color:"var(--danger)",fontSize:36,opacity:0.9}}>/{bt.wickets}</span>
            </div>
            <div style={{color:"var(--muted)",fontSize:12,marginTop:5,display:"flex",gap:8,flexWrap:"wrap"}}>
              <span>{overStr(bt.balls)} ov</span>
              <span>RR <b style={{color:"var(--text)"}}>{calcRR(bt.score,bt.balls)}</b></span>
              {match.format!=="test"&&<span>{ballsLeft}b left</span>}
            </div>
          </div>
          <div style={{textAlign:"right",background:"rgba(255,255,255,0.035)",border:"1px solid var(--border)",borderRadius:"var(--rad)",padding:"8px 10px",minWidth:88}}>
            {isChasing&&runsNeeded!==null?(
              <div>
                <div style={{fontFamily:"Orbitron",fontSize:22,color:"var(--accent2)",fontWeight:900}}>{runsNeeded}</div>
                <div style={{color:"var(--muted)",fontSize:10}}>runs needed</div>
                <div style={{color:"var(--muted)",fontSize:10}}>in {ballsLeft} balls</div>
                <div style={{color:"var(--accent2)",fontSize:12,fontWeight:700}}>RRR {calcRRR(target,bt.score,ballsLeft)}</div>
              </div>
            ):(
              <div>
                <div style={{color:"var(--muted)",fontSize:10}}>EXTRAS</div>
                <div style={{color:"var(--text)",fontSize:18,fontFamily:"Rajdhani",fontWeight:600}}>{Object.values(bt.extras).reduce((a,b)=>a+b,0)}</div>
                <div style={{color:"var(--muted)",fontSize:10}}>W:{bt.extras.wide} NB:{bt.extras.noBall}</div>
              </div>
            )}
          </div>
        </div>

        {/* Extras when chasing */}
        {isChasing&&<div style={{fontSize:10,color:"var(--muted)",marginBottom:4}}>Extras: {Object.values(bt.extras).reduce((a,b)=>a+b,0)} (W:{bt.extras.wide} NB:{bt.extras.noBall} B:{bt.extras.bye} LB:{bt.extras.legBye})</div>}

        {/* Over dots */}
        <div style={{display:"flex",gap:4,marginBottom:10,flexWrap:"wrap",alignItems:"center"}}>
          <span style={{fontSize:10,color:"var(--muted)",fontFamily:"Barlow Condensed",marginRight:2}}>THIS OVER:</span>
          {currentOver.map((b,i)=><BallDot key={i} ball={b}/>)}
          {currentOver.length<6&&Array(6-currentOver.length).fill(0).map((_,i)=>(<div key={"e"+i} style={{width:26,height:26,borderRadius:"50%",border:"1px dashed var(--border)",flexShrink:0}}/>))}
        </div>

        {/* Striker / Non-striker / Bowler */}
        <div style={{display:"grid",gridTemplateColumns:"1.12fr 1fr 1fr",gap:8}}>
          {/* STRIKER */}
          <div style={{background:"rgba(255,255,255,0.04)",border:"1px solid var(--accent)",borderRadius:"var(--rad)",padding:"8px 9px",position:"relative",boxShadow:"var(--shadow-soft)"}}>
            <div style={{fontSize:8,color:"var(--accent)",letterSpacing:1,fontWeight:700,fontFamily:"Barlow Condensed",display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:2}}>
              <span>⚡ STRIKER</span>
              <span onClick={e=>{e.stopPropagation();setChangeDialog("striker");}} style={{fontSize:10,cursor:"pointer",padding:"1px 4px",background:"rgba(124,255,107,0.15)",borderRadius:3}}>✎</span>
            </div>
            <div onClick={()=>onOpenDeclare("striker")} style={{cursor:"pointer"}}>
              <div style={{fontSize:13,color:"var(--text)",fontFamily:"Rajdhani",fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{match.striker?.name||"—"}</div>
              <div style={{fontSize:11,display:"flex",gap:5,marginTop:1}}>
                <span style={{color:"var(--accent)",fontWeight:700}}>{match.striker?.runs||0}</span>
                <span style={{color:"var(--muted)"}}>({match.striker?.balls||0}b)</span>
                <span style={{color:"var(--muted)",fontSize:9}}>SR {match.striker?.balls>0?((match.striker.runs/match.striker.balls)*100).toFixed(0):0}</span>
              </div>
              <div style={{fontSize:7,color:"var(--accent)",opacity:0.5,fontFamily:"Barlow Condensed",marginTop:1}}>TAP TO DECLARE</div>
            </div>
          </div>

          {/* NON-STRIKER */}
          <div style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:"var(--rad)",padding:"8px 9px",position:"relative"}}>
            <div style={{fontSize:8,color:"var(--muted)",letterSpacing:1,fontWeight:700,fontFamily:"Barlow Condensed",display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:2}}>
              <span>NON-STRIKE</span>
              <span onClick={e=>{e.stopPropagation();setChangeDialog("nonStriker");}} style={{fontSize:10,cursor:"pointer",padding:"1px 4px",background:"rgba(255,255,255,0.08)",borderRadius:3,color:"var(--muted)"}}>✎</span>
            </div>
            <div onClick={()=>onOpenDeclare("nonStriker")} style={{cursor:"pointer"}}>
              <div style={{fontSize:13,color:"var(--text)",fontFamily:"Rajdhani",fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{match.nonStriker?.name||"—"}</div>
              <div style={{fontSize:11,display:"flex",gap:5,marginTop:1}}>
                <span style={{color:"var(--muted)"}}>{match.nonStriker?.runs||0}</span>
                <span style={{color:"var(--muted)"}}>({match.nonStriker?.balls||0}b)</span>
              </div>
              <div style={{fontSize:7,color:"var(--muted)",opacity:0.5,fontFamily:"Barlow Condensed",marginTop:1}}>TAP TO DECLARE</div>
            </div>
          </div>

          {/* BOWLER */}
          <div style={{background:"var(--bg3)",border:"1px solid rgba(255,107,53,0.25)",borderRadius:"var(--rad)",padding:"8px 9px"}}>
            <div style={{fontSize:8,color:"var(--accent2)",letterSpacing:1,fontWeight:700,fontFamily:"Barlow Condensed",display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:2}}>
              <span>BOWLING</span>
              <span onClick={e=>{e.stopPropagation();setChangeDialog("bowler");}} style={{fontSize:10,cursor:"pointer",padding:"1px 4px",background:"rgba(255,107,53,0.15)",borderRadius:3,color:"var(--accent2)"}}>✎</span>
            </div>
            <div style={{fontSize:13,color:"var(--text)",fontFamily:"Rajdhani",fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{match.currentBowler?.name||"—"}</div>
            <div style={{fontSize:11,color:"var(--muted)",marginTop:1}}>{match.currentBowler?.wickets||0}/{match.currentBowler?.runsConceded||0} <span style={{fontSize:9}}>{overStr(match.currentBowler?.ballsBowled||0)}ov</span></div>
          </div>
        </div>
      </div>

      {/* ── CONTROLS ── */}
      <div style={{flex:1,overflowY:"auto",padding:"12px 14px 16px"}}>

        {/* Pitch Map */}
        <button onClick={()=>setShowCamera(s=>!s)} style={{width:"100%",padding:"9px 0",marginBottom:10,background:showCamera?"rgba(255,255,255,0.06)":"var(--bg3)",color:"var(--accent)",border:`1px solid ${showCamera?"var(--accent)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:13,letterSpacing:0.5,cursor:"pointer"}}>
          {showCamera?"🏏 HIDE PITCH MAP":"🏏 SHOW PITCH MAP"}
        </button>
        {showCamera&&<PitchMapScorer zones={match.zones} onDetect={r=>{if(r!=null){handleRun(r,"camera");}}} active={showCamera}/>}

        {/* Extra mode banner */}
        {extraType&&(
          <div style={{background:"rgba(255,107,53,0.1)",border:"1px solid var(--accent2)",borderRadius:"var(--rad)",padding:"7px 12px",marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{color:"var(--accent2)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:13,letterSpacing:1}}>MODE: {extraType.toUpperCase()} — tap runs</span>
            <button onClick={()=>setExtraType(null)} style={{background:"none",border:"none",color:"var(--muted)",fontSize:18,cursor:"pointer",lineHeight:1}}>✕</button>
          </div>
        )}

        {/* Run buttons */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:10}}>
          {[0,1,2,3,4,6].map(r=>(
            <button key={r} onClick={()=>handleRun(r,extraType||"normal")}
              style={{padding:"18px 0",
                background:r===4?"linear-gradient(180deg,rgba(244,201,93,0.14),rgba(244,201,93,0.045))":r===6?"linear-gradient(180deg,rgba(82,189,214,0.16),rgba(82,189,214,0.045))":"var(--surface-grad),var(--bg3)",
                color:r===4?"var(--gold)":r===6?"var(--accent3)":r===0?"var(--muted)":"var(--text)",
                border:`1px solid ${r===4?"rgba(244,201,93,0.42)":r===6?"rgba(82,189,214,0.42)":"var(--border)"}`,
                borderRadius:"var(--rad2)",fontFamily:"Bebas Neue",fontSize:r===6?34:r===4?26:22,
                letterSpacing:1,cursor:"pointer",
                boxShadow:"var(--shadow-soft)"}}>
              {r===0?"•":r}
            </button>
          ))}
        </div>

        {/* Extras */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:10}}>
          {["Wide","No Ball","Bye","Leg Bye"].map(e=>(
            <button key={e} onClick={()=>setExtraType(prev=>prev===extraMap[e]?null:extraMap[e])} style={{padding:"11px 0",background:extraType===extraMap[e]?"rgba(243,122,69,0.15)":"var(--bg3)",color:extraType===extraMap[e]?"var(--accent2)":"var(--muted)",border:`1px solid ${extraType===extraMap[e]?"var(--accent2)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:14,letterSpacing:0.5,cursor:"pointer"}}>
              {e.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr",gap:7,marginBottom:10}}>
          <button onClick={onWicket} style={{padding:"14px 0",background:"linear-gradient(135deg,rgba(255,64,96,0.2),rgba(255,64,96,0.05))",color:"var(--danger)",border:"1px solid rgba(255,64,96,0.5)",borderRadius:"var(--rad2)",fontFamily:"Bebas Neue",fontSize:18,letterSpacing:2,cursor:"pointer",boxShadow:"0 0 20px rgba(255,64,96,0.15)"}}>🔴 WICKET</button>
          <button onClick={onUndo} style={{padding:"14px 0",background:"var(--bg3)",color:"var(--muted)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:13,cursor:"pointer"}}>↩ UNDO</button>
          <button onClick={()=>setShowMenu(s=>!s)} style={{padding:"14px 0",background:showMenu?"rgba(124,255,107,0.08)":"var(--bg3)",color:showMenu?"var(--accent)":"var(--muted)",border:`1px solid ${showMenu?"var(--accent)":"var(--border)"}`,borderRadius:"var(--rad2)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:18,cursor:"pointer"}}>⚙️</button>
        </div>

        {/* ⚙️ Menu */}
        {showMenu&&(
          <div style={{background:"var(--bg2)",border:"1px solid var(--border)",borderRadius:"var(--rad)",padding:12,marginBottom:8}}>
            <div style={{fontSize:10,color:"var(--muted)",letterSpacing:2,fontFamily:"Barlow Condensed",fontWeight:700,marginBottom:8}}>MORE OPTIONS</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7}}>
              <button onClick={()=>{onEndInnings();setShowMenu(false);}} style={{padding:"10px 0",background:"rgba(255,107,53,0.1)",color:"var(--accent2)",border:"1px solid rgba(255,107,53,0.3)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:12,cursor:"pointer",letterSpacing:1}}>📋 DECLARE INN</button>
              <button onClick={()=>{onManualStrikeSwap();setShowMenu(false);}} style={{padding:"10px 0",background:"rgba(124,255,107,0.06)",color:"var(--accent)",border:"1px solid rgba(124,255,107,0.2)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:12,cursor:"pointer",letterSpacing:1}}>🔄 SWAP STRIKE</button>
              {match?.isPublic
                ?<button onClick={()=>{const id=match?.matchId||"";const link=`${window.location.origin}?live=${id}`;navigator.clipboard?.writeText(link).catch(()=>{});navigator.share?.({title:"Watch Live on CricScan",url:link}).catch(()=>{});setShowMenu(false);}} style={{padding:"10px 0",background:"rgba(57,255,20,0.06)",color:"var(--accent3)",border:"1px solid rgba(57,255,20,0.2)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:12,cursor:"pointer",letterSpacing:1,gridColumn:"span 2"}}>📡 SHARE LIVE LINK</button>
                :<div style={{padding:"10px 0",background:"rgba(255,61,90,0.05)",color:"rgba(255,61,90,0.4)",border:"1px solid rgba(255,61,90,0.1)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:11,letterSpacing:1,textAlign:"center",gridColumn:"span 2"}}>🔒 PRIVATE MATCH</div>
              }
            </div>
            {match.format==="test"&&(
              <>
                <div style={{fontSize:10,color:"var(--muted)",letterSpacing:2,fontFamily:"Barlow Condensed",fontWeight:700,margin:"10px 0 6px"}}>TEST BREAKS</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7}}>
                  {[["🌙","STUMPS"],["☕","TEA"],["🍽","LUNCH"],["🌧","RAIN"]].map(([icon,label])=>(
                    <button key={label} onClick={()=>{onStumps(`${icon} ${label}`);setShowMenu(false);}} style={{padding:"9px 0",background:"rgba(124,255,107,0.04)",color:"var(--muted)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:12,cursor:"pointer",letterSpacing:1}}>{icon} {label}</button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Commentary */}
        <button onClick={()=>setShowComm(s=>!s)} style={{width:"100%",padding:"7px 0",background:"transparent",color:"var(--muted)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:12,letterSpacing:1,cursor:"pointer",marginBottom:showComm?6:0}}>
          {showComm?"▲ HIDE COMMENTARY":"▼ SHOW COMMENTARY"}
        </button>
        {showComm&&(
          <div style={{background:"var(--bg2)",borderRadius:"var(--rad)",padding:"8px 10px",maxHeight:140,overflowY:"auto"}}>
            {[...(bt.commentary||[])].reverse().slice(0,15).map((c,i)=>(
              <div key={i} style={{fontSize:12,color:i===0?"var(--text)":"var(--muted)",borderBottom:"1px solid var(--border)",padding:"4px 0",lineHeight:1.4}}>{c}</div>
            ))}
            {!bt.commentary?.length&&<div style={{color:"var(--muted)",fontSize:12}}>No commentary yet...</div>}
          </div>
        )}

        {/* Leave Match */}
        <div style={{marginTop:20,paddingTop:14,borderTop:"1px solid var(--border)"}}>
          <button onClick={onLeave} style={{width:"100%",padding:"12px 0",background:"transparent",color:"var(--danger)",border:"1px solid rgba(255,61,90,0.3)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:14,letterSpacing:2,cursor:"pointer"}}>
            ✕ LEAVE MATCH
          </button>
          <div style={{textAlign:"center",fontSize:10,color:"var(--muted)",marginTop:6,fontFamily:"Barlow Condensed"}}>Match progress will be saved</div>
        </div>
      </div>

      {/* Change Player Dialogs */}
      {changeDialog==="striker"&&<ChangePlayerDialog title="CHANGE STRIKER" players={bt_players} currentIdx={match.strikerIdx} onSelect={idx=>{onChangePlayer("striker",idx);setChangeDialog(null);}} onCancel={()=>setChangeDialog(null)}/>}
      {changeDialog==="nonStriker"&&<ChangePlayerDialog title="CHANGE NON-STRIKER" players={bt_players} currentIdx={match.nonStrikerIdx} onSelect={idx=>{onChangePlayer("nonStriker",idx);setChangeDialog(null);}} onCancel={()=>setChangeDialog(null)}/>}
      {changeDialog==="bowler"&&<ChangePlayerDialog title="CHANGE BOWLER" players={bw_players} currentIdx={match.currentBowlerIdx} onSelect={idx=>{onChangePlayer("bowler",idx);setChangeDialog(null);}} onCancel={()=>setChangeDialog(null)}/>}
    </div>
  );
}

// ── WICKET DIALOG ─────────────────────────────────────────────────────────────
function WicketDialog({batters,fieldingTeam,onConfirm,onCancel}){
  const [outBatter,setOutBatter]=useState(0);
  const [dismissal,setDismissal]=useState("Bowled");
  const [fielder,setFielder]=useState("");
  const [runsOnBall,setRunsOnBall]=useState(0);
  const dismissals=["Bowled","Caught","LBW","Run Out","Stumped","Hit Wicket","Handled Ball","Obstructing Field","Timed Out","Hit Ball Twice"];
  const needsFielder=["Caught","Run Out","Stumped"].includes(dismissal);
  const ss={width:"100%",padding:"9px 12px",background:"var(--bg3)",color:"var(--text)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontSize:15,marginBottom:10};
  const safeBatters=(batters||[]).filter(Boolean);
  const safeFielders=(fieldingTeam||[]).filter(Boolean);
  if(safeBatters.length===0) return null;
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.9)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:500,padding:16}}>
      <div style={{background:"var(--card)",border:"1px solid var(--danger)",borderRadius:"var(--rad2)",padding:20,width:"100%",maxWidth:380,animation:"fadeInUp 0.25s ease"}}>
        <div style={{fontFamily:"Orbitron",color:"var(--danger)",fontSize:14,marginBottom:14,letterSpacing:2}}>🔴 WICKET!</div>
        <Label>OUT BATTER</Label>
        <select value={outBatter} onChange={e=>setOutBatter(Number(e.target.value))} style={ss}>
          {safeBatters.map((b,i)=><option key={i} value={i}>{b?.name||"Batter "+(i+1)} — {b?.runs||0}({b?.balls||0})</option>)}
        </select>
        <Label>DISMISSAL TYPE</Label>
        <select value={dismissal} onChange={e=>setDismissal(e.target.value)} style={ss}>
          {dismissals.map(d=><option key={d}>{d}</option>)}
        </select>
        {needsFielder&&<>
          <Label>{dismissal==="Caught"?"CAUGHT BY":dismissal==="Run Out"?"RUN OUT BY":"STUMPED BY"}</Label>
          <select value={fielder} onChange={e=>setFielder(e.target.value)} style={ss}>
            <option value="">— Select fielder —</option>
            {safeFielders.map((p,i)=><option key={i} value={p?.name||""}>{p?.name||"Fielder "+(i+1)}</option>)}
          </select>
        </>}
        <div style={{marginBottom:12}}>
          <div style={{fontSize:11,color:"var(--muted)",letterSpacing:1,marginBottom:6,fontFamily:"Barlow Condensed",fontWeight:700}}>RUNS SCORED ON THIS BALL</div>
          <div style={{display:"flex",gap:6}}>
            {[0,1,2,3,4,6].map(r=>(
              <button key={r} onClick={()=>setRunsOnBall(r)}
                style={{flex:1,padding:"10px 0",background:runsOnBall===r?"var(--accent)":"var(--bg3)",color:runsOnBall===r?"#000":"var(--text)",border:`1px solid ${runsOnBall===r?"var(--accent)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Orbitron",fontWeight:700,fontSize:15,cursor:"pointer"}}>
                {r===0?"•":r}
              </button>
            ))}
          </div>
          <div style={{fontSize:10,color:"var(--muted)",marginTop:4,fontFamily:"Barlow Condensed"}}>e.g. Run Out on a 2 → select 2</div>
        </div>
        <div style={{display:"flex",gap:8,marginTop:4}}>
          <button onClick={onCancel} style={{flex:1,padding:11,background:"var(--bg3)",color:"var(--muted)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:14,cursor:"pointer"}}>Cancel</button>
          <button onClick={()=>onConfirm({outIdx:outBatter,dismissal,fielder,runsOnBall})} style={{flex:1,padding:11,background:"var(--danger)",color:"#fff",border:"none",borderRadius:"var(--rad)",fontFamily:"Orbitron",fontWeight:700,fontSize:12,cursor:"pointer",letterSpacing:1}}>CONFIRM OUT</button>
        </div>
      </div>
    </div>
  );
}

// ── BOWLER SELECT ─────────────────────────────────────────────────────────────
function BowlerSelectDialog({players,currentBowler,onSelect}){
  const [sel,setSel]=useState(null);
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.9)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:150,padding:16}}>
      <div style={{background:"var(--card)",border:"1px solid var(--accent2)",borderRadius:"var(--rad2)",padding:20,width:"100%",maxWidth:360,animation:"fadeInUp 0.25s ease"}}>
        <div style={{fontFamily:"Orbitron",color:"var(--accent2)",fontSize:12,marginBottom:4,letterSpacing:2}}>NEW OVER</div>
        <div style={{fontFamily:"Orbitron",color:"var(--accent2)",fontSize:14,marginBottom:14,letterSpacing:2}}>SELECT BOWLER</div>
        <div style={{maxHeight:260,overflowY:"auto"}}>
          {players.filter(p=>p.name!==currentBowler).map((p,i)=>(
            <div key={i} onClick={()=>setSel(p.name)} style={{padding:"11px 14px",marginBottom:6,background:sel===p.name?"rgba(255,107,53,0.15)":"var(--bg3)",border:`1px solid ${sel===p.name?"var(--accent2)":"var(--border)"}`,borderRadius:"var(--rad)",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontFamily:"Barlow Condensed",fontSize:15,color:sel===p.name?"var(--accent2)":"var(--text)",fontWeight:sel===p.name?700:400}}>{p.name}</span>
              <span style={{color:"var(--muted)",fontSize:12,fontFamily:"Barlow Condensed"}}>{overStr(p.ballsBowled||0)}ov · {p.wickets||0}/{p.runsConceded||0}</span>
            </div>
          ))}
        </div>
        <button onClick={()=>sel&&onSelect(sel)} disabled={!sel} style={{width:"100%",marginTop:10,padding:11,background:sel?"var(--accent2)":"var(--bg3)",color:sel?"#fff":"var(--muted)",border:"none",borderRadius:"var(--rad)",fontFamily:"Orbitron",fontWeight:700,fontSize:12,cursor:sel?"pointer":"default",letterSpacing:1}}>BOWL THIS OVER ▶</button>
      </div>
    </div>
  );
}

// ── STRIKE SWAP DIALOG ────────────────────────────────────────────────────────
function StrikeSwapDialog({striker,nonStriker,onConfirm,onCancel}){
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.9)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:150,padding:20}}>
      <div style={{background:"var(--card)",border:"1px solid var(--accent)",borderRadius:"var(--rad2)",padding:22,width:"100%",maxWidth:300,textAlign:"center",animation:"fadeInUp 0.25s ease"}}>
        <div style={{fontSize:36,marginBottom:8}}>🔄</div>
        <div style={{fontFamily:"Orbitron",color:"var(--accent)",fontSize:12,letterSpacing:2,marginBottom:10}}>CHANGE STRIKE?</div>
        <div style={{color:"var(--muted)",fontSize:13,marginBottom:4,lineHeight:1.6}}>
          <b style={{color:"var(--accent)"}}>{striker?.name}</b> scored an odd number of runs.<br/>
          Should <b style={{color:"var(--text)"}}>{nonStriker?.name}</b> take strike?
        </div>
        <div style={{display:"flex",gap:8,marginTop:16}}>
          <button onClick={onCancel} style={{flex:1,padding:"12px 0",background:"var(--bg3)",color:"var(--muted)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:14,cursor:"pointer",letterSpacing:1}}>NO CHANGE</button>
          <button onClick={onConfirm} style={{flex:1,padding:"12px 0",background:"var(--accent)",color:"#000",border:"none",borderRadius:"var(--rad)",fontFamily:"Orbitron",fontWeight:700,fontSize:12,cursor:"pointer",letterSpacing:1}}>YES SWAP ✓</button>
        </div>
      </div>
    </div>
  );
}


// ── INNINGS BREAK DIALOG ─────────────────────────────────────────────────────
function InningsBreakDialog({ inningNum, nextTeam, isLastInnings, onStartInnings, onStumps, onEndMatch }) {
  const [showBreak, setShowBreak] = useState(false);
  const inningsLabel = ["1st","2nd","3rd","4th"];

  if (showBreak) {
    return (
      <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.96)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:600, padding:16 }}>
        <div style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:"var(--rad2)", padding:24, width:"100%", maxWidth:340, textAlign:"center" }}>
          <div style={{ fontSize:36, marginBottom:10 }}>⏸️</div>
          <div style={{ fontFamily:"Orbitron", color:"var(--accent)", fontSize:13, letterSpacing:2, marginBottom:6 }}>SELECT BREAK</div>
          <div style={{ color:"var(--muted)", fontSize:13, marginBottom:20, fontFamily:"Barlow Condensed" }}>
            Match will be saved and you can resume later
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {[["🌙 STUMPS","STUMPS"],["☕ TEA BREAK","TEA"],["🍽 LUNCH BREAK","LUNCH"],["🌧 RAIN DELAY","RAIN"]].map(([label,type])=>(
              <button key={type} onClick={()=>onStumps(label)}
                style={{ padding:"12px 0", background:"var(--bg3)", color:"var(--muted)", border:"1px solid var(--border)", borderRadius:"var(--rad)", fontFamily:"Barlow Condensed", fontWeight:700, fontSize:14, cursor:"pointer", letterSpacing:1 }}>
                {label}
              </button>
            ))}
            <button onClick={()=>setShowBreak(false)} style={{ padding:"10px 0", background:"transparent", color:"var(--muted)", border:"none", fontFamily:"Barlow Condensed", fontSize:13, cursor:"pointer", marginTop:4 }}>← Back</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.96)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:600, padding:16 }}>
      <div style={{ background:"var(--card)", border:"1px solid var(--accent)", borderRadius:"var(--rad2)", padding:24, width:"100%", maxWidth:360, textAlign:"center" }}>
        <div style={{ fontSize:44, marginBottom:10 }}>🏏</div>
        <div style={{ fontFamily:"Orbitron", color:"var(--accent)", fontSize:13, letterSpacing:2, marginBottom:6 }}>
          INNINGS {inningNum} COMPLETE
        </div>
        {!isLastInnings ? (
          <>
            <div style={{ color:"var(--text)", fontSize:15, fontFamily:"Barlow Condensed", fontWeight:700, marginBottom:4 }}>
              {inningsLabel[inningNum]} Innings — {nextTeam}
            </div>
            <div style={{ color:"var(--muted)", fontSize:12, fontFamily:"Barlow Condensed", marginBottom:24 }}>
              What would you like to do?
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              <button onClick={onStartInnings}
                style={{ padding:"14px 0", background:"linear-gradient(135deg,var(--accent),#43d84e)", color:"#000", border:"none", borderRadius:"var(--rad2)", fontFamily:"Orbitron", fontWeight:700, fontSize:13, cursor:"pointer", letterSpacing:2 }}>
                ▶ START {inningsLabel[inningNum].toUpperCase()} INNINGS
              </button>
              <button onClick={()=>setShowBreak(true)}
                style={{ padding:"13px 0", background:"rgba(244,201,93,0.08)", color:"var(--gold)", border:"1px solid rgba(244,201,93,0.3)", borderRadius:"var(--rad2)", fontFamily:"Barlow Condensed", fontWeight:700, fontSize:14, cursor:"pointer", letterSpacing:1 }}>
                ⏸️ TAKE A BREAK / STUMPS
              </button>
            </div>
          </>
        ) : (
          <>
            <div style={{ color:"var(--muted)", fontSize:13, fontFamily:"Barlow Condensed", marginBottom:24 }}>
              All 4 innings complete. End the match?
            </div>
            <button onClick={onEndMatch}
              style={{ width:"100%", padding:"14px 0", background:"linear-gradient(135deg,var(--gold),#c9972c)", color:"#000", border:"none", borderRadius:"var(--rad2)", fontFamily:"Orbitron", fontWeight:700, fontSize:13, cursor:"pointer", letterSpacing:2 }}>
              🏆 END MATCH
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ── STUMPS / BREAK DIALOG ─────────────────────────────────────────────────────
function StumpsDialog({type,onResume,onEnd}){
  const icon=type.includes("STUMPS")?"🌙":type.includes("TEA")?"☕":type.includes("LUNCH")?"🍽":"🌧";
  const msgs={"🌙":"Day's play is over. Stumps are drawn.","☕":"Tea break. Players are off the field.","🍽":"Lunch break. Players are off the field.","🌧":"Rain has stopped play."};
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:20}}>
      <div style={{background:"var(--card)",border:"1px solid var(--accent)",borderRadius:"var(--rad2)",padding:28,width:"100%",maxWidth:300,textAlign:"center",animation:"fadeInUp 0.25s ease"}}>
        <div style={{fontSize:48,marginBottom:10}}>{icon}</div>
        <div style={{fontFamily:"Orbitron",color:"var(--accent)",fontSize:14,letterSpacing:2,marginBottom:8}}>{type}</div>
        <div style={{color:"var(--muted)",fontSize:13,marginBottom:22,lineHeight:1.6}}>{msgs[icon]||"Play is paused."}</div>
        <div style={{display:"flex",gap:8}}>
          <button onClick={onEnd} style={{flex:1,padding:11,background:"var(--bg3)",color:"var(--muted)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:13,cursor:"pointer"}}>End Day</button>
          <button onClick={onResume} style={{flex:1,padding:11,background:"var(--accent)",color:"#000",border:"none",borderRadius:"var(--rad)",fontFamily:"Orbitron",fontWeight:700,fontSize:12,cursor:"pointer",letterSpacing:1}}>RESUME ▶</button>
        </div>
      </div>
    </div>
  );
}

// ── SCORECARD SCREEN ──────────────────────────────────────────────────────────
function ScorecardScreen({match,onBack}){
  const [tab,setTab]=useState(0);
  const t=match.teams[tab];
  const bwTeam=match.teams[1-tab];
  return (
    <div style={{minHeight:"100vh",background:"var(--bg)",display:"flex",flexDirection:"column"}}>
      <div style={{background:"linear-gradient(135deg,#0d1a14,#10281d)",borderBottom:"1px solid var(--border)",padding:"12px 14px",display:"flex",alignItems:"center",gap:10}}>
        <button onClick={onBack} style={{background:"none",border:"none",color:"var(--accent)",fontSize:22,cursor:"pointer",lineHeight:1}}>←</button>
        <div style={{fontFamily:"Orbitron",color:"var(--accent)",fontSize:13,letterSpacing:2}}>SCORECARD</div>
        {match.format&&<span style={{marginLeft:"auto",fontSize:10,color:"var(--muted)",background:"var(--bg3)",padding:"2px 8px",borderRadius:10,fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:1}}>{match.format.toUpperCase()} · {match.ballType?.toUpperCase()}</span>}
      </div>
      {match.toss&&<div style={{padding:"4px 14px 6px",fontSize:10,color:"var(--muted)",fontFamily:"Barlow Condensed",letterSpacing:1}}>🪙 {match.toss}</div>}
      <div style={{display:"flex",borderBottom:"1px solid var(--border)"}}>
        {match.teams.map((tm,i)=>(<button key={i} onClick={()=>setTab(i)} style={{flex:1,padding:"10px 0",background:tab===i?"var(--bg3)":"transparent",color:tab===i?"var(--accent)":"var(--muted)",border:"none",borderBottom:tab===i?"2px solid var(--accent)":"2px solid transparent",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:13,cursor:"pointer",letterSpacing:1}}>{tm.name}</button>))}
      </div>
      <div style={{flex:1,overflowY:"auto",padding:14}}>
        <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:14,marginBottom:14}}>
          <div style={{fontFamily:"Orbitron",color:"var(--accent)",fontSize:24,fontWeight:900,marginBottom:4}}>{t.score}<span style={{color:"var(--danger)",fontSize:16}}>/{t.wickets}</span></div>
          <div style={{display:"flex",gap:14,color:"var(--muted)",fontSize:12}}>
            <span>Overs: {overStr(t?.balls||0)}</span>
            <span>RR: <b style={{color:"var(--text)"}}>{calcRR(t?.score||0,t?.balls||0)}</b></span>
          </div>
          <div style={{color:"var(--muted)",fontSize:11,marginTop:4}}>Extras: {Object.values(t.extras).reduce((a,b)=>a+b,0)} (W:{t.extras.wide} NB:{t.extras.noBall} B:{t.extras.bye} LB:{t.extras.legBye})</div>
        </div>
        <SectionHead>BATTING</SectionHead>
        <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad)",overflow:"hidden",marginBottom:14}}>
          <TableRow header cells={["BATTER","R","B","4s","6s","SR"]}/>
          {t.players.map((p,i)=>(
            <TableRow key={i} cells={[
              <span key="n">
                <span style={{fontWeight:p.dismissed?400:600,display:"flex",alignItems:"center",gap:3,flexWrap:"wrap"}}>
                  {p.name}
                  {!p.dismissed&&<span style={{color:"var(--accent3)",fontSize:9}}> *</span>}
                  {p.isCaptain&&<span style={{fontSize:8,background:"rgba(244,201,93,0.2)",color:"var(--gold)",borderRadius:3,padding:"1px 4px",fontFamily:"Barlow Condensed",fontWeight:700}}>C</span>}
                  {p.isWK&&<span style={{fontSize:8,background:"rgba(124,255,107,0.15)",color:"var(--accent)",borderRadius:3,padding:"1px 4px",fontFamily:"Barlow Condensed",fontWeight:700}}>WK</span>}
                </span>
                {p.dismissed&&<span style={{display:"block",color:"var(--muted)",fontSize:9,fontWeight:400}}>{p.dismissal}{p.catchBy?` (${p.catchBy})`:""}</span>}
              </span>,
              p.runs||0,p.balls||0,p.fours||0,p.sixes||0,
              p.balls>0?((p.runs/p.balls)*100).toFixed(0):"-"
            ]}/>
          ))}
        </div>
        <SectionHead>BOWLING</SectionHead>
        <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad)",overflow:"hidden",marginBottom:14}}>
          <TableRow header cells={["BOWLER","O","M","R","W","ECO"]}/>
          {bwTeam.players.filter(p=>(p.ballsBowled||0)>0).map((p,i)=>(
            <TableRow key={i} cells={[p.name,overStr(p.ballsBowled||0),p.maidens||0,p.runsConceded||0,p.wickets||0,((p.runsConceded||0)/(p.ballsBowled||1)*6).toFixed(2)]}/>
          ))}
        </div>
        {t.fow?.length>0&&<>
          <SectionHead>FALL OF WICKETS</SectionHead>
          <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:14}}>
            {t.fow.map((f,i)=>(<div key={i} style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:"var(--rad)",padding:"3px 8px",fontSize:11,color:"var(--muted)"}}>{i+1}‑{f.score} ({f.name}, {f.over})</div>))}
          </div>
        </>}
        {t.commentary?.length>0&&<>
          <SectionHead>COMMENTARY</SectionHead>
          <div style={{background:"var(--bg2)",borderRadius:"var(--rad)",padding:"8px 10px"}}>
            {[...t.commentary].reverse().map((c,i)=>(<div key={i} style={{fontSize:12,color:i===0?"var(--text)":"var(--muted)",borderBottom:"1px solid var(--border)",padding:"5px 0",lineHeight:1.4}}>{c}</div>))}
          </div>
        </>}
      </div>
    </div>
  );
}

// ── RESULT SCREEN ─────────────────────────────────────────────────────────────
function ResultScreen({match,onNewMatch,onShare}){
  const [tab,setTab]=useState("awards");
  if(!match||!match.teams||!match.teams[0]||!match.teams[1]) return null;
  const [t0,t1]=match.teams;
  const isTest=match.format==="test";

  // ── Auto-analyse all players ──
  const all=[...(t0.players||[]).map(p=>({...p,team:t0.name})),...(t1.players||[]).map(p=>({...p,team:t1.name}))];
  if(!all.length) return null;

  // POTM score = weighted formula
  const potmScore=p=>{
    const batSR=p.balls>0?(p.runs/p.balls)*100:0;
    const batScore=(p.runs||0)*1.2 + (p.fours||0)*0.5 + (p.sixes||0)*1.5 + (batSR>130?10:batSR>100?5:0);
    const bowlEco=p.ballsBowled>0?(p.runsConceded/p.ballsBowled)*6:99;
    const bowlScore=(p.wickets||0)*25 + (bowlEco<6?10:bowlEco<8?5:0) + (p.maidens||0)*5;
    const fieldScore=((p.catches||0)+(p.runOuts||0))*10 + (p.stumpings||0)*12;
    return batScore+bowlScore+fieldScore;
  };

  const potm=all.length>0?all.reduce((a,b)=>potmScore(b)>potmScore(a)?b:a,all[0]):{name:"—",team:""};

  // Best batter = most runs, tiebreak by SR
  const batters=all.filter(p=>(p.balls||0)>0);
  const bestBatter=batters.length>0?batters.reduce((a,b)=>{
    if((b.runs||0)!==(a.runs||0))return(b.runs||0)>(a.runs||0)?b:a;
    return((b.runs/b.balls)>(a.runs/a.balls))?b:a;
  },batters[0]):all[0]||{name:"—",runs:0,balls:0,team:""};

  // Best bowler = most wickets, tiebreak by economy
  const bowlers=all.filter(p=>(p.ballsBowled||0)>0);
  const bestBowler=bowlers.length?bowlers.reduce((a,b)=>{
    if((b.wickets||0)!==(a.wickets||0))return(b.wickets||0)>(a.wickets||0)?b:a;
    const ea=(a.runsConceded||0)/(a.ballsBowled||1);const eb=(b.runsConceded||0)/(b.ballsBowled||1);
    return eb<ea?b:a;
  },bowlers[0]):null;

  // Best fielder = most dismissals
  const bestFielder=all.length>0?all.reduce((a,b)=>((b.catches||0)+(b.runOuts||0)+(b.stumpings||0))>((a.catches||0)+(a.runOuts||0)+(a.stumpings||0))?b:a,all[0]):{name:"—",team:""};

  // Impact player = highest potm score excluding POTM winner (so 2 different players)
  const impactPool=all.filter(p=>p.name!==potm.name);
  const impact=impactPool.length>0?impactPool.reduce((a,b)=>potmScore(b)>potmScore(a)?b:a,impactPool[0]):{name:"—",team:""};

  const result=t0.score>t1.score?`${t0.name} won by ${t0.score-t1.score} runs!`:t1.score>t0.score?`${t1.name} won by ${10-t1.wickets} wickets!`:"Match Tied!";

  // For test: build innings history from match.inningsHistory
  const innings=match.inningsHistory||[];

  const tabs=["awards",...(isTest?innings.map((_,i)=>`inn${i}`):[])];

  return (
    <div style={{minHeight:"100vh",background:"radial-gradient(ellipse at 50% 0%,#10281d 0%,#050806 60%)",display:"flex",flexDirection:"column",paddingBottom:30}}>

      {/* Result banner */}
      <div style={{textAlign:"center",padding:"24px 18px 16px",animation:"fadeInUp 0.5s ease"}}>
        <div style={{fontSize:50,marginBottom:8}}>🏆</div>
        <div style={{fontFamily:"Bebas Neue",fontSize:32,color:"var(--gold)",marginBottom:10,lineHeight:1.1,letterSpacing:2}} className="glow-o">{result}</div>
        <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap"}}>
          {[t0,t1].map((t,i)=>(<div key={i} style={{background:"var(--card)",borderRadius:"var(--rad)",padding:"8px 14px",border:"1px solid var(--border)",textAlign:"center"}}>
            <div style={{fontSize:10,color:"var(--muted)",fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:1}}>{t.name}</div>
            <div style={{fontFamily:"Orbitron",fontSize:18,color:"var(--text)",fontWeight:700}}>{t.score}<span style={{color:"var(--danger)",fontSize:13}}>/{t.wickets}</span></div>
            <div style={{fontSize:10,color:"var(--muted)"}}>{overStr(t?.balls||0)} ov</div>
          </div>))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",borderBottom:"1px solid var(--border)",background:"var(--bg2)",overflowX:"auto"}}>
        <NavBtn active={tab==="awards"} onClick={()=>setTab("awards")} label="AWARDS"/>
        {isTest&&innings.map((inn,i)=>(<NavBtn key={i} active={tab===`inn${i}`} onClick={()=>setTab(`inn${i}`)} label={`INN ${i+1}`}/>))}
      </div>

      <div style={{flex:1,overflowY:"auto",padding:16}}>

        {/* ── AWARDS TAB ── */}
        {tab==="awards"&&<>
          {/* POTM — auto selected */}
          <Card title="🏅 PLAYER OF THE MATCH" style={{marginBottom:14}}>
            <div style={{background:"rgba(244,201,93,0.07)",border:"1px solid rgba(244,201,93,0.25)",borderRadius:"var(--rad)",padding:"14px 16px",textAlign:"center"}}>
              <div style={{fontSize:32,marginBottom:6}}>⭐</div>
              <div style={{fontFamily:"Orbitron",color:"var(--gold)",fontSize:18,fontWeight:700,marginBottom:4}}>{potm.name}</div>
              <div style={{color:"var(--muted)",fontSize:12,fontFamily:"Barlow Condensed"}}>{potm.team}</div>
              <div style={{display:"flex",gap:10,justifyContent:"center",marginTop:8,flexWrap:"wrap"}}>
                {(potm.runs||0)>0&&<span style={{background:"var(--bg3)",borderRadius:10,padding:"2px 8px",fontSize:11,color:"var(--accent)",fontFamily:"Barlow Condensed",fontWeight:700}}>{potm.runs}r ({potm.balls}b)</span>}
                {(potm.wickets||0)>0&&<span style={{background:"var(--bg3)",borderRadius:10,padding:"2px 8px",fontSize:11,color:"var(--accent2)",fontFamily:"Barlow Condensed",fontWeight:700}}>{potm.wickets}w/{potm.runsConceded}r</span>}
                {((potm.catches||0)+(potm.runOuts||0)+(potm.stumpings||0))>0&&<span style={{background:"var(--bg3)",borderRadius:10,padding:"2px 8px",fontSize:11,color:"var(--accent3)",fontFamily:"Barlow Condensed",fontWeight:700}}>{(potm.catches||0)+(potm.runOuts||0)+(potm.stumpings||0)} dismissal{(potm.catches||0)+(potm.runOuts||0)+(potm.stumpings||0)>1?"s":""}</span>}
              </div>
              <div style={{color:"var(--muted)",fontSize:10,marginTop:8,fontFamily:"Barlow Condensed",letterSpacing:1}}>AUTO-SELECTED BY AI ANALYSIS</div>
            </div>
          </Card>

          <Card title="MATCH AWARDS" style={{marginBottom:14}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <AwardCard icon="🏏" title="BEST BATTER" name={bestBatter?.name} stat={`${bestBatter?.runs||0}r (${bestBatter?.balls||0}b) SR:${bestBatter?.balls>0?((bestBatter.runs/bestBatter.balls)*100).toFixed(0):0}`} color="var(--accent)"/>
              <AwardCard icon="🎳" title="BEST BOWLER" name={bestBowler?.name||"—"} stat={bestBowler?`${bestBowler.wickets}w · Eco:${((bestBowler.runsConceded||0)/(bestBowler.ballsBowled||1)*6).toFixed(2)}`:"No wickets"} color="var(--accent2)"/>
              <AwardCard icon="🧤" title="BEST FIELDER" name={bestFielder?.name} stat={`C:${bestFielder?.catches||0} RO:${bestFielder?.runOuts||0} St:${bestFielder?.stumpings||0}`} color="var(--accent3)"/>
              <AwardCard icon="⚡" title="IMPACT PLAYER" name={impact?.name} stat={`${impact?.runs||0}r · ${impact?.wickets||0}w`} color="var(--gold)"/>
            </div>
          </Card>

          {/* Performance summary */}
          <Card title="PERFORMANCE SUMMARY" style={{marginBottom:20}}>
            {all.sort((a,b)=>potmScore(b)-potmScore(a)).slice(0,5).map((p,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid var(--border)"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{fontFamily:"Orbitron",fontSize:12,color:i===0?"var(--gold)":"var(--muted)",width:20}}>#{i+1}</div>
                  <div>
                    <div style={{fontFamily:"Barlow Condensed",fontWeight:700,fontSize:14,color:"var(--text)"}}>{p.name}</div>
                    <div style={{fontSize:11,color:"var(--muted)",fontFamily:"Barlow Condensed"}}>{p.team}</div>
                  </div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{display:"flex",gap:6,flexWrap:"wrap",justifyContent:"flex-end"}}>
                    {(p.runs||0)>0&&<span style={{fontSize:11,color:"var(--accent)",fontFamily:"Barlow Condensed",fontWeight:700}}>{p.runs}r</span>}
                    {(p.wickets||0)>0&&<span style={{fontSize:11,color:"var(--accent2)",fontFamily:"Barlow Condensed",fontWeight:700}}>{p.wickets}w</span>}
                    {((p.catches||0)+(p.runOuts||0))>0&&<span style={{fontSize:11,color:"var(--accent3)",fontFamily:"Barlow Condensed",fontWeight:700}}>{(p.catches||0)+(p.runOuts||0)}f</span>}
                  </div>
                  <div style={{fontSize:10,color:"var(--border)",fontFamily:"Barlow Condensed"}}>score: {potmScore(p).toFixed(0)}</div>
                </div>
              </div>
            ))}
          </Card>
        </>}

        {/* ── INNINGS TABS (Test only) ── */}
        {isTest&&innings.map((inn,i)=>tab===`inn${i}`&&(
          <div key={i}>
            <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:14,marginBottom:14}}>
              <div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:2,fontSize:11,color:"var(--muted)",marginBottom:4}}>INNINGS {i+1} — {inn.teamName}</div>
              <div style={{fontFamily:"Orbitron",color:"var(--accent)",fontSize:24,fontWeight:900,marginBottom:4}}>{inn.score}<span style={{color:"var(--danger)",fontSize:16}}>/{inn.wickets}</span></div>
              <div style={{display:"flex",gap:14,color:"var(--muted)",fontSize:12}}>
                <span>Overs: {overStr(inn?.balls||0)}</span>
                <span>RR: {calcRR(inn?.score||0,inn?.balls||0)}</span>
              </div>
              {inn.extras&&<div style={{color:"var(--muted)",fontSize:11,marginTop:4}}>Extras: {Object.values(inn.extras).reduce((a,b)=>a+b,0)} (W:{inn.extras.wide} NB:{inn.extras.noBall} B:{inn.extras.bye} LB:{inn.extras.legBye})</div>}
            </div>

            <SectionHead>BATTING</SectionHead>
            <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad)",overflow:"hidden",marginBottom:14}}>
              <TableRow header cells={["BATTER","R","B","4s","6s","SR"]}/>
              {(inn.players||[]).map((p,j)=>(
                <TableRow key={j} cells={[
                  <span key="n"><span style={{fontWeight:p.dismissed?400:600}}>{p.name}{!p.dismissed&&<span style={{color:"var(--accent3)",fontSize:9}}> *</span>}</span>{p.dismissed&&<span style={{display:"block",color:"var(--muted)",fontSize:9}}>{p.dismissal}{p.catchBy?` (${p.catchBy})`:""}</span>}</span>,
                  p.runs||0,p.balls||0,p.fours||0,p.sixes||0,
                  p.balls>0?((p.runs/p.balls)*100).toFixed(0):"-"
                ]}/>
              ))}
            </div>

            <SectionHead>BOWLING</SectionHead>
            <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad)",overflow:"hidden",marginBottom:14}}>
              <TableRow header cells={["BOWLER","O","M","R","W","ECO"]}/>
              {(inn.bowlers||[]).filter(p=>(p.ballsBowled||0)>0).map((p,j)=>(
                <TableRow key={j} cells={[p.name,overStr(p.ballsBowled||0),p.maidens||0,p.runsConceded||0,p.wickets||0,((p.runsConceded||0)/(p.ballsBowled||1)*6).toFixed(2)]}/>
              ))}
            </div>

            {inn.fow?.length>0&&<>
              <SectionHead>FALL OF WICKETS</SectionHead>
              <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:14}}>
                {inn.fow.map((f,j)=>(<div key={j} style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:"var(--rad)",padding:"3px 8px",fontSize:11,color:"var(--muted)"}}>{j+1}‑{f.score} ({f.name})</div>))}
              </div>
            </>}
          </div>
        ))}

        <div style={{display:"flex",gap:10,marginBottom:0}}>
        <button onClick={onShare} style={{flex:1,padding:"13px 0",background:"rgba(124,255,107,0.08)",color:"var(--accent)",border:"1px solid var(--accent)",borderRadius:"var(--rad)",fontFamily:"Orbitron",fontWeight:700,fontSize:11,cursor:"pointer",letterSpacing:1}}>📤 SHARE</button>
        <button onClick={onNewMatch} style={{flex:2,padding:"13px 0",background:"linear-gradient(135deg,var(--accent),#43d84e)",color:"#000",fontFamily:"Orbitron",fontWeight:700,fontSize:13,letterSpacing:2,border:"none",borderRadius:"var(--rad)",cursor:"pointer"}}>🏏 NEW MATCH</button>
      </div>
      </div>
    </div>
  );
}

// ── HISTORY SCREEN ────────────────────────────────────────────────────────────
function HistoryScreen({onBack,onView,user}){
  const [records,setRecords]=useState([]);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    const load=async()=>{
      setLoading(true);
      try{
        if(user){
          const matches=await getMatchHistory(user.uid);
          setRecords(matches);
        } else {
          setRecords(JSON.parse(localStorage.getItem("cricscan_history")||"[]").reverse());
        }
      }catch{setRecords([]);}
      setLoading(false);
    };
    load();
  },[user]);
  const del=async id=>{
    if(user){ await deleteMatch(user.uid,id); }
    else { const u=JSON.parse(localStorage.getItem("cricscan_history")||"[]").filter(r=>r.id!==id); localStorage.setItem("cricscan_history",JSON.stringify(u)); }
    setRecords(r=>r.filter(x=>x.id!==id));
  };
  return (
    <div style={{minHeight:"100vh",background:"var(--bg)",display:"flex",flexDirection:"column"}}>
      <div style={{background:"linear-gradient(135deg,#0d1a14,#10281d)",borderBottom:"1px solid var(--border)",padding:"12px 14px",display:"flex",alignItems:"center",gap:10}}>
        <button onClick={onBack} style={{background:"none",border:"none",color:"var(--accent)",fontSize:22,cursor:"pointer",lineHeight:1}}>←</button>
        <div style={{fontFamily:"Orbitron",color:"var(--accent)",fontSize:13,letterSpacing:2}}>MATCH HISTORY</div>
        <span style={{marginLeft:"auto",fontSize:11,color:"var(--muted)",fontFamily:"Barlow Condensed"}}>{records.length} matches</span>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:14}}>
        {records.length===0?(
          <div style={{textAlign:"center",color:"var(--muted)",marginTop:80}}>
            <div style={{fontSize:40,marginBottom:12}}>📋</div>
            <div style={{fontSize:15}}>No matches recorded yet!</div>
            <div style={{fontSize:12,marginTop:4}}>Completed matches will appear here.</div>
          </div>
        ):records.map(r=>(
          <div key={r.id} style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:14,marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontFamily:"Rajdhani",fontWeight:700,fontSize:16,color:"var(--text)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.teams[0].name} vs {r.teams[1].name}</div>
                <div style={{display:"flex",gap:8,marginTop:2,flexWrap:"wrap"}}>
                  <span style={{fontSize:11,color:"var(--muted)"}}>{r.date}</span>
                  {r.format&&<span style={{fontSize:10,color:"var(--muted)",background:"var(--bg3)",padding:"1px 6px",borderRadius:8,fontFamily:"Barlow Condensed",fontWeight:700}}>{r.format.toUpperCase()}</span>}
                  {r.ballType&&<span style={{fontSize:10,color:"var(--muted)",background:"var(--bg3)",padding:"1px 6px",borderRadius:8,fontFamily:"Barlow Condensed",fontWeight:700}}>{r.ballType}</span>}
                </div>
                <div style={{color:"var(--accent2)",fontSize:13,marginTop:5,fontFamily:"Barlow Condensed",fontWeight:700}}>{r.result}</div>
              </div>
              <button onClick={()=>del(r.id,r.firestoreId)} style={{background:"none",border:"none",color:"var(--muted)",fontSize:18,cursor:"pointer",padding:"0 0 0 8px",flexShrink:0}}>🗑</button>
            </div>
            <div style={{display:"flex",gap:8,marginTop:10}}>
              {r.teams.map((t,i)=>(<div key={i} style={{flex:1,background:"var(--bg3)",borderRadius:"var(--rad)",padding:"8px 10px"}}>
                <div style={{fontSize:10,color:"var(--muted)",fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:1}}>{t.name}</div>
                <div style={{fontFamily:"Orbitron",fontSize:18,color:"var(--text)",fontWeight:700,marginTop:2}}>{t.score}<span style={{color:"var(--danger)",fontSize:12}}>/{t.wickets}</span></div>
                <div style={{fontSize:11,color:"var(--muted)"}}>({overStr(t?.balls||0)} ov)</div>
              </div>))}
            </div>
            <button onClick={()=>onView(r)} style={{width:"100%",marginTop:10,padding:"8px 0",background:"rgba(124,255,107,0.06)",color:"var(--accent)",border:"1px solid rgba(124,255,107,0.25)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:13,cursor:"pointer",letterSpacing:1}}>VIEW FULL SCORECARD →</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
function SettingsScreen({onBack,onHistory,onRules,onLiveMatches,onLogout,user,theme,onThemeChange}){
  const ActionButton=({icon,children,onClick,danger=false,sub})=>(
    <button onClick={onClick} style={{width:"100%",padding:"12px 12px",background:danger?"rgba(239,75,98,0.08)":"var(--surface-grad),var(--bg3)",color:danger?"var(--danger)":"var(--text)",border:`1px solid ${danger?"rgba(239,75,98,0.28)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:14,letterSpacing:0.5,cursor:"pointer",textAlign:"left",display:"flex",alignItems:"center",gap:10}}>
      <span style={{width:28,height:28,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",background:danger?"rgba(239,75,98,0.1)":"rgba(255,255,255,0.045)",color:danger?"var(--danger)":"var(--accent)",fontSize:14,flexShrink:0}}>{icon}</span>
      <span style={{display:"flex",flexDirection:"column",gap:1}}>
        <span>{children}</span>
        {sub&&<span style={{fontFamily:"Manrope",fontSize:10,fontWeight:600,letterSpacing:0,color:"var(--muted)"}}>{sub}</span>}
      </span>
    </button>
  );
  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(180deg,var(--bg2),var(--bg))",display:"flex",flexDirection:"column"}}>
      <div style={{background:"var(--surface-grad),var(--bg2)",borderBottom:"1px solid var(--border)",padding:"14px",display:"flex",alignItems:"center",gap:10}}>
        <button onClick={onBack} style={{background:"none",border:"none",color:"var(--accent)",fontSize:22,cursor:"pointer",lineHeight:1}}>←</button>
        <div style={{fontFamily:"Orbitron",color:"var(--accent)",fontSize:13,letterSpacing:2}}>SETTINGS</div>
      </div>
      <div style={{width:"100%",maxWidth:460,margin:"0 auto",padding:14}}>
        {user&&(
          <div style={{background:"var(--surface-grad),var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:14,marginBottom:12,display:"flex",alignItems:"center",gap:12,boxShadow:"var(--shadow-soft)"}}>
            <div style={{width:42,height:42,borderRadius:12,background:"linear-gradient(135deg,var(--accent),var(--accent3))",color:"#06110d",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Orbitron",fontSize:16,fontWeight:800,flexShrink:0}}>{(user.displayName||user.email||"U").charAt(0).toUpperCase()}</div>
            <div style={{minWidth:0}}>
              <div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:1.5,fontSize:10,color:"var(--muted)",marginBottom:3}}>SIGNED IN</div>
              <div style={{color:"var(--text)",fontFamily:"Rajdhani",fontWeight:700,fontSize:17,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user.displayName||user.email}</div>
              {user.displayName&&<div style={{color:"var(--muted)",fontSize:12,marginTop:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user.email}</div>}
            </div>
          </div>
        )}
        <ThemeSettings theme={theme} onThemeChange={onThemeChange}/>
        <div style={{background:"var(--surface-grad),var(--card)",border:"1px solid var(--border)",borderRadius:"var(--rad2)",padding:14,boxShadow:"var(--shadow-soft)"}}>
          <div style={{fontFamily:"Barlow Condensed",fontWeight:700,letterSpacing:1.5,fontSize:11,color:"var(--muted)",marginBottom:10}}>APP OPTIONS</div>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            <ActionButton icon="📋" onClick={onHistory} sub="Saved completed matches">MATCH HISTORY</ActionButton>
            <ActionButton icon="📡" onClick={onLiveMatches} sub="Watch public live scores">LIVE MATCHES</ActionButton>
            <ActionButton icon="📖" onClick={onRules} sub="Quick cricket reference">CRICKET RULES</ActionButton>
            <ActionButton icon="⏏" onClick={onLogout} danger sub="Return to sign in">LOG OUT</ActionButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuButton({onClick,style={}}){
  return (
    <button onClick={onClick} aria-label="Open settings" title="Settings" style={{display:"flex",alignItems:"center",justifyContent:"center",background:"var(--bg3)",border:"1px solid var(--border)",color:"var(--accent)",borderRadius:"var(--rad)",width:34,height:32,padding:0,cursor:"pointer",...style}}>
      <span style={{display:"flex",flexDirection:"column",gap:4,width:15}}>
        <span style={{height:2,background:"currentColor",borderRadius:2}}/>
        <span style={{height:2,background:"currentColor",borderRadius:2}}/>
        <span style={{height:2,background:"currentColor",borderRadius:2}}/>
      </span>
    </button>
  );
}

export default function App(){
  const [screen,setScreen]=useState("splash");
  const [user,setUser]=useState(null);
  const [authLoading,setAuthLoading]=useState(isFirebaseConfigured);
  const [match,setMatch]=useState(null);
  const [showWicket,setShowWicket]=useState(false);
  const [showBowlerSelect,setShowBowlerSelect]=useState(false);
  const [showStrikeSwap,setShowStrikeSwap]=useState(false);
  const [historyMatch,setHistoryMatch]=useState(null);
  const [stumpsType,setStumpsType]=useState(null);
  const [showLeaveConfirm,setShowLeaveConfirm]=useState(false);
  const [showShare,setShowShare]=useState(false);
  const [declareDialog,setDeclareDialog]=useState(null);
  const [declareRuns,setDeclareRuns]=useState("");
  const [showLiveViewer,setShowLiveViewer]=useState(false);
  const [liveViewId,setLiveViewId]=useState("");
  const [showLiveBrowser,setShowLiveBrowser]=useState(false);
  const [showSettings,setShowSettings]=useState(false);
  const [showInningsBreak,setShowInningsBreak]=useState(false);
  const [inningsEndPending,setInningsEndPending]=useState(false);
  const [showBatterChange,setShowBatterChange]=useState(false);
  const [theme,setTheme]=useState(()=>localStorage.getItem("cricscan_theme")||"classic");
  const [settingsReturn,setSettingsReturn]=useState("splash");
  const [historyReturn,setHistoryReturn]=useState("");
  const [rulesReturn,setRulesReturn]=useState("");

  useEffect(()=>{
    document.body.dataset.theme=theme;
    try{localStorage.setItem("cricscan_theme",theme);}catch{}
  },[theme]);

  // Check for live score URL param
  useEffect(()=>{
    const params=new URLSearchParams(window.location.search);
    const liveId=params.get("live");
    if(liveId){setLiveViewId(liveId);setShowLiveViewer(true);}
  },[]);

  // Auth state listener
  useEffect(()=>{
    let settled = false;
    const authFallback = setTimeout(()=>{
      if(!settled){
        setAuthLoading(false);
        setScreen("splash");
      }
    }, 3000);
    const unsub = onAuthChange(async u=>{
      settled = true;
      clearTimeout(authFallback);
      setUser(u);
      setAuthLoading(false);
      if(u){
        setScreen("splash");
      } else {
        setScreen("splash");
      }
    });
    return ()=>{
      clearTimeout(authFallback);
      unsub();
    };
  },[]);

  // Auto-save live match to Firebase on every change
  useEffect(()=>{
    if(match&&!match.ended){
      saveLiveMatch(match);
      // Publish to Firestore for live spectators (public matches only)
      if(user&&match.matchId&&match.isPublic){
        import("firebase/firestore").then(({setDoc,doc:fsDoc})=>{
          setDoc(fsDoc(db,"live_matches",match.matchId),{
            teams:[
              {name:match.teams[0]?.name||"",score:match.teams[0]?.score||0,wickets:match.teams[0]?.wickets||0,balls:match.teams[0]?.balls||0,
               overs:match.teams[0]?.overs?.slice(-1)||[],
               players:(match.teams[0]?.players||[]).map(p=>({name:p.name||"",runs:p.runs||0,balls:p.balls||0,dismissed:!!p.dismissed,wickets:p.wickets||0,ballsBowled:p.ballsBowled||0,runsConceded:p.runsConceded||0}))},
              {name:match.teams[1]?.name||"",score:match.teams[1]?.score||0,wickets:match.teams[1]?.wickets||0,balls:match.teams[1]?.balls||0,
               overs:match.teams[1]?.overs?.slice(-1)||[],
               players:(match.teams[1]?.players||[]).map(p=>({name:p.name||"",runs:p.runs||0,balls:p.balls||0,dismissed:!!p.dismissed,wickets:p.wickets||0,ballsBowled:p.ballsBowled||0,runsConceded:p.runsConceded||0}))}
            ],
            batting:match.batting,bowling:match.bowling,
            inning:match.inning||0,overs:match.overs||10,
            format:match.format||"limited",ballType:match.ballType||"tennis",
            striker:{name:match.striker?.name||"",runs:match.striker?.runs||0,balls:match.striker?.balls||0},
            nonStriker:{name:match.nonStriker?.name||"",runs:match.nonStriker?.runs||0,balls:match.nonStriker?.balls||0},
            currentBowler:{name:match.currentBowler?.name||"",wickets:match.currentBowler?.wickets||0,runsConceded:match.currentBowler?.runsConceded||0,ballsBowled:match.currentBowler?.ballsBowled||0},
            toss:match.toss||"",
            userId:user.uid,
            hostName:user.displayName||user.email?.split("@")[0]||"Player",
            status:"live",
            updatedAt:new Date().toISOString()
          }).catch(e=>console.log("Publish error:",e));
        }).catch(()=>{});
      }
    }
  },[match, user]);

  const startMatch=useCallback(({team1,team2,overs,format,ballType,players1,players2,captain1,captain2,wk1,wk2,tossWinner,tossChoice,tossMsg,battingFirst:battingFirst_param,isPublic=true,numPlayers=11})=>{
    const t0=mkTeam(team1,players1);const t1=mkTeam(team2,players2);
    if(t0.players[captain1])t0.players[captain1].isCaptain=true;
    if(t0.players[wk1])t0.players[wk1].isWK=true;
    if(t1.players[captain2])t1.players[captain2].isCaptain=true;
    if(t1.players[wk2])t1.players[wk2].isWK=true;
    const bf = battingFirst_param != null ? battingFirst_param : (tossChoice==="bat"?tossWinner:1-tossWinner);
    const bowlingFirst=1-bf;
    const finalTossMsg = tossMsg || `${[team1,team2][tossWinner]} won the toss and elected to ${tossChoice} first`;
    const newMatch={teams:[t0,t1],overs,format,ballType,
      batting:bf,bowling:bowlingFirst,inning:0,
      toss:finalTossMsg,
      striker:{...t0.players[0]},nonStriker:{...t0.players[1]},strikerIdx:0,nonStrikerIdx:1,nextBatterIdx:2,
      currentBowler:{...t1.players[0]},currentBowlerIdx:0,history:[],zones:[],
      matchId:"match_"+Date.now(),isPublic,numPlayers};
    setMatch(newMatch);
    setScreen("camera");
  },[]);

  const addComm=(nm,text)=>{const bt=nm.teams[nm.batting];if(!bt.commentary)bt.commentary=[];bt.commentary.push(`${overStr(bt.balls)} · ${text}`);};

  const handleBall=useCallback((runs,type)=>{
    setMatch(m=>{
      try{
        if(!m||!m.teams)return m;
        const nm=JSON.parse(JSON.stringify(m));
        const bt=nm.teams[nm.batting];
        const bw=nm.teams[nm.bowling];
        if(!bt||!bw||!nm.striker||!nm.currentBowler)return m;

        const striker=nm.striker;
        const bowler=nm.currentBowler;
        const isExtra=type==="wide"||type==="noBall";
        const isLegal=!isExtra;

        // Score
        bt.score+=runs+(isExtra?1:0);
        if(!bt.extras)bt.extras={wide:0,noBall:0,bye:0,legBye:0};
        if(isExtra)bt.extras[type]=(bt.extras[type]||0)+1+(runs>0?runs:0);

        // Ball count - only for legal + bye + legBye
        if(isLegal||type==="bye"||type==="legBye"){
          striker.balls++;bt.balls++;bowler.ballsBowled++;
        }

        // Runs to batter
        if(type==="normal"||type==="camera"){
          striker.runs+=runs;
          if(runs===4)striker.fours++;
          if(runs===6)striker.sixes++;
        }

        bowler.runsConceded=(bowler.runsConceded||0)+runs+(isExtra?1:0);
        nm.striker=striker;nm.currentBowler=bowler;

        // Sync to players arrays
        if(bt.players&&nm.strikerIdx!=null)
          bt.players[nm.strikerIdx]={...bt.players[nm.strikerIdx],runs:striker.runs,balls:striker.balls,fours:striker.fours||0,sixes:striker.sixes||0};
        if(bw.players&&nm.currentBowlerIdx!=null)
          bw.players[nm.currentBowlerIdx]={...bw.players[nm.currentBowlerIdx],runsConceded:bowler.runsConceded,ballsBowled:bowler.ballsBowled};

        // Commentary
        try{addComm(nm,type==="wide"?"Wide ball":type==="noBall"?`No ball (${runs}r)`:runs===4?`FOUR! 🏏`:runs===6?`SIX! 🚀`:runs===0?`Dot ball.`:`${runs} run${runs>1?"s":""}`);}catch{}

        // Record ball in over
        if(!bt.overs)bt.overs=[];
        if(!bt.overs.length)bt.overs.push([]);
        bt.overs[bt.overs.length-1].push({runs,type});

        // Check state
        const numP=nm.numPlayers||bt.players?.length||11;
        const maxW=numP-1;
        const isTest=nm.format==="test";
        const oversAllDone=!isTest&&isLegal&&bt.balls>=nm.overs*6;
        const allOut=bt.wickets>=maxW;
        const overJustEnded=isLegal&&bt.balls>0&&bt.balls%6===0;

        if(oversAllDone){
          // All overs done - end innings
          nm.inningsJustEnded=true;
          nm.needBowler=false;
          nm.pendingStrikeSwap=false;
        } else if(overJustEnded){
          // Over complete - new over, swap strike, ask bowler
          bt.overs.push([]);
          nm.needBowler=true;
          nm.pendingStrikeSwap=false;
          const t=nm.striker;nm.striker=nm.nonStriker;nm.nonStriker=t;
          const ti=nm.strikerIdx;nm.strikerIdx=nm.nonStrikerIdx;nm.nonStrikerIdx=ti;
        } else if(isLegal&&runs%2===1){
          // Odd runs - swap strike
          nm.pendingStrikeSwap=true;
        }

        if(!nm.history)nm.history=[];
        nm.history.push({score:bt.score,balls:bt.balls});
        return nm;
      }catch(e){console.error("handleBall:",e);return m;}
    });
  },[]);
  const handleWicket=()=>setShowWicket(true);

  const confirmWicket=({outIdx,dismissal,fielder,runsOnBall=0})=>{
    setShowWicket(false);
    setMatch(m=>{
      try{
        if(!m||!m.teams)return m;
        const nm=JSON.parse(JSON.stringify(m));
        const bt=nm.teams[nm.batting];
        const bw=nm.teams[nm.bowling];
        if(!bt||!bw||!nm.striker||!nm.currentBowler)return m;

        // ── Count the ball
        bt.balls++;
        nm.striker.balls=(nm.striker.balls||0)+1;
        if(bt.players[nm.strikerIdx])bt.players[nm.strikerIdx].balls=(bt.players[nm.strikerIdx].balls||0)+1;
        nm.currentBowler.ballsBowled=(nm.currentBowler.ballsBowled||0)+1;
        if(bw.players[nm.currentBowlerIdx])bw.players[nm.currentBowlerIdx].ballsBowled=(bw.players[nm.currentBowlerIdx].ballsBowled||0)+1;

        // ── Score runs on ball
        if(runsOnBall>0){
          bt.score+=runsOnBall;
          nm.striker.runs=(nm.striker.runs||0)+runsOnBall;
          if(runsOnBall===4)nm.striker.fours=(nm.striker.fours||0)+1;
          if(runsOnBall===6)nm.striker.sixes=(nm.striker.sixes||0)+1;
          nm.currentBowler.runsConceded=(nm.currentBowler.runsConceded||0)+runsOnBall;
          if(bt.players[nm.strikerIdx]){
            bt.players[nm.strikerIdx].runs=(bt.players[nm.strikerIdx].runs||0)+runsOnBall;
            if(runsOnBall===4)bt.players[nm.strikerIdx].fours=(bt.players[nm.strikerIdx].fours||0)+1;
            if(runsOnBall===6)bt.players[nm.strikerIdx].sixes=(bt.players[nm.strikerIdx].sixes||0)+1;
          }
          if(bw.players[nm.currentBowlerIdx])bw.players[nm.currentBowlerIdx].runsConceded=(bw.players[nm.currentBowlerIdx].runsConceded||0)+runsOnBall;
        }

        // ── Increment wicket
        bt.wickets++;

        // ── Bowler credit
        if(dismissal!=="Run Out"&&dismissal!=="Timed Out"){
          nm.currentBowler.wickets=(nm.currentBowler.wickets||0)+1;
          if(bw.players[nm.currentBowlerIdx])bw.players[nm.currentBowlerIdx].wickets=(bw.players[nm.currentBowlerIdx].wickets||0)+1;
        }

        // ── Fielder credit
        if(fielder){
          const fi=bw.players.findIndex(p=>p.name===fielder);
          if(fi>=0){
            if(dismissal==="Caught")bw.players[fi].catches=(bw.players[fi].catches||0)+1;
            if(dismissal==="Run Out")bw.players[fi].runOuts=(bw.players[fi].runOuts||0)+1;
            if(dismissal==="Stumped")bw.players[fi].stumpings=(bw.players[fi].stumpings||0)+1;
          }
        }

        // ── Record ball in over
        if(!bt.overs)bt.overs=[];
        if(!bt.overs.length)bt.overs.push([]);
        bt.overs[bt.overs.length-1].push({runs:runsOnBall,type:"wicket"});

        // ── Dismiss batter
        if(bt.players[nm.strikerIdx]){
          bt.players[nm.strikerIdx].dismissed=true;
          bt.players[nm.strikerIdx].dismissal=dismissal;
          bt.players[nm.strikerIdx].catchBy=fielder||"";
        }
        if(!bt.fow)bt.fow=[];
        bt.fow.push({score:bt.score,name:bt.players[nm.strikerIdx]?.name||"",over:overStr(bt.balls)});
        nm.striker={...bt.players[nm.strikerIdx]};

        try{addComm(nm,`🔴 WICKET! ${bt.players[nm.strikerIdx]?.name} — ${dismissal}${fielder?` (${fielder})`:""}`);}catch{}

        // ── Check innings over
        const numP=nm.numPlayers||bt.players?.length||11;
        const maxW=numP-1;
        const inningsOver=bt.wickets>=maxW;
        const overJustEnded=bt.balls>0&&bt.balls%6===0;

        if(inningsOver){
          // ALL OUT - end innings
          nm.inningsJustEnded=true;
          nm.needBowler=false;
          nm.pendingStrikeSwap=false;
        } else {
          // Bring next batter
          const next=nm.nextBatterIdx<bt.players.length?nm.nextBatterIdx:-1;
          if(next>=0){nm.strikerIdx=next;nm.striker={...bt.players[next]};nm.nextBatterIdx++;}

          if(overJustEnded){
            bt.overs.push([]);nm.needBowler=true;
            const t=nm.striker;nm.striker=nm.nonStriker;nm.nonStriker=t;
            const ti=nm.strikerIdx;nm.strikerIdx=nm.nonStrikerIdx;nm.nonStrikerIdx=ti;
          } else if(runsOnBall%2===1){
            nm.pendingStrikeSwap=true;
          }
        }

        if(!nm.history)nm.history=[];
        nm.history.push({score:bt.score,balls:bt.balls,type:"wicket"});
        return nm;
      }catch(e){console.error("confirmWicket:",e);return m;}
    });
  };
  const handleUndo=()=>{
    setMatch(m=>{
      if(!m.history.length)return m;
      const nm=JSON.parse(JSON.stringify(m));nm.history.pop();
      const bt=nm.teams[nm.batting];const last=bt.overs[bt.overs.length-1];
      if(last?.length){const ball=last.pop();if(ball.type!=="wide"&&ball.type!=="noBall")bt.balls=Math.max(0,bt.balls-1);bt.score=Math.max(0,bt.score-ball.runs);}
      if(bt.commentary?.length)bt.commentary.pop();
      return nm;
    });
  };

  const markMatchFinished = (matchId) => {
    if(!matchId||!user) return;
    import("firebase/firestore").then(({setDoc,doc:fsDoc})=>{
      setDoc(fsDoc(db,"live_matches",matchId),{status:"finished",updatedAt:new Date().toISOString()},{merge:true}).catch(()=>{});
    }).catch(()=>{});
  };

  const saveHistory=m=>{
    try{
      // For test: save the final innings before result
      let finalM=m;
      if(m.format==="test"){
        const nm=JSON.parse(JSON.stringify(m));
        if(!nm.inningsHistory)nm.inningsHistory=[];
        const bt=nm.teams[nm.batting];const bw=nm.teams[nm.bowling];
        nm.inningsHistory.push({
          teamName:bt.name,score:bt.score,wickets:bt.wickets,balls:bt.balls,
          extras:{...bt.extras},fow:[...(bt.fow||[])],
          players:bt.players.map(p=>({...p})),
          bowlers:bw.players.filter(p=>(p.ballsBowled||0)>0).map(p=>({...p})),
        });
        finalM=nm;
      }
      const m2=finalM;
      const [t0,t1]=m2.teams;
      const result=t0.score>t1.score?`${t0.name} won by ${t0.score-t1.score} runs`:t1.score>t0.score?`${t1.name} won by ${10-t1.wickets} wickets`:"Match Tied";
      const rec={id:Date.now(),date:new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}),overs:m2.overs,format:m2.format,ballType:m2.ballType,
        inningsHistory:m2.inningsHistory||[],
        teams:[{name:t0.name,score:t0.score,wickets:t0.wickets,balls:t0.balls,players:t0.players,extras:t0.extras,fow:t0.fow,commentary:t0.commentary},{name:t1.name,score:t1.score,wickets:t1.wickets,balls:t1.balls,players:t1.players,extras:t1.extras,fow:t1.fow,commentary:t1.commentary}],result};
      const prev=JSON.parse(localStorage.getItem("cricscan_history")||"[]");prev.push(rec);
      localStorage.setItem("cricscan_history",JSON.stringify(prev));localStorage.removeItem("cricscan_live");
      if(m.matchId) markMatchFinished(m.matchId);
      // Save to Firestore
      if(user){
        import("firebase/firestore").then(({addDoc,collection:col})=>{
          addDoc(col(db,"matches"),{...rec,userId:user.uid,userEmail:user.email,createdAt:new Date().toISOString()}).catch(()=>{});
        }).catch(()=>{});
      }
    }catch{}
  };

  const handleEndInnings=()=>{
    setMatch(m=>{
      if(!m)return m;
      const nm=JSON.parse(JSON.stringify(m));
      // Save innings snapshot
      if(!nm.inningsHistory)nm.inningsHistory=[];
      const snap=nm.teams[nm.batting];
      const snapBowl=nm.teams[nm.bowling];
      nm.inningsHistory.push({
        teamName:snap.name,score:snap.score,wickets:snap.wickets,balls:snap.balls||0,
        extras:{...snap.extras},fow:[...(snap.fow||[])],
        players:snap.players.map(p=>({...p})),
        bowlers:snapBowl.players.filter(p=>(p.ballsBowled||0)>0).map(p=>({...p})),
      });
      const maxInnings=nm.format==="test"?3:1;
      if(nm.inning<maxInnings){
        if(nm.format==="test"){
          nm.needInningsBreak=true;
          nm.nextInningNum=nm.inning+1;
          nm.inningsJustEnded=false;
          return nm;
        }
        // Limited overs: start 2nd innings immediately
        nm.inning++;
        const nb=nm.inning%2;const nw=1-nb;
        nm.batting=nb;nm.bowling=nw;
        const p=nm.teams[nb].players;
        nm.striker={...p[0]};nm.strikerIdx=0;
        nm.nonStriker={...p[1]};nm.nonStrikerIdx=1;nm.nextBatterIdx=2;
        nm.currentBowler={...nm.teams[nw].players[0]};nm.currentBowlerIdx=0;
        nm.needBowler=true;
        nm.inningsJustEnded=false;
        return nm;
      }
      // All innings done
      if(nm.format==="test"){
        nm.needInningsBreak=true;
        nm.nextInningNum=nm.inning+1;
        nm.isLastInnings=true;
        nm.inningsJustEnded=false;
        return nm;
      }
      nm.ended=true;
      nm.inningsJustEnded=false;
      return nm;
    });
    setTimeout(()=>{
      setMatch(m=>{
        if(m?.ended){saveHistory(m);setScreen("result");}
        return m;
      });
    },100);
  };

  const confirmBatterChange=({strikerIdx,nonStrikerIdx,newBowler})=>{
    setShowBatterChange(false);
    setMatch(m=>{
      if(!m)return m;
      const nm=JSON.parse(JSON.stringify(m));
      const bt=nm.teams[nm.batting];
      const bw=nm.teams[nm.bowling];
      nm.strikerIdx=strikerIdx;
      nm.striker={...bt.players[strikerIdx]};
      nm.nonStrikerIdx=nonStrikerIdx;
      nm.nonStriker={...bt.players[nonStrikerIdx]};
      nm.nextBatterIdx=Math.max(strikerIdx,nonStrikerIdx)+1;
      if(newBowler){
        const bi=bw.players.findIndex(p=>p.name===newBowler);
        if(bi>=0){nm.currentBowlerIdx=bi;nm.currentBowler={...bw.players[bi]};}
      }
      return nm;
    });
  };

  const confirmBowler=name=>{
    setMatch(m=>{const nm=JSON.parse(JSON.stringify(m));const idx=nm.teams[nm.bowling].players.findIndex(p=>p.name===name);if(idx>=0){nm.currentBowler={...nm.teams[nm.bowling].players[idx]};nm.currentBowlerIdx=idx;}nm.needBowler=false;return nm;});
    setShowBowlerSelect(false);
  };

  const handleChangePlayer = (role, idx) => {
    setMatch(m => {
      const nm = JSON.parse(JSON.stringify(m));
      const bt = nm.teams[nm.batting];
      const bw = nm.teams[nm.bowling];
      if (role === "striker") {
        nm.strikerIdx = idx;
        nm.striker = { ...bt.players[idx] };
      } else if (role === "nonStriker") {
        nm.nonStrikerIdx = idx;
        nm.nonStriker = { ...bt.players[idx] };
      } else if (role === "bowler") {
        nm.currentBowlerIdx = idx;
        nm.currentBowler = { ...bw.players[idx] };
      }
      return nm;
    });
  };

  const startNextInnings = () => {
    setShowInningsBreak(false);
    setMatch(m => {
      if(!m) return m;
      const nm = JSON.parse(JSON.stringify(m));
      nm.needInningsBreak = false;
      nm.isLastInnings = false;
      nm.inning++;
      const nb = nm.inning % 2;
      const nw = 1 - nb;
      nm.batting = nb; nm.bowling = nw;
      // Reset batting team for new innings
      nm.teams[nb].players.forEach(p => {
        p.runs=0;p.balls=0;p.dismissed=false;p.dismissal="";p.catchBy="";p.fours=0;p.sixes=0;
      });
      nm.teams[nb].score=0;nm.teams[nb].wickets=0;nm.teams[nb].balls=0;
      nm.teams[nb].overs=[];nm.teams[nb].fow=[];nm.teams[nb].commentary=[];
      // Reset bowling team bowling stats (they bowl fresh)
      nm.teams[nw].players.forEach(p => {
        p.ballsBowled=0;p.runsConceded=0;p.wickets=0;p.maidens=0;
        p.dismissed=false; // clear dismissed so they show in bowler select
      });
      const p = nm.teams[nb].players;
      nm.striker = {...p[0]}; nm.strikerIdx = 0;
      nm.nonStriker = {...p[1]}; nm.nonStrikerIdx = 1;
      nm.nextBatterIdx = 2;
      nm.currentBowler = {...nm.teams[nw].players[0]};
      nm.currentBowlerIdx = 0;
      nm.needBowler = true; // ask for opening bowler
      nm.pendingStrikeSwap = false;
      return nm;
    });
  };

  const doStrikeSwap=()=>{
    setMatch(m=>{const nm=JSON.parse(JSON.stringify(m));nm.pendingStrikeSwap=false;const t=nm.striker;nm.striker=nm.nonStriker;nm.nonStriker=t;const ti=nm.strikerIdx;nm.strikerIdx=nm.nonStrikerIdx;nm.nonStrikerIdx=ti;return nm;});
  };
  const cancelStrikeSwap=()=>{setMatch(m=>{const nm=JSON.parse(JSON.stringify(m));nm.pendingStrikeSwap=false;return nm;});};

  useEffect(()=>{
    if(!match||match.ended)return;
    if(match.needInningsBreak&&!showInningsBreak){setShowInningsBreak(true);return;}
    if(match.needBowler&&!showBowlerSelect)setShowBowlerSelect(true);
    if(match.pendingStrikeSwap&&!showStrikeSwap)setShowStrikeSwap(true);
    if(match.needBatterChange&&!showBatterChange){
      setShowBatterChange(true);
      setMatch(m=>m?({...m,needBatterChange:false}):m);
    }
  },[match?.needBowler,match?.needInningsBreak,match?.pendingStrikeSwap,match?.needBatterChange,match?.ended]);

  useEffect(()=>{
    if(!match?.inningsJustEnded)return;
    setShowBowlerSelect(false);
    setShowStrikeSwap(false);
    setMatch(m=>m?({...m,inningsJustEnded:false}):m);
    handleEndInnings();
  },[match?.inningsJustEnded]);
  const handleNewMatch=()=>{
    if(user)clearLiveMatch();
    localStorage.removeItem("cricscan_live");
    setMatch(null);setScreen("splash");
  };
  const handleSignOut=async()=>{ await logOut(); setMatch(null); setScreen("login"); };
  const openSettings=()=>{ setSettingsReturn(screen); setShowSettings(true); };
  const closeSettings=()=>setShowSettings(false);

  return (
    <>
      <FontLink/>
      {authLoading&&(
        <div style={{minHeight:"100vh",background:"var(--bg)",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:12}}>
          <div style={{fontFamily:"Orbitron",color:"var(--accent)",fontSize:24}} className="glow">🏏</div>
          <div style={{color:"var(--muted)",fontSize:13,fontFamily:"Barlow Condensed",letterSpacing:2}}>LOADING...</div>
        </div>
      )}
      {!authLoading&&screen==="splash"&&<SplashScreen onStart={()=>setScreen(user?"setup":"login")} onSettings={openSettings} user={user}/>}
      {!authLoading&&screen==="login"&&<LoginScreen onLogin={()=>setScreen("setup")}/>}
      {!authLoading&&screen==="setup"&&(
        <div style={{position:"relative"}}>
          <div style={{position:"absolute",top:16,right:16,zIndex:10,display:"flex",gap:6}}>
            <MenuButton onClick={openSettings}/>
          </div>
          <SetupScreen onStart={startMatch}/>
        </div>
      )}
      {screen==="camera"&&<PitchMapSetup onDone={z=>{setMatch(m=>({...m,zones:z}));setScreen("scoring");}} onSkip={()=>setScreen("scoring")}/>}
      {screen==="scoring"&&match&&(
        <>
          <div style={{display:"flex",borderBottom:"1px solid var(--border)",background:"var(--bg2)",alignItems:"center"}}>
            <NavBtn active label="SCORE"/>
            <NavBtn onClick={()=>setScreen("scorecard")} label="SCORECARD"/>
            <button onClick={openSettings} aria-label="Open settings" title="Settings" style={{width:46,alignSelf:"stretch",display:"flex",alignItems:"center",justifyContent:"center",background:"transparent",color:"var(--accent)",border:"none",borderBottom:"2px solid transparent",cursor:"pointer"}}>
              <span style={{display:"flex",flexDirection:"column",gap:4,width:16}}>
                <span style={{height:2,background:"currentColor",borderRadius:2}}/>
                <span style={{height:2,background:"currentColor",borderRadius:2}}/>
                <span style={{height:2,background:"currentColor",borderRadius:2}}/>
              </span>
            </button>
            {user&&<div style={{padding:"0 8px",fontSize:10,color:"var(--muted)",fontFamily:"Barlow Condensed",borderLeft:"1px solid var(--border)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",maxWidth:80}}>{user.displayName||user.email?.split("@")[0]}</div>}
          </div>
          <ScoringScreen match={match} onBall={handleBall} onWicket={handleWicket} onUndo={handleUndo} onEndInnings={handleEndInnings} onStumps={t=>setStumpsType(t)} onManualStrikeSwap={doStrikeSwap} onLeave={()=>setShowLeaveConfirm(true)} onChangePlayer={handleChangePlayer} onOpenDeclare={setDeclareDialog}/>
          {/* ── DECLARE RUNS DIALOG (app level - never unmounts with screen) ── */}
          {declareDialog&&(
            <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.93)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:600,padding:16}}>
              <div style={{background:"var(--card)",border:"1px solid var(--accent)",borderRadius:"var(--rad2)",padding:22,width:"100%",maxWidth:340}}>
                <div style={{fontFamily:"Orbitron",color:"var(--accent)",fontSize:13,letterSpacing:2,marginBottom:6}}>DECLARE RUNS</div>
                <div style={{color:"var(--muted)",fontSize:13,marginBottom:14}}>
                  <b style={{color:"var(--text)"}}>{declareDialog==="striker"?match?.striker?.name:match?.nonStriker?.name}</b> — runs scored this ball?
                </div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:12}}>
                  {[0,1,2,3,4,5,6,7,8].map(r=>(
                    <button key={r} onClick={()=>setDeclareRuns(String(r))}
                      style={{padding:"12px 0",background:declareRuns===String(r)?"var(--accent)":"var(--bg3)",color:declareRuns===String(r)?"#000":"var(--text)",border:`1px solid ${declareRuns===String(r)?"var(--accent)":"var(--border)"}`,borderRadius:"var(--rad)",fontFamily:"Orbitron",fontWeight:700,fontSize:r===0?14:16,cursor:"pointer"}}>
                      {r===0?"•":r}
                    </button>
                  ))}
                </div>
                <input type="number" min="0" max="36" value={declareRuns} onChange={e=>setDeclareRuns(e.target.value)} placeholder="Other..."
                  style={{width:"100%",padding:"10px 12px",background:"var(--bg3)",color:"var(--text)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontSize:17,marginBottom:14}}/>
                <div style={{display:"flex",gap:10}}>
                  <button onClick={()=>{setDeclareDialog(null);setDeclareRuns("");}}
                    style={{flex:1,padding:"12px 0",background:"var(--bg3)",color:"var(--muted)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:14,cursor:"pointer"}}>Cancel</button>
                  <button onClick={()=>{
                    const r=parseInt(declareRuns);
                    if(isNaN(r)||r<0)return;
                    setDeclareDialog(null);
                    setDeclareRuns("");
                    handleBall(r,"normal");
                  }} disabled={declareRuns===""} style={{flex:2,padding:"12px 0",background:declareRuns!=""?"var(--accent)":"var(--bg2)",color:declareRuns!=""?"#000":"var(--muted)",border:"none",borderRadius:"var(--rad)",fontFamily:"Orbitron",fontWeight:700,fontSize:13,cursor:declareRuns!=""?"pointer":"default",letterSpacing:1}}>CONFIRM ✓</button>
                </div>
              </div>
            </div>
          )}
          {showInningsBreak&&match&&<div style={{position:"fixed",inset:0,zIndex:599,background:"transparent"}} onClick={e=>e.stopPropagation()}/>}
          {showInningsBreak&&match&&(
            <InningsBreakDialog
              inningNum={match.nextInningNum||1}
              nextTeam={match.teams?.[(match.nextInningNum||1)%2]?.name||""}
              isLastInnings={!!(match.isLastInnings)}
              onStartInnings={startNextInnings}
              onStumps={t=>{setStumpsType(t);}} 
              onEndMatch={()=>{setShowInningsBreak(false);setMatch(m=>{if(!m)return m;const nm={...m,ended:true};saveHistory(nm);return nm;});setScreen("result");}}
            />
          )}
          {showWicket&&match?.striker&&match?.nonStriker&&<WicketDialog batters={[match.striker,match.nonStriker].filter(Boolean)} fieldingTeam={(match.teams[match.bowling]?.players||[]).filter(Boolean)} onConfirm={confirmWicket} onCancel={()=>setShowWicket(false)}/>}
          {showBowlerSelect&&<BowlerSelectDialog players={match.teams[match.bowling].players} currentBowler={match.currentBowler?.name} onSelect={confirmBowler}/>}
          {showStrikeSwap&&<StrikeSwapDialog striker={match.striker} nonStriker={match.nonStriker} onConfirm={()=>{doStrikeSwap();setShowStrikeSwap(false);}} onCancel={()=>{cancelStrikeSwap();setShowStrikeSwap(false);}}/>}
          {stumpsType&&<StumpsDialog type={stumpsType} onResume={()=>{setStumpsType(null);}} onEnd={()=>{setStumpsType(null);setShowInningsBreak(false);startNextInnings();}}/>}
          {showBatterChange&&match&&(
            <BatterChangeDialog
              title={match.teams[match.batting]?.wickets>0?"SELECT NEW BATTER":"CONFIRM OPENING PAIR"}
              players={match.teams[match.batting]?.players||[]}
              currentStrikerIdx={match.strikerIdx||0}
              currentNonStrikerIdx={match.nonStrikerIdx||1}
              showBowlerChange={true}
              bowlerPlayers={match.teams[match.bowling]?.players||[]}
              currentBowlerName={match.currentBowler?.name}
              onConfirm={confirmBatterChange}
              onCancel={()=>setShowBatterChange(false)}
            />
          )}
          {showLeaveConfirm&&(
            <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:300,padding:20}}>
              <div style={{background:"var(--card)",border:"1px solid var(--danger)",borderRadius:"var(--rad2)",padding:24,width:"100%",maxWidth:300,textAlign:"center",animation:"fadeInUp 0.25s ease"}}>
                <div style={{fontSize:36,marginBottom:10}}>🚪</div>
                <div style={{fontFamily:"Orbitron",color:"var(--danger)",fontSize:13,letterSpacing:2,marginBottom:8}}>LEAVE MATCH?</div>
                <div style={{color:"var(--muted)",fontSize:13,marginBottom:6,lineHeight:1.6}}>Your match progress is saved. You can continue later.</div>
                <div style={{color:"var(--muted)",fontSize:12,marginBottom:20}}>Are you sure you want to leave?</div>
                <div style={{display:"flex",gap:8}}>
                  <button onClick={()=>setShowLeaveConfirm(false)} style={{flex:1,padding:"11px 0",background:"var(--bg3)",color:"var(--muted)",border:"1px solid var(--border)",borderRadius:"var(--rad)",fontFamily:"Barlow Condensed",fontWeight:700,fontSize:14,cursor:"pointer"}}>STAY</button>
                  <button onClick={()=>{setShowLeaveConfirm(false);setScreen("splash");}} style={{flex:1,padding:"11px 0",background:"var(--danger)",color:"#fff",border:"none",borderRadius:"var(--rad)",fontFamily:"Orbitron",fontWeight:700,fontSize:11,cursor:"pointer",letterSpacing:1}}>LEAVE ✕</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
      {screen==="scorecard"&&match&&<ScorecardScreen match={match} onBack={()=>setScreen("scoring")}/>}
      {screen==="result"&&match&&<ResultScreen match={{...match,inningsHistory:match.inningsHistory||[]}} onNewMatch={handleNewMatch}/>}
      {showSettings&&(
        <div style={{position:"fixed",inset:0,zIndex:900,background:"rgba(0,0,0,0.52)",display:"flex",justifyContent:"flex-end"}} onClick={closeSettings}>
          <div style={{width:"min(86vw,360px)",height:"100%",background:"var(--bg)",boxShadow:"-18px 0 40px rgba(0,0,0,0.45)",animation:"drawerIn 0.2s ease",overflowY:"auto"}} onClick={e=>e.stopPropagation()}>
            <SettingsScreen onBack={closeSettings} onHistory={()=>{setHistoryReturn(settingsReturn||screen);setShowSettings(false);setScreen("history");}} onRules={()=>{setRulesReturn(settingsReturn||screen);setShowSettings(false);setScreen("rules");}} onLiveMatches={()=>{setShowSettings(false);setShowLiveBrowser(true);}} onLogout={()=>{setShowSettings(false);handleSignOut();}} user={user} theme={theme} onThemeChange={setTheme}/>
          </div>
        </div>
      )}
      {screen==="history"&&<HistoryScreen onBack={()=>{const target=historyReturn||(match?"scoring":"setup");setHistoryReturn("");setScreen(target);}} onView={r=>{setHistoryMatch(r);setScreen("historycard");}} user={user}/>}
      {screen==="historycard"&&historyMatch&&<ScorecardScreen match={{teams:historyMatch.teams,batting:0,bowling:1,format:historyMatch.format,ballType:historyMatch.ballType}} onBack={()=>setScreen("history")}/>}
      {screen==="rules"&&<RulesScreen onBack={()=>{const target=rulesReturn||(match?"scoring":"setup");setRulesReturn("");setScreen(target);}}/>}
      {showLiveViewer&&<LiveScoreViewer matchId={liveViewId} onClose={()=>setShowLiveViewer(false)}/>}
      {showLiveBrowser&&<LiveMatchesBrowser currentUser={user} onWatch={id=>{setLiveViewId(id);setShowLiveViewer(true);setShowLiveBrowser(false);}} onClose={()=>setShowLiveBrowser(false)}/>}
    </>
  );
}

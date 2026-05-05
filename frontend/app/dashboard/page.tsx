"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface UserProfile { id: string; username: string; email: string; createdAt: string; }

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/auth/profile");
      if (res.status === 401) { router.replace("/login"); return; }
      const data = await res.json();
      if (data.success) setUser(data.data.user);
      setLoading(false);
    })();
  }, [router]);

  const handleLogout = async () => {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
  };

  if (loading) return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"var(--sand)"}}>
      <div style={{textAlign:"center"}}>
        <div style={{width:"40px",height:"40px",border:"3px solid var(--sand-dark)",borderTopColor:"var(--teal)",borderRadius:"50%",animation:"spin 0.7s linear infinite",margin:"0 auto 1rem"}}/>
        <p style={{color:"var(--text-muted)",fontSize:"0.9rem"}}>Loading…</p>
      </div>
    </div>
  );
  if (!user) return null;

  const joinedDate = new Date(user.createdAt).toLocaleDateString("en-IN",{year:"numeric",month:"long",day:"numeric"});

  return (
    <div style={{minHeight:"100vh",background:"var(--sand)"}}>
      <nav className="navbar">
        <div style={{display:"flex",alignItems:"center",gap:"0.75rem"}}>
          <svg width="32" height="32" viewBox="0 0 48 48" fill="none">
            <path d="M24 4L6 18v26h12V30h12v14h12V18L24 4z" fill="var(--teal)" fillOpacity="0.9"/>
          </svg>
          <span style={{fontFamily:"'Playfair Display',serif",fontSize:"1.2rem",fontWeight:600}}>WanderOn</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:"1rem"}}>
          <span style={{fontSize:"0.85rem",color:"var(--text-muted)"}}>@{user.username}</span>
          <button className="btn-outline" onClick={handleLogout} disabled={loggingOut}>{loggingOut?"Signing out…":"Sign out"}</button>
        </div>
      </nav>
      <main style={{maxWidth:"900px",margin:"0 auto",padding:"2.5rem 1.5rem"}} className="fade-in">
        <div style={{background:"linear-gradient(135deg,var(--teal-dark) 0%,var(--teal) 100%)",borderRadius:"16px",padding:"2.5rem",color:"white",marginBottom:"2rem",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",right:"-20px",top:"-20px",width:"180px",height:"180px",background:"rgba(255,255,255,0.06)",borderRadius:"50%"}}/>
          <p style={{fontSize:"0.8rem",fontWeight:600,opacity:0.7,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:"0.5rem"}}>Welcome back</p>
          <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:"2rem",fontWeight:600,marginBottom:"0.5rem"}}>Hello, {user.username}! 👋</h1>
          <p style={{opacity:0.8,fontSize:"0.9rem"}}>Your next adventure awaits. Member since {joinedDate}.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1rem",marginBottom:"2rem"}}>
          {[{icon:"🗺️",label:"Trips Planned",value:"0"},{icon:"📍",label:"Destinations",value:"0"},{icon:"❤️",label:"Saved Places",value:"0"}].map(s=>(
            <div key={s.label} className="card" style={{textAlign:"center"}}>
              <div style={{fontSize:"1.75rem",marginBottom:"0.5rem"}}>{s.icon}</div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:"1.75rem",fontWeight:600}}>{s.value}</div>
              <div style={{fontSize:"0.8rem",color:"var(--text-muted)",marginTop:"0.25rem"}}>{s.label}</div>
            </div>
          ))}
        </div>
        <div className="card">
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"1.25rem",fontWeight:600,marginBottom:"1.25rem"}}>Account Details</h2>
          {[{label:"User ID",value:user.id},{label:"Username",value:`@${user.username}`},{label:"Email",value:user.email},{label:"Member Since",value:joinedDate}].map(r=>(
            <div key={r.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"0.75rem 0",borderBottom:"1px solid var(--sand-dark)"}}>
              <span style={{fontSize:"0.8rem",fontWeight:600,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em"}}>{r.label}</span>
              <span style={{fontSize:r.label==="User ID"?"0.78rem":"0.9rem",fontFamily:r.label==="User ID"?"monospace":"inherit",color:"var(--charcoal)"}}>{r.value}</span>
            </div>
          ))}
        </div>
        <div style={{marginTop:"1.5rem",padding:"1rem 1.25rem",background:"#EFF6FF",borderRadius:"10px",border:"1px solid #BFDBFE",display:"flex",gap:"0.75rem"}}>
          <span style={{fontSize:"1.1rem",flexShrink:0}}>🔐</span>
          <div>
            <p style={{fontSize:"0.82rem",color:"#1E40AF",fontWeight:600,marginBottom:"0.2rem"}}>Session secured via httpOnly cookie</p>
            <p style={{fontSize:"0.8rem",color:"#3B82F6",lineHeight:1.5}}>JWT stored in httpOnly cookie — invisible to JS. Next.js /api routes proxy to the Express backend; the real backend URL is never exposed to the browser.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

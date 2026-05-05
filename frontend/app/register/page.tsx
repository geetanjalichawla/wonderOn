"use client";
import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string,string>>({});
  const [globalError, setGlobalError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({}); setGlobalError(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, email, password }) });
      const data = await res.json();
      if (!res.ok) { data.errors ? setFieldErrors(data.errors) : setGlobalError(data.message || "Registration failed."); return; }
      router.push("/dashboard");
    } catch { setGlobalError("Network error. Please check your connection."); }
    finally { setLoading(false); }
  };

  const strength = (pw: string) => {
    if (!pw) return { label: "", color: "transparent", width: "0%" };
    if (pw.length < 6) return { label: "Weak", color: "#EF4444", width: "25%" };
    if (pw.length < 8) return { label: "Fair", color: "#F59E0B", width: "50%" };
    if (/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(pw)) return { label: "Strong", color: "#10B981", width: "100%" };
    return { label: "Good", color: "var(--teal)", width: "75%" };
  };
  const s = strength(password);

  return (
    <div className="auth-layout">
      <div className="auth-hero">
        <div className="auth-hero-content fade-in">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" style={{marginBottom:"1.5rem"}}>
            <path d="M24 4L6 18v26h12V30h12v14h12V18L24 4z" fill="white" fillOpacity="0.9"/>
          </svg>
          <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:"2.5rem",fontWeight:600,lineHeight:1.2,marginBottom:"1rem"}}>Start your<br/><em>adventure.</em></h1>
          <p style={{fontSize:"1rem",opacity:0.85,lineHeight:1.6,maxWidth:"360px"}}>Create your free WanderOn account and unlock curated travel experiences across the globe.</p>
          <div style={{marginTop:"2.5rem"}}>
            {[{icon:"✓",text:"Personalised itineraries"},{icon:"✓",text:"Exclusive member deals"},{icon:"✓",text:"Real-time trip updates"}].map(i=>(
              <div key={i.text} style={{display:"flex",alignItems:"center",gap:"0.75rem",marginBottom:"0.75rem"}}>
                <span style={{width:"20px",height:"20px",background:"rgba(255,255,255,0.2)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.75rem",flexShrink:0}}>{i.icon}</span>
                <span style={{fontSize:"0.9rem",opacity:0.9}}>{i.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="auth-form-panel">
        <div style={{maxWidth:"400px",width:"100%",margin:"0 auto"}} className="fade-in">
          <div style={{marginBottom:"2rem"}}>
            <p style={{fontSize:"0.8rem",fontWeight:600,color:"var(--teal)",textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:"0.5rem"}}>Get started free</p>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"2rem",fontWeight:600}}>Create your account</h2>
          </div>
          {globalError && <div className="alert alert-error">{globalError}</div>}
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="username">Username</label>
              <input id="username" type="text" className={`form-input${fieldErrors.username?" input-error":""}`} placeholder="e.g. geet_travels" value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" required/>
              {fieldErrors.username && <span className="field-error">{fieldErrors.username}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email address</label>
              <input id="email" type="email" className={`form-input${fieldErrors.email?" input-error":""}`} placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required/>
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <input id="password" type="password" className={`form-input${fieldErrors.password?" input-error":""}`} placeholder="Min 8 chars, upper + lower + number" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password" required/>
              {password && (
                <div style={{marginTop:"0.4rem"}}>
                  <div style={{height:"4px",background:"#E5E7EB",borderRadius:"2px",overflow:"hidden"}}>
                    <div style={{height:"100%",width:s.width,background:s.color,borderRadius:"2px",transition:"width 0.3s,background 0.3s"}}/>
                  </div>
                  <span style={{fontSize:"0.75rem",color:s.color,fontWeight:500}}>{s.label}</span>
                </div>
              )}
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{marginTop:"0.5rem"}}>
              {loading?<><span className="spinner" style={{marginRight:"0.5rem"}}/>Creating account…</>:"Create account"}
            </button>
          </form>
          <p style={{textAlign:"center",marginTop:"1.5rem",fontSize:"0.9rem",color:"var(--text-muted)"}}>
            Already have an account? <Link href="/login" className="link-text">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

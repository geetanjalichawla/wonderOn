"use client";
import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string,string>>({});
  const [globalError, setGlobalError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({}); setGlobalError(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok) { data.errors ? setFieldErrors(data.errors) : setGlobalError(data.message || "Login failed."); return; }
      router.push("/dashboard");
    } catch { setGlobalError("Network error. Please check your connection."); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-layout">
      <div className="auth-hero">
        <div className="auth-hero-content fade-in">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" style={{marginBottom:"1.5rem"}}>
            <path d="M24 4L6 18v26h12V30h12v14h12V18L24 4z" fill="white" fillOpacity="0.9"/>
          </svg>
          <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:"2.5rem",fontWeight:600,lineHeight:1.2,marginBottom:"1rem"}}>Every journey<br/><em>begins here.</em></h1>
          <p style={{fontSize:"1rem",opacity:0.85,lineHeight:1.6,maxWidth:"360px"}}>Sign in to access your personalized travel experiences with WanderOn.</p>
          <div style={{marginTop:"2.5rem",display:"flex",gap:"0.75rem",flexWrap:"wrap"}}>
            {["200+ Destinations","Curated Experiences","24/7 Support"].map(t=>(
              <span key={t} style={{padding:"0.4rem 0.85rem",background:"rgba(255,255,255,0.15)",borderRadius:"20px",fontSize:"0.8rem",fontWeight:500}}>{t}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="auth-form-panel">
        <div style={{maxWidth:"400px",width:"100%",margin:"0 auto"}} className="fade-in">
          <div style={{marginBottom:"2rem"}}>
            <p style={{fontSize:"0.8rem",fontWeight:600,color:"var(--teal)",textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:"0.5rem"}}>Welcome back</p>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"2rem",fontWeight:600}}>Sign in to your account</h2>
          </div>
          {globalError && <div className="alert alert-error">{globalError}</div>}
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email address</label>
              <input id="email" type="email" className={`form-input${fieldErrors.email?" input-error":""}`} placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required/>
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <input id="password" type="password" className={`form-input${fieldErrors.password?" input-error":""}`} placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required/>
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{marginTop:"0.5rem"}}>
              {loading?<><span className="spinner" style={{marginRight:"0.5rem"}}/>Signing in…</>:"Sign in"}
            </button>
          </form>
          <p style={{textAlign:"center",marginTop:"1.5rem",fontSize:"0.9rem",color:"var(--text-muted)"}}>
            Don&apos;t have an account? <Link href="/register" className="link-text">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

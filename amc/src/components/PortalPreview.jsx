import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
const sections = ['Overview', 'My timetable', 'Progress', 'Learning materials', 'Payments', 'Messages'];
export default function PortalPreview() {
  const [active, setActive] = useState('Overview');
  const [session, setSession] = useState(null);
  const [authNote, setAuthNote] = useState('');
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);
  async function signIn() {
    if (!supabase) { setAuthNote('Account sign-in becomes available after Supabase is connected.'); return; }
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + '/portal' } });
    if (error) setAuthNote(error.message);
  }
  async function signOut() { if (supabase) await supabase.auth.signOut(); }
  return <div className="portal-layout">
    <aside className="portal-sidebar"><b>Student portal</b><div className="muted" style={{fontSize:'.78rem',margin:'3px 0 15px'}}>Learning dashboard</div>{sections.map(section => <button key={section} className={active === section ? 'active' : ''} onClick={() => setActive(section)}>{section}</button>)}</aside>
    <section className="portal-main"><div className="portal-notice"><b>Portal status:</b> the dashboard layout is built. Personal lessons, progress, invoices and tutor data need to be connected to AMC’s Supabase project before they can be shown here.</div>
      {!session ? <div className="panel" style={{marginTop:20}}><h2 style={{fontSize:'1.65rem'}}>Sign in to your learning space</h2><p className="muted">Use your AMC student account. Google sign-in activates after the Supabase project and Google provider are configured.</p><button className="btn primary" onClick={signIn}>Continue with Google ↗</button>{authNote && <p className="form-note" style={{color:'var(--purple)',marginTop:12}}>{authNote}</p>}</div> : <>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,marginTop:20}}><div><h2 style={{fontSize:'1.8rem',margin:'0 0 4px'}}>Welcome to your learning space 👋</h2><span className="muted">Signed in as {session.user.email}</span></div><button className="btn outline small" onClick={signOut}>Sign out</button></div>
        <div className="panel" style={{marginTop:18}}><p className="muted" style={{margin:0}}>Your private lesson schedule and student records will appear here when AMC completes the Supabase setup.</p><a className="btn primary small" style={{marginTop:15}} href="/register">Contact AMC ↗</a></div>
        <p className="tiny" style={{marginTop:14}}>Selected area: {active}. This portal interface is ready for the connected dashboard features.</p>
      </>}
    </section>
  </div>;
}

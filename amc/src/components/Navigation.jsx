import { useState } from 'react';

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <header className="nav"><div className="wrap nav-inner">
    <a className="brand" href="/" onClick={close}><img className="brand-logo" src="/images/adura-music-consult-logo.webp" alt="Adura Music Consult" /></a>
    <button className="hamb" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '×' : '☰'}</button>
    <nav className={`links ${open ? 'open' : ''}`}>
      <a href="/#about" onClick={close}>About</a><a href="/#programmes" onClick={close}>Programmes</a><a href="/#choir" onClick={close}>Choir consulting</a><a href="/#events" onClick={close}>Events</a><a href="/shop" onClick={close}>Shop</a><a href="/portal" onClick={close}>Student portal</a><a href="/register" className="btn primary small" onClick={close}>Start learning ↗</a>
    </nav>
  </div></header>;
}

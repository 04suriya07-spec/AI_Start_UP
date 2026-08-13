/* eslint-disable no-undef */
/* ────────────────────────────────────────────────────────────────
   VIBRIX — Home view (hero, featured, trending, categories)
   ──────────────────────────────────────────────────────────────── */
const Icon       = window.VibrixIcon;
const Stars      = window.VibrixStars;
const ScopeRings = window.VibrixScopeRings;
const Card       = window.VibrixCard;
const inr        = window.vibrixInr;
const compact    = window.vibrixCompact;
const catIcon    = window.vibrixCategoryIcon;
const catName    = window.vibrixCategoryName;

function HomeView({ onNav, onOpenProject, vitals, activity, tweaks }) {
  const projects = window.VIBRIX_PROJECTS;
  const cats     = window.VIBRIX_CATEGORIES;

  const featured = projects.filter(p => p.featured).slice(0, 3);
  const trending = [...projects].sort((a,b) => b.sales - a.sales).slice(0, 8);
  const fresh    = projects.filter(p => p.badges.includes('NEW')).slice(0, 4);

  return (
    <main>
      {/* HERO */}
      <section className="hero page">
        <div className="hero-grid">
          <div>
            <span className="hero-pill"><span className="ddot"/> NOW LIVE · {projects.length.toLocaleString()} PROJECTS</span>
            <h1>
              The marketplace for <span className="ac">launch-ready</span><br/>
              <span style={{ fontStyle: 'italic', fontWeight: 600 }}>AI projects.</span>
            </h1>
            <p className="lede">
              Trading bots, RAG apps, n8n flows, prompt packs, SaaS starters — built by
              operators, deployed in minutes. Creators keep 80%. No fluff, no dead links.
            </p>
            <div className="hero-cta">
              <button className="btn btn-primary" onClick={() => onNav('browse')}>
                <Icon name="compass" size={16}/> Browse the catalogue
                <Icon name="arrow-right" size={14}/>
              </button>
              <button className="btn btn-ghost" onClick={() => onNav('sell')}>
                <Icon name="rocket" size={16}/> Sell your project
              </button>
            </div>

            <div className="hero-stats">
              <div className="s">
                <div className="v">{compact(vitals.projects)}<span className="u">+</span></div>
                <div className="l">Projects listed</div>
              </div>
              <div className="s">
                <div className="v">{compact(vitals.creators)}<span className="u">+</span></div>
                <div className="l">Verified creators</div>
              </div>
              <div className="s">
                <div className="v">₹{compact(vitals.gmv)}<span className="u">+</span></div>
                <div className="l">Paid to creators</div>
              </div>
              <div className="s">
                <div className="v">80<span className="u">%</span></div>
                <div className="l">Creator earnings</div>
              </div>
            </div>
          </div>

          <HudScope vitals={vitals} activity={activity}/>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="sec page">
        <div className="sec-head">
          <div className="lhs">
            <div className="lbl">/ 02 — CATEGORIES</div>
            <h2>Pick your tool</h2>
          </div>
          <div className="rhs">
            <button className="btn btn-ghost btn-sm" onClick={() => onNav('browse')}>All categories <Icon name="arrow-right" size={12}/></button>
          </div>
        </div>
        <div className="cat-grid">
          {cats.map(c => (
            <article key={c.id} className="cat-tile" onClick={() => onNav('browse')}>
              <div className="cat-ico"><Icon name={catIcon(c.id)} size={18}/></div>
              <div className="name">{c.label}</div>
              <div className="blurb">{c.blurb}</div>
              <span className="cat-count">{(Math.floor(50 + Math.random() * 400)).toString().padStart(3, '0')}</span>
            </article>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="sec page">
        <div className="sec-head">
          <div className="lhs">
            <div className="lbl">/ 03 — STAFF PICKS</div>
            <h2>Hand-picked this week</h2>
          </div>
          <div className="rhs">
            <span className="results-meta">
              <span>UPDATED</span> <span className="v">MON · 09:42 IST</span>
            </span>
          </div>
        </div>
        <div className="feat-row">
          {featured.map(p => <Card key={p.id} p={p} onOpen={onOpenProject} large/>)}
        </div>
      </section>

      {/* TRENDING */}
      <section className="sec page">
        <div className="sec-head">
          <div className="lhs">
            <div className="lbl">/ 04 — TRENDING NOW</div>
            <h2>Most deployed · 7 days</h2>
          </div>
          <div className="rhs">
            <button className="sel active"><Icon name="flame" size={12}/> Trending</button>
            <button className="sel">Newest</button>
            <button className="sel">Free only</button>
          </div>
        </div>
        <div className="grid-projects">
          {trending.map(p => <Card key={p.id} p={p} onOpen={onOpenProject}/>)}
        </div>
      </section>

      {/* SPLIT — Why Vibrix + How it works */}
      <section className="sec page">
        <div className="vbx-split">
          <Pillars/>
          <SocialProof reviews={window.VIBRIX_REVIEWS}/>
        </div>
      </section>

      {/* NEW THIS WEEK */}
      {fresh.length > 0 && (
        <section className="sec page">
          <div className="sec-head">
            <div className="lhs">
              <div className="lbl">/ 05 — JUST SHIPPED</div>
              <h2>New this week</h2>
            </div>
            <div className="rhs">
              <button className="btn btn-ghost btn-sm" onClick={() => onNav('browse')}>All new <Icon name="arrow-right" size={12}/></button>
            </div>
          </div>
          <div className="grid-projects">
            {fresh.map(p => <Card key={p.id} p={p} onOpen={onOpenProject}/>)}
          </div>
        </section>
      )}

      <div className="spacer-lg"/>
    </main>
  );
}

/* ── Hero right — HUD scope ─────────────────────────────── */
function HudScope({ vitals, activity }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1100);
    return () => clearInterval(id);
  }, []);
  const cpu = 12 + (tick * 7) % 28;
  const lat = 38 + (tick * 11) % 24;

  return (
    <div className="hud-scope">
      <div className="hud-scope-head">
        <Icon name="lightning" size={11}/>
        <span>VBX-SCOPE · MAINNET</span>
        <span className="live">LIVE</span>
      </div>
      <div className="hud-scope-body">
        <div className="hud-rings">
          <div className="aura-ring"/>
          <ScopeRings/>
          <div className="hud-core">
            <div className="num">{compact(vitals.gmv).toUpperCase()}</div>
            <div className="lab">Paid to creators · INR</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: 'var(--color-border-soft)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--color-border-soft)' }}>
          {[
            { l: 'CPU',  v: cpu + '%' },
            { l: 'LAT',  v: lat + 'ms' },
            { l: 'NODES', v: '247' },
            { l: 'STATUS', v: 'OK', ok: true },
          ].map(s => (
            <div key={s.l} style={{ padding: '8px 10px', background: 'var(--color-surface-1)' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--color-text-muted)', letterSpacing: '1px' }}>{s.l}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: s.ok ? 'var(--color-accent-3)' : 'var(--color-accent)', fontWeight: 700 }}>{s.v}</div>
            </div>
          ))}
        </div>

        <div className="hud-activity">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="lbl-x">LIVE ACTIVITY</span>
            <span className="mono dim" style={{ fontSize: 9 }}>last 6 min</span>
          </div>
          {activity.slice(0, 4).map((a, i) => (
            <div key={i} className="row" style={{ fontSize: 11 }}>
              <span className="mono accent" style={{ fontSize: 9, width: 38 }}>[{a.t}]</span>
              <span style={{ flex: 1 }}>{a.text}</span>
              {a.amt != null && <span className="mono" style={{ color: 'var(--color-accent-3)', fontSize: 10 }}>{a.amt === 0 ? 'free' : '₹' + a.amt.toLocaleString('en-IN')}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Pillars (why Vibrix) ───────────────────────────────── */
function Pillars() {
  const items = [
    { ico: 'shield',   t: 'Admin-reviewed',     d: 'Every listing audited before going live. No vaporware, no dead repos.' },
    { ico: 'lock',     t: 'Secure delivery',    d: 'Private Supabase storage with signed URLs. Files only for verified buyers.' },
    { ico: 'rupee',    t: 'Razorpay + Stripe',  d: 'INR-first checkout, global Stripe Connect for cross-border payouts.' },
    { ico: 'database', t: 'Row-level security', d: 'Authorization at the DB. Your drafts stay your drafts.' },
  ];
  return (
    <div>
      <div className="lbl" style={{ marginBottom: 6 }}>/ 05 — INFRASTRUCTURE</div>
      <h2 className="disp" style={{ fontSize: 28, fontFamily: 'var(--font-display)', marginBottom: 20 }}>Built like an OS, not a Gumroad</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {items.map(i => (
          <div key={i.t} style={{
            background: 'var(--color-surface-1)',
            border: '1px solid var(--color-border)',
            borderRadius: 10,
            padding: '16px 18px',
            borderLeft: '3px solid var(--color-accent)',
          }}>
            <div className="row" style={{ marginBottom: 8, color: 'var(--color-accent)' }}>
              <Icon name={i.ico} size={18}/>
              <span className="disp" style={{ fontSize: 12 }}>{i.t}</span>
            </div>
            <p className="dim" style={{ fontSize: 12, lineHeight: 1.5 }}>{i.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Social proof ───────────────────────────────────────── */
function SocialProof({ reviews }) {
  return (
    <div>
      <div className="lbl" style={{ marginBottom: 6, color: 'var(--color-accent)' }}>/ 06 — SIGNAL</div>
      <h2 className="disp" style={{ fontSize: 28, fontFamily: 'var(--font-display)', marginBottom: 20 }}>What buyers said this week</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {reviews.slice(0, 4).map(r => (
          <div key={r.id} className="review">
            <div className="av sq" style={{ width: 36, height: 36, fontSize: 13 }}>{r.av}</div>
            <div>
              <div className="meta">
                <span className="name">{r.author}</span>
                <Stars value={r.rating} size={11}/>
                <span className="mono" style={{ fontSize: 10 }}>· {r.daysAgo}d</span>
              </div>
              <div className="body" style={{ fontSize: 12.5 }}>"{r.body}"</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

window.VibrixHome = HomeView;

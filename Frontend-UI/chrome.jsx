/* eslint-disable no-undef */
/* ────────────────────────────────────────────────────────────────
   VIBRIX — Topbar, Ambient strip, Footer, ProjectCard
   ──────────────────────────────────────────────────────────────── */
const Icon       = window.VibrixIcon;
const Stars      = window.VibrixStars;
const VibrixMark = window.VibrixMark;
const inr        = window.vibrixInr;
const compact    = window.vibrixCompact;
const badgeClass = window.vibrixBadgeClass;

function Topbar({ route, onNav, search, setSearch, vitals }) {
  return (
    <header className="topbar">
      <div className="tb-brand" style={{ cursor: 'pointer' }} onClick={() => onNav('home')}>
        <div className="tb-logo"><VibrixMark size={16}/></div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="tb-word">VIB<span className="x">RI</span>X</div>
          <div className="tb-sub">AI Project Marketplace</div>
        </div>
      </div>

      <nav className="tb-nav">
        {[
          { id: 'home',   label: 'Home' },
          { id: 'browse', label: 'Browse' },
          { id: 'sell',   label: 'Sell' },
          { id: 'dashboard', label: 'Dashboard' },
        ].map(n => (
          <button key={n.id} className={route === n.id ? 'active' : ''} onClick={() => onNav(n.id)}>
            {n.label}
          </button>
        ))}
      </nav>

      <div className="tb-search">
        <Icon name="search" size={14} style={{ color: 'var(--color-text-muted)' }}/>
        <input
          placeholder='Search 1,842 projects… try "rag", "trading", "n8n"'
          value={search}
          onChange={e => setSearch(e.target.value)}
          onFocus={() => route !== 'browse' && onNav('browse')}
        />
        <span className="kbd">⌘K</span>
      </div>

      <div className="tb-actions">
        <span className="tb-vital" title="Marketplace live">
          <span className="dot"/> {vitals.online} ONLINE
        </span>
        <button className="tb-icon-btn" title="Notifications">
          <Icon name="bell" size={16}/>
        </button>
        <button className="tb-icon-btn" title="Cart" onClick={() => onNav('dashboard')}>
          <Icon name="cart" size={16}/>
        </button>
        <div className="tb-avatar" title="Account">YS</div>
      </div>
    </header>
  );
}

function AmbientStrip({ activity }) {
  // duplicate the row twice so the marquee can loop seamlessly
  const items = [...activity, ...activity];
  return (
    <div className="ambient">
      <span className="it"><span className="ok">SYS</span> · <span className="v">VIBRIX OS v3.2</span></span>
      <span className="sep">·</span>
      <span className="it">GATEWAY <span className="v">RAZORPAY+STRIPE</span></span>
      <span className="sep">·</span>
      <span className="it">CDN <span className="ok">OK</span></span>
      <span className="sep">·</span>
      <div className="ticker">
        <div className="ticker-track">
          {items.map((a, i) => (
            <span className="it" key={i}>
              <span className="v">[{a.t}]</span> {a.text}
              {a.amt != null && <span className="v"> · {a.amt === 0 ? 'free' : '₹' + a.amt.toLocaleString('en-IN')}</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="foot">
      <div className="foot-grid">
        <div>
          <div className="row" style={{ marginBottom: 10 }}>
            <div className="tb-logo" style={{ width: 28, height: 28 }}><VibrixMark size={14}/></div>
            <div className="tb-word" style={{ fontSize: 16 }}>VIB<span className="x">RI</span>X</div>
          </div>
          <p className="dim" style={{ fontSize: 12, lineHeight: 1.55, maxWidth: 280 }}>
            The marketplace for launch-ready AI projects. Creators ship in days, buyers deploy in minutes,
            platform handles the rest.
          </p>
          <div className="row" style={{ marginTop: 14, gap: 6 }}>
            <span className="chip accent"><Icon name="shield" size={10}/> RLS · Supabase</span>
            <span className="chip accent"><Icon name="lock" size={10}/> Signed URLs</span>
          </div>
        </div>
        <div>
          <h5>Marketplace</h5>
          <a>Browse</a>
          <a>Categories</a>
          <a>Bestsellers</a>
          <a>Free projects</a>
          <a>New this week</a>
        </div>
        <div>
          <h5>Creators</h5>
          <a>Sell on Vibrix</a>
          <a>Payout terms</a>
          <a>Quality bar</a>
          <a>Style guide</a>
        </div>
        <div>
          <h5>Company</h5>
          <a>About</a>
          <a>Changelog</a>
          <a>Roadmap</a>
          <a>Contact</a>
        </div>
        <div>
          <h5>Legal</h5>
          <a>Terms</a>
          <a>Privacy</a>
          <a>Refund policy</a>
          <a>Creator agreement</a>
        </div>
      </div>
      <div className="foot-meta">
        <div>© 2026 Vibrix Technologies · MUMBAI · BENGALURU</div>
        <div>STATUS · <span className="accent">ALL SYSTEMS NOMINAL</span></div>
      </div>
    </footer>
  );
}

/* ── ProjectCard ─────────────────────────────────────────── */
function ProjectCard({ p, onOpen, large = false }) {
  const tones = ['cyan', 'cyan', 'amber', 'violet', 'green', 'pink'];
  const tone = tones[(p.thumb.hue / 60 | 0) % tones.length];
  const accentColor = `hsl(${p.thumb.hue} 80% 65%)`;

  return (
    <article className={'card' + (large ? ' lg' : '')} onClick={() => onOpen(p)}>
      <div className="card-thumb" style={{
        background: `radial-gradient(circle at 30% 30%, hsla(${p.thumb.hue}, 70%, 45%, .35), var(--color-surface-1) 60%)`
      }}>
        <div className="corners"><span className="corn1"/><span className="corn2"/></div>
        <span className="glyph" style={{ color: accentColor }}>{p.thumb.glyph}</span>
        <div className="badges">
          {p.badges.slice(0, 2).map(b => <span key={b} className={badgeClass(b)}>{b}</span>)}
        </div>
        <div className={'price-tag' + (p.price === 0 ? ' free' : '')}>{inr(p.price)}</div>
      </div>
      <div className="card-body">
        <div className="card-head">
          <div className="card-cat">
            <Icon name={categoryIcon(p.category)} size={10} style={{ verticalAlign: '-1px', marginRight: 5 }}/>
            {categoryName(p.category)} · {p.difficulty}
          </div>
        </div>
        <h3 className="card-title">{p.title}</h3>
        <p className="card-sub">{p.subtitle}</p>
        <div className="card-tech">
          {p.tech.slice(0, 3).map(t => <span key={t} className="chip">{t}</span>)}
          {p.tech.length > 3 && <span className="chip dim">+{p.tech.length - 3}</span>}
        </div>
        <div className="card-foot">
          <div className="card-creator">
            <div className="av sq">{p.creator.av}</div>
            <span className="name">@{p.creator.handle}{p.creator.verified && <span className="verified" title="Verified">✓</span>}</span>
          </div>
          <div className="card-meta">
            <span><span className="star">★</span> {p.rating.toFixed(1)}</span>
            <span><Icon name="download" size={10} style={{ verticalAlign: '-1px', marginRight: 3 }}/>{compact(p.sales)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

function categoryIcon(id) {
  return ({
    saas: 'layers', automation: 'workflow', trading: 'candlestick',
    content: 'sparkles', prompts: 'message-square', clone: 'copy',
    chatbot: 'bot', workflow: 'git-branch', other: 'package',
  })[id] || 'package';
}
function categoryName(id) {
  return ({
    saas: 'SaaS Template', automation: 'Automation', trading: 'Trading Tool',
    content: 'Content Tool', prompts: 'Prompt Pack', clone: 'Clone Business',
    chatbot: 'Chatbot', workflow: 'Workflow', other: 'Other',
  })[id] || id;
}

Object.assign(window, {
  VibrixTopbar: Topbar,
  VibrixAmbient: AmbientStrip,
  VibrixFooter: Footer,
  VibrixCard: ProjectCard,
  vibrixCategoryIcon: categoryIcon,
  vibrixCategoryName: categoryName,
});

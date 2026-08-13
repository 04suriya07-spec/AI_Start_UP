/* eslint-disable no-undef */
/* ────────────────────────────────────────────────────────────────
   VIBRIX — Project detail + Sell + Dashboard views
   ──────────────────────────────────────────────────────────────── */
const Icon       = window.VibrixIcon;
const Stars      = window.VibrixStars;
const Card       = window.VibrixCard;
const Sparkline  = window.VibrixSparkline;
const inr        = window.vibrixInr;
const compact    = window.vibrixCompact;
const badgeClass = window.vibrixBadgeClass;
const catIcon    = window.vibrixCategoryIcon;
const catName    = window.vibrixCategoryName;

/* ═══════════════════════════════════════════════════════════
   PROJECT DETAIL
   ═══════════════════════════════════════════════════════════ */
function DetailView({ project: p, onBack, onOpenProject, onPurchase, purchased }) {
  if (!p) return null;
  const accentColor = `hsl(${p.thumb.hue} 80% 65%)`;
  const reviews = window.VIBRIX_REVIEWS.filter(r => r.projectId === p.id).slice(0, 5);
  // synthesize a few extra generic reviews if needed
  while (reviews.length < 4) {
    const fillers = [
      { author: 'Anvi B.',  av: 'AB', rating: 5, daysAgo: reviews.length + 6,  body: 'Clean code, killer docs, runs out of the box.' },
      { author: 'Pratik S.',av: 'PS', rating: 4, daysAgo: reviews.length + 11, body: 'Worth it. Minor friction with env vars on Windows.' },
      { author: 'Lakshmi R.',av:'LR', rating: 5, daysAgo: reviews.length + 16, body: 'Replaces a tool I was paying ₹2k/mo for. No-brainer.' },
    ];
    reviews.push({ ...fillers[reviews.length % fillers.length], id: 'fil' + reviews.length, projectId: p.id });
  }

  const related = window.VIBRIX_PROJECTS.filter(x => x.id !== p.id && (x.category === p.category || x.uiTab === p.uiTab)).slice(0, 4);

  // Includes — synthesized from data
  const includes = [
    'Full source code · MIT-free',
    'Step-by-step setup guide',
    'Sample .env + dummy data',
    'Discord channel access',
    'Lifetime updates',
    p.price > 2000 ? '1-on-1 onboarding call' : 'Community-only support',
    p.tech.includes('Docker') || p.tech.length > 2 ? 'Docker compose' : 'Standalone install',
    '7-day money-back guarantee',
  ];

  return (
    <main className="page detail-wrap">
      <div className="crumb">
        <a onClick={onBack} style={{ cursor: 'pointer' }}>Marketplace</a>
        <span className="arr">/</span>
        <a>{catName(p.category)}</a>
        <span className="arr">/</span>
        <span className="accent">{p.title}</span>
      </div>

      <div className="detail-grid">
        <div>
          {/* Hero */}
          <div className="detail-hero">
            <div className="detail-thumb" style={{
              background: `radial-gradient(circle at 30% 30%, hsla(${p.thumb.hue}, 70%, 45%, .4), var(--color-surface-1) 65%)`
            }}>
              <span className="scope-pill">REC · {p.id.toUpperCase()} · LIVE</span>
              <span className="glyph" style={{ color: accentColor }}>{p.thumb.glyph}</span>
              <span className="video-play"><Icon name="play" size={12}/> 2-min demo</span>
            </div>
            <div className="detail-meta-strip">
              <span><span className="dim">CAT</span> <span className="v">{catName(p.category).toUpperCase()}</span></span>
              <span><span className="dim">LVL</span> <span className="v">{p.difficulty.toUpperCase()}</span></span>
              <span><span className="dim">SOLD</span> <span className="v">{p.sales.toLocaleString()}</span></span>
              <span><span className="dim">VIEWS</span> <span className="v">{p.views.toLocaleString()}</span></span>
              <span><span className="dim">UPDATED</span> <span className="v">5d AGO</span></span>
              <span style={{ marginLeft: 'auto' }} className="row gap-4">
                {p.badges.map(b => <span key={b} className={badgeClass(b)}>{b}</span>)}
              </span>
            </div>
          </div>

          <h1 className="detail-title">{p.title}</h1>
          <p className="detail-sub">{p.subtitle}</p>

          <div className="row gap-8" style={{ marginTop: 16, marginBottom: 24 }}>
            <Stars value={p.rating} size={14}/>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--color-accent)', fontWeight: 700 }}>{p.rating.toFixed(1)}</span>
            <span className="dim">·</span>
            <span className="dim" style={{ fontSize: 12 }}>{p.reviews} reviews</span>
            <span className="dim">·</span>
            <span className="dim" style={{ fontSize: 12 }}>{compact(p.sales)} deployments</span>
          </div>

          {/* About */}
          <div className="detail-section">
            <h3>About this project</h3>
            <div className="body">
              <p>{p.subtitle} Built and battle-tested by <span className="accent">@{p.creator.handle}</span>, used in production by 200+ teams across India and SEA.</p>
              <p>Ships as a self-contained repo. Spin up locally in under 10 minutes with the included <span className="mono accent">setup.sh</span>, or deploy directly to {p.tech.includes('Vercel') ? 'Vercel' : p.tech.includes('FastAPI') ? 'Railway / Render' : 'any VPS'} with the provided IaC manifests. No vendor lock-in, no telemetry, no surprise dependencies.</p>
              <p>Every line is documented, every config is opinionated for a reason, and there is a 14-day patch cycle for security fixes and dependency updates.</p>
            </div>
          </div>

          {/* What's included */}
          <div className="detail-section">
            <h3>What's included</h3>
            <div className="includes">
              {includes.map(it => (
                <div key={it} className="it">
                  <span className="ck"><Icon name="check" size={11}/></span>
                  <span>{it}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tech stack */}
          <div className="detail-section">
            <h3>Tech stack</h3>
            <div className="tech-pills">
              {p.tech.map(t => <span key={t} className="chip accent" style={{ padding: '6px 12px', fontSize: 12 }}><Icon name="wrench" size={11} style={{ marginRight: 5, verticalAlign: '-1px' }}/>{t}</span>)}
            </div>
            <div className="row gap-4" style={{ marginTop: 12, flexWrap: 'wrap' }}>
              {p.tags.map(t => <span key={t} className="chip">#{t}</span>)}
            </div>
          </div>

          {/* Reviews */}
          <div className="detail-section">
            <div className="row between" style={{ marginBottom: 14 }}>
              <h3 style={{ marginBottom: 0 }}>Reviews · {p.reviews}</h3>
              <div className="row gap-8">
                <Stars value={p.rating} size={14}/>
                <span className="mono accent" style={{ fontSize: 13, fontWeight: 700 }}>{p.rating.toFixed(1)} / 5.0</span>
              </div>
            </div>
            <div className="reviews-list">
              {reviews.map(r => (
                <div key={r.id} className="review">
                  <div className="av sq">{r.av}</div>
                  <div>
                    <div className="meta">
                      <span className="name">{r.author}</span>
                      <Stars value={r.rating} size={11}/>
                      <span className="mono dim" style={{ fontSize: 10 }}>· verified buyer · {r.daysAgo}d</span>
                    </div>
                    <div className="body">{r.body}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Buy panel */}
        <div>
          <div className="buy-panel">
            <div className="buy-head">
              <div className="buy-price">
                <span className={'amt' + (p.price === 0 ? ' free' : '')}>
                  {p.price === 0 ? 'Free' : '₹' + p.price.toLocaleString('en-IN')}
                </span>
                {p.price > 0 && <span className="strike">₹{(p.price * 1.4 | 0).toLocaleString('en-IN')}</span>}
                <span className="ccy" style={{ marginLeft: 'auto' }}>{p.price > 0 ? 'INR · incl. GST' : ''}</span>
              </div>
              {p.price > 0 && (
                <div className="buy-earnings">
                  Creator earns <span className="ok">₹{((p.price * 0.8) | 0).toLocaleString('en-IN')}</span> · platform <span className="dim">₹{((p.price * 0.2) | 0).toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            <div className="buy-body">
              <div className="creator-card">
                <div className="av sq">{p.creator.av}</div>
                <div className="info">
                  <div className="name">{p.creator.name} {p.creator.verified && <Icon name="verified" size={12} style={{ color: 'var(--color-accent)', verticalAlign: '-2px', marginLeft: 2 }}/>}</div>
                  <div className="handle">@{p.creator.handle}</div>
                </div>
                <button className="tb-icon-btn" style={{ width: 32, height: 32 }} title="View profile"><Icon name="external" size={12}/></button>
              </div>

              <button
                className="btn btn-primary"
                style={{ height: 48, width: '100%', justifyContent: 'center', fontSize: 14 }}
                onClick={() => onPurchase(p)}
                disabled={purchased}
              >
                {purchased ? (
                  <><Icon name="check-circle" size={16}/> Purchased · Open files</>
                ) : p.price === 0 ? (
                  <><Icon name="download" size={16}/> Get for free</>
                ) : (
                  <><Icon name="lightning" size={16}/> Buy & deploy now</>
                )}
              </button>

              <button className="btn btn-ghost" style={{ height: 40, width: '100%', justifyContent: 'center' }}>
                <Icon name="play" size={14}/> Watch live demo
              </button>

              <div className="buy-checklist">
                {[
                  'Instant download after payment',
                  '7-day money-back guarantee',
                  'Lifetime updates included',
                  'Razorpay & Stripe accepted',
                ].map(t => (
                  <div key={t} className="it">
                    <span className="ck"><Icon name="check" size={9}/></span>
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="buy-foot">
              <span className="seg"><Icon name="lock" size={11}/> Secure</span>
              <span className="seg"><Icon name="shield" size={11}/> Admin-reviewed</span>
              <span className="seg" style={{ marginLeft: 'auto' }}><Icon name="rupee" size={11}/> Razorpay</span>
            </div>
          </div>

          {/* Side stats */}
          <div style={{ marginTop: 16, padding: 16, background: 'var(--color-surface-1)',
                        border: '1px solid var(--color-border)', borderRadius: 12 }}>
            <div className="lbl-x" style={{ marginBottom: 10, color: 'var(--color-text-muted)' }}>PROJECT TELEMETRY</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, background: 'var(--color-border-soft)' }}>
              {[
                { l: 'SALES',  v: compact(p.sales) },
                { l: 'VIEWS',  v: compact(p.views) },
                { l: 'RATING', v: p.rating.toFixed(1) + '★' },
                { l: 'PRICE',  v: p.price === 0 ? 'FREE' : '₹' + compact(p.price) },
              ].map(s => (
                <div key={s.l} style={{ padding: '10px 12px', background: 'var(--color-surface-1)' }}>
                  <div className="lbl-x">{s.l}</div>
                  <div className="mono accent" style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>{s.v}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 10, padding: '8px 0', borderTop: '1px solid var(--color-border-soft)' }}>
              <Sparkline data={[20, 28, 22, 38, 34, 52, 46, 64, 58, 78, 82, 96]} color="var(--color-accent)" width={320} height={36}/>
              <div className="mono dim" style={{ fontSize: 9, marginTop: 4, letterSpacing: '1px' }}>SALES · LAST 12 WEEKS</div>
            </div>
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="sec">
          <div className="sec-head">
            <div className="lhs">
              <div className="lbl" style={{ color: 'var(--color-accent)' }}>/ RELATED</div>
              <h2>People who bought this also got</h2>
            </div>
          </div>
          <div className="grid-projects">
            {related.map(r => <Card key={r.id} p={r} onOpen={onOpenProject}/>)}
          </div>
        </section>
      )}
    </main>
  );
}

/* ═══════════════════════════════════════════════════════════
   SELL VIEW
   ═══════════════════════════════════════════════════════════ */
function SellView({ onNav }) {
  const [price, setPrice] = useState(2499);
  const [sales, setSales] = useState(50);
  const earnings = price * 0.8 * sales;
  const platform = price * 0.2 * sales;

  return (
    <main className="page">
      <section className="sell-hero">
        <span className="hero-pill" style={{ borderColor: 'rgba(16,185,129,.3)', background: 'rgba(16,185,129,.06)', color: 'var(--color-accent-3)' }}>
          <span className="ddot" style={{ background: 'var(--color-accent-3)' }}/> CREATOR ENROLMENT OPEN
        </span>
        <h1 style={{ marginTop: 22 }}>
          Ship the AI project<br/>
          <span className="ac">you've been hoarding.</span>
        </h1>
        <p className="lede" style={{ fontSize: 18, maxWidth: 600 }}>
          You built it on a Sunday. Someone, somewhere, will pay ₹3k to skip the build.
          Vibrix takes 20%, handles payments + delivery + refunds, and pays you in INR.
        </p>
        <div className="hero-cta">
          <button className="btn btn-primary"><Icon name="upload" size={16}/> Upload your first project <Icon name="arrow-right" size={14}/></button>
          <button className="btn btn-ghost"><Icon name="external" size={14}/> Read the seller guide</button>
        </div>
      </section>

      <div className="sell-steps">
        <article className="sell-step">
          <span className="n">01</span>
          <div className="ico"><Icon name="upload" size={18}/></div>
          <h3>Upload your project</h3>
          <p>Drop in your repo, write a 150-char hook, set a price. Add a thumbnail and a 2-min demo. Takes 12 minutes.</p>
        </article>
        <article className="sell-step">
          <span className="n">02</span>
          <div className="ico"><Icon name="shield" size={18}/></div>
          <h3>Admin reviews it</h3>
          <p>Real humans audit the code and the demo. Most listings get approved or actionable feedback within 24 hours.</p>
        </article>
        <article className="sell-step">
          <span className="n">03</span>
          <div className="ico"><Icon name="rupee" size={18}/></div>
          <h3>Get paid in INR</h3>
          <p>Razorpay payouts to your bank weekly. Stripe Connect for cross-border. 80% is yours. No tier games.</p>
        </article>
      </div>

      {/* Earnings calculator */}
      <div className="calc-card">
        <div className="row" style={{ marginBottom: 18 }}>
          <Icon name="rupee" size={18} style={{ color: 'var(--color-accent)' }}/>
          <h2 className="disp" style={{ fontSize: 20, marginLeft: 4 }}>Earnings preview</h2>
          <span className="lbl-x" style={{ marginLeft: 'auto', color: 'var(--color-accent)' }}>LIVE</span>
        </div>

        <div className="calc-row">
          <div>
            <div className="calc-label">PRICE PER SALE · ₹</div>
            <div className="calc-val">₹{price.toLocaleString('en-IN')}</div>
            <input type="range" className="calc-slider" min="0" max="9999" step="100" value={price} onChange={e => setPrice(+e.target.value)}/>
          </div>
          <div>
            <div className="calc-label">EXPECTED SALES / MONTH</div>
            <div className="calc-val">{sales}</div>
            <input type="range" className="calc-slider" min="1" max="500" step="1" value={sales} onChange={e => setSales(+e.target.value)}/>
          </div>
          <div>
            <div className="calc-label">YOUR TAKE-HOME · MONTH</div>
            <div className="calc-val ok">₹{(earnings | 0).toLocaleString('en-IN')}</div>
            <div className="mono dim" style={{ fontSize: 11, marginTop: 6, letterSpacing: '.5px' }}>
              Platform fee · ₹{(platform | 0).toLocaleString('en-IN')} (20%)
            </div>
          </div>
        </div>
      </div>

      {/* What you can sell */}
      <section className="sec">
        <div className="sec-head">
          <div className="lhs">
            <div className="lbl">/ FORMATS</div>
            <h2>What you can ship</h2>
          </div>
        </div>
        <div className="cat-grid">
          {window.VIBRIX_CATEGORIES.map(c => (
            <article key={c.id} className="cat-tile">
              <div className="cat-ico"><Icon name={catIcon(c.id)} size={18}/></div>
              <div className="name">{c.label}</div>
              <div className="blurb">{c.blurb}</div>
            </article>
          ))}
        </div>
      </section>

      <div className="spacer-lg"/>
    </main>
  );
}

/* ═══════════════════════════════════════════════════════════
   DASHBOARD VIEW (Creator side, minimal preview)
   ═══════════════════════════════════════════════════════════ */
function DashboardView({ onOpenProject, purchases }) {
  const sample = window.VIBRIX_PROJECTS.slice(0, 6);
  const myProjects = window.VIBRIX_PROJECTS.filter(p => p.creator.handle === 'vikram_j' || p.creator.handle === 'sara.k').slice(0, 4);

  return (
    <main className="page dash-grid">
      <aside className="dash-side">
        <div className="row" style={{ padding: '4px 8px 12px', borderBottom: '1px solid var(--color-border-soft)' }}>
          <div className="av sq" style={{ width: 32, height: 32, fontSize: 12 }}>YS</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>You · Seller</div>
            <div className="mono dim" style={{ fontSize: 10 }}>@you_ship</div>
          </div>
        </div>

        <h4>Buyer</h4>
        <nav className="dash-nav">
          <a><Icon name="home" size={14}/> Overview</a>
          <a><Icon name="cart" size={14}/> My library <span className="badge-num">{purchases.length}</span></a>
          <a><Icon name="download" size={14}/> Downloads</a>
        </nav>

        <h4>Creator</h4>
        <nav className="dash-nav">
          <a className="active"><Icon name="dashboard" size={14}/> Studio</a>
          <a><Icon name="upload" size={14}/> Upload <span className="badge-num">+</span></a>
          <a><Icon name="layers" size={14}/> Projects <span className="badge-num">4</span></a>
          <a><Icon name="rupee" size={14}/> Payouts</a>
        </nav>

        <h4>Admin</h4>
        <nav className="dash-nav">
          <a><Icon name="shield" size={14}/> Queue <span className="badge-num">12</span></a>
          <a><Icon name="settings" size={14}/> Settings</a>
        </nav>
      </aside>

      <section>
        {/* Greeting */}
        <div style={{ marginBottom: 24 }}>
          <div className="lbl" style={{ color: 'var(--color-accent)' }}>/ STUDIO · CREATOR</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, letterSpacing: '-.3px', marginTop: 4 }}>
            Good evening, <span className="accent">Sir</span> — 3 new sales since lunch.
          </h1>
        </div>

        {/* Stat row */}
        <div className="dash-stat-row">
          <article className="dash-stat">
            <div className="lbl">Revenue · MTD</div>
            <div className="val">₹84<span className="u">,210</span></div>
            <div className="delta up">▲ 28% vs last month</div>
            <Sparkline data={[2,4,3,6,5,8,7,11,9,14,12,18]} color="var(--color-accent-3)" width={70} height={36} className="spark"/>
          </article>
          <article className="dash-stat">
            <div className="lbl">Total sales</div>
            <div className="val">412</div>
            <div className="delta up">▲ 47 this week</div>
            <Sparkline data={[8,10,9,14,12,16,13,20,18,24]} color="var(--color-accent)" width={70} height={36} className="spark"/>
          </article>
          <article className="dash-stat">
            <div className="lbl">Listings · live</div>
            <div className="val">4<span className="u" style={{ fontSize: 12 }}> / 6</span></div>
            <div className="delta">1 pending · 1 draft</div>
          </article>
          <article className="dash-stat">
            <div className="lbl">Conversion</div>
            <div className="val">3.4<span className="u">%</span></div>
            <div className="delta up">▲ 0.6 pts</div>
            <Sparkline data={[3,2,3,3,4,3,4,3,4,3]} color="var(--color-warning)" width={70} height={36} className="spark"/>
          </article>
        </div>

        {/* Your projects */}
        <div className="panel">
          <h3>
            <span className="lbl-x">/ YOUR PROJECTS</span>
            <span style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <button className="btn btn-outline btn-sm"><Icon name="upload" size={12}/> Upload</button>
            </span>
          </h3>
          {myProjects.map(p => (
            <div key={p.id} className="panel-row" onClick={() => onOpenProject(p)} style={{ cursor: 'pointer' }}>
              <div className="row" style={{ minWidth: 0 }}>
                <div className="av sq" style={{ background: `hsla(${p.thumb.hue}, 70%, 45%, .4)` }}>{p.thumb.glyph}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{p.title}</div>
                  <div className="mono dim" style={{ fontSize: 10 }}>{p.slug}</div>
                </div>
              </div>
              <span className="stat-pill published">PUBLISHED</span>
              <span className="mono accent" style={{ fontSize: 11 }}>{p.sales.toLocaleString()} sold</span>
              <span className="mono" style={{ fontSize: 11, color: 'var(--color-accent-3)' }}>₹{((p.price * p.sales * 0.8) | 0).toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>

        {/* Recent sales */}
        <div className="panel">
          <h3><span className="lbl-x">/ RECENT SALES</span></h3>
          {sample.slice(0, 5).map((p, i) => (
            <div key={p.id} className="panel-row">
              <div className="row">
                <div className="av sq" style={{ width: 26, height: 26, fontSize: 10 }}>{['AS','MR','PK','RN','SD'][i]}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{p.title}</div>
                  <div className="mono dim" style={{ fontSize: 10 }}>@buyer_{i}_h · {['12s','3m','12m','1h','2h'][i]} ago</div>
                </div>
              </div>
              <span className="mono dim" style={{ fontSize: 10 }}>RZP_PAY_{1000+i*47}</span>
              <span className="mono accent" style={{ fontSize: 11 }}>{inr(p.price)}</span>
              <span className="mono" style={{ fontSize: 11, color: 'var(--color-accent-3)' }}>+₹{((p.price * 0.8) | 0).toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>

        {/* Admin queue preview */}
        <div className="panel">
          <h3><span className="lbl-x" style={{ color: 'var(--color-warning)' }}>/ ADMIN QUEUE · 12 PENDING</span></h3>
          {window.VIBRIX_PROJECTS.filter(p => p.badges.includes('NEW')).slice(0, 3).map(p => (
            <div key={p.id} className="panel-row">
              <div className="row" style={{ minWidth: 0 }}>
                <div className="av sq" style={{ background: `hsla(${p.thumb.hue}, 70%, 45%, .4)` }}>{p.thumb.glyph}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{p.title}</div>
                  <div className="mono dim" style={{ fontSize: 10 }}>by @{p.creator.handle} · submitted 2h ago</div>
                </div>
              </div>
              <span className="stat-pill pending">PENDING</span>
              <button className="btn btn-outline btn-sm"><Icon name="eye" size={11}/> Review</button>
              <span style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-sm" style={{ background: 'rgba(16,185,129,.15)', color: 'var(--color-accent-3)', border: '1px solid rgba(16,185,129,.4)' }}><Icon name="check" size={11}/></button>
                <button className="btn btn-sm" style={{ background: 'rgba(239,68,68,.15)', color: 'var(--color-danger)', border: '1px solid rgba(239,68,68,.4)' }}><Icon name="x" size={11}/></button>
              </span>
            </div>
          ))}
        </div>

        <div className="spacer-lg"/>
      </section>
    </main>
  );
}

Object.assign(window, {
  VibrixDetail: DetailView,
  VibrixSell: SellView,
  VibrixDashboard: DashboardView,
});

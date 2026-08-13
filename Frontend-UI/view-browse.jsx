/* eslint-disable no-undef */
/* ────────────────────────────────────────────────────────────────
   VIBRIX — Browse view
   ──────────────────────────────────────────────────────────────── */
const Icon    = window.VibrixIcon;
const Card    = window.VibrixCard;
const inr     = window.vibrixInr;
const catIcon = window.vibrixCategoryIcon;
const catName = window.vibrixCategoryName;

function BrowseView({ onOpenProject, search, setSearch }) {
  const projects = window.VIBRIX_PROJECTS;
  const cats     = window.VIBRIX_CATEGORIES;
  const tabs     = window.VIBRIX_UI_TABS;

  const [tab, setTab]         = useState('all');
  const [sort, setSort]       = useState('popular');
  const [catSet, setCatSet]   = useState(new Set());
  const [diffSet, setDiffSet] = useState(new Set());
  const [priceMax, setPriceMax] = useState(6000);
  const [freeOnly, setFreeOnly] = useState(false);
  const [layout, setLayout]   = useState('grid');

  const filtered = useMemo(() => {
    let list = projects.slice();
    if (tab !== 'all') list = list.filter(p => p.uiTab === tab);
    if (catSet.size)  list = list.filter(p => catSet.has(p.category));
    if (diffSet.size) list = list.filter(p => diffSet.has(p.difficulty));
    if (freeOnly)     list = list.filter(p => p.price === 0);
    list = list.filter(p => p.price <= priceMax);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.tags.some(t => t.includes(q)) ||
        p.tech.some(t => t.toLowerCase().includes(q))
      );
    }
    switch (sort) {
      case 'newest':    list.sort((a,b) => b.views - a.views); break;
      case 'low':       list.sort((a,b) => a.price - b.price); break;
      case 'high':      list.sort((a,b) => b.price - a.price); break;
      case 'rating':    list.sort((a,b) => b.rating - a.rating); break;
      default:          list.sort((a,b) => b.sales - a.sales);
    }
    return list;
  }, [tab, sort, catSet, diffSet, priceMax, freeOnly, search]);

  function togSet(setter, set, v) {
    const next = new Set(set);
    next.has(v) ? next.delete(v) : next.add(v);
    setter(next);
  }

  return (
    <main className="page">
      <div className="browse-layout">
        {/* Sidebar filters */}
        <aside className="filter-panel">
          <div className="row between">
            <h4 style={{ margin: 0 }}>Filters</h4>
            <button className="lbl-x"
                    onClick={() => { setCatSet(new Set()); setDiffSet(new Set()); setPriceMax(6000); setFreeOnly(false); setSearch(''); }}
                    style={{ color: 'var(--color-accent)', cursor: 'pointer' }}>Reset</button>
          </div>

          <div>
            <h4>Category</h4>
            <div className="filter-list">
              {cats.map(c => {
                const active = catSet.has(c.id);
                const n = projects.filter(p => p.category === c.id).length;
                return (
                  <div key={c.id} className={'filter-row' + (active ? ' active' : '')} onClick={() => togSet(setCatSet, catSet, c.id)}>
                    <span className="cbox">{active && <Icon name="check" size={10}/>}</span>
                    <span>{c.label}</span>
                    <span className="cnt">{n}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h4>Difficulty</h4>
            <div className="filter-list">
              {['Beginner','Intermediate','Advanced'].map(d => {
                const active = diffSet.has(d);
                const n = projects.filter(p => p.difficulty === d).length;
                return (
                  <div key={d} className={'filter-row' + (active ? ' active' : '')} onClick={() => togSet(setDiffSet, diffSet, d)}>
                    <span className="cbox">{active && <Icon name="check" size={10}/>}</span>
                    <span>{d}</span>
                    <span className="cnt">{n}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h4>Price range</h4>
            <div className="price-slider">
              <div className="row between" style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                <span className="dim">₹0</span>
                <span className="accent">₹{priceMax.toLocaleString('en-IN')}</span>
              </div>
              <div className="price-track">
                <div className="fill" style={{ width: ((priceMax / 6000) * 100) + '%' }}/>
                <div className="knob" style={{ left: ((priceMax / 6000) * 100) + '%' }}/>
              </div>
              <input type="range" min="0" max="6000" step="100" value={priceMax}
                     onChange={e => setPriceMax(+e.target.value)}
                     style={{ width: '100%', opacity: 0, height: 20, margin: '-14px 0 6px' }}/>
              <div className={'filter-row' + (freeOnly ? ' active' : '')} onClick={() => setFreeOnly(!freeOnly)}>
                <span className="cbox">{freeOnly && <Icon name="check" size={10}/>}</span>
                <span>Free only</span>
              </div>
            </div>
          </div>

          <div>
            <h4>Tech</h4>
            <div className="row wrap gap-4">
              {['Next.js','Python','OpenAI','Claude','n8n','Supabase','Stripe'].map(t => (
                <span key={t} className="chip" style={{ cursor: 'pointer' }}>{t}</span>
              ))}
            </div>
          </div>

          <div style={{
            marginTop: 4, padding: 10,
            background: 'var(--color-surface-2)',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            fontSize: 11, color: 'var(--color-text-muted)',
          }}>
            <div className="row" style={{ color: 'var(--color-accent)', marginBottom: 4 }}>
              <Icon name="shield" size={12}/>
              <span className="lbl-x" style={{ color: 'inherit' }}>VBX SHIELD</span>
            </div>
            Every listing reviewed by an admin. 7-day refund window. No questions.
          </div>
        </aside>

        {/* Main */}
        <section>
          {/* Page header */}
          <div style={{ marginBottom: 12 }}>
            <div className="lbl" style={{ color: 'var(--color-accent)' }}>/ 01 — MARKETPLACE</div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, letterSpacing: '-.3px', marginTop: 4 }}>
              Browse <span className="accent">{filtered.length}</span> projects
            </h1>
          </div>

          {/* UI tab row */}
          <div className="tabs-row">
            {tabs.map(t => (
              <button key={t.id} className={'tab' + (tab === t.id ? ' active' : '')} onClick={() => setTab(t.id)}>
                {t.label}
                <span className="num">{t.count.toLocaleString()}</span>
              </button>
            ))}
          </div>

          {/* Toolbar */}
          <div className="toolbar-row">
            <div className="left">
              <button className={'sel' + (sort === 'popular' ? ' active' : '')} onClick={() => setSort('popular')}><Icon name="flame" size={12}/> Popular</button>
              <button className={'sel' + (sort === 'newest'  ? ' active' : '')} onClick={() => setSort('newest')}>Newest</button>
              <button className={'sel' + (sort === 'rating'  ? ' active' : '')} onClick={() => setSort('rating')}>Top rated</button>
              <button className={'sel' + (sort === 'low'     ? ' active' : '')} onClick={() => setSort('low')}>Price ↑</button>
              <button className={'sel' + (sort === 'high'    ? ' active' : '')} onClick={() => setSort('high')}>Price ↓</button>
            </div>
            <div className="right">
              <span className="results-meta">
                <span>SHOWING</span> <span className="v">{filtered.length}</span>
                <span>OF</span> <span className="v">{projects.length}</span>
              </span>
              <div className="row gap-4">
                <button className={'tb-icon-btn' + (layout === 'grid' ? ' active' : '')} onClick={() => setLayout('grid')} title="Grid"
                        style={{ width: 32, height: 32, borderColor: layout === 'grid' ? 'var(--color-accent)' : '', color: layout === 'grid' ? 'var(--color-accent)' : '' }}>
                  <Icon name="grid" size={14}/>
                </button>
                <button className={'tb-icon-btn' + (layout === 'list' ? ' active' : '')} onClick={() => setLayout('list')} title="List"
                        style={{ width: 32, height: 32, borderColor: layout === 'list' ? 'var(--color-accent)' : '', color: layout === 'list' ? 'var(--color-accent)' : '' }}>
                  <Icon name="list" size={14}/>
                </button>
              </div>
            </div>
          </div>

          {/* Results */}
          {filtered.length === 0 ? (
            <EmptyState onClear={() => { setCatSet(new Set()); setDiffSet(new Set()); setPriceMax(6000); setFreeOnly(false); setSearch(''); }}/>
          ) : layout === 'grid' ? (
            <div className="grid-projects">
              {filtered.map(p => <Card key={p.id} p={p} onOpen={onOpenProject}/>)}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtered.map(p => <ListRow key={p.id} p={p} onOpen={onOpenProject}/>)}
            </div>
          )}

          {filtered.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
              <button className="btn btn-ghost">Load more <Icon name="chevron-down" size={14}/></button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function ListRow({ p, onOpen }) {
  const accentColor = `hsl(${p.thumb.hue} 80% 65%)`;
  return (
    <article style={{
      display: 'grid', gridTemplateColumns: '120px 1fr auto', gap: 16, alignItems: 'center',
      padding: 12,
      background: 'var(--color-surface-1)',
      border: '1px solid var(--color-border)',
      borderRadius: 10,
      cursor: 'pointer',
    }} onClick={() => onOpen(p)}>
      <div style={{
        height: 80, borderRadius: 8,
        background: `radial-gradient(circle at 30% 30%, hsla(${p.thumb.hue}, 70%, 45%, .4), var(--color-surface-2) 60%)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--font-display)', fontSize: 44, fontWeight: 700,
        color: accentColor, textShadow: '0 0 12px currentColor',
        border: '1px solid var(--color-border)',
      }}>{p.thumb.glyph}</div>
      <div style={{ minWidth: 0 }}>
        <div className="card-cat" style={{ marginBottom: 4 }}>
          <Icon name={catIcon(p.category)} size={10} style={{ verticalAlign: '-1px', marginRight: 5 }}/>
          {catName(p.category)} · {p.difficulty}
        </div>
        <div className="card-title" style={{ fontSize: 16, marginBottom: 4 }}>{p.title}</div>
        <div className="card-sub" style={{ marginBottom: 6 }}>{p.subtitle}</div>
        <div className="row gap-4">
          {p.tech.slice(0, 4).map(t => <span key={t} className="chip">{t}</span>)}
          <span className="chip dim">@{p.creator.handle}</span>
        </div>
      </div>
      <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
        <div className="card-meta" style={{ fontSize: 11 }}>
          <span><span className="star" style={{ color: 'var(--color-warning)' }}>★</span> {p.rating.toFixed(1)} · {p.reviews}</span>
        </div>
        <div className="mono dim" style={{ fontSize: 10 }}>{p.sales.toLocaleString()} sold</div>
        <div className="disp" style={{
          fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700,
          color: p.price === 0 ? 'var(--color-accent-3)' : 'var(--color-text)',
          letterSpacing: 0,
        }}>{inr(p.price)}</div>
      </div>
    </article>
  );
}

function EmptyState({ onClear }) {
  return (
    <div style={{ textAlign: 'center', padding: '80px 20px',
                  border: '1px dashed var(--color-border)',
                  borderRadius: 12, background: 'var(--color-surface-1)' }}>
      <div style={{ display: 'inline-flex', width: 56, height: 56, borderRadius: 12,
                    background: 'rgba(0,212,255,.08)', border: '1px solid rgba(0,212,255,.3)',
                    alignItems: 'center', justifyContent: 'center', color: 'var(--color-accent)',
                    marginBottom: 16 }}>
        <Icon name="search" size={24}/>
      </div>
      <h3 className="disp" style={{ fontSize: 18, marginBottom: 6 }}>No projects match those filters</h3>
      <p className="dim" style={{ fontSize: 13, marginBottom: 20 }}>
        Try widening the price range, removing categories, or clearing the search.
      </p>
      <button className="btn btn-ghost btn-sm" onClick={onClear}>
        <Icon name="refresh" size={12}/> Reset filters
      </button>
    </div>
  );
}

window.VibrixBrowse = BrowseView;

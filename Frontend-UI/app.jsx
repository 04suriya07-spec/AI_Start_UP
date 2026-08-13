/* eslint-disable no-undef */
/* ────────────────────────────────────────────────────────────────
   VIBRIX — App root (routing, tweaks, toast)
   ──────────────────────────────────────────────────────────────── */
const Topbar    = window.VibrixTopbar;
const Ambient   = window.VibrixAmbient;
const Footer    = window.VibrixFooter;
const Home      = window.VibrixHome;
const Browse    = window.VibrixBrowse;
const Detail    = window.VibrixDetail;
const Sell      = window.VibrixSell;
const Dashboard = window.VibrixDashboard;
const Icon      = window.VibrixIcon;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent":  "cyan",
  "density": "default",
  "noise":   true,
  "ambient": true
}/*EDITMODE-END*/;

function App() {
  // Routing state — internal hash-style
  const [route,   setRoute]   = useState('home');     // home | browse | sell | dashboard | detail
  const [project, setProject] = useState(null);
  const [search,  setSearch]  = useState('');
  const [toast,   setToast]   = useState(null);
  const [purchases, setPurchases] = useState(new Set());

  // Tweaks
  const [t, setTweak] = window.useTweaks(TWEAK_DEFAULTS);

  // Body class for tweaks
  useEffect(() => {
    const body = document.body;
    body.className = '';
    body.classList.add('acc-' + (t.accent || 'cyan'));
    body.classList.add('dens-' + (t.density || 'default'));
    if (t.noise) body.classList.add('fx-noise');
  }, [t.accent, t.density, t.noise]);

  // Vitals — slowly tick
  const [vitals, setVitals] = useState(window.VIBRIX_VITALS);
  useEffect(() => {
    const id = setInterval(() => {
      setVitals(v => ({ ...v, online: 240 + Math.floor(Math.random() * 18) }));
    }, 4000);
    return () => clearInterval(id);
  }, []);

  // Activity — rotates entries occasionally
  const [activity, setActivity] = useState(window.VIBRIX_ACTIVITY);

  function onOpenProject(p) {
    setProject(p);
    setRoute('detail');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function onNav(r) {
    setRoute(r);
    if (r !== 'detail') setProject(null);
    if (r !== 'browse') setSearch('');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function onPurchase(p) {
    if (purchases.has(p.id)) {
      showToast('Already purchased', 'Open it from your library.');
      return;
    }
    setPurchases(s => new Set(s).add(p.id));
    showToast(p.price === 0 ? 'Project unlocked' : 'Razorpay · payment captured',
              p.price === 0
                ? p.title + ' added to your library'
                : '₹' + p.price.toLocaleString('en-IN') + ' charged · ' + p.title);
  }
  function showToast(title, msg) {
    setToast({ title, msg });
    setTimeout(() => setToast(null), 3400);
  }

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.querySelector('.tb-search input')?.focus();
      }
      if (e.key === 'Escape' && route === 'detail') {
        e.preventDefault();
        onNav('browse');
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [route]);

  return (
    <>
      <Topbar route={route} onNav={onNav} search={search} setSearch={setSearch} vitals={vitals}/>
      {t.ambient && <Ambient activity={activity}/>}

      {route === 'home'      && <Home onNav={onNav} onOpenProject={onOpenProject} vitals={vitals} activity={activity} tweaks={t}/>}
      {route === 'browse'    && <Browse onOpenProject={onOpenProject} search={search} setSearch={setSearch}/>}
      {route === 'detail'    && <Detail project={project} onBack={() => onNav('browse')} onOpenProject={onOpenProject} onPurchase={onPurchase} purchased={purchases.has(project?.id)}/>}
      {route === 'sell'      && <Sell onNav={onNav}/>}
      {route === 'dashboard' && <Dashboard onOpenProject={onOpenProject} purchases={[...purchases]}/>}

      <Footer/>

      {toast && (
        <div className="toast">
          <div className="ttl">{toast.title}</div>
          <div>{toast.msg}</div>
        </div>
      )}

      {/* TWEAKS */}
      {window.TweaksPanel && (
        <window.TweaksPanel title="Tweaks">
          <window.TweakSection label="Accent color"/>
          <window.TweakRadio label="Mode" value={t.accent} onChange={v => setTweak('accent', v)}
            options={[
              { value: 'cyan',     label: 'Cyan' },
              { value: 'trading',  label: 'Green' },
              { value: 'dev',      label: 'Violet' },
              { value: 'research', label: 'Pink' },
              { value: 'focus',    label: 'Amber' },
            ]}/>
          <window.TweakSection label="Density"/>
          <window.TweakRadio label="Layout" value={t.density} onChange={v => setTweak('density', v)}
            options={[
              { value: 'cozy',    label: 'Cozy' },
              { value: 'default', label: 'Std'  },
              { value: 'dense',   label: 'Dense'},
            ]}/>
          <window.TweakSection label="Effects"/>
          <window.TweakToggle label="Film noise"    value={t.noise}   onChange={v => setTweak('noise', v)}/>
          <window.TweakToggle label="Ambient strip" value={t.ambient} onChange={v => setTweak('ambient', v)}/>
        </window.TweaksPanel>
      )}
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);

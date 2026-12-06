import { useEffect, useMemo, useState } from 'react';
import {
  BrowserRouter, Routes, Route, Link, NavLink, useNavigate,
  useParams
} from 'react-router-dom';
import {
  Home, Search, MapPin, BedDouble, ArrowRight, ArrowUpRight,
  Heart, ShieldCheck, Plus, X, Menu, SlidersHorizontal,
  KeyRound, Sparkles, Phone, LoaderCircle, Building2
} from 'lucide-react';
import { DashboardPage } from './DashboardPage';
import './App.css';

const API = 'http://localhost:3000/api';

type Listing = {
  id: string;
  title: string;
  description: string;
  town: string;
  estate: string;
  propertyType: string;
  bedrooms: number;
  monthlyRent: number;
  distanceToTown?: number;
  security: string[];
  amenities: string[];
  imageUrl?: string;
  contactName: string;
  contactPhone: string;
  available: boolean;
};

const photos = [
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1000',
  'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1000',
];

const demoHomes = [
  {id:'demo-1',title:'The Sunday Residence',town:'Mombasa',estate:'Nyali',propertyType:'Apartment',bedrooms:2,monthlyRent:35000,distanceToTown:4,security:['Gated compound'],amenities:['Parking','Water'],imageUrl:photos[0],description:'A bright, spacious apartment with a welcoming living area.',contactName:'Demo contact',contactPhone:'0700000000',available:true},
  {id:'demo-2',title:'The Little Haven',town:'Mombasa',estate:'Bamburi',propertyType:'Bedsitter',bedrooms:1,monthlyRent:12000,distanceToTown:7,security:['Secure entrance'],amenities:['Water','Electricity'],imageUrl:photos[1],description:'A comfortable, thoughtfully arranged home.',contactName:'Demo contact',contactPhone:'0700000000',available:true},
  {id:'demo-3',title:'Palm House',town:'Mombasa',estate:'Tudor',propertyType:'Apartment',bedrooms:3,monthlyRent:48000,distanceToTown:3,security:['Perimeter wall'],amenities:['Parking','Balcony'],imageUrl:photos[2],description:'A lovely family-sized home with generous spaces.',contactName:'Demo contact',contactPhone:'0700000000',available:true},
  {id:'demo-4',title:'The Lavender Studio',town:'Mombasa',estate:'Kizingo',propertyType:'Studio',bedrooms:1,monthlyRent:22000,distanceToTown:2,security:['Gated compound'],amenities:['Wi-Fi','Water'],imageUrl:photos[3],description:'A calm studio in a convenient location.',contactName:'Demo contact',contactPhone:'0700000000',available:true},
];

const blank = {
  title:'',description:'',town:'Mombasa',estate:'',propertyType:'Apartment',
  bedrooms:1,monthlyRent:'',distanceToTown:'',security:'',amenities:'',
  contactName:'',contactPhone:'',imageUrl:''
};

function App() {
  const [listings,setListings] = useState<Listing[]>([]);
  const [loading,setLoading] = useState(true);
  const [formOpen,setFormOpen] = useState(false);
  const [dashRefresh,setDashRefresh] = useState(0);
  const [menuOpen,setMenuOpen] = useState(false);
  const [notice,setNotice] = useState('');
  const [token,setToken] = useState(() => localStorage.getItem('casa_token') || '');
  const [user,setUser] = useState<{fullName:string;email:string} | null>(() => {
    try {
      const saved = localStorage.getItem('casa_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authOpen,setAuthOpen] = useState(false);
  const [authMode,setAuthMode] = useState<'login'|'register'>('login');

  function openListingForm() {
    if (!token) {
      setAuthMode('login');
      setAuthOpen(true);
      return;
    }
    setFormOpen(true);
  }

  function handleAuthSuccess(data:{accessToken:string;user:{fullName:string;email:string}}) {
    localStorage.setItem('casa_token',data.accessToken);
    localStorage.setItem('casa_user',JSON.stringify(data.user));
    setToken(data.accessToken);
    setUser(data.user);
    setAuthOpen(false);
    setFormOpen(true);
  }

  function logout() {
    localStorage.removeItem('casa_token');
    localStorage.removeItem('casa_user');
    setToken('');
    setUser(null);
    setNotice('You have been logged out.');
  }

  async function refresh() {
    try {
      const response = await fetch(`${API}/listings`);
      if(!response.ok) throw new Error();
      const data = await response.json();
      setListings(data);
    } catch {
      setNotice('The listings service is temporarily unavailable.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(()=>{refresh()},[]);

  const homes = listings.length ? listings : demoHomes as Listing[];

  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="topbar">
          <Link to="/" className="logo"><span className="logo-mark"><Home size={19}/></span> casa<span className="logo-period">.</span></Link>
          <button className="mobile-menu" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle menu"><Menu/></button>
          <nav className={menuOpen?'nav-links nav-open':'nav-links'}>
            <NavLink to="/" onClick={()=>setMenuOpen(false)}>Home</NavLink>
            <NavLink to="/explore" onClick={()=>setMenuOpen(false)}>Explore homes</NavLink>
            <NavLink to="/how-it-works" onClick={()=>setMenuOpen(false)}>How it works</NavLink>
            <NavLink to="/about" onClick={()=>setMenuOpen(false)}>About CASA</NavLink>
            {token && <NavLink to="/dashboard" onClick={()=>setMenuOpen(false)}>Dashboard</NavLink>}
          </nav>
          <div className="account-actions">
            {user ? (
              <>
                <span className="account-greeting">Hi, {user.fullName}</span>
                <button className="nav-login" onClick={logout}>Log out</button>
              </>
            ) : (
              <button className="nav-login" onClick={()=>{setAuthMode('login');setAuthOpen(true)}}>Log in</button>
            )}
            <button className="nav-cta" onClick={openListingForm}>List your property <Plus size={16}/></button>
          </div>
        </header>

        {notice && <div className="notice">{notice}<button onClick={()=>setNotice('')}><X size={14}/></button></div>}

        <Routes>
          <Route path="/" element={<HomePage homes={homes} loading={loading}/>}/>
          <Route path="/explore" element={<ExplorePage homes={homes} loading={loading}/>}/>
          <Route path="/listing/:id" element={<ListingPage homes={homes}/>}/>
          <Route path="/how-it-works" element={<HowPage/>}/>
          <Route path="/about" element={<AboutPage/>}/>
          <Route path="/dashboard" element={<DashboardPage token={token} user={user} onOpenLogin={()=>{setAuthMode('login');setAuthOpen(true)}} onOpenCreate={openListingForm} onPublicRefresh={refresh} refreshSignal={dashRefresh}/>}/>
          <Route path="*" element={<HomePage homes={homes} loading={loading}/>}/>
        </Routes>

        <Footer/>
        {authOpen && (
          <AuthForm
            mode={authMode}
            setMode={setAuthMode}
            close={()=>setAuthOpen(false)}
            onSuccess={handleAuthSuccess}
          />
        )}
        {formOpen && <ListingForm close={()=>setFormOpen(false)} saved={()=>{refresh();setDashRefresh(n=>n+1);}} token={token}/>}
      </div>
    </BrowserRouter>
  );
}

function HomePage({homes,loading}:{homes:Listing[],loading:boolean}) {
  const [town,setTown] = useState('Mombasa');
  const [budget,setBudget] = useState('');
  const navigate = useNavigate();

  function search() {
    navigate(`/explore?town=${encodeURIComponent(town)}&budget=${budget}`);
  }

  return <>
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span/> A BETTER WAY TO FIND HOME</div>
        <h1>Somewhere<br/>you'll <em>love</em><br/>coming back to.</h1>
        <p>Good homes are out there. Find them without spending your day walking from gate to gate.</p>
        <div className="hero-actions">
          <Link to="/explore" className="button-primary">Explore homes <ArrowUpRight size={17}/></Link>
          <Link to="/how-it-works" className="text-link">How CASA works <ArrowRight size={15}/></Link>
        </div>
        <div className="hero-proof"><div className="proof-avatars"><span>⌂</span><span>⌂</span><span>⌂</span></div><span>Making the search for home simpler.</span></div>
      </div>
      <div className="hero-visual">
        <div className="hero-photo"><img src={photos[0]} alt="Beautiful modern home interior"/></div>
        <div className="photo-label"><span className="label-icon"><Sparkles size={17}/></span><div><strong>A fresh start</strong><small>Could be closer than you think.</small></div></div>
        <div className="floating-price"><span>THE PLACE TO BE</span><strong>Find your<br/>own corner.</strong><ArrowUpRight/></div>
        <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
      </div>
      <div className="hero-index">01 — FIND YOUR PLACE</div>
    </section>

    <section className="quick-search">
      <div className="search-intro"><span className="eyebrow">LET'S GET YOU HOME</span><h2>What are you looking for?</h2></div>
      <div className="search-fields">
        <label><MapPin/><span><small>LOCATION</small><input value={town} onChange={e=>setTown(e.target.value)} placeholder="Town or city"/></span></label>
        <label><Building2/><span><small>MAXIMUM MONTHLY RENT</small><select value={budget} onChange={e=>setBudget(e.target.value)}><option value="">Any budget</option><option value="15000">Up to KSh 15,000</option><option value="25000">Up to KSh 25,000</option><option value="40000">Up to KSh 40,000</option><option value="60000">Up to KSh 60,000</option></select></span></label>
        <button onClick={search} className="search-submit"><Search size={18}/> Find a home</button>
      </div>
    </section>

    <section className="featured section-pad">
      <div className="section-top"><div><span className="eyebrow">A FEW PLACES TO INSPIRE YOU</span><h2>Spaces with a little <em>something.</em></h2></div><Link to="/explore" className="text-link">See all homes <ArrowRight size={16}/></Link></div>
      {loading ? <div className="loading"><LoaderCircle className="spin"/> Finding homes...</div> : <div className="home-grid">{homes.slice(0,3).map((home,i)=><PropertyCard key={home.id} home={home} index={i}/>)}</div>}
      {!loading && homes.length===0 && <div className="empty"><Home/><h3>New homes are on their way.</h3><p>Check back soon for available rentals.</p></div>}
    </section>

    <section className="statement">
      <div className="statement-shape">⌂</div>
      <span className="eyebrow">THE CASA WAY</span>
      <h2>Less searching.<br/><em>More living.</em></h2>
      <p>We believe finding a place to call home should feel exciting, not exhausting. CASA brings available rentals together so you can make a better choice, with less legwork.</p>
      <Link to="/about" className="button-light">Get to know CASA <ArrowUpRight size={16}/></Link>
    </section>

    <section className="steps-preview section-pad">
      <div className="section-top"><div><span className="eyebrow">IT'S REALLY THAT SIMPLE</span><h2>Three steps closer to home.</h2></div><Link to="/how-it-works" className="text-link">How it works <ArrowRight size={16}/></Link></div>
      <div className="steps-grid"><div><span>01</span><Search/><h3>Find your area</h3><p>Search by town, estate and budget.</p></div><div><span>02</span><SlidersHorizontal/><h3>Find your fit</h3><p>Compare rent, amenities and security.</p></div><div><span>03</span><KeyRound/><h3>Make it yours</h3><p>Contact the property owner directly.</p></div></div>
    </section>
  </>;
}

function PropertyCard({home,index}:{home:Listing,index:number}) {
  const [saved,setSaved] = useState(false);
  return <article className="property-card" style={{animationDelay:`${index*100}ms`}}>
    <Link to={`/listing/${home.id}`} className="property-image">
      <img src={home.imageUrl || photos[index%photos.length]} alt={home.title}/>
      <span className="availability">Available</span>
    </Link>
    <button className={saved?'save-button saved':'save-button'} onClick={()=>setSaved(!saved)} aria-label="Save listing"><Heart size={18} fill={saved?'currentColor':'none'}/></button>
    <div className="property-content">
      <div className="property-location"><MapPin size={13}/>{home.estate}, {home.town}</div>
      <Link to={`/listing/${home.id}`}><h3>{home.title}</h3></Link>
      <div className="property-details"><span><BedDouble/>{home.bedrooms} bed</span><span><Building2/>{home.propertyType}</span></div>
      <div className="property-bottom"><div><strong>KSh {home.monthlyRent.toLocaleString()}</strong><small> / month</small></div><Link to={`/listing/${home.id}`} className="round-arrow"><ArrowUpRight size={19}/></Link></div>
    </div>
  </article>;
}

function ExplorePage({homes,loading}:{homes:Listing[],loading:boolean}) {
  const params = new URLSearchParams(window.location.search);
  const [town,setTown] = useState(params.get('town') || '');
  const [estate,setEstate] = useState('');
  const [budget,setBudget] = useState(params.get('budget') || '');
  const [beds,setBeds] = useState('');
  const [type,setType] = useState('');
  const filtered = useMemo(()=>homes.filter(h=>
    (!town || h.town.toLowerCase().includes(town.toLowerCase())) &&
    (!estate || h.estate.toLowerCase().includes(estate.toLowerCase())) &&
    (!budget || h.monthlyRent<=Number(budget)) &&
    (!beds || h.bedrooms>=Number(beds)) &&
    (!type || h.propertyType===type)
  ),[homes,town,estate,budget,beds,type]);

  return <main className="inner-page">
    <div className="page-heading"><span className="eyebrow">THE CASA COLLECTION</span><h1>Find your <em>kind of home.</em></h1><p>Browse places, compare the details and discover somewhere that feels right.</p></div>
    <div className="explore-layout">
      <aside className="filter-panel"><div className="filter-title"><SlidersHorizontal/> Refine your search</div>
        <label>Town<input value={town} onChange={e=>setTown(e.target.value)} placeholder="e.g. Mombasa"/></label>
        <label>Estate<input value={estate} onChange={e=>setEstate(e.target.value)} placeholder="e.g. Nyali"/></label>
        <label>Maximum monthly rent<select value={budget} onChange={e=>setBudget(e.target.value)}><option value="">Any price</option><option value="15000">KSh 15,000</option><option value="25000">KSh 25,000</option><option value="40000">KSh 40,000</option><option value="60000">KSh 60,000</option><option value="100000">KSh 100,000</option></select></label>
        <label>Bedrooms<select value={beds} onChange={e=>setBeds(e.target.value)}><option value="">Any</option><option value="1">1 or more</option><option value="2">2 or more</option><option value="3">3 or more</option></select></label>
        <label>Property type<select value={type} onChange={e=>setType(e.target.value)}><option value="">All types</option><option>Apartment</option><option>Bedsitter</option><option>Studio</option><option>House</option><option>Maisonette</option></select></label>
        <button className="clear-filters" onClick={()=>{setTown('');setEstate('');setBudget('');setBeds('');setType('')}}>Clear all filters <X size={14}/></button>
      </aside>
      <div className="results-area"><div className="results-heading"><strong>{filtered.length} places to explore</strong><span>Find a place that feels like yours.</span></div>
        {loading ? <div className="loading"><LoaderCircle className="spin"/> Loading...</div> : filtered.length ? <div className="home-grid">{filtered.map((h,i)=><PropertyCard key={h.id} home={h} index={i}/>)}</div> : <div className="empty"><Search/><h3>No matches just yet.</h3><p>Try a different area or adjust your filters.</p></div>}
      </div>
    </div>
  </main>;
}

function ListingPage({homes}:{homes:Listing[]}) {
  const {id} = useParams();
  const home = homes.find(h=>h.id===id);
  if(!home) return <div className="empty detail-empty"><Home/><h2>This home isn't available here yet.</h2><Link to="/explore" className="button-primary">Explore other homes</Link></div>;
  return <main className="detail-page">
    <Link to="/explore" className="back-link">← Back to homes</Link>
    <div className="detail-photo"><img src={home.imageUrl || photos[0]} alt={home.title}/><span className="availability">Available</span></div>
    <div className="detail-layout"><div><span className="eyebrow">{home.estate}, {home.town}</span><h1>{home.title}</h1><p className="detail-description">{home.description}</p>
      <div className="detail-facts"><span><BedDouble/> {home.bedrooms} bedrooms</span><span><Building2/> {home.propertyType}</span>{home.distanceToTown!=null&&<span><MapPin/> {home.distanceToTown} km to town</span>}</div>
      <h2>About this home</h2><p>{home.description}</p>
      <h2>Security and amenities</h2><div className="detail-tags">{[...home.security,...home.amenities].map(x=><span key={x}><ShieldCheck size={15}/>{x}</span>)}</div>
    </div><aside className="contact-panel"><span className="eyebrow">YOUR NEXT CHAPTER</span><strong>KSh {home.monthlyRent.toLocaleString()}<small> / month</small></strong><p>Interested in this property? Contact the listing owner to ask about availability and arrange a viewing.</p><a className="button-primary full-button" href={`tel:${home.contactPhone}`}><Phone size={17}/> Contact property owner</a><small className="contact-note">Confirm all details directly before making any payment.</small></aside></div>
  </main>;
}

function HowPage() {
  return <main className="inner-page editorial-page"><div className="page-heading"><span className="eyebrow">A LITTLE LESS LEGWORK</span><h1>Finding home<br/>should feel <em>easy.</em></h1><p>CASA puts rental information in one place, so you can spend less time searching and more time choosing.</p></div>
    <div className="how-cards"><div><span>01</span><Search/><h2>Search your way</h2><p>Choose a town, neighbourhood, budget and the kind of space you need.</p></div><div><span>02</span><SlidersHorizontal/><h2>Compare the details</h2><p>Look at monthly rent, bedrooms, security, amenities and distance to town.</p></div><div><span>03</span><Phone/><h2>Talk to the owner</h2><p>Contact the listing owner directly to ask questions and arrange a viewing.</p></div></div>
    <div className="editorial-callout"><h2>Your next home is worth finding.</h2><Link to="/explore" className="button-light">Start exploring <ArrowRight size={16}/></Link></div>
  </main>;
}

function AboutPage() {
  return <main className="inner-page about-page"><div className="page-heading"><span className="eyebrow">A PLACE TO BEGIN</span><h1>Welcome to <em>CASA.</em></h1><p>Casa means home. And we believe the journey to finding one can be better.</p></div>
    <div className="about-split"><img src={photos[2]} alt="Warm and inviting home"/><div><span className="eyebrow">WHY WE EXIST</span><h2>Less walking from gate to gate. More informed choices.</h2><p>Finding a rental can mean spending hours moving around neighbourhoods, asking questions and comparing prices from memory. CASA is designed to make that process simpler by bringing vacancy information together in one searchable place.</p><p>Our goal connects with UN Sustainable Development Goal 11: Sustainable Cities and Communities. Better access to housing information can help people make more informed choices about where they live.</p><Link to="/explore" className="button-primary">Find a home <ArrowUpRight size={16}/></Link></div></div>
  </main>;
}


function AuthForm({
  mode,setMode,close,onSuccess
}:{
  mode:'login'|'register';
  setMode:(mode:'login'|'register')=>void;
  close:()=>void;
  onSuccess:(data:{accessToken:string;user:{fullName:string;email:string}})=>void;
}) {
  const [fullName,setFullName] = useState('');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');

  async function submit(e:React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const endpoint = mode === 'register' ? 'register' : 'login';
      const payload = mode === 'register'
        ? {fullName,email,password}
        : {email,password};

      const response = await fetch(`${API}/auth/${endpoint}`,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(payload)
      });

      const data = await response.json();

      if(!response.ok) {
        throw new Error(
          typeof data.message === 'string'
            ? data.message
            : Array.isArray(data.message)
              ? data.message.join(', ')
              : 'Authentication failed. Please check your details.'
        );
      }

      if(!data.accessToken || !data.user) {
        throw new Error('The server returned an unexpected response.');
      }

      onSuccess(data);
    } catch(err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={close}>
      <section
        className="listing-modal auth-modal"
        onClick={e=>e.stopPropagation()}
      >
        <button className="modal-close" onClick={close} aria-label="Close">
          <X size={18}/>
        </button>

        <span className="eyebrow">CASA LANDLORD ACCOUNT</span>
        <h2>{mode === 'register' ? 'Create your account.' : 'Welcome back.'}</h2>
        <p className="form-intro">
          {mode === 'register'
            ? 'Create an account to publish and manage your rental listings.'
            : 'Log in to publish and manage your rental listings.'}
        </p>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <label>
              Full name
              <input
                value={fullName}
                onChange={e=>setFullName(e.target.value)}
                placeholder="Your full name"
                minLength={2}
                required
                autoComplete="name"
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={e=>setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={e=>setPassword(e.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              required
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button className="nav-cta full-button" type="submit" disabled={saving}>
            {saving ? 'Please wait...' : mode === 'register' ? 'Create account' : 'Log in'}
            <ArrowRight size={16}/>
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'register' ? 'Already have an account?' : "Don't have an account?"}
          <button
            type="button"
            onClick={()=>{setError('');setMode(mode === 'register' ? 'login' : 'register')}}
          >
            {mode === 'register' ? 'Log in' : 'Create account'}
          </button>
        </p>
      </section>
    </div>
  );
}

function ListingForm({close,saved,token}:{close:()=>void,saved:()=>void,token:string}) {
  const [form,setForm] = useState(blank);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');
  const [success,setSuccess] = useState(false);

  async function submit(e:React.FormEvent) {
    e.preventDefault();setSaving(true);setError('');
    const payload = {...form,bedrooms:Number(form.bedrooms),monthlyRent:Number(form.monthlyRent),distanceToTown:form.distanceToTown?Number(form.distanceToTown):undefined,security:form.security.split(',').map(x=>x.trim()).filter(Boolean),amenities:form.amenities.split(',').map(x=>x.trim()).filter(Boolean),imageUrl:form.imageUrl||undefined};
    try {
      const response=await fetch(`${API}/listings`,{
        method:'POST',
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Bearer ${token}`
        },
        body:JSON.stringify(payload)
      });
      if(!response.ok) {
        const message = await response.text();
        throw new Error(message || 'Could not publish your listing. Please log in again.');
      }
      setSuccess(true);saved();
    } catch(err) {setError(err instanceof Error?err.message:'Something went wrong.');}
    finally {setSaving(false);}
  }

  return <div className="modal-backdrop" onMouseDown={close}><section className="listing-modal" onMouseDown={e=>e.stopPropagation()}>
    <button className="modal-close" onClick={close}><X/></button>
    {success ? <div className="success-state"><Sparkles size={35}/><h2>Your listing is live!</h2><p>Thank you for helping someone find their next home.</p><button className="button-primary" onClick={close}>Lovely, thanks</button></div> :
    <><span className="eyebrow">OPEN YOUR DOOR TO SOMEONE</span><h2>List your property.</h2><p className="form-intro">Share the details renters need to discover your space.</p>
    <form onSubmit={submit}>
      <label>Listing title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Bright two-bedroom apartment"/></label>
      <label>Description<textarea required value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe the property..."/></label>
      <div className="form-row"><label>Town<input required value={form.town} onChange={e=>setForm({...form,town:e.target.value})}/></label><label>Estate<input required value={form.estate} onChange={e=>setForm({...form,estate:e.target.value})}/></label></div>
      <div className="form-row"><label>Property type<select value={form.propertyType} onChange={e=>setForm({...form,propertyType:e.target.value})}><option>Apartment</option><option>Single room</option><option>Bedsitter</option><option>Studio</option><option>Maisonette</option><option>House</option></select></label><label>Bedrooms<input type="number" min="0" required value={form.bedrooms} onChange={e=>setForm({...form,bedrooms:Number(e.target.value)})}/></label></div>
      <div className="form-row"><label>Monthly rent (KSh)<input type="number" min="1" required value={form.monthlyRent} onChange={e=>setForm({...form,monthlyRent:e.target.value})}/></label><label>Distance to town (km)<input type="number" min="0" step=".1" value={form.distanceToTown} onChange={e=>setForm({...form,distanceToTown:e.target.value})}/></label></div>
      <label>Security features<input value={form.security} onChange={e=>setForm({...form,security:e.target.value})} placeholder="Gated compound, CCTV (comma separated)"/></label>
      <label>Amenities<input value={form.amenities} onChange={e=>setForm({...form,amenities:e.target.value})} placeholder="Water, parking, Wi-Fi (comma separated)"/></label>
      <label>Image URL (optional)<input type="url" value={form.imageUrl} onChange={e=>setForm({...form,imageUrl:e.target.value})}/></label>
      <div className="form-row"><label>Contact name<input required value={form.contactName} onChange={e=>setForm({...form,contactName:e.target.value})}/></label><label>Phone number<input required value={form.contactPhone} onChange={e=>setForm({...form,contactPhone:e.target.value})}/></label></div>
      {error&&<p className="form-error">{error}</p>}
      <button className="button-primary full-button" disabled={saving}>{saving?'Publishing...':'Publish my listing'} <ArrowRight size={17}/></button>
    </form></>}
  </section></div>;
}

function Footer() {
  return <footer className="footer"><div className="footer-main"><div><Link to="/" className="logo footer-logo"><span className="logo-mark"><Home size={19}/></span> casa<span className="logo-period">.</span></Link><p>Find your place.<br/>Feel at home.</p></div><div><strong>EXPLORE</strong><Link to="/explore">Find a home</Link><Link to="/how-it-works">How it works</Link><Link to="/about">About CASA</Link></div><div><strong>FOR PROPERTY OWNERS</strong><span>Reach people looking for a place to call home.</span></div><div><strong>THE BIGGER PICTURE</strong><span>Aligned with UN Sustainable Development Goal 11.</span></div></div><div className="footer-bottom"><span>© CASA · Find your place.</span><span>Made with home in mind.</span></div></footer>;
}

export default App;

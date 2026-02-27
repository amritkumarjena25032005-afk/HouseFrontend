'use client';

import { useState, useEffect, useCallback } from 'react';

import Cookies from "js-cookie";
import { useRouter } from 'next/navigation';
import api from '../services/apiService/api';
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import {
  Home, Calculator, History, LogOut, Menu, RefreshCw,
  CheckCircle2, AlertCircle, DollarSign, Maximize2,
  BedDouble, Bath, Layers, Calendar, Waves, Eye,
  Star, MapPin, ChevronDown, Search
} from "lucide-react";
import PredictionHistory from './Predictionhistory';

import WelcomeAnimation from './welcomeAnimation/WelcomeAnimation';
const API = 'https://housepridiction-backend.onrender.com';

// ─── Dark purple theme (matches the original design) ────────────────────────
const accent = '#5b13ec';
const bg      = '#0a0a0c';
const surface = '#0f0b16';
const inputBg = '#161022';
const border  = '#2e2839';
const text     = '#f1f0f4';
const muted    = '#94a3b8';
const faint    = '#64748b';

const CITIES = [
  'Seattle','Bellevue','Redmond','Kirkland','Sammamish','Issaquah',
  'Renton','Kent','Auburn','Federal Way','Tacoma','Everett',
  'Bothell','Woodinville','Shoreline','Burien','SeaTac','Tukwila',
  'Mercer Island','Medina','Clyde Hill','Yarrow Point','Beaux Arts Village'
];
const CONDITION_OPTIONS = [
  {value:1,label:'Poor'},{value:2,label:'Fair'},{value:3,label:'Average'},
  {value:4,label:'Good'},{value:5,label:'Excellent'}
];
const VIEW_OPTIONS = [
  {value:0,label:'None'},{value:1,label:'Fair'},{value:2,label:'Average'},
  {value:3,label:'Good'},{value:4,label:'Excellent'}
];
const CURRENCIES = [
  {code:'USD',label:'US Dollar',symbol:'$',flag:'🇺🇸'},
  {code:'EUR',label:'Euro',symbol:'€',flag:'🇪🇺'},
  {code:'GBP',label:'British Pound',symbol:'£',flag:'🇬🇧'},
  {code:'JPY',label:'Japanese Yen',symbol:'¥',flag:'🇯🇵'},
  {code:'CAD',label:'Canadian Dollar',symbol:'C$',flag:'🇨🇦'},
  {code:'AUD',label:'Australian Dollar',symbol:'A$',flag:'🇦🇺'},
  {code:'CHF',label:'Swiss Franc',symbol:'₣',flag:'🇨🇭'},
  {code:'CNY',label:'Chinese Yuan',symbol:'¥',flag:'🇨🇳'},
  {code:'INR',label:'Indian Rupee',symbol:'₹',flag:'🇮🇳'},
  {code:'MXN',label:'Mexican Peso',symbol:'$',flag:'🇲🇽'},
  {code:'BRL',label:'Brazilian Real',symbol:'R$',flag:'🇧🇷'},
  {code:'KRW',label:'South Korean Won',symbol:'₩',flag:'🇰🇷'},
  {code:'SGD',label:'Singapore Dollar',symbol:'S$',flag:'🇸🇬'},
  {code:'HKD',label:'Hong Kong Dollar',symbol:'HK$',flag:'🇭🇰'},
  {code:'SEK',label:'Swedish Krona',symbol:'kr',flag:'🇸🇪'},
  {code:'NOK',label:'Norwegian Krone',symbol:'kr',flag:'🇳🇴'},
  {code:'DKK',label:'Danish Krone',symbol:'kr',flag:'🇩🇰'},
  {code:'NZD',label:'New Zealand Dollar',symbol:'NZ$',flag:'🇳🇿'},
  {code:'AED',label:'UAE Dirham',symbol:'د.إ',flag:'🇦🇪'},
  {code:'SAR',label:'Saudi Riyal',symbol:'﷼',flag:'🇸🇦'},
];

// ─── Currency Converter ──────────────────────────────────────────────────────
const CurrencyConverter = ({ priceINR, pricePerSqftINR }) => {
  const [selected, setSelected] = useState('INR');
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  
  const fetchRates = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      // Fetch rates based on INR as base currency
      const res = await fetch('https://open.er-api.com/v6/latest/INR');
      const data = await res.json();
      if (data.result === 'success') { 
        setRates(data.rates); 
        setLastUpdated(new Date()); 
      }
      else throw new Error();
    } catch {
      // Fallback rates (INR as base)
      setRates({
        INR:1,
        USD:0.012,
        EUR:0.011,
        GBP:0.0095,
        JPY:1.8,
        CAD:0.016,
        AUD:0.018,
        CHF:0.011,
        CNY:0.087,
        MXN:0.21,
        BRL:0.06,
        KRW:16,
        SGD:0.016,
        HKD:0.094,
        SEK:0.125,
        NOK:0.128,
        DKK:0.083,
        NZD:0.02,
        AED:0.044,
        SAR:0.045
      });
      setError('Using approximate rates — live fetch unavailable');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchRates(); }, [fetchRates]);

  const curr = CURRENCIES.find(c => c.code === selected) || CURRENCIES[8]; // Default to INR
  const rate = rates[selected] || 1;
  const fmt = (v) => (selected==='JPY'||selected==='KRW')
    ? `${curr.symbol}${Math.round(v).toLocaleString()}`
    : `${curr.symbol}${v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}`;

  const filtered = CURRENCIES.filter(c =>
    c.code.toLowerCase().includes(query.toLowerCase()) ||
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="mt-6 rounded-xl overflow-hidden" style={{border:`1px solid ${border}`,backgroundColor:'rgba(15,11,22,0.8)'}}>
      <div className="flex items-center justify-between px-5 py-3" style={{borderBottom:`1px solid ${border}`,backgroundColor:'rgba(255,255,255,0.02)'}}>
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4" style={{color:accent}} />
          <span className="text-xs font-bold uppercase tracking-widest" style={{color:muted}}>Currency Converter</span>
        </div>
        {loading
          ? <span className="text-[10px] flex items-center gap-1" style={{color:faint}}><RefreshCw className="h-3 w-3 animate-spin"/>Fetching…</span>
          : lastUpdated ? <span className="text-[10px]" style={{color:faint}}>Live · {lastUpdated.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span> : null}
      </div>

      <div className="p-5 space-y-4">
        <div className="relative">
          <button type="button" onClick={() => setOpen(p=>!p)}
            className="w-full flex items-center justify-between gap-3 rounded-lg px-4 py-3 text-left transition-colors"
            style={{backgroundColor:inputBg,border:`1px solid ${border}`,color:text}}>
            <span className="flex items-center gap-3">
              <span className="text-xl">{curr.flag}</span>
              <span className="font-bold text-sm">{curr.code}</span>
              <span className="text-xs" style={{color:faint}}>{curr.label}</span>
            </span>
            <ChevronDown className={cn("h-4 w-4 transition-transform",open&&"rotate-180")} style={{color:muted}} />
          </button>

          {open && (
            <div className="absolute z-50 top-full left-0 right-0 mt-2 rounded-xl shadow-2xl overflow-hidden"
              style={{backgroundColor:inputBg,border:`1px solid ${border}`}}>
              <div className="p-3" style={{borderBottom:`1px solid ${border}`}}>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5" style={{color:faint}} />
                  <input placeholder="Search currency…" value={query} onChange={e=>setQuery(e.target.value)} autoFocus
                    className="w-full rounded-lg px-3 py-2 pl-8 text-sm outline-none"
                    style={{backgroundColor:surface,border:`1px solid ${border}`,color:text}} />
                </div>
              </div>
              <div className="max-h-52 overflow-y-auto">
                {filtered.map(c => (
                  <button key={c.code} type="button"
                    onClick={() => {setSelected(c.code);setOpen(false);setQuery('');}}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors"
                    style={{backgroundColor:selected===c.code?'rgba(91,19,236,0.2)':'transparent',color:selected===c.code?text:'#cbd5e1'}}>
                    <span className="text-lg w-6 text-center">{c.flag}</span>
                    <span className="font-semibold">{c.code}</span>
                    <span className="text-xs flex-1" style={{color:faint}}>{c.label}</span>
                    {selected===c.code && <CheckCircle2 className="h-3.5 w-3.5" style={{color:accent}} />}
                  </button>
                ))}
                {filtered.length===0 && <p className="text-center text-sm py-4" style={{color:faint}}>No currencies found</p>}
              </div>
            </div>
          )}
        </div>

        {selected!=='INR' && !loading && (
          <p className="text-[11px] text-center" style={{color:faint}}>
            1 INR = {rate.toLocaleString('en-US',{maximumFractionDigits:4})} {selected}
          </p>
        )}

        <div className="rounded-xl p-4 text-center transition-all"
          style={selected==='INR'
            ? {backgroundColor:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.05)'}
            : {backgroundColor:'rgba(91,19,236,0.1)',border:'1px solid rgba(91,19,236,0.2)'}}>
          {loading
            ? <div className="py-2 space-y-2"><div className="h-8 w-48 mx-auto rounded animate-pulse" style={{backgroundColor:'rgba(255,255,255,0.05)'}}/><div className="h-3 w-24 mx-auto rounded animate-pulse" style={{backgroundColor:'rgba(255,255,255,0.05)'}}/></div>
            : <>
                <p className="text-3xl font-black tracking-tight" style={{color:text}}>{fmt(priceINR*rate)}</p>
                <p className="text-xs mt-1" style={{color:faint}}>{curr.symbol}{(pricePerSqftINR*rate).toLocaleString('en-US',{maximumFractionDigits:2})} per sq.ft</p>
              </>}
        </div>

        {error && <div className="flex items-center gap-2 text-[10px]" style={{color:'rgba(245,158,11,0.8)'}}><AlertCircle className="w-3 h-3 shrink-0"/>{error}</div>}

        <button type="button" onClick={fetchRates} disabled={loading}
          className="w-full text-xs flex items-center justify-center gap-1.5 py-1 transition-colors disabled:opacity-40"
          style={{color:faint}}>
          <RefreshCw className={cn("w-3.5 h-3.5",loading&&"animate-spin")} />
          Refresh exchange rates
        </button>
      </div>
    </div>
  );
};

// ─── Reusable helpers ────────────────────────────────────────────────────────
const GlassCard = ({ children, className='' }) => (
  <div className={`rounded-xl p-6 ${className}`}
    style={{backgroundColor:'rgba(255,255,255,0.03)',backdropFilter:'blur(12px)',WebkitBackdropFilter:'blur(12px)',border:'1px solid rgba(255,255,255,0.08)'}}>
    {children}
  </div>
);

const SectionTitle = ({ icon: Icon, children }) => (
  <div className="flex items-center gap-3 mb-6">
    <Icon className="w-5 h-5" style={{color:accent}} />
    <h3 className="text-base font-bold" style={{color:text}}>{children}</h3>
  </div>
);

const FieldLabel = ({ icon: Icon, children }) => (
  <label className="flex items-center gap-1.5 text-sm font-semibold block mb-1.5" style={{color:muted}}>
    {Icon && <Icon className="h-3.5 w-3.5" style={{color:faint}} />}
    {children}
  </label>
);

const NumberField = ({ label, icon, placeholder, unit, min, max, value, onChange, error }) => (
  <div className="space-y-1.5">
    <FieldLabel icon={icon}>{label}</FieldLabel>
    <div className="relative">
      <input type="number" min={min} max={max} value={value} onChange={onChange} placeholder={placeholder}
        className="w-full rounded-lg py-3 px-4 outline-none transition-all text-sm"
        style={{backgroundColor:inputBg,border:`1px solid ${error?'#ef4444':border}`,color:text,paddingRight:unit?'4rem':undefined}} />
      {unit && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold pointer-events-none" style={{color:faint}}>{unit}</span>}
    </div>
    {error && <p className="text-xs" style={{color:'#f87171'}}>{error}</p>}
  </div>
);

const ToggleGroup = ({ label, icon: Icon, options, selected, onSelect }) => (
  <div className="space-y-2">
    <FieldLabel icon={Icon}>{label}</FieldLabel>
    <div className="flex flex-wrap gap-2">
      {options.map(opt => (
        <button key={opt.value} type="button" onClick={() => onSelect(opt.value)}
          className="px-4 py-1.5 rounded-lg text-sm font-medium transition-colors"
          style={selected===opt.value
            ? {backgroundColor:accent,color:'#fff',border:`1px solid ${accent}`}
            : {backgroundColor:'transparent',color:muted,border:`1px solid ${border}`}}>
          {opt.label}
        </button>
      ))}
    </div>
  </div>
);

// ─── Main Component ──────────────────────────────────────────────────────────
export default function HousePricePrediction() {
  const userEmail = Cookies.get("email");
  const router = useRouter();
  const [activeView, setActiveView] = useState('predict');
  const [mobileOpen, setMobileOpen] = useState(false);
  
  // Check if user has seen welcome animation before
  const [showWelcome, setShowWelcome] = useState(() => {
    if (typeof window !== 'undefined') {
      const hasSeenWelcome = localStorage.getItem('hasSeenWelcome');
      return !hasSeenWelcome; // Show if they haven't seen it
    }
    return false;
  });

  const defaultForm = {
    sqft_living:'',sqft_lot:'',sqft_above:'',sqft_basement:0,
    bedrooms:3,bathrooms:2,floors:1,waterfront:0,view:0,condition:3,
    yr_built:new Date().getFullYear()-10,yr_renovated:0,city:''
  };
  const [formData, setFormData] = useState(defaultForm);
  const [errors,     setErrors]     = useState({});
  const [prediction, setPrediction] = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [apiError,   setApiError]   = useState(null);
  const [usdToInrRate, setUsdToInrRate] = useState(null);
  const [rateLoading, setRateLoading] = useState(false);

  const change = (field, value) => {
    setFormData(p=>({...p,[field]:value}));
    if (errors[field]) setErrors(p=>{const n={...p};delete n[field];return n;});
  };

  // Fetch live USD to INR exchange rate
  useEffect(() => {
    const fetchExchangeRate = async () => {
      setRateLoading(true);
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        const data = await res.json();
        if (data.result === 'success' && data.rates.INR) {
          setUsdToInrRate(data.rates.INR);
          console.log('Live USD to INR rate:', data.rates.INR);
        } else {
          throw new Error();
        }
      } catch (error) {
        // Fallback rate if API fails
        setUsdToInrRate(83.12);
        console.log('Using fallback USD to INR rate: 83.12');
      } finally {
        setRateLoading(false);
      }
    };
    fetchExchangeRate();
  }, []);

  const validate = () => {
    const e={};
    if (!formData.sqft_living||formData.sqft_living<=0)   e.sqft_living='Living area must be greater than 0';
    if (!formData.sqft_lot||formData.sqft_lot<=0)         e.sqft_lot='Lot size must be greater than 0';
    if (formData.sqft_above<0)                            e.sqft_above='Cannot be negative';
    if (formData.sqft_basement<0)                         e.sqft_basement='Cannot be negative';
    if (formData.bedrooms===''||formData.bedrooms<0||formData.bedrooms>20) e.bedrooms='Must be 0–20';
    if (formData.bathrooms===''||formData.bathrooms<0||formData.bathrooms>10) e.bathrooms='Must be 0–10';
    if (!formData.floors||formData.floors<=0)             e.floors='Floors must be greater than 0';
    if (!formData.yr_built||formData.yr_built<1900||formData.yr_built>2025) e.yr_built='Must be 1900–2025';
    if (formData.yr_renovated!==0&&(formData.yr_renovated<1900||formData.yr_renovated>2025)) e.yr_renovated='Must be 0 or 1900–2025';
    if (!formData.city)                                   e.city='Please select a city';
    setErrors(e);
    return Object.keys(e).length===0;
  };

  const signOut = () => {
    Cookies.remove("token");
    Cookies.remove("email");
    router.push("/");
  };

  const submit = async (e) => {
    e?.preventDefault();
    if (!validate()) return;
    if (!usdToInrRate) {
      setApiError('Exchange rate not loaded. Please wait...');
      return;
    }
    setLoading(true);setApiError(null);setPrediction(null);
    const payload={
      sqft_living:parseInt(formData.sqft_living),sqft_lot:parseInt(formData.sqft_lot),
      sqft_above:parseInt(formData.sqft_above),sqft_basement:parseInt(formData.sqft_basement),
      bedrooms:parseFloat(formData.bedrooms),bathrooms:parseFloat(formData.bathrooms),
      floors:parseFloat(formData.floors),waterfront:parseInt(formData.waterfront),
      view:parseInt(formData.view),condition:parseInt(formData.condition),
      yr_built:parseInt(formData.yr_built),yr_renovated:parseInt(formData.yr_renovated),
      city:formData.city,
    };
    try {
      const {data} = await api.post(`/predict`,payload,{headers:{Authorization:`Bearer ${Cookies.get("token")}`}});
      console.log('Backend response (USD):', data);
      
      // Convert USD to INR using live rate
      const predictedPriceUSD = data.data.predicted_price;
      const pricePerSqftUSD = parseFloat(data.data.price_per_sqft);
      
      const predictedPriceINR = predictedPriceUSD * usdToInrRate;
      const pricePerSqftINR = pricePerSqftUSD * usdToInrRate;
      
      console.log('Converted to INR:', {
        predictedPriceINR,
        pricePerSqftINR,
        rate: usdToInrRate
      });
      
      // Store converted values
      setPrediction({
        ...data.data,
        predicted_price: predictedPriceINR,
        price_per_sqft: pricePerSqftINR.toFixed(2),
        original_usd_price: predictedPriceUSD,
        conversion_rate: usdToInrRate
      });
    } catch(err) {
      if (err.response?.status===401){signOut();return;}
      setApiError(err.response?.data?.detail||err.response?.data?.message||'API request failed. Is the server running?');
    } finally {setLoading(false);}
  };

  const reset = () => {setFormData(defaultForm);setPrediction(null);setErrors({});setApiError(null);};
  const fmtINR = (p) => `₹${p.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  const valid = formData.sqft_living&&formData.sqft_lot&&formData.sqft_above!==''&&
    formData.sqft_basement!==''&&formData.bedrooms!==''&&formData.bathrooms!==''&&
    formData.floors&&formData.yr_built&&formData.city;
  const houseAge = formData.yr_built ? new Date().getFullYear()-formData.yr_built : 0;

  const bedroomOpts  = [0,1,2,3,4,5,6].map(n=>({value:n,label:n===0?'Studio':`${n} BR`}));
  const bathroomOpts = [1,1.5,2,2.5,3,3.5,4].map(n=>({value:n,label:`${n}`}));
  const floorOpts    = [1,1.5,2,2.5,3].map(n=>({value:n,label:`${n}`}));

  // Handle animation complete
  const handleAnimationComplete = () => {
    setShowWelcome(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('hasSeenWelcome', 'true');
    }
  };

  // If showing welcome, render ONLY the animation
  if (showWelcome) {
    return <WelcomeAnimation onComplete={handleAnimationComplete} />;
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full" style={{backgroundColor:surface}}>
      <div className="p-6" style={{borderBottom:`1px solid ${border}`}}>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{backgroundColor:accent}}>
            <Home className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight" style={{color:text}}>
              Washington<span style={{color:accent}}>Homes</span>
            </h1>
            <p className="text-[9px] uppercase tracking-widest font-semibold" style={{color:faint}}>ML Estimator</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {[{view:'predict',icon:Calculator,label:'New Prediction'},{view:'history',icon:History,label:'History'}].map(({view,icon:Icon,label})=>(
          <button key={view} onClick={()=>{setActiveView(view);setMobileOpen(false);}}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all"
            style={activeView===view?{backgroundColor:accent,color:'#fff',fontWeight:700}:{color:muted,backgroundColor:'transparent'}}>
            <Icon className="w-5 h-5"/>{label}
          </button>
        ))}
      </nav>

      <div className="p-4" style={{borderTop:`1px solid ${border}`}}>
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{backgroundColor:'rgba(91,19,236,0.2)'}}>
            <span className="text-xs font-bold" style={{color:accent}}>{userEmail?.[0]?.toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate" style={{color:text}}>{userEmail}</p>
            <p className="text-[10px]" style={{color:faint}}>Premium User</p>
          </div>
        </div>
        <button onClick={signOut}
          className="w-full flex items-center justify-center gap-2 text-xs font-semibold px-3 py-2 rounded-lg transition-all"
          style={{backgroundColor:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',color:muted}}>
          <LogOut className="w-4 h-4"/>Sign Out
        </button>
      </div>
    </div>
  );

  if(!Cookies.get('token')) {
    router.push('/');
  }
  // Render the full dashboard (only after welcome animation completes)
  return (
    <TooltipProvider>
      <style>{`
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
        input[type="number"]{-moz-appearance:textfield}
        .gradient-text{background:linear-gradient(135deg,#60a5fa 0%,#a855f7 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
        @keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        .animate-fadeIn{animation:fadeIn 0.5s ease-out}
        select option{background-color:#161022;color:#f1f0f4}
      `}</style>

      <div className="min-h-screen flex" style={{backgroundColor:bg}}>
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-0 h-screen"
          style={{backgroundColor:surface,borderRight:`1px solid ${border}`}}>
          <SidebarContent/>
        </aside>

        {/* Mobile sheet */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-64 p-0 border-0" style={{backgroundColor:surface}}>
            <SidebarContent/>
          </SheetContent>
        </Sheet>

        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="sticky top-0 z-30 w-full"
            style={{backgroundColor:'rgba(10,10,12,0.8)',borderBottom:`1px solid ${border}`,backdropFilter:'blur(12px)'}}>
            <div className="px-6 h-16 flex items-center justify-between">
              <button onClick={()=>setMobileOpen(true)} className="lg:hidden p-2 rounded-lg" style={{color:text}}>
                <Menu className="w-6 h-6"/>
              </button>
              <h2 className="text-lg font-bold" style={{color:text}}>
                {activeView==='predict'?'Price Prediction':'Prediction History'}
              </h2>
              <div className="w-10 lg:hidden"/>
            </div>
          </header>

          <main className="flex-1 overflow-auto pb-24 lg:pb-8">
            {activeView==='predict' ? (
              <div className="max-w-[1440px] mx-auto px-6 py-8">
                <div className="mb-8">
                  <h2 className="text-3xl font-black tracking-tight mb-2" style={{color:text}}>
                    Washington State House Price Prediction
                  </h2>
                  <p style={{color:muted}}>Enter property details to get a machine learning-powered price estimate in INR.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* ── Form ── */}
                  <div className="lg:col-span-7 xl:col-span-8 space-y-6">
                    <form onSubmit={submit} className="space-y-6">

                      <GlassCard>
                        <SectionTitle icon={Maximize2}>Property Dimensions</SectionTitle>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <NumberField label="Living Area (sq.ft)"       unit="SQFT" min="1" placeholder="e.g. 2000" value={formData.sqft_living}   onChange={e=>change('sqft_living',  e.target.value)} error={errors.sqft_living}/>
                          <NumberField label="Lot Size (sq.ft)"          unit="SQFT" min="1" placeholder="e.g. 5000" value={formData.sqft_lot}      onChange={e=>change('sqft_lot',     e.target.value)} error={errors.sqft_lot}/>
                          <NumberField label="Above Ground Area (sq.ft)" unit="SQFT" min="0" placeholder="e.g. 1500" value={formData.sqft_above}    onChange={e=>change('sqft_above',   e.target.value)} error={errors.sqft_above}/>
                          <NumberField label="Basement Area (sq.ft)"     unit="SQFT" min="0" placeholder="e.g. 500"  value={formData.sqft_basement} onChange={e=>change('sqft_basement',e.target.value)} error={errors.sqft_basement}/>
                        </div>
                      </GlassCard>

                      <GlassCard>
                        <SectionTitle icon={BedDouble}>Rooms & Structure</SectionTitle>
                        <div className="space-y-6">
                          <ToggleGroup label="Bedrooms"  icon={BedDouble} options={bedroomOpts}  selected={formData.bedrooms}  onSelect={v=>change('bedrooms',v)}/>
                          <ToggleGroup label="Bathrooms" icon={Bath}      options={bathroomOpts} selected={formData.bathrooms} onSelect={v=>change('bathrooms',v)}/>
                          <ToggleGroup label="Floors"    icon={Layers}    options={floorOpts}    selected={formData.floors}    onSelect={v=>change('floors',v)}/>
                        </div>
                      </GlassCard>

                      <GlassCard>
                        <SectionTitle icon={Calendar}>Property Details</SectionTitle>
                        <div className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <NumberField label="Year Built"                 icon={Calendar} min="1900" max="2025" placeholder="e.g. 2010"      value={formData.yr_built}     onChange={e=>change('yr_built',     e.target.value)} error={errors.yr_built}/>
                            <NumberField label="Year Renovated (0 = Never)"               min="0"    max="2025" placeholder="e.g. 2015 or 0" value={formData.yr_renovated} onChange={e=>change('yr_renovated', e.target.value)} error={errors.yr_renovated}/>
                          </div>
                          {formData.yr_built && (
                            <p className="text-xs" style={{color:faint}}>
                              House age: <strong style={{color:muted}}>{houseAge} years</strong>
                              {formData.yr_renovated>0&&` · Renovated ${new Date().getFullYear()-formData.yr_renovated} years ago`}
                            </p>
                          )}

                          {/* City */}
                          <div className="space-y-1.5">
                            <FieldLabel icon={MapPin}>City</FieldLabel>
                            <select value={formData.city} onChange={e=>change('city',e.target.value)}
                              className="w-full rounded-lg py-3 px-4 outline-none transition-all text-sm appearance-none cursor-pointer"
                              style={{backgroundColor:inputBg,border:`1px solid ${errors.city?'#ef4444':border}`,color:text}}>
                              <option value="">Select city</option>
                              {CITIES.map(c=><option key={c} value={c}>{c}</option>)}
                            </select>
                            {errors.city && <p className="text-xs" style={{color:'#f87171'}}>{errors.city}</p>}
                          </div>

                          <ToggleGroup label="Waterfront Property" icon={Waves}
                            options={[{value:0,label:'No'},{value:1,label:'Yes'}]}
                            selected={formData.waterfront} onSelect={v=>change('waterfront',v)}/>
                          <ToggleGroup label="View Quality"       icon={Eye}  options={VIEW_OPTIONS}      selected={formData.view}      onSelect={v=>change('view',v)}/>
                          <ToggleGroup label="Property Condition" icon={Star} options={CONDITION_OPTIONS} selected={formData.condition} onSelect={v=>change('condition',v)}/>
                        </div>
                      </GlassCard>

                      {/* Desktop buttons */}
                      <div className="hidden lg:grid grid-cols-2 gap-4 pt-4">
                        <button type="button" onClick={reset}
                          className="w-full font-bold py-3 px-6 rounded-xl transition-all"
                          style={{backgroundColor:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',color:'#cbd5e1'}}>
                          Reset Form
                        </button>
                        <button type="submit" disabled={!valid||loading||rateLoading||!usdToInrRate}
                          className="w-full font-bold py-3 px-6 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
                          style={!valid||loading||rateLoading||!usdToInrRate
                            ?{backgroundColor:'rgba(51,65,85,0.5)',color:faint,cursor:'not-allowed'}
                            :{backgroundColor:accent,color:'#fff',boxShadow:'0 10px 25px rgba(91,19,236,0.3)'}}>
                          {rateLoading
                            ?<><RefreshCw className="h-5 w-5 animate-spin"/>Loading Rate…</>
                            :loading
                            ?<><RefreshCw className="h-5 w-5 animate-spin"/>Calculating…</>
                            :<><Calculator className="h-5 w-5"/>Predict Price</>}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* ── Result Panel ── */}
                  <div className="lg:col-span-5 xl:col-span-4">
                    <div className="sticky top-24">
                      <div className="rounded-2xl p-8 relative overflow-hidden"
                        style={{backgroundColor:'rgba(255,255,255,0.03)',backdropFilter:'blur(12px)',WebkitBackdropFilter:'blur(12px)',border:'1px solid rgba(91,19,236,0.2)'}}>
                        <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full pointer-events-none"
                          style={{backgroundColor:'rgba(91,19,236,0.2)',filter:'blur(80px)'}}/>
                        <div className="absolute -bottom-24 -left-24 w-48 h-48 rounded-full pointer-events-none"
                          style={{backgroundColor:'rgba(59,130,246,0.1)',filter:'blur(80px)'}}/>

                        <div className="relative z-10">
                          <div className="mb-6">
                            <h4 className="text-sm font-bold uppercase tracking-widest" style={{color:faint}}>
                              Estimated Market Value (INR)
                            </h4>
                            {usdToInrRate && (
                              <p className="text-[10px] mt-1" style={{color:faint}}>
                                Live Rate: $1 = ₹{usdToInrRate.toFixed(2)}
                              </p>
                            )}
                          </div>

                          {!prediction&&!apiError&&!loading && (
                            <div className="text-center py-12">
                              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
                                style={{backgroundColor:'rgba(91,19,236,0.1)'}}>
                                <DollarSign className="w-10 h-10" style={{color:'#475569'}}/>
                              </div>
                              <p className="text-sm" style={{color:muted}}>Fill in the property details to get an instant valuation</p>
                            </div>
                          )}

                          {loading && (
                            <div className="text-center py-12">
                              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
                                style={{backgroundColor:'rgba(91,19,236,0.1)'}}>
                                <RefreshCw className="h-10 w-10 animate-spin" style={{color:accent}}/>
                              </div>
                              <p className="text-sm" style={{color:muted}}>Analyzing property data…</p>
                            </div>
                          )}

                          {apiError && (
                            <div className="text-center py-12">
                              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
                                style={{backgroundColor:'rgba(239,68,68,0.1)'}}>
                                <AlertCircle className="w-10 h-10" style={{color:'#f87171'}}/>
                              </div>
                              <p className="text-sm mb-4" style={{color:'#f87171'}}>{apiError}</p>
                              <button onClick={reset} className="text-xs underline" style={{color:muted}}>Reset and try again</button>
                            </div>
                          )}

                          {prediction && (
                            <div className="animate-fadeIn">
                              <div className="mb-8">
                                <div className="text-5xl font-black gradient-text tracking-tighter mb-2">
                                  {fmtINR(prediction.predicted_price)}
                                </div>
                                <p className="text-xs font-bold flex items-center gap-1 mb-2" style={{color:'#4ade80'}}>
                                  <CheckCircle2 className="w-4 h-4"/>
                                  Predicted by {prediction.model_used}
                                </p>
                                <p className="text-[10px]" style={{color:faint}}>
                                  USD ${prediction.original_usd_price.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})} × {prediction.conversion_rate}
                                </p>
                              </div>

                              <CurrencyConverter
                                priceINR={prediction.predicted_price}
                                pricePerSqftINR={parseFloat(prediction.price_per_sqft)}
                              />

                              <div className="space-y-4 mb-8 pt-6 mt-6" style={{borderTop:'1px solid rgba(255,255,255,0.05)'}}>
                                {[
                                  ['Living Area',  `${prediction.input_summary.sqft_living.toLocaleString()} sq.ft`],
                                  ['Lot Size',     `${prediction.input_summary.sqft_lot.toLocaleString()} sq.ft`],
                                  ['Above Ground', `${prediction.input_summary.sqft_above.toLocaleString()} sq.ft`],
                                  ['Basement',     `${prediction.input_summary.sqft_basement.toLocaleString()} sq.ft`],
                                  ['Bedrooms',     prediction.input_summary.bedrooms],
                                  ['Bathrooms',    prediction.input_summary.bathrooms],
                                  ['Floors',       prediction.input_summary.floors],
                                  ['House Age',    `${prediction.input_summary.house_age} years`],
                                  ['Waterfront',   prediction.input_summary.waterfront?'Yes':'No'],
                                  ['View',         ['None','Fair','Average','Good','Excellent'][prediction.input_summary.view]],
                                  ['Condition',    ['','Poor','Fair','Average','Good','Excellent'][prediction.input_summary.condition]],
                                ].map(([label,val])=>(
                                  <div key={label} className="flex justify-between items-center">
                                    <span className="text-sm" style={{color:muted}}>{label}</span>
                                    <span className="text-sm font-bold" style={{color:text}}>{val}</span>
                                  </div>
                                ))}
                                <div className="flex justify-between items-center">
                                  <span className="text-sm" style={{color:muted}}>City</span>
                                  <span className="text-sm font-bold" style={{color:'#60a5fa'}}>{prediction.input_summary.city}</span>
                                </div>
                                {prediction.input_summary.was_renovated && (
                                  <div className="flex justify-between items-center">
                                    <span className="text-sm" style={{color:muted}}>Years Since Renovation</span>
                                    <span className="text-sm font-bold" style={{color:'#4ade80'}}>{prediction.input_summary.years_since_renovation} years</span>
                                  </div>
                                )}
                                <div className="flex justify-between items-center pt-4" style={{borderTop:'1px solid rgba(255,255,255,0.05)'}}>
                                  <span className="text-sm" style={{color:muted}}>Price per sq.ft (INR)</span>
                                  <span className="text-sm font-bold" style={{color:accent}}>₹{prediction.price_per_sqft}</span>
                                </div>
                              </div>

                              <div className="rounded-xl p-4 mb-8" style={{backgroundColor:'rgba(91,19,236,0.1)'}}>
                                <p className="text-xs font-medium leading-relaxed" style={{color:'#cbd5e1'}}>
                                  💡 Estimate for a {prediction.input_summary.sqft_living.toLocaleString()} sq.ft,{' '}
                                  {prediction.input_summary.bedrooms}-bedroom
                                  {prediction.input_summary.waterfront===1?' waterfront':''} property in {prediction.input_summary.city}.
                                  {prediction.input_summary.was_renovated&&' Property was renovated.'}
                                </p>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <button onClick={submit}
                                  className="w-full font-bold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                                  style={{backgroundColor:accent,color:'#fff',boxShadow:'0 10px 25px rgba(91,19,236,0.3)'}}>
                                  <RefreshCw className="w-5 h-5"/>Recalculate
                                </button>
                                <button onClick={reset}
                                  className="w-full font-bold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                                  style={{backgroundColor:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',color:'#cbd5e1'}}>
                                  Reset
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="max-w-6xl mx-auto px-6 py-8">
                <PredictionHistory />
              </div>
            )}
          </main>

          {/* Mobile footer */}
          {activeView==='predict' && (
            <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 z-30"
              style={{backgroundColor:'rgba(10,10,12,0.95)',borderTop:`1px solid ${border}`,backdropFilter:'blur(12px)'}}>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={reset}
                  className="font-bold py-3 px-6 rounded-xl transition-all"
                  style={{backgroundColor:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',color:'#cbd5e1'}}>
                  Reset
                </button>
                <button onClick={submit} disabled={!valid||loading||rateLoading||!usdToInrRate}
                  className="font-bold py-3 px-6 rounded-xl transition-all"
                  style={!valid||loading||rateLoading||!usdToInrRate
                    ?{backgroundColor:'rgba(51,65,85,0.5)',color:faint,cursor:'not-allowed'}
                    :{backgroundColor:accent,color:'#fff'}}>
                  {rateLoading?'Loading Rate…':loading?'Calculating…':'Predict Price'}
                </button>
              </div>
            </div>
          )}
          <div className="lg:hidden h-20"/>
        </div>
      </div>
    </TooltipProvider>
  );
}
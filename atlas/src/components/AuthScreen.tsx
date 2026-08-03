import React, { useState } from 'react';
import { 
  Compass, 
  User as UserIcon, 
  Mail, 
  Lock, 
  ArrowRight, 
  Landmark, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  Map, 
  WifiOff, 
  Key,
  Globe,
  Camera
} from 'lucide-react';
import { motion } from 'motion/react';
import { User } from '../types';

interface AuthScreenProps {
  onLogin: (user: User) => void;
  isDarkMode?: boolean;
}

const DEMO_USERS: (User & { roleDescription: string; tag: string })[] = [
  {
    id: 'user-zimbabwe-1',
    name: 'Tinashe Paradza',
    email: 'tparadza@travel.co.zw',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150',
    isOperator: false,
    tag: 'Tourist Explorer',
    roleDescription: 'Safari enthusiast with active Hwange & Vic Falls bookings'
  },
  {
    id: 'user-operator-hwange',
    name: 'Tendai Moyo',
    email: 'tendai@hwangefrontiers.co.zw',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150',
    isOperator: true,
    tag: 'Licensed ZTA Operator',
    roleDescription: 'Owner of Hwange Frontiers Safari Venture & Batoka Hikes',
    operatorProfile: {
      id: 'operator-hwange-frontiers',
      companyName: 'Hwange Frontiers Safaris',
      registeredNumber: 'ZTA-OP-2026-HWN',
      description: 'Premier walking safaris & luxury eco-tents in Matabeleland North.',
      location: 'Hwange National Park, Zimbabwe',
      contactPhone: '+263 77 234 5678',
      contactEmail: 'info@hwangefrontiers.co.zw',
      logo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150',
      revenue: 12500
    }
  },
  {
    id: 'user-ranger-mana',
    name: 'Rutendo Chiwenga',
    email: 'rutendo@zambeziguides.co.zw',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150',
    isOperator: true,
    tag: 'Field Ranger & River Guide',
    roleDescription: 'Zambezi River canoe expedition leader & Mana Pools guide',
    operatorProfile: {
      id: 'operator-zambezi-canoe',
      companyName: 'Mana Pools Expedition Co',
      registeredNumber: 'ZTA-OP-2026-MANA',
      description: 'Canoe safaris & floodplain wildlife tracking guides.',
      location: 'Mana Pools Reserve, Zimbabwe',
      contactPhone: '+263 77 876 5432',
      contactEmail: 'rutendo@zambeziguides.co.zw',
      logo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150',
      revenue: 8900
    }
  }
];

export default function AuthScreen({ onLogin }: AuthScreenProps) {
  const [activeMode, setActiveMode] = useState<'quick' | 'custom'>('quick');
  const [selectedDemoId, setSelectedDemoId] = useState<string>('user-zimbabwe-1');

  // Custom Form state
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [customPassword, setCustomPassword] = useState('');
  const [isOperatorRole, setIsOperatorRole] = useState(false);
  const [companyName, setCompanyName] = useState('');

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const demo = DEMO_USERS.find(u => u.id === selectedDemoId) || DEMO_USERS[0];
    onLogin(demo);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.trim() || !customName.trim()) {
      alert('Please enter your name and email address.');
      return;
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: customName,
      email: customEmail,
      avatar: isOperatorRole 
        ? 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150' 
        : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150',
      isOperator: isOperatorRole,
      operatorProfile: isOperatorRole ? {
        id: `op-${Date.now()}`,
        companyName: companyName || `${customName}'s Safari Venture`,
        registeredNumber: `ZTA-OP-${Math.floor(1000 + Math.random() * 9000)}`,
        description: 'Registered tour operator venture in Zimbabwe.',
        location: 'Victoria Falls & Harare, Zimbabwe',
        contactPhone: '+263 77 000 0000',
        contactEmail: customEmail,
        logo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150',
        revenue: 0
      } : undefined
    };

    onLogin(newUser);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6 md:p-10 font-sans relative overflow-hidden select-none">
      
      {/* BACKGROUND ATMOSPHERIC GRADIENTS */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        
        {/* LEFT COLUMN: BRANDING & SYSTEM PREVIEW */}
        <div className="lg:col-span-5 text-left space-y-6">
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800">
            <Compass className="w-4 h-4 text-amber-500 animate-spin-slow" />
            <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
              ATLAS ZIMBABWE
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-sans font-black text-white tracking-tight leading-tight">
              Sign In to <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-emerald-400">Atlas Portal</span>
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Zimbabwe's premier travel marketplace, AI safari planner, and offline Bush Mode engine for tourists and ZTA licensed operators.
            </p>
          </div>

          {/* HIGHLIGHTED CAPABILITIES */}
          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 shrink-0">
                <Map className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">AI Itinerary & Tour Marketplace</h4>
                <p className="text-[11px] text-slate-400">Book authentic excursions, view 4K travel reels, and generate day-by-day plans.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
                <WifiOff className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">Offline "Bush Mode" PWA</h4>
                <p className="text-[11px] text-slate-400">Zero signal in Hwange & Mana Pools? Access offline maps and sync queue locally.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 shrink-0">
                <Landmark className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">Tour Operator Studio</h4>
                <p className="text-[11px] text-slate-400">List safari ventures, manage bookings, and generate cryptographic QR tickets.</p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-2 text-[11px] font-mono text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Encrypted Session • ZTA Verified Platform</span>
          </div>

        </div>

        {/* RIGHT COLUMN: LOGIN FORM / DEMO ACCOUNTS CARD */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 text-left space-y-6 shadow-2xl backdrop-blur-xl relative">
          
          {/* TAB MODE SWITCHER */}
          <div className="flex p-1 bg-slate-950 rounded-2xl border border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveMode('quick')}
              className={`flex-1 py-2.5 px-4 rounded-xl transition cursor-pointer flex items-center justify-center gap-2 ${
                activeMode === 'quick' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Quick Demo Sign In</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('custom')}
              className={`flex-1 py-2.5 px-4 rounded-xl transition cursor-pointer flex items-center justify-center gap-2 ${
                activeMode === 'custom' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              <span>Custom Account</span>
            </button>
          </div>

          {/* MODE 1: QUICK DEMO ACCOUNTS */}
          {activeMode === 'quick' ? (
            <form onSubmit={handleDemoSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  Select a User Persona to Launch:
                </label>
                
                <div className="space-y-2.5">
                  {DEMO_USERS.map((user) => (
                    <div
                      key={user.id}
                      onClick={() => setSelectedDemoId(user.id)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        selectedDemoId === user.id
                          ? 'bg-amber-500/10 border-amber-500/50 shadow-lg shadow-amber-500/10'
                          : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-11 h-11 rounded-xl object-cover border border-slate-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-100 truncate">{user.name}</h4>
                            <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold ${
                              user.isOperator 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' 
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                            }`}>
                              {user.tag}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 truncate mt-0.5">{user.roleDescription}</p>
                        </div>
                      </div>

                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        selectedDemoId === user.id 
                          ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold' 
                          : 'border-slate-700 bg-slate-900'
                      }`}>
                        {selectedDemoId === user.id && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black uppercase tracking-wider text-xs rounded-xl shadow-lg shadow-amber-500/20 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Enter Atlas Portal as Selected User</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            /* MODE 2: CUSTOM ACCOUNT FORM */
            <form onSubmit={handleCustomSubmit} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold flex items-center gap-1.5">
                  <UserIcon className="w-3.5 h-3.5 text-amber-400" /> Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Farai Muchena"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-amber-400" /> Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. farai@travel.co.zw"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" /> Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={customPassword}
                  onChange={(e) => setCustomPassword(e.target.value)}
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* OPERATOR TOGGLE */}
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-200 block">Sign Up as Tour Operator?</span>
                    <span className="text-[10px] text-slate-400 block">Grants access to Operator Studio & Bush Mode</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isOperatorRole}
                    onChange={(e) => setIsOperatorRole(e.target.checked)}
                    className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                  />
                </div>

                {isOperatorRole && (
                  <div className="pt-2 border-t border-slate-900 space-y-1">
                    <label className="text-slate-400 font-semibold">Venture / Company Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Mana Trails Safaris"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black uppercase tracking-wider text-xs rounded-xl shadow-lg shadow-amber-500/20 transition cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                <span>Create Account & Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </form>
          )}

        </div>

      </div>

    </div>
  );
}

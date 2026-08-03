import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  Map, 
  Ticket, 
  Landmark, 
  Newspaper, 
  Heart, 
  User as UserIcon, 
  Sparkles, 
  Navigation,
  Globe,
  Bell,
  ShieldAlert,
  Menu,
  X,
  Settings,
  Upload,
  Check,
  Sun,
  Moon,
  WifiOff,
  LogOut
} from 'lucide-react';
import { 
  User, 
  TourOperator,
  TravelListing, 
  Reel, 
  Booking, 
  GPSLocation 
} from './types';
import { 
  INITIAL_LISTINGS, 
  INITIAL_REELS 
} from './data';
import { motion, AnimatePresence } from 'motion/react';

import ReelsView from './components/ReelsView';
import MarketplaceView from './components/MarketplaceView';
import AIPlanner from './components/AIPlanner';
import TravelNewsView from './components/TravelNewsView';
import MyBookings from './components/MyBookings';
import OperatorStudio from './components/OperatorStudio';
import BushModeSync from './components/BushModeSync';
import UserProfileModal from './components/UserProfileModal';
import SimulatedPaymentModal from './components/SimulatedPaymentModal';
import AuthScreen from './components/AuthScreen';

export default function App() {
  // Authentication & Login Page State (default to false to present Login Page)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('atlas_is_logged_in') === 'true';
  });

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState<'marketplace' | 'reels' | 'ai-planner' | 'news' | 'my-bookings' | 'operator-studio' | 'bush-mode'>('marketplace');
  
  // Left Sidebar dock toggle status (desktop only)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Current logged in user (starts as tourist, can register as operator)
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('atlas_user_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn('Error reading user profile from localStorage:', e);
      }
    }
    return {
      id: 'user-zimbabwe-1',
      name: 'Tinashe Paradza',
      email: 'tparadza@travel.co.zw',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150',
      isOperator: false
    };
  });

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    localStorage.setItem('atlas_is_logged_in', 'true');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('atlas_is_logged_in');
    setIsProfileModalOpen(false);
  };

  // Profile Edit modal open/close state
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Theme state: dark vs light mode
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const savedTheme = localStorage.getItem('atlas_theme');
    if (savedTheme) {
      return savedTheme === 'dark';
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('atlas_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('atlas_theme', 'light');
    }
  }, [isDarkMode]);

  // Automatically persist user profile changes efficiently on state update
  useEffect(() => {
    localStorage.setItem('atlas_user_profile', JSON.stringify(currentUser));
  }, [currentUser]);

  // Global State Stores
  const [listings, setListings] = useState<TravelListing[]>(() => {
    const saved = localStorage.getItem('atlas_travel_listings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn('Error reading listings from localStorage:', e);
      }
    }
    return INITIAL_LISTINGS;
  });

  const [reels, setReels] = useState<Reel[]>(() => {
    const saved = localStorage.getItem('atlas_travel_reels');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn('Error reading reels from localStorage:', e);
      }
    }
    return INITIAL_REELS;
  });
  
  // Initialize bookings with a realistic seed booking to populate immediately
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('atlas_travel_bookings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn('Error reading bookings from localStorage:', e);
      }
    }
    return [
      {
        id: 'book-hwn-03',
        listingId: 'list-2',
        listingTitle: '3-Day Elephants Vantage Walking Retreat',
        listingImage: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?q=80&w=800',
        operatorId: 'operator-hwange-wild',
        operatorName: 'Hwange Frontiers',
        touristId: 'user-zimbabwe-1',
        touristName: 'Tinashe Paradza',
        travelDate: '2026-06-25',
        ticketsCount: 2,
        pricePaidUSD: 440,
        paymentMethod: 'EcoCash',
        status: 'confirmed'
      }
    ];
  });

  // Automatically persist stores on change
  useEffect(() => {
    localStorage.setItem('atlas_travel_listings', JSON.stringify(listings));
  }, [listings]);

  useEffect(() => {
    localStorage.setItem('atlas_travel_reels', JSON.stringify(reels));
  }, [reels]);

  useEffect(() => {
    localStorage.setItem('atlas_travel_bookings', JSON.stringify(bookings));
  }, [bookings]);

  // Selected Listing inside Marketplace (for detail modal drawer)
  const [selectedListing, setSelectedListing] = useState<TravelListing | null>(null);

  // Simulated Payment Modal state declarations
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentListing, setPaymentListing] = useState<TravelListing | null>(null);
  const [paymentTravelDate, setPaymentTravelDate] = useState('');
  const [paymentTicketsCount, setPaymentTicketsCount] = useState(1);

  // User Geolocation Coords
  const [userCoords, setUserCoords] = useState<GPSLocation>({
    lat: 0,
    lng: 0,
    granted: false
  });

  // Request browser location permission safely
  const handleRequestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            granted: true
          });
        },
        (error) => {
          console.warn('[LOCATION ERROR]', error);
          // Fallback to Harare coordinates, but report denied so users know distance calculations are relative
          setUserCoords({
            lat: -17.8252,
            lng: 31.0335,
            granted: false
          });
          alert('GPS permission not granted or timeout. Distance calculations will fall back relative to our base city hubs.');
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      alert('Your browser does not support geolocation capabilities.');
    }
  };

  // On mount, pro-actively trigger geolocation request if supported to personalize instantly
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            granted: true
          });
        },
        () => {
          // Silent fallback on base startup
          setUserCoords({
            lat: -17.8252,
            lng: 31.0335,
            granted: false
          });
        }
      );
    }
  }, []);

  // Likes handle inside visual reels
  const handleLikeReel = (reelId: string) => {
    setReels(prev => prev.map(r => {
      if (r.id === reelId) {
        return {
          ...r,
          likesCount: r.hasLiked ? r.likesCount - 1 : r.likesCount + 1,
          hasLiked: !r.hasLiked
        };
      }
      return r;
    }));
  };

  // Booking instant reservation
  const handleBookListing = (listingId: string, travelDate: string, ticketsCount: number) => {
    const listing = listings.find(l => l.id === listingId);
    if (!listing) return;

    // Open Simulated Checkout Modal
    setPaymentListing(listing);
    setPaymentTravelDate(travelDate || listing.availableDates[0] || '2026-06-25');
    setPaymentTicketsCount(ticketsCount || 1);
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = (bookingDetails: Omit<Booking, 'id' | 'touristId' | 'touristName' | 'status'>) => {
    const newBooking: Booking = {
      ...bookingDetails,
      id: `book-${bookingDetails.listingId.substring(5)}-${Math.floor(100 + Math.random() * 900)}`,
      touristId: currentUser.id,
      touristName: currentUser.name,
      status: 'confirmed'
    };

    setBookings([newBooking, ...bookings]);
    setSelectedListing(null);
    setActiveTab('my-bookings');
  };

  // Cancel booking
  const handleCancelBooking = (bookingId: string) => {
    const confirmCancel = window.confirm('Are you absolutely sure you wish to cancel this Zimbabwean excursion? A partial refund equivalent will be credited back immediately.');
    if (!confirmCancel) return;

    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b));
    alert('Departure cancelled successfully.');
  };

  // Operator enrollment registration
  const handleRegisterOperator = (profile: Omit<TourOperator, 'id' | 'revenue'> & { id?: string }) => {
    const enrolledUser: User = {
      ...currentUser,
      isOperator: true,
      operatorProfile: {
        id: profile.id || currentUser.id,
        companyName: profile.companyName,
        description: profile.description,
        logo: profile.logo,
        registeredNumber: profile.registeredNumber,
        location: profile.location,
        contactEmail: profile.contactEmail,
        contactPhone: profile.contactPhone,
        revenue: 0
      }
    };
    setCurrentUser(enrolledUser);
    setActiveTab('operator-studio');
  };

  // Operator adds listing
  const handleAddListing = (newListingData: Omit<TravelListing, 'id' | 'operatorId' | 'operatorName' | 'operatorLogo'>) => {
    const opProfile = currentUser.operatorProfile;
    const newListing: TravelListing = {
      ...newListingData,
      id: `list-${Date.now()}`,
      operatorId: currentUser.id,
      operatorName: opProfile?.companyName || currentUser.name,
      operatorLogo: currentUser.avatar
    };

    setListings([newListing, ...listings]);
  };

  // Operator edits listing
  const handleEditListing = (updatedListing: TravelListing) => {
    setListings(prev => prev.map(l => l.id === updatedListing.id ? updatedListing : l));
  };

  // Operator deletes listing
  const handleDeleteListing = (listingId: string) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this tour venture? This will immediately remove it from the public marketplace.');
    if (!confirmDelete) return;
    setListings(prev => prev.filter(l => l.id !== listingId));
    alert('Venture deleted successfully.');
  };

  // Add operator creative reel
  const handleAddReel = (newReelData: Omit<Reel, 'id' | 'likesCount'>) => {
    const newReel: Reel = {
      ...newReelData,
      id: `reel-${Date.now()}`,
      likesCount: 0,
      hasLiked: false
    };

    setReels([newReel, ...reels]);
    setActiveTab('reels');
  };

  if (!isLoggedIn) {
    return <AuthScreen onLogin={handleLogin} isDarkMode={isDarkMode} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none" id="atlas-app-container">
      
      {/* GLOBAL BANNER ADVISORY */}
      <div className="bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-sans font-bold text-[11px] py-1.5 px-4 text-center flex items-center justify-center gap-2 block" id="global-advisory">
        <span className="bg-black text-amber-400 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase">Alerts</span>
        <span>Mosi-oa-Tunya water sprays recorded at high peak volume for mid-2026! Extreme whitewater rapids active near Batoka Gorge.</span>
      </div>

      {/* SIDE-BY-SIDE MAIN CONTAINER */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 w-full">

        {/* LEFT DOCK MENU PANEL (Desktop Sidebar) */}
        <aside className={`hidden ${isSidebarOpen ? 'md:flex md:w-64 lg:w-72 p-6 border-r border-slate-900' : 'md:hidden w-0 p-0 border-r-0'} bg-slate-950/95 flex-col justify-between shrink-0 h-screen sticky top-0 z-40 transition-all duration-300`} id="desktop-sidebar">
          <div className="space-y-8 flex-1 flex flex-col">
            {/* Logo & Branding */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-emerald-600 flex items-center justify-center shadow-lg border border-white/10 shrink-0">
                  <Compass className="w-5 h-5 text-slate-950" />
                </div>
                <div className="text-left">
                  <h1 className="text-sm font-sans font-black tracking-tight text-white flex items-center gap-1.5">
                    <span className="text-amber-500">Atlas</span> <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 font-bold uppercase tracking-wider">Zimbabwe</span>
                  </h1>
                  <p className="text-[10px] text-slate-400 font-sans leading-tight">TripAdvisor Community Insights</p>
                </div>
              </div>

              {/* Collapse/Hide Sidebar Button */}
              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer hidden md:block"
                title="Hide Menu"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Navigation Links */}
            <nav className="flex flex-col gap-1.5 flex-1" id="sidebar-navigation">
              <button
                type="button"
                onClick={() => { setActiveTab('marketplace'); setSelectedListing(null); }}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-sans font-semibold rounded-xl transition cursor-pointer ${activeTab === 'marketplace' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/15' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'}`}
              >
                <Compass className="w-4 h-4 shrink-0" />
                <span>Marketplace</span>
              </button>
              
              <button
                type="button"
                onClick={() => setActiveTab('reels')}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-sans font-semibold rounded-xl transition cursor-pointer ${activeTab === 'reels' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/15' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'}`}
              >
                <Heart className="w-4 h-4 shrink-0" />
                <span>Reels</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('ai-planner')}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-sans font-semibold rounded-xl transition cursor-pointer ${activeTab === 'ai-planner' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/15' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'}`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>AI Assistant</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('news')}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-sans font-semibold rounded-xl transition cursor-pointer ${activeTab === 'news' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/15' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'}`}
              >
                <Newspaper className="w-4 h-4 shrink-0" />
                <span>News</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('my-bookings')}
                className={`flex items-center justify-between px-3.5 py-2.5 text-xs font-sans font-semibold rounded-xl transition cursor-pointer ${activeTab === 'my-bookings' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/15' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'}`}
              >
                <div className="flex items-center gap-3">
                  <Ticket className="w-4 h-4 shrink-0" />
                  <span>Scheduled Sights</span>
                </div>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${activeTab === 'my-bookings' ? 'bg-slate-950 text-amber-400 font-bold' : 'bg-slate-900 text-slate-400'}`}>
                  {bookings.filter(b => b.status === 'confirmed').length}
                </span>
              </button>

              <div className="pt-4 mt-2 border-t border-slate-900 space-y-2">
                <span className="text-[10px] font-mono text-slate-500 uppercase px-3 tracking-wider font-bold block">
                  Tour Operator Tools
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('operator-studio')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-sans font-bold rounded-xl transition cursor-pointer ${activeTab === 'operator-studio' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/15' : 'text-slate-400 hover:text-emerald-400 hover:bg-emerald-600/5'}`}
                >
                  <div className="flex items-center gap-3">
                    <Landmark className="w-4 h-4 shrink-0" />
                    <span>Operator Studio</span>
                  </div>
                  {currentUser.isOperator && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      PRO
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('bush-mode')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-sans font-bold rounded-xl transition cursor-pointer ${activeTab === 'bush-mode' ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20' : 'text-amber-400 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20'}`}
                >
                  <div className="flex items-center gap-2.5">
                    <WifiOff className="w-4 h-4 shrink-0 animate-pulse" />
                    <span>Bush Mode (Offline)</span>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-amber-500/30">
                    {currentUser.isOperator ? 'PWA' : '🔒 OPERATOR'}
                  </span>
                </button>
              </div>
            </nav>
          </div>

          {/* PROFILE BLOCK IN SIDEBAR */}
          <div className="pt-4 border-t border-slate-900 space-y-3">
            {/* THEME TOGGLE SWITCH */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/40 border border-slate-800/80">
              <div className="flex items-center gap-2 text-xs font-sans font-medium text-slate-300">
                {isDarkMode ? <Moon className="w-4 h-4 text-emerald-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                <span className="text-[11px] font-semibold">{isDarkMode ? 'Dark' : 'Light'}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsDarkMode(prev => !prev)}
                className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${isDarkMode ? 'bg-emerald-600' : 'bg-slate-300'}`}
                title={`Switch to ${isDarkMode ? 'Light' : 'Dark'} theme`}
              >
                <motion.div
                  layout
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className={`w-4 h-4 rounded-full shadow-md flex items-center justify-center ${isDarkMode ? 'translate-x-5 bg-slate-950 text-emerald-400' : 'translate-x-0 bg-white text-amber-600'}`}
                >
                  {isDarkMode ? <Moon className="w-2.5 h-2.5" /> : <Sun className="w-2.5 h-2.5" />}
                </motion.div>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 p-2 bg-slate-900/30 border border-slate-900 rounded-xl hover:bg-slate-900/60 transition group">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(true)}
                  title="Edit Profile"
                  className="w-10 h-10 rounded-full overflow-hidden border border-amber-500/40 relative hover:scale-105 active:scale-95 transition shrink-0 cursor-pointer"
                >
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                  <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-950 ${currentUser.isOperator ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                </button>
                <div className="text-left min-w-0">
                  <p className="text-xs font-bold text-slate-200 truncate group-hover:text-amber-500 transition cursor-pointer" onClick={() => setIsProfileModalOpen(true)}>{currentUser.name}</p>
                  <p className="text-[10px] font-mono text-emerald-400 truncate leading-tight">
                    {currentUser.isOperator ? 'ZTA Operator' : 'Tourist'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(true)}
                title="Profile Settings"
                className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800/80 transition cursor-pointer"
              >
                <Settings className="w-4 h-4 animate-hover-spin" />
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const nextRole = !currentUser.isOperator;
                  setCurrentUser({
                    ...currentUser,
                    isOperator: nextRole,
                    operatorProfile: nextRole ? {
                      id: currentUser.id,
                      companyName: 'Zambezi River Kayak Co',
                      registeredNumber: 'ZTA-REG-2026-95',
                      description: 'Primary local operators specializing in whitewater guides and batoka trail hikes.',
                      location: 'Victoria Falls, Zimbabwe',
                      contactPhone: '+263 77 123 4567',
                      contactEmail: 'tendai@travel.co.zw',
                      logo: currentUser.avatar,
                      revenue: 440
                    } : undefined
                  });
                }}
                className="flex-1 text-center py-2 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400 hover:text-amber-500 hover:border-slate-700 transition cursor-pointer"
              >
                Switch to {currentUser.isOperator ? "Tourist" : "Operator"}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                title="Log Out of Portal"
                className="px-2.5 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-mono text-[10px] font-bold transition cursor-pointer flex items-center gap-1 shrink-0"
              >
                <LogOut className="w-3 h-3" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* WORKSPACE & CONTENT */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen relative">
          
          {/* FLOATING SHOW SIDEBAR & THEME BUTTON FOR DESKTOP */}
          {!isSidebarOpen && (
            <div className="hidden md:flex fixed top-6 left-6 z-50 items-center gap-2">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 hover:text-white shadow-2xl backdrop-blur-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
                title="Show Menu"
              >
                <Menu className="w-4 h-4 text-amber-500" />
                <span>Show Menu</span>
              </button>
              <button
                type="button"
                onClick={() => setIsDarkMode(prev => !prev)}
                className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-white shadow-2xl backdrop-blur-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
                title={`Switch to ${isDarkMode ? 'Light' : 'Dark'} theme`}
              >
                {isDarkMode ? <Moon className="w-4 h-4 text-emerald-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
              </button>
            </div>
          )}
          
          {/* MOBILE NAVIGATION HEADER LOGO */}
          <header className="md:hidden border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex items-center justify-between" id="branding-header">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-emerald-600 flex items-center justify-center shadow-lg border border-white/10 shrink-0">
                <Compass className="w-4 h-4 text-slate-950" />
              </div>
              <div className="text-left">
                <h1 className="text-sm font-sans font-black tracking-tight text-white">
                  <span className="text-amber-500">Atlas</span> Zimbabwe
                </h1>
                <p className="text-[9px] text-slate-400 font-sans">Trusted guide marketplace</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Theme Switcher Mobile */}
              <button
                type="button"
                onClick={() => setIsDarkMode(prev => !prev)}
                className="p-2 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
                title={`Switch to ${isDarkMode ? 'Light' : 'Dark'} theme`}
              >
                {isDarkMode ? <Moon className="w-4 h-4 text-emerald-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
              </button>

              {/* Mobile Logout Button */}
              <button
                type="button"
                onClick={handleLogout}
                title="Log Out"
                className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>

              {/* GUEST AVATAR PROFILE (MOBILE) */}
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(true)}
                title="Edit Profile Settings"
                className="w-8 h-8 rounded-full overflow-hidden border border-amber-500/40 relative cursor-pointer"
              >
                <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-slate-950 ${currentUser.isOperator ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              </button>
            </div>
          </header>

          {/* MOBILE BOTTOM TABS */}
          <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 border-t border-slate-800 flex justify-around p-2" id="mobile-lower-tabs">
            <button
              type="button"
              onClick={() => { setActiveTab('marketplace'); setSelectedListing(null); }}
              className={`flex flex-col items-center p-1 text-[10px] cursor-pointer ${activeTab === 'marketplace' ? 'text-amber-500 font-bold' : 'text-slate-400'}`}
            >
              <Compass className="w-4 h-4 mb-0.5" />
              Marketplace
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reels')}
              className={`flex flex-col items-center p-1 text-[10px] cursor-pointer ${activeTab === 'reels' ? 'text-amber-500 font-bold' : 'text-slate-400'}`}
            >
              <Heart className="w-4 h-4 mb-0.5" />
              Reels
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ai-planner')}
              className={`flex flex-col items-center p-1 text-[10px] cursor-pointer ${activeTab === 'ai-planner' ? 'text-amber-500 font-bold' : 'text-slate-400'}`}
            >
              <Sparkles className="w-4 h-4 mb-0.5" />
              Assistant
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('my-bookings')}
              className={`flex flex-col items-center p-1 text-[10px] cursor-pointer ${activeTab === 'my-bookings' ? 'text-amber-500 font-bold' : 'text-slate-400'}`}
            >
              <Ticket className="w-4 h-4 mb-0.5" />
              Sights
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('operator-studio')}
              className={`flex flex-col items-center p-1 text-[10px] cursor-pointer ${activeTab === 'operator-studio' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}
            >
              <Landmark className="w-4 h-4 mb-0.5" />
              Studio
            </button>
          </div>

          {/* CORE WORKSPACE CENTRAL STAGE */}
          <main className={`flex-1 px-4 ${isSidebarOpen ? 'md:px-8' : 'md:pl-24 md:pr-8'} py-6 pb-24 w-full transition-all duration-300`} id="stage-body">
            
            {/* Dynamic component routing based on activeTab setting */}
            {activeTab === 'marketplace' && (
              <MarketplaceView
                listings={listings}
                onBookListing={handleBookListing}
                selectedListing={selectedListing}
                setSelectedListing={setSelectedListing}
                userCoords={userCoords}
                onRequestLocation={handleRequestLocation}
              />
            )}

            {activeTab === 'reels' && (
              <ReelsView
                reels={reels}
                listings={listings}
                currentUser={currentUser}
                onLikeReel={handleLikeReel}
                onBookListing={handleBookListing}
                onAddReel={handleAddReel}
                onSelectListing={(lst) => {
                  setSelectedListing(lst);
                  setActiveTab('marketplace');
                }}
              />
            )}

            {activeTab === 'ai-planner' && (
              <AIPlanner
                currentUser={currentUser}
                userCoords={userCoords}
              />
            )}

            {activeTab === 'news' && (
              <TravelNewsView />
            )}

            {activeTab === 'my-bookings' && (
              <MyBookings
                bookings={bookings}
                onCancelBooking={handleCancelBooking}
                listings={listings}
              />
            )}

            {activeTab === 'operator-studio' && (
              <OperatorStudio
                currentUser={currentUser}
                onRegisterOperator={handleRegisterOperator}
                listings={listings}
                bookings={bookings}
                onAddListing={handleAddListing}
                onEditListing={handleEditListing}
                onDeleteListing={handleDeleteListing}
              />
            )}

            {activeTab === 'bush-mode' && (
              <BushModeSync
                bookings={bookings}
                userCoords={userCoords}
                currentUser={currentUser}
                onNavigateToOperatorStudio={() => setActiveTab('operator-studio')}
                onRegisterOperatorQuick={() => handleRegisterOperator({
                  companyName: 'Zambezi Wilderness Safaris',
                  registeredNumber: 'ZTA-OP-2026-HWANGE',
                  description: 'Licensed Safari & Wilderness Tour Venture',
                  location: 'Victoria Falls & Hwange Reserve',
                  contactEmail: currentUser.email,
                  contactPhone: '+263 77 987 6543',
                  logo: currentUser.avatar
                })}
              />
            )}

          </main>

          {/* FOOTER COOPERATIVE BRAND LINES */}
          <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-[11px] text-slate-500 px-6 space-y-2 hidden md:block" id="footer-coop">
            <p className="font-sans">© 2026 Atlas Zimbabwean Travel Marketplace. Powered by ScopeTch™. Operating strictly under ZTA Tourism Guidelines and conserving regional wildlife parks.</p>
            <div className="flex justify-center gap-4 text-slate-400">
              <span className="hover:text-white transition cursor-pointer">Victoria Falls Board</span>
              <span>•</span>
              <span className="hover:text-white transition cursor-pointer">Hwange Wildlife Buffer</span>
              <span>•</span>
              <span className="hover:text-white transition cursor-pointer">Vumba Cloud Forests Advisory</span>
            </div>
          </footer>

        </div>
      </div>

      <AnimatePresence>
        {isProfileModalOpen && (
          <UserProfileModal
            isOpen={isProfileModalOpen}
            onClose={() => setIsProfileModalOpen(false)}
            currentUser={currentUser}
            onSave={setCurrentUser}
            isDarkMode={isDarkMode}
            onToggleTheme={() => setIsDarkMode(prev => !prev)}
            onLogout={handleLogout}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isPaymentModalOpen && paymentListing && (
          <SimulatedPaymentModal
            isOpen={isPaymentModalOpen}
            onClose={() => {
              setIsPaymentModalOpen(false);
              setPaymentListing(null);
            }}
            listing={paymentListing}
            travelDate={paymentTravelDate}
            ticketsCount={paymentTicketsCount}
            currentUser={currentUser}
            onPaymentSuccess={handlePaymentSuccess}
          />
        )}
      </AnimatePresence>

    </div>
  );
}

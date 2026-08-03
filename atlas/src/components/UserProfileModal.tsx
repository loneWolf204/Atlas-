import React, { useState, useEffect } from 'react';
import { X, Upload, Check, User as UserIcon, Mail, Shield, Building, Phone, MapPin, Sparkles, Sun, Moon, LogOut } from 'lucide-react';
import { User, TourOperator } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onSave: (updatedUser: User) => void;
  isDarkMode?: boolean;
  onToggleTheme?: () => void;
  onLogout?: () => void;
}

const PRESET_AVATARS = [
  {
    name: 'Scout Guide (M)',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150',
  },
  {
    name: 'Nature Explorer (F)',
    url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150',
  },
  {
    name: 'Wildlife Tracker (M)',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150',
  },
  {
    name: 'River Rafter (F)',
    url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150',
  },
];

export default function UserProfileModal({ isOpen, onClose, currentUser, onSave, isDarkMode, onToggleTheme, onLogout }: UserProfileModalProps) {
  // Main profile fields
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [isOperator, setIsOperator] = useState(currentUser.isOperator);

  // Operator specific fields
  const [companyName, setCompanyName] = useState(currentUser.operatorProfile?.companyName || '');
  const [registeredNumber, setRegisteredNumber] = useState(currentUser.operatorProfile?.registeredNumber || '');
  const [description, setDescription] = useState(currentUser.operatorProfile?.description || '');
  const [location, setLocation] = useState(currentUser.operatorProfile?.location || '');
  const [contactPhone, setContactPhone] = useState(currentUser.operatorProfile?.contactPhone || '');
  const [contactEmail, setContactEmail] = useState(currentUser.operatorProfile?.contactEmail || '');

  // UI state managers
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'tourist' | 'operator'>('tourist');

  useEffect(() => {
    if (isOpen) {
      setName(currentUser.name);
      setEmail(currentUser.email);
      setAvatar(currentUser.avatar);
      setIsOperator(currentUser.isOperator);
      
      setCompanyName(currentUser.operatorProfile?.companyName || '');
      setRegisteredNumber(currentUser.operatorProfile?.registeredNumber || '');
      setDescription(currentUser.operatorProfile?.description || '');
      setLocation(currentUser.operatorProfile?.location || '');
      setContactPhone(currentUser.operatorProfile?.contactPhone || '');
      setContactEmail(currentUser.operatorProfile?.contactEmail || '');
      
      setActiveSubTab(currentUser.isOperator ? 'operator' : 'tourist');
      setSaveSuccess(false);
      setIsSaving(false);
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  // Handle image drag-and-drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAvatar(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please provide a user name.');
      return;
    }
    if (!email.trim()) {
      alert('Please provide an email address.');
      return;
    }

    setIsSaving(true);

    // Simulate efficient compression or immediate storage sync
    setTimeout(() => {
      let opProfile: TourOperator | undefined = undefined;

      if (isOperator) {
        opProfile = {
          id: currentUser.id,
          companyName: companyName.trim() || 'Zambezi River Kayak Co',
          registeredNumber: registeredNumber.trim() || 'ZTA-REG-2026-95',
          description: description.trim() || 'Primary local operators specializing in custom tours.',
          location: location.trim() || 'Victoria Falls, Zimbabwe',
          contactPhone: contactPhone.trim() || '+263 77 123 4567',
          contactEmail: contactEmail.trim() || email,
          logo: avatar,
          revenue: currentUser.operatorProfile?.revenue || 440,
        };
      }

      const updatedUser: User = {
        ...currentUser,
        name: name.trim(),
        email: email.trim(),
        avatar: avatar,
        isOperator: isOperator,
        operatorProfile: opProfile,
      };

      onSave(updatedUser);
      setIsSaving(false);
      setSaveSuccess(true);

      // Dismiss dialog briefly after success animation
      setTimeout(() => {
        onClose();
      }, 800);
    }, 600);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        id="profile-modal-container"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800/80 flex justify-between items-center bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-500">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-sans font-black text-white">Profile & Preferences</h3>
              <p className="text-[10px] text-slate-400 font-mono">Managed by ScopeTch™ Engine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="text-slate-400 hover:text-white p-1.5 rounded-lg bg-slate-800/40 hover:bg-slate-800 border border-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/20 px-4">
          <button
            type="button"
            onClick={() => setActiveSubTab('tourist')}
            className={`px-4 py-3 text-xs font-semibold font-sans relative border-b-2 transition ${
              activeSubTab === 'tourist'
                ? 'border-amber-500 text-amber-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Tourist Profile
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveSubTab('operator');
              setIsOperator(true); // Auto enable if they tab over to configure it
            }}
            className={`px-4 py-3 text-xs font-semibold font-sans relative border-b-2 transition flex items-center gap-2 ${
              activeSubTab === 'operator'
                ? 'border-emerald-500 text-emerald-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Operator Studio Settings
            {isOperator && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            )}
          </button>
        </div>

        {/* Modal Form Scroll Area */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {activeSubTab === 'tourist' ? (
            <div className="space-y-5">
              {/* Profile avatar section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
                <div className="flex flex-col items-center space-y-2">
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">Profile Photo</span>
                  <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-amber-500/30 bg-slate-950 relative group shadow-inner">
                    <img src={avatar} alt="Avatar Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-[9px] text-amber-400 font-bold uppercase pointer-events-none">
                      Active
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-3">
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">Change Avatar</span>
                  
                  {/* Preset Selector */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] text-slate-500">Pick an adventure avatar preset:</p>
                    <div className="flex gap-2">
                      {PRESET_AVATARS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setAvatar(preset.url)}
                          className={`w-10 h-10 rounded-full overflow-hidden border-2 transition ${
                            avatar === preset.url
                              ? 'border-amber-500 scale-95'
                              : 'border-transparent hover:scale-105 opacity-80 hover:opacity-100'
                          }`}
                          title={preset.name}
                        >
                          <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Device upload */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border border-dashed rounded-xl p-3 text-center transition-all cursor-pointer ${
                      isDragging
                        ? 'border-amber-500 bg-amber-500/5'
                        : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="file"
                      id="avatar-upload"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="avatar-upload"
                      className="cursor-pointer flex flex-col items-center justify-center space-y-1"
                    >
                      <Upload className="w-4 h-4 text-amber-500/60" />
                      <p className="text-[10px] text-slate-300">
                        Drag photo here, or <span className="text-amber-500 underline font-semibold">browse device</span>
                      </p>
                    </label>
                  </div>
                </div>
              </div>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-800/40"></div>
                <span className="flex-shrink mx-2 text-[8px] text-slate-600 uppercase font-mono tracking-widest">or direct URL</span>
                <div className="flex-grow border-t border-slate-800/40"></div>
              </div>

              {/* Direct image input */}
              <div className="space-y-1">
                <label className="text-xs text-slate-400 block font-mono">Custom Image Web Address</label>
                <input
                  type="url"
                  placeholder="Paste profile photo URL..."
                  value={avatar.startsWith('data:') ? 'Local Image File Uploaded' : avatar}
                  disabled={avatar.startsWith('data:')}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-slate-200 text-xs focus:outline-none focus:border-amber-500 disabled:opacity-50 disabled:text-amber-500/80 font-mono"
                />
                {avatar.startsWith('data:') && (
                  <button
                    type="button"
                    onClick={() => setAvatar(PRESET_AVATARS[0].url)}
                    className="text-[9px] text-rose-400 hover:underline block pt-1 font-mono"
                  >
                    Clear custom file and reset to default
                  </button>
                )}
              </div>

              <hr className="border-slate-800/60" />

              {/* Account text fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block flex items-center gap-1.5 font-sans">
                    <UserIcon className="w-3.5 h-3.5 text-slate-500" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block flex items-center gap-1.5 font-sans">
                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Theme Preference Box */}
              {onToggleTheme && (
                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-amber-500">
                      {isDarkMode ? <Moon className="w-4 h-4 text-emerald-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-200 font-sans">Appearance Theme</p>
                      <p className="text-[10px] text-slate-400 font-mono">Currently using {isDarkMode ? 'Dark' : 'Light'} theme</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                      isDarkMode
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                        : 'bg-amber-500/10 border-amber-500/30 text-amber-500 hover:bg-amber-500/20'
                    }`}
                  >
                    {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    <span>Switch to {isDarkMode ? 'Light' : 'Dark'}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-3">
                <Shield className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-200 font-sans">Zimbabwe Tourism Authority (ZTA) Partner</p>
                  <p className="text-[10px] text-slate-400 leading-relaxed mt-0.5">
                    Configure your registered operator company profile. Listings you create or edit will display this brand details instantly.
                  </p>
                </div>
              </div>

              {/* Switch flag inside operator view */}
              <div className="flex items-center justify-between p-3 bg-slate-950/40 border border-slate-800 rounded-xl">
                <div>
                  <p className="text-xs font-bold text-slate-200">Active Operator Status</p>
                  <p className="text-[10px] text-slate-500">Enable/disable operator branding mode globally</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOperator(!isOperator)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${
                    isOperator ? 'bg-emerald-600' : 'bg-slate-800'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                      isOperator ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-slate-500" />
                    Company Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Zambezi River Kayak Co"
                    disabled={!isOperator}
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-emerald-500 disabled:opacity-40"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-slate-500" />
                    ZTA Registration ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ZTA-REG-2026-95"
                    disabled={!isOperator}
                    value={registeredNumber}
                    onChange={(e) => setRegisteredNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-emerald-500 disabled:opacity-40 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    Location Hub
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Victoria Falls, Zimbabwe"
                    disabled={!isOperator}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-emerald-500 disabled:opacity-40"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 block flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    Contact Hotline
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. +263 77 123 4567"
                    disabled={!isOperator}
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-emerald-500 disabled:opacity-40 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1 col-span-2">
                <label className="text-xs text-slate-400 block flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  Operator Contact Email
                </label>
                <input
                  type="email"
                  placeholder="operator@travel.co.zw"
                  disabled={!isOperator}
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-emerald-500 disabled:opacity-40"
                />
              </div>

              <div className="space-y-1 col-span-2">
                <label className="text-xs text-slate-400 block font-sans">Business Description & Bio</label>
                <textarea
                  rows={3}
                  placeholder="Write a brief overview of your tours, fleet, or regional services..."
                  disabled={!isOperator}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-emerald-500 disabled:opacity-40 leading-relaxed font-sans"
                />
              </div>
            </div>
          )}

        </form>

        {/* Modal Footer actions */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            )}
            <div className="text-[10px] text-slate-500 font-mono hidden sm:block">
              {saveSuccess ? (
                <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                  <Check className="w-3 h-3" /> Profile saved instantly!
                </span>
              ) : isSaving ? (
                <span className="text-amber-400">Syncing database caches...</span>
              ) : (
                <span>Last update: Just now</span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              type="button"
              className="px-4 py-2 text-xs font-semibold font-sans rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleFormSubmit}
              type="button"
              disabled={isSaving}
              className={`px-5 py-2 text-xs font-semibold font-sans rounded-xl text-slate-950 flex items-center gap-1.5 shadow-lg shadow-amber-500/10 transition ${
                isSaving 
                  ? 'bg-amber-500/70 cursor-not-allowed' 
                  : 'bg-amber-500 hover:bg-amber-400 active:scale-95 cursor-pointer font-bold'
              }`}
            >
              {isSaving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

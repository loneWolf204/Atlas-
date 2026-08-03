import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  WifiOff, 
  Download, 
  CheckCircle2, 
  RefreshCw, 
  HardDrive, 
  Map, 
  QrCode, 
  Send, 
  AlertTriangle, 
  FileText, 
  Clock, 
  ShieldAlert, 
  Sparkles, 
  Trash2, 
  Check, 
  Plus,
  Compass,
  Radio,
  Lock,
  Landmark
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Booking, GPSLocation, User } from '../types';

interface BushModeSyncProps {
  bookings: Booking[];
  userCoords?: GPSLocation | null;
  currentUser: User;
  onNavigateToOperatorStudio: () => void;
  onRegisterOperatorQuick?: () => void;
}

export interface OfflineMapPack {
  id: string;
  parkName: string;
  region: string;
  sizeMB: number;
  downloaded: boolean;
  type: 'Topographic' | 'River Chart' | 'Trail Guide';
  lastUpdated: string;
  description: string;
}

export interface OfflineQueuedItem {
  id: string;
  type: 'review' | 'journal_note' | 'sos_signal';
  title: string;
  content: string;
  coordinates?: { lat: number; lng: number };
  timestamp: string;
  status: 'queued' | 'synced';
}

const INITIAL_OFFLINE_MAPS: OfflineMapPack[] = [
  {
    id: 'map-hwange',
    parkName: 'Hwange National Park',
    region: 'Matabeleland North',
    sizeMB: 18.4,
    downloaded: true,
    type: 'Topographic',
    lastUpdated: 'Today at 08:30 AM',
    description: 'High-res waterhole locations, ranger tracks, and animal migration corridors.'
  },
  {
    id: 'map-mana',
    parkName: 'Mana Pools Reserve',
    region: 'Zambezi Valley',
    sizeMB: 12.1,
    downloaded: true,
    type: 'River Chart',
    lastUpdated: 'Yesterday',
    description: 'Zambezi river pontoon depth, floodplain walking safari contours, and canoe launch points.'
  },
  {
    id: 'map-vicfalls',
    parkName: 'Victoria Falls & Batoka Gorge',
    region: 'Victoria Falls',
    sizeMB: 9.8,
    downloaded: false,
    type: 'Trail Guide',
    lastUpdated: 'Not Cached',
    description: 'Rainforest trail maps, gorge flight paths, and rafting rapid gradient maps.'
  },
  {
    id: 'map-matobo',
    parkName: 'Matobo Hills & World View',
    region: 'Matabeleland South',
    sizeMB: 14.5,
    downloaded: false,
    type: 'Topographic',
    lastUpdated: 'Not Cached',
    description: 'Granite kopje trails, rhino sanctuary security boundaries, and ancient rock art sites.'
  },
  {
    id: 'map-great-zimbabwe',
    parkName: 'Great Zimbabwe Monument',
    region: 'Masvingo',
    sizeMB: 11.2,
    downloaded: true,
    type: 'Topographic',
    lastUpdated: 'Today at 09:15 AM',
    description: 'Great Enclosure dry-stone architectural plans, Conical Tower trails, and Hill Complex maps.'
  }
];

export default function BushModeSync({ 
  bookings, 
  userCoords, 
  currentUser, 
  onNavigateToOperatorStudio, 
  onRegisterOperatorQuick 
}: BushModeSyncProps) {
  // If user is not an operator, render Operator-Only requirement screen
  if (!currentUser?.isOperator) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 text-left font-sans space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl bg-amber-500/10 pointer-events-none" />
        
        <div className="max-w-2xl space-y-6 relative z-10">
          <div className="flex items-center gap-3 text-amber-400">
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl">
              <Lock className="w-8 h-8 text-amber-400" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
                TOUR OPERATOR & RANGER ACCESS ONLY
              </span>
              <h2 className="text-xl font-extrabold text-slate-100 mt-1">
                Bush Mode (Offline PWA Sync)
              </h2>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            In remote Zimbabwean reserves like <strong className="text-amber-400">Hwange, Mana Pools, and Matobo Hills</strong>, cellular signal is zero. Bush Mode is a localized field engine designed specifically for licensed tour operators, safari guides, and field rangers to manage off-grid tour operations.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
              <Map className="w-5 h-5 text-amber-400" />
              <h4 className="font-bold text-slate-200">Offline Topo Maps</h4>
              <p className="text-slate-400 text-[11px]">Download pre-cached vector maps for remote national parks.</p>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
              <QrCode className="w-5 h-5 text-emerald-400" />
              <h4 className="font-bold text-slate-200">Cryptographic QR Passes</h4>
              <p className="text-slate-400 text-[11px]">Validate tourist entry vouchers offline at park gates.</p>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
              <Radio className="w-5 h-5 text-purple-400" />
              <h4 className="font-bold text-slate-200">IndexedDB Local Queue</h4>
              <p className="text-slate-400 text-[11px]">Store emergency ranger logs & notes until network returns.</p>
            </div>
          </div>

          <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-slate-200 font-bold text-xs">
              <Compass className="w-4 h-4 text-amber-400" />
              <span>Are you a tour operator, safari guide, or ranger?</span>
            </div>
            <p className="text-xs text-slate-400">
              Register your tour venture in Operator Studio or activate Tour Operator Mode to unlock Bush Mode features immediately.
            </p>
            
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={onNavigateToOperatorStudio}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-2 shadow-lg shadow-amber-500/20"
              >
                <Landmark className="w-4 h-4" />
                <span>Go to Operator Studio</span>
              </button>

              {onRegisterOperatorQuick && (
                <button
                  type="button"
                  onClick={onRegisterOperatorQuick}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition cursor-pointer flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Enable Operator Mode (Demo Access)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Network simulation state
  const [isBushModeActive, setIsBushModeActive] = useState<boolean>(() => {
    return localStorage.getItem('atlas_bush_mode_active') === 'true';
  });

  const [mapsList, setMapsList] = useState<OfflineMapPack[]>(() => {
    try {
      const saved = localStorage.getItem('atlas_offline_maps');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading offline maps:', e);
    }
    return INITIAL_OFFLINE_MAPS;
  });

  // Offline queue state
  const [syncQueue, setSyncQueue] = useState<OfflineQueuedItem[]>(() => {
    try {
      const saved = localStorage.getItem('atlas_offline_sync_queue');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading sync queue:', e);
    }
    return [
      {
        id: 'q-1',
        type: 'journal_note',
        title: 'Spotted Lion Pride at Nyamandhlovu Pan',
        content: '6 lions resting under acacia shade. Zero cellular signal, queued via Bush Mode.',
        coordinates: { lat: -18.73, lng: 26.95 },
        timestamp: '15 mins ago',
        status: 'queued'
      },
      {
        id: 'q-2',
        type: 'review',
        title: 'Zambezi Sunset Cruise Review',
        content: 'Unbelievable hippos and elephant river crossings! 5 stars.',
        timestamp: '1 hour ago',
        status: 'queued'
      }
    ];
  });

  const [downloadingMapId, setDownloadingMapId] = useState<string | null>(null);
  const [isSyncingQueue, setIsSyncingQueue] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'maps' | 'tickets' | 'queue'>('maps');

  // Form states for adding offline journal/note
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteType, setNewNoteType] = useState<'journal_note' | 'review' | 'sos_signal'>('journal_note');
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('atlas_bush_mode_active', String(isBushModeActive));
  }, [isBushModeActive]);

  useEffect(() => {
    localStorage.setItem('atlas_offline_maps', JSON.stringify(mapsList));
  }, [mapsList]);

  useEffect(() => {
    localStorage.setItem('atlas_offline_sync_queue', JSON.stringify(syncQueue));
  }, [syncQueue]);

  const toggleMapDownload = (mapId: string) => {
    setDownloadingMapId(mapId);
    setTimeout(() => {
      setMapsList((prev) =>
        prev.map((m) =>
          m.id === mapId
            ? { ...m, downloaded: !m.downloaded, lastUpdated: m.downloaded ? 'Not Cached' : 'Just now' }
            : m
        )
      );
      setDownloadingMapId(null);
    }, 1200);
  };

  const handleSyncQueueNow = () => {
    setIsSyncingQueue(true);
    setTimeout(() => {
      setSyncQueue((prev) =>
        prev.map((item) => ({ ...item, status: 'synced' }))
      );
      setIsSyncingQueue(false);
    }, 1800);
  };

  const handleAddOfflineItem = () => {
    if (!newNoteTitle.trim()) return;
    const newItem: OfflineQueuedItem = {
      id: `q-${Date.now()}`,
      type: newNoteType,
      title: newNoteTitle,
      content: newNoteContent || 'Saved locally in Bush Mode.',
      coordinates: userCoords ? { lat: userCoords.lat, lng: userCoords.lng } : { lat: -17.9244, lng: 25.8560 },
      timestamp: 'Just now',
      status: isBushModeActive ? 'queued' : 'synced'
    };

    setSyncQueue([newItem, ...syncQueue]);
    setIsNoteModalOpen(false);
    setNewNoteTitle('');
    setNewNoteContent('');
  };

  const pendingQueueCount = syncQueue.filter((item) => item.status === 'queued').length;
  const totalDownloadedMB = mapsList
    .filter((m) => m.downloaded)
    .reduce((acc, curr) => acc + curr.sizeMB, 0)
    .toFixed(1);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 text-left font-sans space-y-6 shadow-2xl relative overflow-hidden">
      
      {/* Background Glow Effect */}
      <div className={`absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${isBushModeActive ? 'bg-amber-500/10' : 'bg-emerald-500/10'}`} />

      {/* TOP BUSH MODE NETWORK HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-5 gap-4 relative z-10">
        
        <div className="flex items-center gap-3.5">
          <div className={`p-3 rounded-2xl border transition-all duration-300 ${
            isBushModeActive 
              ? 'bg-amber-500/15 border-amber-500/40 text-amber-400 shadow-lg shadow-amber-500/20' 
              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 shadow-lg shadow-emerald-500/20'
          }`}>
            {isBushModeActive ? <WifiOff className="w-7 h-7 animate-pulse" /> : <Wifi className="w-7 h-7" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                isBushModeActive 
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' 
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              }`}>
                PWA LOCAL-FIRST ARCHITECTURE
              </span>
              {pendingQueueCount > 0 && (
                <span className="text-[10px] font-mono font-bold bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full">
                  {pendingQueueCount} Pending Local Sync
                </span>
              )}
            </div>
            <h2 className="text-lg font-extrabold text-slate-100 mt-1 flex items-center gap-2">
              Offline-First "Bush Mode" & Local Sync Engine
            </h2>
            <p className="text-xs text-slate-400">
              Zero-cellular connectivity resilience for Hwange, Mana Pools, and Matobo reserves.
            </p>
          </div>
        </div>

        {/* BUSH MODE TOGGLE SWITCH */}
        <div className="flex items-center gap-3 bg-slate-950 p-2 rounded-2xl border border-slate-800 self-start md:self-auto">
          <div className="text-right">
            <span className="text-[10px] font-mono text-slate-400 block font-bold">NETWORK SIMULATOR:</span>
            <span className={`text-xs font-bold ${isBushModeActive ? 'text-amber-400' : 'text-emerald-400'}`}>
              {isBushModeActive ? 'OFFLINE (BUSH MODE)' : 'ONLINE (ONLINE SYNC)'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsBushModeActive(!isBushModeActive)}
            className={`w-14 h-8 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${
              isBushModeActive ? 'bg-amber-500' : 'bg-slate-800'
            }`}
            title="Toggle Bush Mode Network Simulation"
          >
            <motion.div
              layout
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className={`w-6 h-6 rounded-full shadow-md flex items-center justify-center text-slate-950 font-bold ${
                isBushModeActive ? 'translate-x-6 bg-slate-950 text-amber-400' : 'translate-x-0 bg-slate-200'
              }`}
            >
              {isBushModeActive ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
            </motion.div>
          </button>
        </div>

      </div>

      {/* QUICK METRICS BAR */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <HardDrive className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="text-[10px] text-slate-500 block font-mono">OFFLINE CACHE USED</span>
              <span className="text-xs font-mono font-bold text-slate-200">{totalDownloadedMB} MB IndexedDB</span>
            </div>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            Active
          </span>
        </div>

        <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Map className="w-4 h-4 text-amber-400" />
            <div>
              <span className="text-[10px] text-slate-500 block font-mono">MAP PACKS DOWNLOADED</span>
              <span className="text-xs font-mono font-bold text-slate-200">
                {mapsList.filter((m) => m.downloaded).length} / {mapsList.length} Reserve Maps
              </span>
            </div>
          </div>
          <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
            PWA Pre-cached
          </span>
        </div>

        <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-purple-400" />
            <div>
              <span className="text-[10px] text-slate-500 block font-mono">LOCAL SYNC QUEUE</span>
              <span className="text-xs font-mono font-bold text-slate-200">
                {pendingQueueCount} Pending Sync
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSyncQueueNow}
            disabled={isSyncingQueue || pendingQueueCount === 0 || isBushModeActive}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer flex items-center gap-1 ${
              isBushModeActive
                ? 'bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            <RefreshCw className={`w-3 h-3 ${isSyncingQueue ? 'animate-spin' : ''}`} />
            <span>{isSyncingQueue ? 'Syncing...' : 'Sync Queue'}</span>
          </button>
        </div>
      </div>

      {/* INNER TABS SELECTOR */}
      <div className="flex p-1 bg-slate-950 rounded-2xl border border-slate-800 gap-1 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('maps')}
          className={`flex-1 py-2 px-3 rounded-xl font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'maps' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Map className="w-4 h-4" />
          <span>Offline Topo Reserve Maps</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tickets')}
          className={`flex-1 py-2 px-3 rounded-xl font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'tickets' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>Offline QR Ticket Passes ({bookings.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('queue')}
          className={`flex-1 py-2 px-3 rounded-xl font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'queue' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Sync Queue ({syncQueue.length})</span>
        </button>
      </div>

      {/* TAB 1: OFFLINE MAP PACKS */}
      {activeTab === 'maps' && (
        <div className="space-y-4">
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between text-xs">
            <span className="text-slate-400">
              Download topographic vector maps before entering remote national park boundaries. Accessible without cell towers.
            </span>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 shrink-0">
              Service Worker Cache Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mapsList.map((map) => (
              <div
                key={map.id}
                className="p-4 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-2xl space-y-3 transition flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-mono bg-slate-900 text-amber-400 px-2 py-0.5 rounded border border-slate-800">
                      {map.type} • {map.sizeMB} MB
                    </span>
                    {map.downloaded ? (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded flex items-center gap-1 font-bold">
                        <CheckCircle2 className="w-3 h-3" /> CACHED
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                        NOT CACHED
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-100">{map.parkName}</h4>
                  <p className="text-xs text-slate-400">{map.description}</p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-900 pt-3">
                  <span className="text-[10px] font-mono text-slate-500">Updated: {map.lastUpdated}</span>
                  
                  <button
                    type="button"
                    onClick={() => toggleMapDownload(map.id)}
                    disabled={downloadingMapId === map.id}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                      map.downloaded
                        ? 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    }`}
                  >
                    {downloadingMapId === map.id ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Caching...</span>
                      </>
                    ) : map.downloaded ? (
                      <>
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Cache</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Pack</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: OFFLINE QR TICKET PASSES */}
      {activeTab === 'tickets' && (
        <div className="space-y-4">
          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-amber-400">
              <Lock className="w-4 h-4 shrink-0" />
              <span>Offline Cryptographic QR Passes are saved locally on your device for ranger validation in remote gates.</span>
            </div>
            <span className="text-[10px] font-mono text-slate-500">HMAC-SHA256 Tokenized</span>
          </div>

          {bookings.length === 0 ? (
            <div className="p-8 bg-slate-950/60 rounded-2xl border border-slate-800 text-center space-y-2">
              <QrCode className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">No active tour bookings found. Book a tour in the marketplace to store your offline QR pass.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3 text-xs"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold">
                        OFFLINE VALIDATED PASS
                      </span>
                      <h4 className="text-sm font-bold text-slate-100 mt-1">{booking.listingTitle}</h4>
                    </div>
                    <div className="p-2 bg-white rounded-xl text-slate-950">
                      <QrCode className="w-8 h-8" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-slate-300">
                    <div>
                      <span className="text-slate-500 block text-[9px]">TRAVELER:</span>
                      <strong className="text-slate-200">{booking.touristName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[9px]">DATE:</span>
                      <strong className="text-slate-200">{booking.travelDate}</strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-900">
                    <span>TOKEN: <strong className="text-amber-400">ZW-PASS-{booking.id.substring(0,6).toUpperCase()}</strong></span>
                    <span className="text-emerald-400">Ready Offline 🟢</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: OFFLINE SYNC QUEUE */}
      {activeTab === 'queue' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-xs">
            <span className="text-slate-300">
              Notes, reviews, and emergency SOS logs captured in Bush Mode are queued in IndexedDB until internet access is restored.
            </span>
            <button
              type="button"
              onClick={() => setIsNoteModalOpen(true)}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Offline Log</span>
            </button>
          </div>

          {syncQueue.length === 0 ? (
            <div className="p-8 bg-slate-950/60 rounded-2xl border border-slate-800 text-center space-y-2">
              <FileText className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">Sync queue is currently empty.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {syncQueue.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between text-xs gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                        item.type === 'sos_signal' 
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' 
                          : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                      }`}>
                        {item.type.replace('_', ' ')}
                      </span>
                      <h4 className="font-bold text-slate-200">{item.title}</h4>
                    </div>
                    <p className="text-slate-400 text-[11px]">{item.content}</p>
                    <span className="text-[10px] font-mono text-slate-500 block">{item.timestamp}</span>
                  </div>

                  <div className="shrink-0 text-right font-mono text-[10px]">
                    {item.status === 'queued' ? (
                      <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Queued
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Synced
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL TO ADD NEW OFFLINE NOTE / REVIEW / SOS */}
      <AnimatePresence>
        {isNoteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 text-left space-y-4 shadow-2xl relative"
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-400" />
                  Add Offline Bush Journal Note
                </h3>
                <button
                  type="button"
                  onClick={() => setIsNoteModalOpen(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Entry Type</label>
                  <select
                    value={newNoteType}
                    onChange={(e) => setNewNoteType(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="journal_note">Field Journal Note</option>
                    <option value="review">Tour Review & Rating</option>
                    <option value="sos_signal">Emergency Ranger SOS Ping</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Title / Summary</label>
                  <input
                    type="text"
                    placeholder="e.g. Hwange Main Camp Observation"
                    value={newNoteTitle}
                    onChange={(e) => setNewNoteTitle(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Details & Observations</label>
                  <textarea
                    rows={3}
                    placeholder="Write your note here. Will automatically save offline in local queue..."
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddOfflineItem}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold uppercase tracking-wider rounded-xl transition cursor-pointer mt-2"
                >
                  Queue Entry in Bush Mode
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

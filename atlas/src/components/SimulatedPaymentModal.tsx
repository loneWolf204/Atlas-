import React, { useState, useEffect } from 'react';
import { 
  X, 
  Smartphone, 
  CreditCard, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  Lock, 
  Sparkles,
  DollarSign,
  AlertTriangle,
  Building,
  RefreshCw,
  Coins
} from 'lucide-react';
import { TravelListing, User, Booking } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface SimulatedPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: TravelListing;
  travelDate: string;
  ticketsCount: number;
  currentUser: User;
  onPaymentSuccess: (bookingData: Omit<Booking, 'id' | 'touristId' | 'touristName' | 'status'>) => void;
}

type PaymentMethodType = 'ecocash' | 'onemoney' | 'card' | 'zipit';

export default function SimulatedPaymentModal({
  isOpen,
  onClose,
  listing,
  travelDate,
  ticketsCount,
  currentUser,
  onPaymentSuccess
}: SimulatedPaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethodType>('ecocash');
  const [phoneNumber, setPhoneNumber] = useState(currentUser.operatorProfile?.contactPhone || '+263 77 123 4567');
  const [cardName, setCardName] = useState(currentUser.name);
  const [cardNumber, setCardNumber] = useState('4000 1234 5678 9010');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('321');
  
  const [zipitBank, setZipitBank] = useState('CABS');
  const [zipitAccount, setZipitAccount] = useState('1005678912');

  // Simulator configurations
  const [shouldSucceed, setShouldSucceed] = useState(true);
  const [simSpeed, setSimSpeed] = useState<'normal' | 'fast'>('normal');

  // Processing phases
  const [phase, setPhase] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');
  const [currentStepText, setCurrentStepText] = useState('');
  const [progress, setProgress] = useState(0);
  const [txnRef, setTxnRef] = useState('');

  const totalPrice = listing.priceUSD * ticketsCount;

  useEffect(() => {
    if (isOpen) {
      setPhase('idle');
      setProgress(0);
      setTxnRef('');
      if (currentUser.operatorProfile?.contactPhone) {
        setPhoneNumber(currentUser.operatorProfile.contactPhone);
      } else {
        setPhoneNumber('+263 77 123 4567');
      }
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const runPaymentSimulation = () => {
    setPhase('processing');
    setProgress(0);

    const steps = [
      { p: 15, text: 'Opening secure connection to ScopeTch™ Sandbox...' },
      { p: 35, text: method === 'card' 
        ? 'Verifying International Card limits & 3D Secure switches...' 
        : method === 'zipit'
        ? `Initiating direct ZIPIT interbank query via ${zipitBank} network...`
        : `Initiating ${method === 'ecocash' ? 'EcoCash' : 'OneMoney'} USSD push notification...`
      },
      { p: 60, text: method === 'card'
        ? 'Authorizing temporary hold transaction of $' + totalPrice + ' USD...'
        : method === 'zipit'
        ? 'Verifying sufficient digital balances in clearing bank...'
        : 'Awaiting remote user PIN validation (*151# secure USSD push)...'
      },
      { p: 85, text: 'Finalizing ledger settlements with Reserve Bank of Zimbabwe...' },
      { p: 100, text: 'Settled! Transferring tourist security keys...' }
    ];

    const intervalTime = simSpeed === 'fast' ? 300 : 900;
    let currentStepIndex = 0;

    const processInterval = setInterval(() => {
      if (currentStepIndex < steps.length) {
        const step = steps[currentStepIndex];
        setProgress(step.p);
        setCurrentStepText(step.text);
        currentStepIndex++;
      } else {
        clearInterval(processInterval);
        
        if (shouldSucceed) {
          // Generate a premium-looking reference code
          const prefix = method === 'ecocash' ? 'ECO' : method === 'onemoney' ? 'ONE' : method === 'card' ? 'CRD' : 'ZIP';
          const randomSuffix = Math.floor(100000 + Math.random() * 900000);
          const mockRef = `TXN-${prefix}-${randomSuffix}-ZW`;
          
          setTxnRef(mockRef);
          setPhase('success');
        } else {
          setPhase('failed');
        }
      }
    }, intervalTime);
  };

  const handleFinalizeBooking = () => {
    // Call the success callback with complete details
    onPaymentSuccess({
      listingId: listing.id,
      listingTitle: listing.title,
      listingImage: listing.images[0],
      operatorId: listing.operatorId,
      operatorName: listing.operatorName,
      travelDate: travelDate,
      ticketsCount: ticketsCount,
      pricePaidUSD: totalPrice,
      paymentMethod: method === 'ecocash' ? 'EcoCash' : method === 'onemoney' ? 'OneMoney' : method === 'card' ? 'Visa/Mastercard' : `ZIPIT (${zipitBank})`
    });
    onClose();
  };

  const getMethodNameLabel = () => {
    if (method === 'ecocash') return 'EcoCash (USD Wallet)';
    if (method === 'onemoney') return 'OneMoney (USD)';
    if (method === 'card') return 'Visa / MasterCard';
    return `ZIPIT (${zipitBank})`;
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        id="payment-modal-container"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800/80 flex justify-between items-center bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-sans font-black text-white">Simulated Checkout Gateway</h3>
              <p className="text-[10px] text-slate-400 font-mono">Sandbox Environment • ScopeTch™ Engine</p>
            </div>
          </div>
          {phase !== 'processing' && (
            <button
              onClick={onClose}
              type="button"
              className="text-slate-400 hover:text-white p-1.5 rounded-lg bg-slate-800/40 hover:bg-slate-800 border border-slate-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {phase === 'idle' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Purchase Item Summary Banner */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <img 
                  src={listing.images[0]} 
                  alt={listing.title} 
                  className="w-12 h-12 rounded-xl object-cover border border-slate-800/80"
                />
                <div className="text-left min-w-0">
                  <p className="text-xs font-bold text-slate-100 truncate">{listing.title}</p>
                  <p className="text-[10px] text-slate-400">
                    {ticketsCount} traveler(s) • {new Date(travelDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[9px] text-slate-500 font-mono">TOTAL DUE</p>
                <p className="text-base font-mono font-bold text-amber-500">${totalPrice} USD</p>
              </div>
            </div>

            {/* Gateway Provider Chips */}
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block text-left">
                Select Sandbox Payment Method
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                
                <button
                  type="button"
                  onClick={() => setMethod('ecocash')}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition ${
                    method === 'ecocash'
                      ? 'bg-amber-500/10 border-amber-500 text-amber-400 font-bold'
                      : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <Smartphone className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs">EcoCash</p>
                    <p className="text-[8px] text-slate-500 font-mono">Zimbabwe Mobile</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('onemoney')}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition ${
                    method === 'onemoney'
                      ? 'bg-amber-500/10 border-amber-500 text-amber-400 font-bold'
                      : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <Smartphone className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs">OneMoney</p>
                    <p className="text-[8px] text-slate-500 font-mono">NetOne Mobile</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('card')}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition ${
                    method === 'card'
                      ? 'bg-amber-500/10 border-amber-500 text-amber-400 font-bold'
                      : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs">Credit Card</p>
                    <p className="text-[8px] text-slate-500 font-mono">Visa / Mastercard</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('zipit')}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition ${
                    method === 'zipit'
                      ? 'bg-amber-500/10 border-amber-500 text-amber-400 font-bold'
                      : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <Building className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs">ZIPIT Bank</p>
                    <p className="text-[8px] text-slate-500 font-mono">Instant Bank Switch</p>
                  </div>
                </button>

              </div>
            </div>

            {/* Provider Specific Input Fields */}
            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl text-left space-y-4">
              
              {method === 'ecocash' && (
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 block font-mono">EcoCash Mobile Line (+263)</label>
                  <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+263 77 123 4567"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-xs focus:outline-none focus:border-amber-500 font-mono"
                  />
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    A mock USSD push prompt will request payment authorization on this virtual line.
                  </p>
                </div>
              )}

              {method === 'onemoney' && (
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 block font-mono">OneMoney Mobile Line (+263)</label>
                  <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+263 71 123 4567"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-xs focus:outline-none focus:border-amber-500 font-mono"
                  />
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    OneMoney secure merchant voucher simulation will execute on submission.
                  </p>
                </div>
              )}

              {method === 'card' && (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 block font-mono">Cardholder Name</label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="e.g. Tendai Chisora"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-slate-100 text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 block font-mono">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4000 1234 5678 9010"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-slate-100 text-xs focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400 block font-mono">Expiry</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="12/28"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-slate-100 text-xs focus:outline-none focus:border-amber-500 font-mono text-center"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400 block font-mono">CVV Security Code</label>
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="321"
                        maxLength={3}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-slate-100 text-xs focus:outline-none focus:border-amber-500 font-mono text-center"
                      />
                    </div>
                  </div>
                </div>
              )}

              {method === 'zipit' && (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 block font-mono">Recipient Bank Hub</label>
                    <select
                      value={zipitBank}
                      onChange={(e) => setZipitBank(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-xs focus:outline-none focus:border-amber-500"
                    >
                      <option value="CABS">CABS (Central Africa Building Society)</option>
                      <option value="Stanbic">Stanbic Bank Zimbabwe</option>
                      <option value="CBZ">CBZ Bank</option>
                      <option value="FBC">FBC Bank Limited</option>
                      <option value="NMB">NMB Bank</option>
                      <option value="Steward">Steward Bank</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 block font-mono">Zimbabwe Account Number</label>
                    <input
                      type="text"
                      value={zipitAccount}
                      onChange={(e) => setZipitAccount(e.target.value)}
                      placeholder="e.g. 1005678912"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-xs focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>
                </div>
              )}

            </div>

            {/* Simulated Debug / Test Configurations */}
            <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-2xl text-left space-y-3">
              <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Coins className="w-3.5 h-3.5" />
                Sandbox Tuning Panel
              </p>
              <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                
                {/* Outcomes */}
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 font-mono uppercase">Simulated Result</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShouldSucceed(true)}
                      className={`flex-1 py-1.5 px-2 text-[10px] font-semibold border rounded-lg transition ${
                        shouldSucceed 
                          ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' 
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      Always Succeed
                    </button>
                    <button
                      type="button"
                      onClick={() => setShouldSucceed(false)}
                      className={`flex-1 py-1.5 px-2 text-[10px] font-semibold border rounded-lg transition ${
                        !shouldSucceed 
                          ? 'bg-rose-600/10 border-rose-500 text-rose-400' 
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      Force Failure
                    </button>
                  </div>
                </div>

                {/* Speed */}
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 font-mono uppercase">Simulation Velocity</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSimSpeed('normal')}
                      className={`flex-1 py-1.5 px-2 text-[10px] font-semibold border rounded-lg transition ${
                        simSpeed === 'normal' 
                          ? 'bg-amber-500/10 border-amber-500 text-amber-400' 
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      Realistic (USSD Delay)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimSpeed('fast')}
                      className={`flex-1 py-1.5 px-2 text-[10px] font-semibold border rounded-lg transition ${
                        simSpeed === 'fast' 
                          ? 'bg-amber-500/10 border-amber-500 text-amber-400' 
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      Instant
                    </button>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

        {phase === 'processing' && (
          <div className="p-8 text-center space-y-6 flex-1 flex flex-col items-center justify-center my-6">
            <div className="relative flex items-center justify-center">
              <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-amber-500 animate-spin" />
              <Lock className="w-5 h-5 text-amber-500 absolute" />
            </div>
            
            <div className="space-y-2 max-w-sm">
              <h4 className="text-slate-100 font-bold font-sans text-sm">Processing Mock Transaction</h4>
              <p className="text-xs text-slate-400 font-mono min-h-[32px] leading-relaxed">
                {currentStepText}
              </p>
            </div>

            {/* Progress bar */}
            <div className="w-full max-w-xs bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
              <motion.div 
                className="bg-amber-500 h-full rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            <div className="text-[10px] text-slate-500 font-mono">
              Do not close the page or cancel the USSD session on your mock phone.
            </div>
          </div>
        )}

        {phase === 'success' && (
          <div className="p-6 text-center space-y-5 flex-1 overflow-y-auto">
            
            {/* Stamp / Checkmark */}
            <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-emerald-400 font-bold font-sans text-base">Payment Authorized Successfully!</h3>
              <p className="text-xs text-slate-400">Makorokoto! Your spots on this excursion are officially reserved.</p>
            </div>

            {/* Receipt Invoice slip */}
            <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800/80 text-xs text-slate-300 space-y-3 relative text-left">
              
              {/* Receipt edge stamps */}
              <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-slate-900 rounded-full border-r border-slate-850" />
              <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-slate-900 rounded-full border-l border-slate-850" />

              <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono pb-2 border-b border-slate-800/40">
                <span>SANDBOX INVOICE CERTIFICATE</span>
                <span>{new Date().toLocaleDateString()}</span>
              </div>

              <div className="space-y-2 pt-1 font-sans">
                <div className="flex justify-between">
                  <span className="text-slate-400">Reserved Excursion:</span>
                  <span className="font-semibold text-slate-100 max-w-[200px] truncate text-right">{listing.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Certified Operator:</span>
                  <span className="text-slate-200">{listing.operatorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Passenger Count:</span>
                  <span className="font-mono text-slate-200">{ticketsCount} travelers</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Departure Date:</span>
                  <span className="text-slate-200">
                    {new Date(travelDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Method Authorized:</span>
                  <span className="text-amber-500 font-semibold">{getMethodNameLabel()}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-850 font-mono font-bold">
                  <span className="text-slate-400">Amount Settled:</span>
                  <span className="text-emerald-400">${totalPrice} USD</span>
                </div>
              </div>

              <div className="pt-2.5 border-t border-dashed border-slate-800 text-center space-y-1">
                <span className="text-[9px] text-slate-500 font-mono block">MOCK TRANSACTION REF:</span>
                <span className="text-[10px] font-mono font-bold text-amber-500 block bg-slate-900/60 py-1 px-2.5 rounded border border-slate-800/60 tracking-wider">
                  {txnRef}
                </span>
              </div>

            </div>

            <p className="text-[10px] text-slate-500 font-mono leading-relaxed px-4">
              Your flight/boarding pass certificates, custom itineraries, and guide safety guidelines have been generated in your <strong>Scheduled Sights</strong> dashboard tab.
            </p>

          </div>
        )}

        {phase === 'failed' && (
          <div className="p-6 text-center space-y-5 flex-1 flex flex-col justify-center items-center my-4">
            
            <div className="mx-auto w-12 h-12 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <XCircle className="w-6 h-6" />
            </div>

            <div className="space-y-1.5 max-w-sm">
              <h3 className="text-rose-400 font-bold font-sans text-base">Payment Authorized Denied</h3>
              <p className="text-xs text-slate-400">
                The simulated transaction could not be authorized. This occurs during testing to confirm correct error recovery flows.
              </p>
            </div>

            <div className="w-full bg-slate-950 rounded-2xl p-4 border border-slate-800/80 text-left text-xs font-mono text-slate-400 space-y-2">
              <p className="flex justify-between">
                <span>Error Code:</span>
                <span className="text-rose-400 font-bold">ERR_INSUFFICIENT_MOCK_BALANCES</span>
              </p>
              <p className="flex justify-between">
                <span>Clearing Switch:</span>
                <span>ScopeTch™ Sandbox Network v2</span>
              </p>
              <hr className="border-slate-800/60" />
              <p className="text-[10px] text-slate-500 leading-relaxed pt-1">
                To complete this booking successfully, toggle the Sandbox Tuning Panel to <strong>"Always Succeed"</strong> or configure alternative simulated accounts.
              </p>
            </div>

            <div className="flex gap-2.5 w-full pt-2">
              <button
                type="button"
                onClick={() => setPhase('idle')}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 font-sans font-bold text-xs text-slate-200 rounded-xl border border-slate-700 transition"
              >
                Change Method
              </button>
              <button
                type="button"
                onClick={() => {
                  setShouldSucceed(true);
                  setTimeout(() => {
                    runPaymentSimulation();
                  }, 150);
                }}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold font-sans text-xs rounded-xl transition shadow-lg"
              >
                Auto-Fix & Retry
              </button>
            </div>

          </div>
        )}

        {/* Modal Footer actions */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex justify-end gap-2">
          {phase === 'idle' && (
            <>
              <button
                onClick={onClose}
                type="button"
                className="px-4 py-2 text-xs font-semibold font-sans rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={runPaymentSimulation}
                type="button"
                className="px-5 py-2 text-xs font-semibold font-sans rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white flex items-center gap-1.5 shadow-lg shadow-emerald-500/10 font-bold transition cursor-pointer"
              >
                Confirm & Start Mock Pay
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {phase === 'success' && (
            <button
              onClick={handleFinalizeBooking}
              type="button"
              className="w-full py-2.5 text-xs font-bold font-sans rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg"
            >
              Print Ticket & Access Boards
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

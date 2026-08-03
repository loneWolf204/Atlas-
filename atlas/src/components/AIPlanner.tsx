import React, { useState } from 'react';
import { Sparkles, MessageSquare, Compass, Send, HelpCircle, Loader2, ArrowRight, Sun, Calendar, Backpack, ShieldCheck, CheckCircle } from 'lucide-react';
import { User, GPSLocation } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface AIPlannerProps {
  currentUser: User;
  userCoords: GPSLocation;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface Activity {
  time: string;
  title: string;
  description: string;
  operatorService?: string;
}

interface ItineraryDay {
  dayNumber: number;
  title: string;
  description: string;
  activities: Activity[];
}

interface GeneratedItinerary {
  destination: string;
  duration: number;
  overview: string;
  days: ItineraryDay[];
}

export default function AIPlanner({ currentUser, userCoords }: AIPlannerProps) {
  const [activeTab, setActiveTab] = useState<'discover' | 'itinerary'>('discover');
  
  // Chat state
  const [chatMessages, setChatMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "Mhoroi! Salibonani! Mauya (Welcome) to Atlas Zimbabwe AI Assistant. I am **Nhetembo**, your local travel representative.\n\nTell me: what kind of magical Zimbabwean adventure are you seeking? Let me know your desired vibe, and if you grant location access, I will guide you to high-vibe destinations nearest to you! 🇿🇼"
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);

  // Itinerary state
  const [destName, setDestName] = useState('Victoria Falls');
  const [durationDays, setDurationDays] = useState(3);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Safari', 'Adventure']);
  const [isGeneratingItinerary, setIsGeneratingItinerary] = useState(false);
  const [itineraryResult, setItineraryResult] = useState<GeneratedItinerary | null>(null);

  const interestOptions = ['Safari', 'Adventure', 'History/Archaeology', 'Local Music/mbira', 'Relaxing Water Cruising', 'Hiking/Evergreen Forests'];

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    
    const userMsg: Message = { role: 'user', text: chatInput };
    const newMsgs = [...chatMessages, userMsg];
    setChatMessages(newMsgs);
    setChatInput('');
    setIsSendingChat(true);

    // Formulate active coordinates description to help the AI contextualize proximity
    let locationDesc = "";
    if (userCoords.granted && userCoords.lat !== 0) {
      locationDesc = `User browser coordinates are Latitude: ${userCoords.lat.toFixed(4)}, Longitude: ${userCoords.lng.toFixed(4)}. Standard calculations show they are within southern Africa, near Harare/Bulawayo.`;
    }

    try {
      const response = await fetch('/api/gemini/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMsgs,
          userPreferences: {
            budget: 'flexible',
            travelVibe: 'balanced',
            locationDesc
          }
        })
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setChatMessages([...newMsgs, { role: 'model', text: data.response || 'Tatenda! Let me process that again.' }]);
    } catch (err: any) {
      console.error('[CHAT GEMINI ERROR]', err);
      setChatMessages([...newMsgs, {
        role: 'model',
        text: "Mambo/Mhamha, my apologies! (I encountered a slight network hitch connecting to the Great Zimbabwe antenna). Please check your **Settings > Secrets** panel toggle to ensure your Google Gemini API key is active, and try replying once more!"
      }]);
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleCreateItinerary = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingItinerary(true);
    setItineraryResult(null);

    try {
      const response = await fetch('/api/gemini/itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: destName,
          duration: durationDays,
          interests: selectedInterests
        })
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setItineraryResult(data);
    } catch (err: any) {
      console.error('[PLANNER GEMINI ERROR]', err);
      alert('Network issue planning your itinerary. Please ensure a valid GEMINI_API_KEY is supplied in the Settings > Secrets tab.');
    } finally {
      setIsGeneratingItinerary(false);
    }
  };

  // Helper function to format bot responses nicely
  const formatMarkdownToJSX = (text: string) => {
    return text.split('\n').map((line, idx) => {
      // Check for bold double asterisks
      let cleanLine = line;
      let isHeader = false;
      
      if (line.startsWith('### ')) {
        cleanLine = line.replace('### ', '');
        isHeader = true;
      } else if (line.startsWith('## ')) {
        cleanLine = line.replace('## ', '');
        isHeader = true;
      }
      
      // Inline formatting replacements
      const boldRegex = /\*\*(.*?)\*\*/g;
      
      if (isHeader) {
        return <h4 key={idx} className="text-sm font-sans font-bold text-amber-400 mt-4 mb-2">{cleanLine}</h4>;
      }

      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const listText = line.replace(/^[-*]\s+/, '');
        return (
          <li key={idx} className="ml-4 list-disc text-xs text-slate-300 font-sans mt-1">
            <span dangerouslySetInnerHTML={{ __html: listText.replace(boldRegex, '<strong>$1</strong>') }} />
          </li>
        );
      }

      return (
        <p key={idx} className="text-xs text-slate-300 leading-relaxed font-sans mt-2" 
           dangerouslySetInnerHTML={{ __html: line.replace(boldRegex, '<strong>$1</strong>') }} />
      );
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2">
      
      {/* Title block */}
      <div className="text-left space-y-2">
        <h2 className="text-xl md:text-2xl font-sans font-extrabold text-slate-100 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-amber-500 fill-amber-500 animate-pulse" />
          Atlas AI Travel Assistant
        </h2>
        <p className="text-xs text-slate-400">
          Discover Zimbabwe powered by Google Gemini 3.5. Converse with Nhetembo or construct a day-by-day interactive itinerary automatically.
        </p>

        {/* Action Toggle Tab */}
        <div className="flex gap-2 bg-slate-900/50 p-1.5 rounded-2xl border border-slate-800 w-fit">
          <button
            onClick={() => setActiveTab('discover')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-sans font-medium rounded-xl transition ${activeTab === 'discover' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <MessageSquare className="w-4 h-4" />
            Discover Chat with Nhetembo
          </button>
          <button
            onClick={() => setActiveTab('itinerary')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-sans font-medium rounded-xl transition ${activeTab === 'itinerary' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Compass className="w-4 h-4" />
            AI Day-by-Day Itinerary Planner
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* TAB 1: DISCOVER CHAT AGENT */}
        {activeTab === 'discover' && (
          <motion.div
            key="chat"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left"
          >
            
            {/* Conversation Window */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col h-[550px] shadow-2xl justify-between">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center font-bold text-sm">N</div>
                  <div>
                    <h3 className="text-xs font-sans font-bold text-slate-100 uppercase">Acoustic Nhetembo</h3>
                    <p className="text-[10px] text-emerald-400 font-mono">● Active Assistant</p>
                  </div>
                </div>
                <button
                  onClick={() => setChatMessages([{
                    role: 'model',
                    text: 'Mhoroi! Salibonani! Chat history has been reset. What magical Zimbabwe discovery shall we tackle next?'
                  }])}
                  className="text-[10px] font-mono hover:underline text-slate-500 hover:text-slate-300"
                >
                  Clear history
                </button>
              </div>

              {/* Message scroll list */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin scrollbar-color text-left">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    
                    {msg.role === 'model' && (
                      <div className="w-6 h-6 rounded-full bg-slate-950/80 border border-amber-500/30 text-amber-500 flex items-center justify-center font-bold text-[10px] mt-1 shrink-0">
                        N
                      </div>
                    )}

                    <div className={`max-w-[85%] p-4 rounded-3xl text-xs space-y-2 border ${
                      msg.role === 'user' 
                        ? 'bg-amber-600/15 border-amber-500/30 text-slate-100 rounded-tr-none' 
                        : 'bg-slate-950/40 border-slate-800/80 text-slate-300 rounded-tl-none'
                    }`}>
                      {msg.role === 'model' ? (
                        formatMarkdownToJSX(msg.text)
                      ) : (
                        <p className="font-sans leading-relaxed">{msg.text}</p>
                      )}
                    </div>

                  </div>
                ))}
                
                {isSendingChat && (
                  <div className="flex gap-2.5 justify-start items-center">
                    <div className="w-6 h-6 rounded-full bg-slate-950 border border-amber-500/10 text-slate-500 flex items-center center font-bold text-[10px] shrink-0 animate-spin">
                      N
                    </div>
                    <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-3.5 text-xs text-slate-400 flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                      <span>Nhetembo is parsing Zimbabwe geographic records...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Send Form */}
              <div className="flex gap-2 border-t border-slate-800 mt-4 pt-3">
                <input
                  type="text"
                  placeholder="Ask Nhetembo: e.g., 'Plan a 4-day honeymoon in Vumba cloud forests...'"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  disabled={isSendingChat}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-amber-500 font-sans"
                />
                <button
                  onClick={handleSendChat}
                  disabled={isSendingChat}
                  className="p-3 bg-amber-600 hover:bg-amber-500 text-slate-950 rounded-xl font-bold transition flex items-center justify-center shadow-lg shadow-amber-800/15"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

            </div>

            {/* Quick Helper prompts Column */}
            <div className="space-y-4">
              
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
                <h4 className="font-sans font-bold text-xs text-slate-200 uppercase tracking-wider">💡 Suggestions for Discovery</h4>
                <p className="text-[11px] text-slate-400 font-sans">Click any quick prompt to talk with Nhetembo instantly about Zimbabwean safaris or location accesses:</p>
                
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => {
                      setChatInput("Where is the best place in Zimbabwe to watch elephants in mid-June? I heard about Hwange and Mana pools.");
                    }}
                    className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-left text-[11px] text-slate-300 transition shrink-0"
                  >
                    🐘 Elephant Safari: Hwange vs Mana Pools
                  </button>
                  <button
                    onClick={() => {
                      setChatInput("I want high-octane adventure in Eastern Highlands. What zipline, canopy, or climb options exist near Mutare?");
                    }}
                    className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-left text-[11px] text-slate-300 transition shrink-0"
                  >
                    ⛰️ Adrenaline Hiking inside Eastern Highlands
                  </button>
                  <button
                    onClick={() => {
                      setChatInput("Can you tell me details about the Cecil Rhodes burial spot at World's View in Matopos hills? Include historic values.");
                    }}
                    className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-left text-[11px] text-slate-300 transition shrink-0"
                  >
                    🏛️ Historical Secrets of Matobo/Matopos Hills
                  </button>
                  <button
                    onClick={() => {
                      setChatInput("Tell me about Great Zimbabwe Monument in Masvingo, the Great Enclosure dry stone masonry, and the iconic Zimbabwe Soapstone Birds.");
                    }}
                    className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-left text-[11px] text-slate-300 transition shrink-0"
                  >
                    🏰 Great Zimbabwe: Great Enclosure & Soapstone Birds
                  </button>
                </div>
              </div>

              <div className="bg-amber-500/5 border border-amber-500/10 rounded-3xl p-5 text-slate-400 space-y-2 text-xs">
                <p className="font-sans font-bold text-slate-200">🇿🇼 Zimbabwean Shona / Ndebele Language Tip</p>
                <div className="space-y-1">
                  <div className="font-sans"><strong className="text-amber-500">Mhoroi / Salibonani:</strong> Hello (Shona/Ndebele)</div>
                  <div className="font-sans"><strong className="text-amber-500">Mauya:</strong> Welcome</div>
                  <div className="font-sans"><strong className="text-amber-500">Tatenda / Siyabonga:</strong> Thank you</div>
                  <div className="font-sans"><strong className="text-amber-500">Mosi-oa-Tunya:</strong> The Smoke that Thunders (Victoria Falls)</div>
                </div>
              </div>

            </div>

          </motion.div>
        )}

        {/* TAB 2: GUIDED ITINERARY BUILDER */}
        {activeTab === 'itinerary' && (
          <motion.div
            key="itinerary"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left"
          >
            
            {/* Input Config form */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[500px] overflow-y-auto scrollbar-thin">
              <h3 className="font-sans font-bold text-md text-slate-100 uppercase tracking-widest border-b border-slate-800 pb-2">
                Itinerary Planner
              </h3>
              
              <form onSubmit={handleCreateItinerary} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-sans text-slate-300">Zimbabwe Destination Node</label>
                  <select
                    value={destName}
                    onChange={(e) => setDestName(e.target.value)}
                    className="w-full text-xs font-sans bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Victoria Falls">Mosi-oa-Tunya (Victoria Falls)</option>
                    <option value="Nyanga & Vumba Mountains">Nyanga & Vumba (Eastern Highlands)</option>
                    <option value="Hwange National Park Safari">Hwange Wildlife Buffer Reserve</option>
                    <option value="Lake Kariba Boat Outpost">Lake Kariba & Mlibizi Basin</option>
                    <option value="Great Zimbabwe Ruins Masvingo">Great Enclosure (Great Zimbabwe)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <label className="text-slate-300">Duration Count (Days)</label>
                    <span className="text-amber-400 font-mono font-bold">{durationDays} Days</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="7"
                    value={durationDays}
                    onChange={(e) => setDurationDays(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-sans text-slate-300 block">Custom Hiking & Leisure Interests</label>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    {interestOptions.map((opt) => (
                      <button
                        type="button"
                        key={opt}
                        onClick={() => toggleInterest(opt)}
                        className={`p-2 rounded-lg text-left border transition ${selectedInterests.includes(opt) ? 'bg-amber-500/10 border-amber-500 text-amber-500 font-medium' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'}`}
                      >
                        {selectedInterests.includes(opt) ? '✓ ' : '+ '} {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isGeneratingItinerary}
                  className="w-full py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 font-sans font-bold text-xs text-slate-950 uppercase tracking-widest rounded-xl transition shadow-lg shadow-amber-700/20 text-center flex items-center justify-center gap-2"
                >
                  {isGeneratingItinerary ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Weaving Schedule...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Build Day Timeline ✈️
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Structured Results Display Column */}
            <div className="lg:col-span-2 space-y-4">
              {isGeneratingItinerary && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 text-center space-y-4">
                  <div className="flex justify-center">
                    <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-sans font-bold text-slate-100 text-sm">Drafting day plans...</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">Gemini is searching local Zimbabwean operator directories to outline a stunning time-budgeted journey focused on {selectedInterests.join(', ')}.</p>
                  </div>
                </div>
              )}

              {itineraryResult ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 text-left"
                >
                  
                  {/* Destination Overview and Title info */}
                  <div className="border-b border-slate-800 pb-4 space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] uppercase font-mono tracking-widest bg-amber-500/15 text-amber-500 border border-amber-500/20 px-2.5 py-0.5 rounded">
                        AI Formulated Adventure
                      </span>
                      <span className="text-xs text-slate-400 font-mono">Duration: {itineraryResult.duration} days</span>
                    </div>
                    <h2 className="text-lg md:text-xl font-sans font-bold text-slate-100">
                      The Perfect Expedition: {itineraryResult.destination}
                    </h2>
                    <p className="text-xs text-slate-300 italic leading-relaxed font-sans bg-slate-950 p-3 rounded-xl border border-slate-800/40">
                      💬 "{itineraryResult.overview}"
                    </p>
                  </div>

                  {/* Day lists timelines container */}
                  <div className="space-y-6 max-h-[380px] overflow-y-auto pr-2 scrollbar-thin">
                    {itineraryResult.days.map((day) => (
                      <div key={day.dayNumber} className="border-l-2 border-amber-500/35 pl-4 ml-2 space-y-3 relative">
                        <div className="absolute -left-1.5 top-0 w-3 h-3 bg-amber-500 rounded-full border border-slate-900" />
                        
                        <div>
                          <h3 className="text-xs font-sans font-bold text-amber-400 uppercase tracking-widest">
                            Day {day.dayNumber}: {day.title}
                          </h3>
                          <p className="text-xs text-slate-400 font-sans">{day.description}</p>
                        </div>

                        {/* Hour activities grids */}
                        <div className="space-y-2.5">
                          {day.activities.map((act, actIdx) => (
                            <div key={actIdx} className="bg-slate-950/40 border border-slate-800/80 p-3.5 rounded-2xl flex flex-col md:flex-row gap-2 items-start justify-between">
                              <div className="space-y-1 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md flex items-center gap-1">
                                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                                    {act.time}
                                  </span>
                                  <h4 className="text-xs font-sans font-bold text-slate-200">{act.title}</h4>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed font-sans pl-1">{act.description}</p>
                              </div>
                              {act.operatorService && (
                                <span className="text-[9px] font-mono tracking-wider font-semibold bg-amber-500/10 border border-amber-500/20 text-amber-500 px-2 py-1 rounded">
                                  ⚡ Recommended Operator: {act.operatorService}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>

                      </div>
                    ))}
                  </div>

                  {/* Precaution Checklist */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-3 items-center justify-between text-xs text-slate-300">
                    <div className="flex gap-2 items-start">
                      <Backpack className="w-5 h-5 text-amber-400 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-sans font-semibold text-slate-100">Recommended Packing Gear</p>
                        <p className="text-[11px] text-slate-400">Light cotton clothing, waterproof spray jackets, sturdy trail sneakers, eco-friendly visual binoculars.</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        window.print();
                      }}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 font-sans font-semibold text-[11px] text-slate-200 rounded-xl border border-slate-700 shrink-0 transition"
                    >
                      Print Itinerary 📄
                    </button>
                  </div>

                </motion.div>
              ) : (
                !isGeneratingItinerary && (
                  <div className="bg-slate-900/35 border border-slate-800 rounded-3xl p-10 text-center space-y-3">
                    <Compass className="w-12 h-12 text-slate-600 mx-auto" />
                    <p className="text-slate-400 text-xs italic">Select your Zimbabwean destination on the left sidebar, toggle duration, and plan a gorgeous visual day timeline instantly.</p>
                  </div>
                )
              )}
            </div>

          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}

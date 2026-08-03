import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { getDiscoverFallback, getItineraryFallback, getNewsFallback } from './src/geminiFallbacks.js';
import { db } from './src/db/index.js';
import { travelListings, reels, bookings, tourOperators, users } from './src/db/schema.js';
import { INITIAL_LISTINGS, INITIAL_REELS, INITIAL_BOOKINGS } from './src/data.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json());

  const PORT = 3000;

  // Health route
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', database: db ? 'connected' : 'disconnected' });
  });

  // Seed DB route if connected
  app.post('/api/db/seed', async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: 'Database connection not initialized' });
    }
    try {
      // Check existing listings
      const existing = await db.select().from(travelListings);
      if (existing.length === 0) {
        for (const item of INITIAL_LISTINGS) {
          await db.insert(travelListings).values({
            id: item.id,
            operatorId: item.operatorId,
            operatorName: item.operatorName,
            operatorLogo: item.operatorLogo,
            title: item.title,
            description: item.description,
            location: item.location,
            region: item.region,
            lat: item.coordinates.lat,
            lng: item.coordinates.lng,
            durationDays: item.durationDays,
            priceUSD: item.priceUSD,
            images: item.images,
            category: item.category,
            highlights: item.highlights,
            maxCapacity: item.maxCapacity,
            availableDates: item.availableDates,
            rating: item.rating || 5.0,
            reviewCount: item.reviewCount || 0,
            isTravelersChoice: item.isTravelersChoice || false,
            freeCancellation: item.freeCancellation ?? true,
            badgeText: item.badgeText,
            reviews: item.reviews || []
          }).onConflictDoNothing();
        }

        for (const reel of INITIAL_REELS) {
          await db.insert(reels).values({
            id: reel.id,
            operatorId: reel.operatorId,
            operatorName: reel.operatorName,
            operatorLogo: reel.operatorLogo,
            coverImage: reel.coverImage,
            title: reel.title,
            description: reel.description,
            likesCount: reel.likesCount,
            listingId: reel.listingId
          }).onConflictDoNothing();
        }

        for (const booking of INITIAL_BOOKINGS) {
          await db.insert(bookings).values({
            id: booking.id,
            listingId: booking.listingId,
            listingTitle: booking.listingTitle,
            listingImage: booking.listingImage,
            pricePaidUSD: booking.pricePaidUSD,
            travelDate: booking.travelDate,
            touristId: booking.touristId,
            touristName: booking.touristName,
            touristEmail: booking.touristEmail,
            operatorId: booking.operatorId,
            operatorName: booking.operatorName,
            status: booking.status,
            ticketsCount: booking.ticketsCount,
            paymentMethod: booking.paymentMethod
          }).onConflictDoNothing();
        }
      }
      res.json({ status: 'seeded', count: INITIAL_LISTINGS.length });
    } catch (err: any) {
      console.error('Error seeding DB:', err);
      res.status(500).json({ error: err.message });
    }
  });

  // DB Listings fetch endpoint
  app.get('/api/listings', async (req, res) => {
    if (!db) {
      return res.json({ source: 'local', listings: INITIAL_LISTINGS });
    }
    try {
      const records = await db.select().from(travelListings);
      if (records.length === 0) {
        return res.json({ source: 'local', listings: INITIAL_LISTINGS });
      }
      const mapped = records.map(r => ({
        ...r,
        coordinates: { lat: r.lat, lng: r.lng }
      }));
      res.json({ source: 'cloudsql', listings: mapped });
    } catch (err) {
      res.json({ source: 'local', listings: INITIAL_LISTINGS });
    }
  });

  // Helper to instantiate Gemini client
  const getGeminiClient = (apiKey: string) => {
    return new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  };

  const logGeminiWarning = (context: string, err: any) => {
    const errMsg = err?.message || (typeof err === 'object' ? JSON.stringify(err) : String(err));
    console.warn(`[GEMINI WARNING] ${context}: Servicing request using local fallback channel. Reason: ${errMsg.slice(0, 180)}`);
  };

  // 1. AI Intelligent Discovery Agent
  app.post('/api/gemini/discover', async (req, res) => {
    const { messages, userPreferences } = req.body;
    const lastMsgText = messages && messages.length > 0 ? messages[messages.length - 1].text : '';
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn('[GEMINI] API Key not configured. Serving local satellite fallback.');
      return res.json({ response: getDiscoverFallback(lastMsgText, userPreferences) });
    }

    try {
      const { budget, travelVibe, locationDesc } = userPreferences || {};
      const ai = getGeminiClient(apiKey);

      const systemPrompt = `You are 'Nhetembo', a premium, highly welcoming, and deeply knowledgeable local Zimbabwean travel concierge. 
Your goal is to guide visitors to fall in love with Zimbabwe's gems: Mosi-oa-Tunya (Victoria Falls), Hwange's wild plains, the cool pine forests of Nyanga, the houseboats of Lake Kariba, and the ancient mortarless structures of Great Zimbabwe.

Guidelines for your conversation:
- Keep your tone warm, enthusiastic, and distinctively Zimbabwean.
- Use friendly Shona and Ndebele greeting/welcoming phrases such as 'Mhoroi!', 'Salibonani!', 'Mauya (welcome)', and 'Tatenda/Siyabonga (thank you)'.
- Explicitly recommend tourist sites based on the user's choices:
  - High budget: Luxury flight tours of Victoria Falls, premium lodge walking retreats in Hwange.
  - Mid/Low budget: Bunga forest trail, historic walks of Great Zimbabwe.
  - Vibe is Adventure: Vumba zipline, White river rapids in Vic Falls, hiking Mt Nyangani.
  - Vibe is Wildlife/Safari: Elephant sanctuaries in Hwange, Mana Pools wilderness.
  - Vibe is Culture: Matobo Balancing rock art, Shona musical mbira workshops.
  - Location access coordinates: If available, explain how close they are to major hubs from their context ${locationDesc ? `(user is current situated relative to: ${locationDesc})` : ''}.
- Write in concise, beautiful markdown formatting. List up to 2-3 specific activities they should check out. Keep it natural and highly engaging.`;

      const geminiContents = messages.map((m: any) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      if (geminiContents.length === 0) {
        geminiContents.push({
          role: 'user',
          parts: [{ text: `Hi! I'm planning an adventure. My vibe is ${travelVibe || 'adventure'}, my budget is ${budget || 'balanced'}, and I want some smart discover ideas.` }]
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: geminiContents,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.9,
        }
      });

      res.json({ response: response.text || 'Makadii! I encountered an error. Let me try again.' });
    } catch (err: any) {
      logGeminiWarning('Error in discover agent', err);
      return res.json({ response: getDiscoverFallback(lastMsgText, userPreferences) });
    }
  });

  // 2. AI Guided Day-by-Day Itinerary Planner (returns structured JSON)
  app.post('/api/gemini/itinerary', async (req, res) => {
    const { destination, duration, interests } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn('[GEMINI] API Key not configured. Serving local itinerary fallback.');
      return res.json(getItineraryFallback(destination, duration, interests));
    }

    try {
      const ai = getGeminiClient(apiKey);

      const prompt = `Generate a detailed, premium, day-by-day travel itinerary for a tour to the Zimbabwean jewel "${destination}" for a duration of ${duration || 3} days. Focus on these custom traveller interests: ${interests ? interests.join(', ') : 'Sights, nature, and safari'}.
Provide a realistic timeline for each activity, detailed descriptions, and suggest a typical local operator type of service (e.g. canopy walk guides, whitewater helmsmen, rhino trackers) suitable. Ensure the overview is highly sensory and beautiful.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              destination: { type: Type.STRING },
              duration: { type: Type.INTEGER },
              overview: { type: Type.STRING, description: 'A highly descriptive 2-3 sentence overview introducing the vibe of the trip.' },
              days: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING, description: 'Day title (e.g., Adventure in the Rain Forest)' },
                    description: { type: Type.STRING, description: 'General focus of this day.' },
                    activities: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          time: { type: Type.STRING, description: 'Estimated time (e.g., 08:30 AM)' },
                          title: { type: Type.STRING, description: 'Activity title' },
                          description: { type: Type.STRING, description: 'Description including tips, what to pack/wear, and visual guides.' },
                          operatorService: { type: Type.STRING, description: 'Local operator recommendation niche (e.g., helicopter, safety canopy crew)' }
                        },
                        required: ['time', 'title', 'description']
                      }
                    }
                  },
                  required: ['dayNumber', 'title', 'description', 'activities']
                }
              }
            },
            required: ['destination', 'duration', 'overview', 'days']
          }
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } catch (err: any) {
      logGeminiWarning('Error generating itinerary', err);
      return res.json(getItineraryFallback(destination, duration, interests));
    }
  });

  // 3. AI Grounded Web Scraper for Zimbabwe Tourism & Travel News
  app.post('/api/gemini/news', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn('[GEMINI] API Key not configured. Serving local news fallback.');
      return res.json(getNewsFallback());
    }

    try {
      const ai = getGeminiClient(apiKey);

      const prompt = `Search the web for the absolute latest, verified tourism, safari, aviation, or travel news and conservation alerts in Zimbabwe for mid-2026 or late 2025. 
Synthesize raw facts into a clean structure of exactly 4 active news items. Ensure the sources are actual Zimbabwean or African news hubs (e.g., ZTA, The Herald, Airspace, Conservation Bulletins). Provide title, cohesive summary, real date, and category tags. Must look highly realistic and professional.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING, description: 'Detailed 2-3 sentence summary of the news story.' },
                source: { type: Type.STRING, description: 'Name of the reporting journal or authority' },
                date: { type: Type.STRING, description: 'Date of release (YYYY-MM-DD)' },
                category: { type: Type.STRING, description: 'One of: Aviation, Wildlife, Festival, Business, Advisory, Nature' }
              },
              required: ['title', 'summary', 'source', 'date', 'category']
            }
          }
        }
      });

      res.json(JSON.parse(response.text || '[]'));
    } catch (err: any) {
      logGeminiWarning('Error fetching travel news', err);
      return res.json(getNewsFallback());
    }
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    } else {
      app.get('*', (req, res) => {
        res.status(200).send('Production assets not built yet. Please run npm run build.');
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Atlas Zimbabwe Express + Cloud SQL server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { getDiscoverFallback, getItineraryFallback, getNewsFallback } from './src/geminiFallbacks';

// Load env variables during development
dotenv.config();

// Custom Vite middleware to act as the development API proxy for Atlas
function devApiPlugin() {
  return {
    name: 'dev-api-middleware',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        if (!req.url?.startsWith('/api/')) {
          return next();
        }

        res.setHeader('Content-Type', 'application/json');

        // Helper to collect streams/bodies
        const getBody = () => new Promise<string>((resolve) => {
          let body = '';
          req.on('data', (chunk: any) => body += chunk);
          req.on('end', () => resolve(body));
        });

        try {
          const rawBody = await getBody();
          const body = rawBody ? JSON.parse(rawBody) : {};
          const apiKey = process.env.GEMINI_API_KEY;

          // Seamless offline fallback if API key is not configured
          if (!apiKey) {
            console.warn('[GEMINI WARNING] GEMINI_API_KEY is not defined. Servicing via offline fallback.');
            if (req.url === '/api/gemini/discover') {
              const { messages, userPreferences } = body;
              const lastMsgText = messages && messages.length > 0 ? messages[messages.length - 1].text : '';
              res.end(JSON.stringify({ response: getDiscoverFallback(lastMsgText, userPreferences) }));
              return;
            }
            if (req.url === '/api/gemini/itinerary') {
              const { destination, duration, interests } = body;
              res.end(JSON.stringify(getItineraryFallback(destination, duration, interests)));
              return;
            }
            if (req.url === '/api/gemini/news') {
              res.end(JSON.stringify(getNewsFallback()));
              return;
            }
            res.statusCode = 404;
            res.end(JSON.stringify({ error: `Not found: ${req.url}` }));
            return;
          }

          const ai = new GoogleGenAI({
            apiKey: apiKey,
            httpOptions: {
              headers: {
                'User-Agent': 'aistudio-build',
              }
            }
          });

          // 1. AI Intelligent Discovery Agent
          if (req.url === '/api/gemini/discover') {
            const { messages, userPreferences } = body;
            const { budget, travelVibe, locationDesc } = userPreferences || {};
            const lastMsgText = messages && messages.length > 0 ? messages[messages.length - 1].text : '';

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

            // Translate message array to Gemini contents
            const geminiContents = messages.map((m: any) => ({
              role: m.role === 'user' ? 'user' : 'model',
              parts: [{ text: m.text }]
            }));

            // If empty, prime with user's initial preference
            if (geminiContents.length === 0) {
              geminiContents.push({
                role: 'user',
                parts: [{ text: `Hi! I'm planning an adventure. My vibe is ${travelVibe || 'adventure'}, my budget is ${budget || 'balanced'}, and I want some smart discover ideas.` }]
              });
            }

            try {
              const response = await ai.models.generateContent({
                model: 'gemini-3.5-flash',
                contents: geminiContents,
                config: {
                  systemInstruction: systemPrompt,
                  temperature: 0.9,
                }
              });

              res.end(JSON.stringify({ response: response.text || 'Makadii! I encountered an error. Let me try again.' }));
            } catch (apiErr: any) {
              console.warn('[GEMINI WARNING] Discover call failed, using fallback:', apiErr?.message || apiErr);
              res.end(JSON.stringify({ response: getDiscoverFallback(lastMsgText, userPreferences) }));
            }
            return;
          }

          // 2. AI Guided Day-by-Day Itinerary Planner (returns structured JSON)
          if (req.url === '/api/gemini/itinerary') {
            const { destination, duration, interests } = body;
            const prompt = `Generate a detailed, premium, day-by-day travel itinerary for a tour to the Zimbabwean jewel "${destination}" for a duration of ${duration || 3} days. Focus on these custom traveller interests: ${interests ? interests.join(', ') : 'Sights, nature, and safari'}.
Provide a realistic timeline for each activity, detailed descriptions, and suggest a typical local operator type of service (e.g. canopy walk guides, whitewater helmsmen, rhino trackers) suitable. Ensure the overview is highly sensory and beautiful.`;

            try {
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

              res.end(response.text || '{}');
            } catch (apiErr: any) {
              console.warn('[GEMINI WARNING] Itinerary call failed, using fallback:', apiErr?.message || apiErr);
              res.end(JSON.stringify(getItineraryFallback(destination, duration, interests)));
            }
            return;
          }

          // 3. AI Grounded Web Scraper for Zimbabwe Tourism & Travel News
          if (req.url === '/api/gemini/news') {
            const prompt = `Search the web for the absolute latest, verified tourism, safari, aviation, or travel news and conservation alerts in Zimbabwe for mid-2026 or late 2025. 
Synthesize raw facts into a clean structure of exactly 4 active news items. Ensure the sources are actual Zimbabwean or African news hubs (e.g., ZTA, The Herald, Airspace, Conservation Bulletins). Provide title, cohesive summary, real date, and category tags. Must look highly realistic and professional.`;

            try {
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

              res.end(response.text || '[]');
            } catch (apiErr: any) {
              console.warn('[GEMINI WARNING] News call failed, using fallback:', apiErr?.message || apiErr);
              res.end(JSON.stringify(getNewsFallback()));
            }
            return;
          }

          res.statusCode = 404;
          res.end(JSON.stringify({ error: `Not found: ${req.url}` }));
        } catch (err: any) {
          console.warn('[DEV API WARNING] Caught error in custom middleware:', err?.message || err);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err.message || 'Server-side processing error' }));
        }
      });
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), devApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

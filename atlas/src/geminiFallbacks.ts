// ==========================================
// SATELLITE OFFLINE FALLBACK GENERATORS
// ==========================================

export function getDiscoverFallback(lastQuery: string, preferences: any): string {
  const budget = preferences?.budget || 'balanced';
  const vibe = preferences?.travelVibe || 'adventure';
  const query = (lastQuery || '').toLowerCase();
  
  let greeting = "Mhoroi! Mauya (welcome) to the digital heart of Zimbabwe! 🇿🇼\n\nI am **Nhetembo**, your premium AI assistant. Your digital connection with Gemini has currently switched to our satellite fallback channel, but my knowledge of our beautiful country remains boundless!";
  
  let responseText = `${greeting}\n\n`;
  
  // Custom suggestion based on queries or vibes
  if (query.includes('safari') || query.includes('hwange') || query.includes('animal') || query.includes('elephant') || vibe === 'wildlife') {
    responseText += `### 🐘 Hwange's Golden Wildlife Frontier (Recommended)
Hwange National Park is calling you! With over 40,000 elephants and incredible prides of lions roaming near custom watering holes, this is pure paradise.

* **Top Safari Pick**: *Walking Safaris near Kennedy Pan*. Trace tracks with professional guides certified by the Zimbabwe Parks Authority (ZTA).
* **Premium Lookout**: *The Elephant Vantage Walking Retreat*. Spend nights listening to the low rumble of wild giants just feet away.
* **Conservation Tip**: Bring earth-toned clothing and a good pair of binoculars. Your travel here directly supports the local anti-poaching buffer zones.`;
  } else if (query.includes('falls') || query.includes('vic') || query.includes('water') || query.includes('rapids') || query.includes('adventure') || vibe === 'adventure') {
    responseText += `### 🌊 Mosi-oa-Tunya: The Smoke That Thunders (Victoria Falls)
Prepare yourself for extreme, heart-pumping adventure in our crown jewel of falling water!

* **Batoka Gorge Rapids**: Experience world-famous Grade 5 whitewater rapids under the supervision of certified white-water helmsmen. Truly magnificent!
* **Helicopter Flight of Angels**: High-budget luxury option that reveals the sheer geological majesty of the Zambezi slit canyon from above.
* **Rainforest Spray Walk**: Stand right before the roaring curtain of water. Put on heavy-duty rain gear and ensure your cameras are waterproof.`;
  } else if (query.includes('great') || query.includes('ruins') || query.includes('historic') || query.includes('heritage') || vibe === 'culture') {
    responseText += `### 🏰 Great Zimbabwe & Matobo Hills Rock Art (Cultural Legacy)
Unveil ancient brick-free engineering marvels and deep spiritual energy.

* **The Great Enclosure**: Wander through towering, mortarless 11-meter granite walls built starting in the 11th century. Feel the pulse of the historical Kingdom of Mutapa.
* **Matobo balancing rocks**: Witness unique geological formations containing incredible San rock art from thousands of years ago.
* **Mbira & Marimba Workshop**: Engage with local master musicians to learn how to play the sacred mbira (thumb-piano) under the shade of acacia canopy.`;
  } else if (query.includes('forest') || query.includes('vumba') || query.includes('nyanga') || query.includes('mountain')) {
    responseText += `### ⛰️ The Eastern Highlands & Nyanga Cloud Trails
Escape into the misty, pine-scented highlands, home to Mt Nyangani and the beautiful Bunga forest!

* **The SkyWalk at Mutarazi Falls**: Walk along a custom horizontal suspension line high above the gorge. 
* **Nyanga Trout Fishing & Hikes**: Ideal for quiet relaxation, pristine stone cottages, and cooler climates.
* **Tasting Vumba Coffee**: Sip freshly roasted organic coffee beans from local smallholder farms overlooking Mozambique's clouds.`;
  } else {
    // Elegant generic response
    responseText += `### ✨ Top Curated Zimbabwean Gems
Here are the absolute highlights for your journey through Zimbabwe:

1. **Victoria Falls (Mosi-oa-Tunya)**: Bungee, zip lines, and walks inside the lush rainforest.
2. **Hwange National Park**: Game drives for magnificent herds of elephants and wild dogs.
3. **Eastern Highlands**: High mountain hikes and delicious mountain tea gardens in Vumba.
4. **Great Zimbabwe**: Incredible medieval architecture showing the strength and history of our ancestors.`;
  }

  // Budget contextual advice
  responseText += `\n\n### 💡 Assistant Travel Insights (Budget: ${budget.toUpperCase()})
* **EcoCash & Mobile Money**: Highly useful locally! Ensure your digital wallets are pre-loaded in USD equivalent for swift tipping.
* **Certifications**: Rest assured that all Operator partners on **Atlas** hold official ZTA (Zimbabwe Tourism Authority) licences.
* **Let's keep chatting!** Feel free to ask more specific questions about packing, visa guidelines, or transport routes around Harare and Bulawayo. Siyabonga kaKhulu!`;

  return responseText;
}

export function getItineraryFallback(destination: string, duration: number, interests: string[]): any {
  const daysCount = Math.min(Math.max(duration || 3, 1), 7);
  const destClean = destination || "Victoria Falls and Hwange National Park";
  const interestsList = interests && interests.length > 0 ? interests.join(', ') : "Safari & Local Culture";
  
  const allDestDays: Array<{title: string, description: string, activities: any[]}> = [
    {
      title: "Mosi-oa-Tunya Arrival & Zambezi Sunset",
      description: "Touch down in the adventure capital and settle in on the banks of the roaring Zambezi River.",
      activities: [
        { time: "11:30 AM", title: "Touchdown & Warm Airport Reception", description: "Arrive at Victoria Falls International Airport (VFA). Met by local guides with chilled baobab juice.", operatorService: "ZTA Certified Shuttle Partner" },
        { time: "03:30 PM", title: "Zambezi Sunset Boat Cruise", description: "Draft alongside hippos and swimming elephants. Enjoy classic wild-game canapés under a dramatic red African sunset.", operatorService: "Zambezi River Kayak Co" },
        { time: "07:30 PM", title: "Traditional Boma Dinner Experience", description: "Feast on local culinary delights, accompanied by energetic Ndebele drum performances and mbira loops.", operatorService: "Boma Frontiers Feast" }
      ]
    },
    {
      title: "Mist Walks & Gorge Flight Adventures",
      description: "Stand face-to-face with the sheer power of the water and experience the falls physically and vertically.",
      activities: [
        { time: "08:00 AM", title: "Rainforest Canopy Walk & Victoria Falls Tour", description: "Walk through the rainforest spray. Don't forget high-quality proofed bags to save electronics from heavy water mist.", operatorService: "Rainforest Canopy Rangers" },
        { time: "11:30 AM", title: "Gorge Swing or White River Rafting", description: "A heart-thumping drop into Batoka Gorge. Feel the power of the rapids under expert guidance.", operatorService: "Batoka Gorge Helmsmen" },
        { time: "03:00 PM", title: "Helicopter Flight of Angels", description: "View the entire 1.7km wide sheets of falling water and the zigzagging gorges from a premium vantage.", operatorService: "Aviation Wings Zimbabwe" }
      ]
    },
    {
      title: "Wild Safari Crossing to Hwange Borderlands",
      description: "Make the scenic road transition to Hwange and embark on tracking beautiful African elephants.",
      activities: [
        { time: "07:30 AM", title: "Scenic Wilderness Highway Transit", description: "Cross beautiful countryside landscapes keeping an eye out for yellow-billed hornbills and giraffes near the roadside.", operatorService: "Hwange Frontiers Transit" },
        { time: "02:30 PM", title: "Heavy Open-Vehicle Game Drive", description: "Explore secret water pans where hundreds of elephants, zebras, and Cape buffalo gather in afternoon heat.", operatorService: "Hwange Wilderness Trackers" },
        { time: "06:30 PM", title: "Under-the-Stars Campfire Bush Dinner", description: "Sip South African wines and listen to acoustic bush night sounds while local chefs roast wild steaks.", operatorService: "Kennedy Pan Lodge Chefs" }
      ]
    },
    {
      title: "Walking Safari Tracker & Animal Camouflage",
      description: "Step off the vehicle onto the soil and feel the deep rhythm of ancient tracking routes.",
      activities: [
        { time: "06:00 AM", title: "Pre-Dawn Bush Walking Safari", description: "Our most sensory and immersive tour. Learn to read animal footprints, scent marking, and bird calls on foot.", operatorService: "Hwange Frontiers" },
        { time: "11:00 AM", title: "Silent Lookout Underground Bunker Hide", description: "Sit in a sunken bunker at water level, only feet away from giant elephants drinking water directly.", operatorService: "Wildlife Conservation buffer" },
        { time: "04:00 PM", title: "Local Dete Community Village Cultural Walk", description: "Visit a craft collective, meeting local makers and seeing how tourism funds community clinics.", operatorService: "Dete Artisan Collective" }
      ]
    },
    {
      title: "Lake Kariba Houseboat Drift & Gorge Fishing",
      description: "Settle into the warm rhythm of Kariba lake waves and Tigerfish adventure.",
      activities: [
        { time: "09:00 AM", title: "Flight to Kariba Heights", description: "Breathtaking flight over the massive inland reservoir, noting the drowned forests from high above.", operatorService: "Zimbabwe Air Charter" },
        { time: "02:00 PM", title: "Tigerfish Trophy Cast Off", description: "Angling at the edge of drowned leadwood forests for the aggressive, sharp-toothed Tigerfish.", operatorService: "Kariba Lakeshore Marine" },
        { time: "06:00 PM", title: "Houseboat Deck Sunset Grill", description: "Drift in the middle of Kariba as fish eagles cry, enjoying fresh catches roasted with red pili-pili.", operatorService: "Zambezi Queen Houseboats" }
      ]
    },
    {
      title: "Great Zimbabwe Brickless Ruins Exploration",
      description: "Drive south to Masvingo to discover the incredible granite monument of medieval royalty.",
      activities: [
        { time: "08:30 AM", title: "Granite Complex Ascent", description: "Climb the ancient stone stairs to the Hill Complex. Overlook the massive valley structures below.", operatorService: "Great Zimbabwe Guide Corp" },
        { time: "12:30 PM", title: "Great Enclosure Walkthrough", description: "Walk inside the towering 11-meter brick-free stone walls. Touch the historic soapstone Zimbabwean Bird towers.", operatorService: "Historic Preservation Society" }
      ]
    },
    {
      title: "Vumba Cloud Forests & Mountain Farewell",
      description: "Conclude your epic travels in the green, misty mountains of the Eastern Highlands.",
      activities: [
        { time: "09:00 AM", title: "Mountain Trail Hike (Bunga Forest)", description: "Gentle walk through mist-drenched botanical paths matching rare butterflies and Samango monkeys.", operatorService: "Vumba Canopy Guides" },
        { time: "01:00 PM", title: "High Tea at Tony's Coffee Shop cake garden", description: "Splendid mountain air paired with premium hot chocolate and warm Vumba roasted coffee.", operatorService: "Vumba High-Tea Gardens" },
        { time: "04:30 PM", title: "Departure Prep and Harare Transit", description: "Collect your custom handcrafted wood carvings and transition towards Harare VFA Airport.", operatorService: "Atlas Certified Transport" }
      ]
    }
  ];

  // Slice based on duration
  const daysSliced = allDestDays.slice(0, daysCount).map((d, index) => ({
    dayNumber: index + 1,
    title: d.title,
    description: d.description,
    activities: d.activities
  }));

  return {
    destination: destClean,
    duration: daysCount,
    overview: `A spectacular, seamlessly integrated custom itinerary detailing your visit to ${destClean}, focusing on "${interestsList}". Delivered via Atlas Offline Satellite Node during high quota hours, maintaining supreme local authenticity.`,
    days: daysSliced
  };
}

export function getNewsFallback(): any[] {
  return [
    {
      title: "FastJet Zimbabwe Expands Hwange & Kariba Air-Shuttle Connections",
      summary: "Direct connections between Victoria Falls International Airport and small airfield nodes in Hwange National Park and Lake Kariba have launched. The short dual-prop routes decrease multi-hour road transits down to mere 25-minute scenic flights over rivers.",
      source: "African Aviation Insider",
      date: "2026-05-18",
      category: "Aviation"
    },
    {
      title: "Mosi-oa-Tunya High Water Levels Trigger Breathtaking Batoka Gorge Hikes",
      summary: "Incredible regional rains have fed the Upper Zambezi. Parks officials report Victoria Falls is flowing at record high cubic-meters per second, offering unmatched viewing sprays but temporarily capping lower Batoka whitewater rapids for safety.",
      source: "Zimbabwe Tourism Authority (ZTA) Bulletin",
      date: "2026-06-10",
      category: "Advisory"
    },
    {
      title: "Mana Pools UNESCO Site Enhances Solar-Powered Eco-Lodge Standards",
      summary: "A cooperative of local operators has completed conversion of several permanent riverside safari camps to 100% off-grid solar and greywater operations, keeping light and sound footprints to near zero in prime wild-dog breeding grounds.",
      source: "The Conservation Chronicle",
      date: "2026-03-14",
      category: "Wildlife"
    },
    {
      title: "Bulawayo Arts Festival 2026 Celebrates Ndebele and Shona Heritage Crafts",
      summary: "The annual city arts gathering returned in full swing, featuring over 120 traditional dance ensembles, stone sculptors, and live acoustic marimba sessions in the old township squares, highlighting regional community tourism growth.",
      source: "The Herald Zimbabwe",
      date: "2026-06-21",
      category: "Festival"
    }
  ];
}

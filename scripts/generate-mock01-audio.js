const fs = require('fs');
const path = require('path');
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

const AUDIO_DIR = path.join(__dirname, '..', 'public', 'audio');

if (!fs.existsSync(AUDIO_DIR)) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
}

function createSilenceFramesMp3(durationMs) {
  const frameSize = 288;
  const frameCount = Math.max(1, Math.round(durationMs / 24));
  const frame = Buffer.alloc(frameSize, 0);
  frame[0] = 0xff;
  frame[1] = 0xf3;
  frame[2] = 0xa4;
  frame[3] = 0xc4;
  return Buffer.concat(Array.from({ length: frameCount }, () => frame));
}

function cleanText(text) {
  return text
    .replace(/&/g, ' and ')
    .replace(/</g, '')
    .replace(/>/g, '')
    .replace(/£(\d[\d,]*)/g, '$1 pounds')
    .replace(/\bDr\.\s*/g, 'Doctor ')
    .replace(/\bSPSS\b/g, 'S P S S')
    .replace(/\bANOVA\b/g, 'A N O V A')
    .replace(/\bGPS\b/g, 'G P S')
    .replace(/\bUNESCO\b/g, 'You-nesco')
    .replace(/—/g, ', ')
    .replace(/-/g, ' ');
}

async function synthesizeTurn(voice, text, rate = '-2%') {
  for (let attempt = 1; attempt <= 5; attempt++) {
    let tts = null;
    try {
      tts = new MsEdgeTTS();
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(cleanText(text), { rate, pitch: '+0Hz' });
      const chunks = [];

      await new Promise((resolve, reject) => {
        let done = false;
        const timer = setTimeout(() => {
          if (!done) {
            done = true;
            try { tts.close(); } catch {}
            reject(new Error('Timeout after 12s'));
          }
        }, 12000);

        audioStream.on('data', (d) => chunks.push(Buffer.from(d)));
        audioStream.on('end', () => {
          if (!done) {
            done = true;
            clearTimeout(timer);
            try { tts.close(); } catch {}
            resolve();
          }
        });
        audioStream.on('close', () => {
          if (!done) {
            done = true;
            clearTimeout(timer);
            resolve();
          }
        });
        audioStream.on('error', (e) => {
          if (!done) {
            done = true;
            clearTimeout(timer);
            try { tts.close(); } catch {}
            reject(e);
          }
        });
      });

      return Buffer.concat(chunks);
    } catch (err) {
      console.warn(`  [TTS Retry ${attempt}/5] ${voice}: ${err.message}`);
      try { if (tts) tts.close(); } catch {}
      if (attempt === 5) throw err;
      await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
}

// Section 1 Script Turns
const SECTION_1_TURNS = [
  { voice: 'en-GB-LibbyNeural', text: 'IELTS Listening, Part 1. You will hear a conversation between a sports centre receptionist and a new customer enquiring about facility membership and fitness services. First, you have some time to look at questions 1 to 10.', pauseMs: 2500 },
  { voice: 'en-GB-SoniaNeural', text: 'Good morning, Highfield Community Sports and Aquatic Centre. My name is Clara. How can I assist you today?', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'Good morning, Clara. I recently moved into the neighborhood and I would like to register for a health and fitness membership.', pauseMs: 450 },
  { voice: 'en-GB-SoniaNeural', text: 'Welcome to Highfield! I can set up your member account right now. May I take your full name, please?', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'Yes, it is Daniel Greening. That is spelled G-R-E-E-N-I-N-G.', pauseMs: 500 },
  { voice: 'en-GB-SoniaNeural', text: 'Thank you, Mr. Greening. We offer three primary membership tiers: Silver, Gold, and Platinum. Which category are you looking for?', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'I want full access to both the gymnasium and the heated 50-metre swimming pool, including weekend access.', pauseMs: 450 },
  { voice: 'en-GB-SoniaNeural', text: 'In that case, our Gold tier is the ideal choice. It covers both gym conditioning suites and unrestricted pool entry.', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'Perfect, let us go with the Gold package. How early does the morning lap swimming begin on weekdays? I need to swim before heading to the office.', pauseMs: 450 },
  { voice: 'en-GB-SoniaNeural', text: 'Our morning peak swimming session opens promptly at 6:30 am from Monday to Friday, and at 7:30 am on Saturdays.', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: '6:30 am suits my schedule very well. Now, what about secure storage for work clothing and laptops?', pauseMs: 450 },
  { voice: 'en-GB-SoniaNeural', text: 'Every member is assigned an electronic locker on Level 1. Instead of carrying padlocks or coins, you simply enter your four-digit security PIN on the keypad.', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'That is very convenient. Does the Gold membership include an introductory session with a personal trainer? I want guidance on proper weightlifting techniques.', pauseMs: 450 },
  { voice: 'en-GB-SoniaNeural', text: 'Yes, all new members receive a complimentary one-hour consultation with one of our certified trainers. Let me check the schedule for this week. Coach Marcus has an available slot.', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'Coach Marcus sounds great. What days is he available?', pauseMs: 450 },
  { voice: 'en-GB-SoniaNeural', text: 'He has an opening this Thursday afternoon at 4:00 pm, or Friday morning at 10:00 am.', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'Let us confirm Thursday afternoon at 4:00 pm.', pauseMs: 450 },
  { voice: 'en-GB-SoniaNeural', text: 'Reserved for Thursday. Next, for health and safety compliance, do you have any pre-existing medical conditions or allergies we should note on your record?', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'Nothing severe, though I do have mild exercise-induced asthma, so I carry an inhaler in my sports bag.', pauseMs: 450 },
  { voice: 'en-GB-SoniaNeural', text: 'Thank you for letting us know; I have recorded asthma on your medical notes. Could you also provide an emergency contact name and phone number?', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'Yes, my brother Julian Greening.', pauseMs: 450 },
  { voice: 'en-GB-SoniaNeural', text: 'Julian Greening, your brother. And what is his telephone number?', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'His mobile number is 0 7 9 3 1, 5 5 8 2 0 4.', pauseMs: 500 },
  { voice: 'en-GB-SoniaNeural', text: 'Recorded: 0 7 9 3 1, 5 5 8 2 0 4. Lastly, are you employed by any local healthcare trust, council department, or accredited educational institution?', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'I work as a systems administrator at the regional polytechnic campus.', pauseMs: 450 },
  { voice: 'en-GB-SoniaNeural', text: 'Excellent! Our polytechnic agreement qualifies you for our corporate discount, which deducts 15% from the standard monthly dues.', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'That is fantastic news! Thank you very much, Clara.', pauseMs: 450 },
  { voice: 'en-GB-SoniaNeural', text: 'You are very welcome, Mr. Greening. We look forward to seeing you on Thursday.', pauseMs: 600 },
  { voice: 'en-GB-LibbyNeural', text: 'That is the end of Part 1. You now have half a minute to check your answers.', pauseMs: 2000 },
];

// Section 2 Script Turns
const SECTION_2_TURNS = [
  { voice: 'en-GB-LibbyNeural', text: 'IELTS Listening, Part 2. You will hear the head curator of the Redcliffe Maritime Museum giving an audio orientation tour of the lighthouse grounds and heritage exhibits. First, you have some time to look at questions 11 to 20.', pauseMs: 2500 },
  { voice: 'en-AU-NatashaNeural', text: 'Welcome, ladies and gentlemen, to the historic Redcliffe Peninsula Maritime Museum and Coastal Lighthouse. My name is Fiona Vance, and I am delighted to guide you through one of our coast\'s most storied historical landmarks.', pauseMs: 500 },
  { voice: 'en-AU-NatashaNeural', text: 'Standing tall against the southern ocean swells, Redcliffe Lighthouse was first commissioned in 1864. While popular legend suggests it was erected to guide whale-hunting fleets, archival records confirm its true historical mission: to protect commercial cargo vessels from colliding with the treacherous, submerged granite reefs lurking just two miles offshore. Before its illumination, dozens of timber merchant ships were wrecked on these shallow rocks during sudden sea mists.', pauseMs: 600 },
  { voice: 'en-AU-NatashaNeural', text: 'For its first sixty years, the lighthouse relied on whale oil lamps and later pressurized paraffin burners, which required continuous manual pumping through freezing night shifts. However, in 1924, a major modernization upgrade transformed the installation: engineers installed the peninsula\'s first dedicated diesel generator, converting the illumination system to powerful electric arc lamps. This quadrupled the beacon\'s visible range to twenty-two nautical miles.', pauseMs: 600 },
  { voice: 'en-AU-NatashaNeural', text: 'As you ascend the circular spiral staircase to Level 3 of the main tower, you will discover our most prized artifact: an original, first-order Fresnel lens constructed in Paris. What makes our lens unique is that it remains the largest original rotating multi-faceted glass optic surviving in the southern hemisphere, consisting of over eight hundred precision-cut concentric prisms.', pauseMs: 600 },
  { voice: 'en-AU-NatashaNeural', text: 'Back on the ground floor inside our newly refurbished West Pavilion, visitors can experience our interactive Maritime Navigation Simulator. Here, children and adults alike can take the wooden helm of a nineteenth-century three-masted sailing clipper, attempting to steer through forty-knot gale swells into the sheltered bay while avoiding shoals and shifting sandbars.', pauseMs: 600 },
  { voice: 'en-AU-NatashaNeural', text: 'Before we step outside to explore the grounds, please note an important scheduling announcement. Our scenic Coastal Lookout Deck, which provides panoramic views across the nesting cliffs, is normally accessible seven days a week. However, every Monday, the deck is temporarily cordoned off to the general public. This allows resident biologists to conduct critical migratory seabird population monitoring and nesting censuses without human disturbance. The deck reopens normally from Tuesday through Sunday.', pauseMs: 700 },
  { voice: 'en-AU-NatashaNeural', text: 'Now, please direct your attention to the map of the heritage grounds printed in your visitor brochure. We are currently standing at the Main Entrance Gate on the south perimeter.', pauseMs: 500 },
  { voice: 'en-AU-NatashaNeural', text: 'Immediately on your left, inside the charming whitewashed stone cottage, you will find Building A, the Keeper\'s Cottage Tea Room, where traditional afternoon teas and refreshments are served throughout the day.', pauseMs: 500 },
  { voice: 'en-AU-NatashaNeural', text: 'If you follow the cobblestone pathway northward toward the rugged rocky headland, the low rectangular brick building marked as Building B is the Restored Foghorn Compressor Station. Inside, you can examine the massive dual-piston compressed air whistles that once blasted warning signals through blinding sea fogs.', pauseMs: 500 },
  { voice: 'en-AU-NatashaNeural', text: 'Directly in front of you, dominating the center of the grounds at the foot of the spiral staircase, is Building C, the Observation Tower Entrance, where ticket holders can climb the ninety-two steps to the viewing gallery.', pauseMs: 500 },
  { voice: 'en-AU-NatashaNeural', text: 'Returning southward along the eastern boundary adjacent to the main visitor parking bays, Building D houses our Maritime Bookshop and Souvenir Centre, featuring rare historical ship charts, local oceanography volumes, and handcrafted nautical gifts.', pauseMs: 500 },
  { voice: 'en-AU-NatashaNeural', text: 'Finally, at the far northeastern corner overlooking the sheltered tidal slipway, Building E is our Historic Lifeboat Pavilion. It preserves the heroic wooden rescue boat that saved over one hundred and forty sailors between 1890 and 1935. Please enjoy your visit, and feel free to ask our volunteer docents any questions along your route!', pauseMs: 600 },
  { voice: 'en-GB-LibbyNeural', text: 'That is the end of Part 2. You now have half a minute to check your answers.', pauseMs: 2000 },
];

// Section 3 Script Turns
const SECTION_3_TURNS = [
  { voice: 'en-GB-LibbyNeural', text: 'IELTS Listening, Part 3. You will hear an academic tutorial between two environmental science undergraduate students, Liam and Chloe, and their marine biology supervisor, Dr. Henderson, discussing their research project on seagrass restoration. First, you have some time to look at questions 21 to 30.', pauseMs: 2500 },
  { voice: 'en-GB-ThomasNeural', text: 'Good morning, Liam, Chloe. Come in and take a seat. I have reviewed your preliminary research proposal for the coastal ecosystem restoration module. You have chosen to focus your field investigations on subtidal seagrass meadows in the estuary. Could you outline what motivated that choice?', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'Well, Dr. Henderson, when we began examining blue carbon dynamics, we were astounded to learn that coastal seagrass beds can sequester atmospheric carbon into marine sediment up to thirty times faster per hectare than mature terrestrial rainforests.', pauseMs: 450 },
  { voice: 'en-AU-NatashaNeural', text: 'Exactly. While coastal mangrove forests frequently dominate academic headlines, seagrass meadows provide irreplaceable carbon sinks and critical nurseries for juvenile marine species, yet they are declining globally at alarming rates.', pauseMs: 450 },
  { voice: 'en-GB-ThomasNeural', text: 'A very compelling rationale. Now, regarding your field methodology: you conducted a small-scale seed-bombing trial in the bay last month. How did that progress?', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'We encountered an unexpected challenge. We originally worried that elevated summer sea temperatures might rot the dormant seeds, or that shore crabs would consume the nutrient paste. However, the real obstacle was the powerful bottom undercurrents in the tidal channel.', pauseMs: 450 },
  { voice: 'en-AU-NatashaNeural', text: 'Yes, the surge swept right across our test quadrant and completely displaced the biodegradable burlap seed sacks, carrying them several hundred metres offshore before the root shoots could anchor into the substrate.', pauseMs: 450 },
  { voice: 'en-GB-ThomasNeural', text: 'That is an important finding in itself. What adjustment do you propose for your full-scale deployment?', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'We plan to anchor the planting mats using weighted clay pins and shift our primary restoration beds toward the leeward side of the sand spit, where currents drop below 0.3 metres per second.', pauseMs: 450 },
  { voice: 'en-GB-ThomasNeural', text: 'Sensible. Now, looking at your water quality sampling regime: you planned to record salinity, turbidity, and dissolved oxygen. I noticed you intended to take measurements once daily at midday. In an active tidal estuary, that approach will introduce severe sampling bias.', pauseMs: 400 },
  { voice: 'en-AU-NatashaNeural', text: 'What would you recommend instead, Dr. Henderson?', pauseMs: 350 },
  { voice: 'en-GB-ThomasNeural', text: 'You must calibrate your multiparameter sensors at two distinct depths—just below the surface and ten centimeters above the seabed—and record readings across both peak high tide and extreme low tide cycles. That captures the stratification caused by freshwater runoff entering the ocean.', pauseMs: 450 },
  { voice: 'en-GB-RyanNeural', text: 'That makes absolute sense; we will adapt our sampling schedule to follow the tide tables rather than fixed clock hours.', pauseMs: 450 },
  { voice: 'en-GB-ThomasNeural', text: 'Excellent. And how do you intend to map the overall canopy density and spatial coverage across the broader fifteen-hectare perimeter?', pauseMs: 400 },
  { voice: 'en-AU-NatashaNeural', text: 'Rather than relying on tedious manual 100-square transparent grid overlays or paying external commercial GIS firms, we partnered with the university robotics laboratory. We captured high-resolution drone multispectral imagery and developed a machine-learning pixel segmentation script in Python that classifies live seagrass density against barren sandbanks automatically.', pauseMs: 500 },
  { voice: 'en-GB-ThomasNeural', text: 'Commendable interdisciplinary collaboration! And finally, what do you see as the central actionable recommendation in your final policy document for the coastal fisheries authority?', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'We both strongly believe the single most urgent measure is establishing legally enforceable seasonal no-anchor zones over the shallow nursery shoals. Boat anchors and dragging chains tear up decades-old rhizome root mats in minutes, undoing years of natural colonization.', pauseMs: 450 },
  { voice: 'en-AU-NatashaNeural', text: 'Absolutely. Education campaigns help, but designating clearly marked anchor-free mooring buoys will protect the meadows immediately.', pauseMs: 450 },
  { voice: 'en-GB-ThomasNeural', text: 'A well-reasoned and pragmatic proposal. Now, let us finalize the individual division of labor for the remainder of the semester.', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'For the laboratory biochemical work, Chloe has extensive experience with spectrometry, so she will oversee the chlorophyll fluorescence and leaf tissue necrosis assays.', pauseMs: 450 },
  { voice: 'en-AU-NatashaNeural', text: 'That is right. Meanwhile, Liam is handling the quantitative data pipeline—he is writing the Python scripts for our two-way ANOVA variance tests and regression models.', pauseMs: 450 },
  { voice: 'en-GB-ThomasNeural', text: 'Good. And what about the administrative ethics paperwork and marine conservation licenses required by the Department of Fisheries?', pauseMs: 400 },
  { voice: 'en-GB-RyanNeural', text: 'Because the permitting application is so detailed and legally binding, we sat down together and drafted the entire submission as a joint effort. Both of us signed off on the safety and bio-security protocols.', pauseMs: 450 },
  { voice: 'en-AU-NatashaNeural', text: 'Regarding local stakeholder engagement, Liam volunteered to conduct the face-to-face qualitative interviews with commercial oyster growers and harbor pilots down at the pier.', pauseMs: 450 },
  { voice: 'en-GB-RyanNeural', text: 'And once all our findings are compiled, Chloe will lead the artistic design and layout of the visual diagrams and infographic charts for our symposium presentation poster.', pauseMs: 450 },
  { voice: 'en-GB-ThomasNeural', text: 'Splendid division of responsibilities. You have structured a rigorous project, and I look forward to reading your first draft next month.', pauseMs: 600 },
  { voice: 'en-GB-LibbyNeural', text: 'That is the end of Part 3. You now have half a minute to check your answers.', pauseMs: 2000 },
];

// Section 4 Script Turns
const SECTION_4_TURNS = [
  { voice: 'en-GB-LibbyNeural', text: 'IELTS Listening, Part 4. You will hear an engineering historian delivering a university guest lecture on the architectural and thermal principles of ancient Persian subterranean qanat systems. First, you have some time to look at questions 31 to 40.', pauseMs: 2500 },
  { voice: 'en-GB-RyanNeural', text: 'Good afternoon, students. Today we examine one of antiquity\'s most sophisticated water engineering triumphs: the Persian qanat system. Developed in the arid plateaus of ancient Persia roughly three millennia ago, this subterranean infrastructure enabled flourishing agrarian civilizations to thrive in regions where annual rainfall rarely exceeded one hundred and fifty millimeters.', pauseMs: 600 },
  { voice: 'en-GB-RyanNeural', text: 'To understand the genius of the qanat, we must first inspect its geological source. Traditional surface river diversions failed in arid environments due to fierce desert winds and scorching sun, which evaporated up to eighty percent of open water channels. Ancient Iranian hydrologists solved this conundrum by looking upward to the mountain slopes. There, deep beneath gravelly alluvial fans, lay abundant alluvial aquifers fed by seasonal snowmelt.', pauseMs: 600 },
  { voice: 'en-GB-RyanNeural', text: 'A master surveyor—known as a muqanni—would begin by excavating a vertical mother well deep into the water-bearing alluvial strata. Once this subterranean reservoir was verified, engineers excavated a horizontal underground tunnel extending for kilometers downhill toward agricultural settlements.', pauseMs: 600 },
  { voice: 'en-GB-RyanNeural', text: 'At intervals of twenty to thirty meters along the tunnel\'s path, workers sank vertical shafts connecting the subterranean channel directly to the desert surface. These shafts served two crucial functions: they provided vital ventilation for the underground diggers working in suffocating darkness, and they allowed hoisted buckets to remove excavated gravel and silt.', pauseMs: 600 },
  { voice: 'en-GB-RyanNeural', text: 'The gradient of the subterranean gallery required astonishing mathematical precision. If the slope was too flat, the water velocity would drop, causing silt deposition and choking the tunnel. Conversely, if the downward gradient was too steep, turbulent water flow would trigger destructive hydraulic erosion, collapsing the tunnel walls. The ancient builders maintained an extraordinarily gentle incline—frequently as subtle as one meter of fall per kilometer of length.', pauseMs: 600 },
  { voice: 'en-GB-RyanNeural', text: 'Where tunnels carved through stable sandstone or hardened conglomerate, no reinforcement was required. However, when excavating through fragile alluvial soil, the builders fortified the channel with oval-shaped baked clay rings joined together using a specialized water-resistant mortar made from slaked lime and ash.', pauseMs: 600 },
  { voice: 'en-GB-RyanNeural', text: 'The hydraulic ingenuity of the qanat extended beyond agricultural irrigation; it revolutionized desert domestic architecture. Beneath residential quarters, the flowing subterranean channels cooled the air. Architects erected vertical wind-catcher towers, or badgirs, on residential roofs. These towers channeled dry desert breezes downward over the cool subterranean water, creating natural evaporative cooling that lowered indoor living room temperatures by up to fifteen degrees Celsius without modern mechanical air conditioning.', pauseMs: 600 },
  { voice: 'en-GB-RyanNeural', text: 'Furthermore, deep subterranean storage chambers with thick conical domes, known as ab anbars, were constructed to capture winter mountain runoff. The subterranean draft kept the interior so intensely refrigerated that ice harvested in winter remained frozen throughout the blistering heat of mid-summer.', pauseMs: 600 },
  { voice: 'en-GB-RyanNeural', text: 'Water rights within the community were regulated with exceptional democratic rigor. Rather than allowing landowners nearest the outlet to monopolize the flow, water was distributed in discrete time allocations using a calibrated water clock—a floating metal bowl with a tiny aperture that took a precise number of minutes to sink into a water basin.', pauseMs: 600 },
  { voice: 'en-GB-RyanNeural', text: 'The continuous maintenance of these fragile underground networks was governed by an elected official, trusted by all farming families to coordinate annual dredging and structural repairs.', pauseMs: 600 },
  { voice: 'en-GB-RyanNeural', text: 'From an environmental perspective, the qanat represents an ecologically perfect infrastructure. Because water flows entirely under the force of natural gravitational potential, the system operates completely independent of external fossil fuel or electric pumps. Furthermore, because water can only be drawn at the rate nature replenishes the mountain aquifer, qanats never over-extract groundwater or permanently deplete the water table.', pauseMs: 600 },
  { voice: 'en-GB-RyanNeural', text: 'In our contemporary era of global freshwater stress and energy-intensive desalination, UNESCO has recognized the ancient Persian qanat as an enduring global model for sustainable, climate-resilient water management. Thank you for your attention.', pauseMs: 800 },
  { voice: 'en-GB-LibbyNeural', text: 'That is the end of Part 4. You now have half a minute to check your answers.', pauseMs: 2000 },
];

async function generateSectionAudio(sectionNumber, turns) {
  const filename = `bubt-tafe-official-mock-01-section${sectionNumber}.mp3`;
  const destPath = path.join(AUDIO_DIR, filename);

  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 1000000) {
    console.log(`\n>>> Section ${sectionNumber} Audio already exists and is valid (${(fs.statSync(destPath).size / (1024 * 1024)).toFixed(2)} MB). Skipping.`);
    return;
  }

  console.log(`\n>>> Generating Section ${sectionNumber} Audio -> ${filename}...`);
  const buffers = [];

  for (let i = 0; i < turns.length; i++) {
    const turn = turns[i];
    process.stdout.write(`  Turn ${i + 1}/${turns.length} (${turn.voice}): `);
    const buf = await synthesizeTurn(turn.voice, turn.text);
    buffers.push(buf);
    if (turn.pauseMs > 0) {
      buffers.push(createSilenceFramesMp3(turn.pauseMs));
    }
    console.log(`✓ (${buf.length} bytes)`);
  }

  const finalMp3 = Buffer.concat(buffers);
  fs.writeFileSync(destPath, finalMp3);
  console.log(`>>> [SUCCESS] Saved Section ${sectionNumber} MP3: ${destPath} (${(finalMp3.length / (1024 * 1024)).toFixed(2)} MB)`);
}

async function main() {
  console.log('================================================================');
  console.log('BUBT TAFE OFFICIAL MOCK TEST 01 - AUDIO GENERATION ENGINE');
  console.log('Generating authentic British & Australian neural audio files...');
  console.log('================================================================');

  await generateSectionAudio(1, SECTION_1_TURNS);
  await generateSectionAudio(2, SECTION_2_TURNS);
  await generateSectionAudio(3, SECTION_3_TURNS);
  await generateSectionAudio(4, SECTION_4_TURNS);

  console.log('\n================================================================');
  console.log('ALL 4 LISTENING SECTIONS COMPILED & SAVED TO public/audio/');
  console.log('================================================================');
}

main().catch((err) => {
  console.error('Fatal Audio Generation Error:', err);
  process.exit(1);
});

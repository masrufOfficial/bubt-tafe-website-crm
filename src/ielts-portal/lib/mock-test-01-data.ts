import { MockTest, QuestionItem, ReadingPassage, WritingTasks, SpeakingSections } from '@/ielts-portal/types';

// ==============================================================================
// 1. LISTENING SECTION QUESTIONS (40 Questions)
// ==============================================================================

export const MOCK_01_LISTENING_QUESTIONS: QuestionItem[] = [
  // --- Section 1: Community Sports & Aquatic Centre Registration (Questions 1-10) ---
  // ONE WORD AND/OR A NUMBER
  {
    id: 'm1_l1',
    questionNumber: 1,
    type: 'text_input',
    prompt: 'Member Surname: Mr. Daniel ________',
    correctAnswer: 'Greening',
  },
  {
    id: 'm1_l2',
    questionNumber: 2,
    type: 'text_input',
    prompt: 'Selected Membership Package: ________ Tier (Full Gym & Pool)',
    correctAnswer: 'Gold',
  },
  {
    id: 'm1_l3',
    questionNumber: 3,
    type: 'text_input',
    prompt: 'Morning Peak Swimming Session starts at: ________ AM',
    correctAnswer: '6:30',
  },
  {
    id: 'm1_l4',
    questionNumber: 4,
    type: 'text_input',
    prompt: 'Locker Assigned: Keypad ________ locker on Level 1',
    correctAnswer: 'electronic',
  },
  {
    id: 'm1_l5',
    questionNumber: 5,
    type: 'text_input',
    prompt: 'Introductory Fitness Trainer Name: Coach ________',
    correctAnswer: 'Marcus',
  },
  {
    id: 'm1_l6',
    questionNumber: 6,
    type: 'text_input',
    prompt: 'First Assessment Scheduled for: ________ afternoon',
    correctAnswer: 'Thursday',
  },
  {
    id: 'm1_l7',
    questionNumber: 7,
    type: 'text_input',
    prompt: 'Health Condition Declared on File: Mild exercise-induced ________',
    correctAnswer: 'asthma',
  },
  {
    id: 'm1_l8',
    questionNumber: 8,
    type: 'text_input',
    prompt: 'Emergency Contact Person: Applicant\'s ________ (Julian)',
    correctAnswer: 'brother',
  },
  {
    id: 'm1_l9',
    questionNumber: 9,
    type: 'text_input',
    prompt: 'Emergency Contact Mobile Number: 07931-________',
    correctAnswer: '558204',
  },
  {
    id: 'm1_l10',
    questionNumber: 10,
    type: 'text_input',
    prompt: 'Fee Concession Applied: Verified ________ partner discount (15% off)',
    correctAnswer: 'corporate',
  },

  // --- Section 2: Redcliffe Maritime Museum & Lighthouse Audio Tour (Questions 11-20) ---
  {
    id: 'm1_l11',
    questionNumber: 11,
    type: 'multiple_choice',
    prompt: 'Why was Redcliffe Lighthouse constructed along this coastline in 1864?',
    options: [
      'To guide commercial whaling vessels into the deep harbor',
      'To prevent cargo ships from colliding with submerged granite reefs',
      'To monitor unauthorized naval activity across the peninsula',
      'To replace an older wooden beacon destroyed in a storm',
    ],
    correctAnswer: 'To prevent cargo ships from colliding with submerged granite reefs',
  },
  {
    id: 'm1_l12',
    questionNumber: 12,
    type: 'multiple_choice',
    prompt: 'What major upgrade was introduced to the lighthouse tower in 1924?',
    options: [
      'Conversion to an automated electric generator system',
      'Installation of a pressurized kerosene burner',
      'Construction of an acoustic compressed-air foghorn',
      'A reinforced concrete outer protective wall',
    ],
    correctAnswer: 'Conversion to an automated electric generator system',
  },
  {
    id: 'm1_l13',
    questionNumber: 13,
    type: 'multiple_choice',
    prompt: 'According to the curator, what distinguishes the Fresnel lens preserved on Level 3?',
    options: [
      'It was handcrafted in Bristol by master glassmakers',
      'It was salvaged completely intact from an offshore shipwreck',
      'It is the largest original rotating lens surviving in the region',
      'It still rotates utilizing its original clockwork weights',
    ],
    correctAnswer: 'It is the largest original rotating lens surviving in the region',
  },
  {
    id: 'm1_l14',
    questionNumber: 14,
    type: 'multiple_choice',
    prompt: 'What experience does the museum\'s new Maritime Simulator offer visitors?',
    options: [
      'Navigating a nineteenth-century sailing schooner through gale-force seas',
      'Operating modern radar and satellite sonar tracking systems',
      'Decoding emergency Morse code radio transmissions from a stranded ship',
      'Simulating deep-sea diving repairs on an underwater cable',
    ],
    correctAnswer: 'Navigating a nineteenth-century sailing schooner through gale-force seas',
  },
  {
    id: 'm1_l15',
    questionNumber: 15,
    type: 'multiple_choice',
    prompt: 'Why is the outdoor Coastal Lookout Deck currently closed on Mondays?',
    options: [
      'Essential timber painting and maintenance works',
      'Active wildlife and migratory seabird conservation surveys',
      'Reserved private group bookings for university researchers',
      'Severe weather precautions and coastal erosion monitoring',
    ],
    correctAnswer: 'Active wildlife and migratory seabird conservation surveys',
  },
  {
    id: 'm1_l16',
    questionNumber: 16,
    type: 'multiple_choice',
    prompt: 'Plan of Redcliffe Maritime Grounds — Building A (near main entrance gate):',
    options: [
      'Keeper\'s Cottage Tea Room',
      'Restored Foghorn Compressor Station',
      'Observation Tower Entrance',
      'Maritime Bookshop & Souvenir Centre',
      'Historic Lifeboat Pavilion',
    ],
    correctAnswer: 'Keeper\'s Cottage Tea Room',
  },
  {
    id: 'm1_l17',
    questionNumber: 17,
    type: 'multiple_choice',
    prompt: 'Plan of Redcliffe Maritime Grounds — Building B (adjacent to rocky headland):',
    options: [
      'Keeper\'s Cottage Tea Room',
      'Restored Foghorn Compressor Station',
      'Observation Tower Entrance',
      'Maritime Bookshop & Souvenir Centre',
      'Historic Lifeboat Pavilion',
    ],
    correctAnswer: 'Restored Foghorn Compressor Station',
  },
  {
    id: 'm1_l18',
    questionNumber: 18,
    type: 'multiple_choice',
    prompt: 'Plan of Redcliffe Maritime Grounds — Building C (base of lighthouse spiral staircase):',
    options: [
      'Keeper\'s Cottage Tea Room',
      'Restored Foghorn Compressor Station',
      'Observation Tower Entrance',
      'Maritime Bookshop & Souvenir Centre',
      'Historic Lifeboat Pavilion',
    ],
    correctAnswer: 'Observation Tower Entrance',
  },
  {
    id: 'm1_l19',
    questionNumber: 19,
    type: 'multiple_choice',
    prompt: 'Plan of Redcliffe Maritime Grounds — Building D (beside central visitor car park):',
    options: [
      'Keeper\'s Cottage Tea Room',
      'Restored Foghorn Compressor Station',
      'Observation Tower Entrance',
      'Maritime Bookshop & Souvenir Centre',
      'Historic Lifeboat Pavilion',
    ],
    correctAnswer: 'Maritime Bookshop & Souvenir Centre',
  },
  {
    id: 'm1_l20',
    questionNumber: 20,
    type: 'multiple_choice',
    prompt: 'Plan of Redcliffe Maritime Grounds — Building E (overlooking sheltered slipway):',
    options: [
      'Keeper\'s Cottage Tea Room',
      'Restored Foghorn Compressor Station',
      'Observation Tower Entrance',
      'Maritime Bookshop & Souvenir Centre',
      'Historic Lifeboat Pavilion',
    ],
    correctAnswer: 'Historic Lifeboat Pavilion',
  },

  // --- Section 3: Seagrass Restoration Ecology Project (Questions 21-30) ---
  {
    id: 'm1_l21',
    questionNumber: 21,
    type: 'multiple_choice',
    prompt: 'Why did Liam and Chloe choose coastal seagrass meadows as their research subject?',
    options: [
      'Seagrass meadows can sequester blue carbon up to thirty times faster than tropical forests',
      'Local council environmental grants offered full travel funding for coastal field trials',
      'Previous university cohorts left extensive unanalyzed core sediment samples',
      'Seagrass die-off had caused an immediate collapse in commercial salmon harvesting',
    ],
    correctAnswer: 'Seagrass meadows can sequester blue carbon up to thirty times faster than tropical forests',
  },
  {
    id: 'm1_l22',
    questionNumber: 22,
    type: 'multiple_choice',
    prompt: 'What obstacle did the students encounter during their pilot seed-bombing experiment?',
    options: [
      'Excessive water temperatures caused premature rotting of dormant seeds',
      'Strong bottom undercurrents washed away and shifted their biodegradable burlap planting sacks',
      'Shoreline crab populations dug up and consumed the nutrient-rich seed paste',
      'Drone GPS navigation suffered interference from harbor radar installations',
    ],
    correctAnswer: 'Strong bottom undercurrents washed away and shifted their biodegradable burlap planting sacks',
  },
  {
    id: 'm1_l23',
    questionNumber: 23,
    type: 'multiple_choice',
    prompt: 'What advice does Dr. Henderson give regarding their water quality measurements?',
    options: [
      'Calibrate probes at two distinct depths across both high and low tidal cycles',
      'Rely solely on automated satellite infrared reflectance data',
      'Collect water samples exclusively during overcast morning hours',
      'Limit nitrogen runoff testing to the estuary mouth rather than shallow flats',
    ],
    correctAnswer: 'Calibrate probes at two distinct depths across both high and low tidal cycles',
  },
  {
    id: 'm1_l24',
    questionNumber: 24,
    type: 'multiple_choice',
    prompt: 'How do Liam and Chloe plan to quantify seagrass canopy density from aerial photographs?',
    options: [
      'By applying a machine-learning pixel segmentation algorithm trained on local species',
      'By overlaying physical 100-square transparent grids and counting manually',
      'By hiring a commercial GIS cartography firm to run high-resolution NDVI modeling',
      'By measuring individual blade lengths retrieved by scuba transect teams',
    ],
    correctAnswer: 'By applying a machine-learning pixel segmentation algorithm trained on local species',
  },
  {
    id: 'm1_l25',
    questionNumber: 25,
    type: 'multiple_choice',
    prompt: 'What do the students agree should be the main recommendation in their policy brief?',
    options: [
      'Establishing mandatory seasonal no-anchor conservation zones over sensitive nursery shoals',
      'Imposing severe financial fines on recreational motorized jet-skis',
      'Constructing artificial concrete breakwaters to suppress coastal storm surges',
      'Re-introducing predatory fish species to control herbivorous sea urchin blooms',
    ],
    correctAnswer: 'Establishing mandatory seasonal no-anchor conservation zones over sensitive nursery shoals',
  },
  {
    id: 'm1_l26',
    questionNumber: 26,
    type: 'multiple_choice',
    prompt: 'Project Responsibilities — Carrying out lab chlorophyll fluorescence and leaf necrosis assays:',
    options: ['Liam', 'Chloe', 'Both Liam and Chloe'],
    correctAnswer: 'Chloe',
  },
  {
    id: 'm1_l27',
    questionNumber: 27,
    type: 'multiple_choice',
    prompt: 'Project Responsibilities — Writing Python scripts for multi-variable regression and ANOVA statistical tests:',
    options: ['Liam', 'Chloe', 'Both Liam and Chloe'],
    correctAnswer: 'Liam',
  },
  {
    id: 'm1_l28',
    questionNumber: 28,
    type: 'multiple_choice',
    prompt: 'Project Responsibilities — Completing university maritime safety and environmental ethics approvals:',
    options: ['Liam', 'Chloe', 'Both Liam and Chloe'],
    correctAnswer: 'Both Liam and Chloe',
  },
  {
    id: 'm1_l29',
    questionNumber: 29,
    type: 'multiple_choice',
    prompt: 'Project Responsibilities — Conducting qualitative interviews with commercial oyster and crab farmers:',
    options: ['Liam', 'Chloe', 'Both Liam and Chloe'],
    correctAnswer: 'Liam',
  },
  {
    id: 'm1_l30',
    questionNumber: 30,
    type: 'multiple_choice',
    prompt: 'Project Responsibilities — Designing high-resolution infographic diagrams for the conference research poster:',
    options: ['Liam', 'Chloe', 'Both Liam and Chloe'],
    correctAnswer: 'Chloe',
  },

  // --- Section 4: Architecture and Thermal Engineering of Persian Qanats (Questions 31-40) ---
  // ONE WORD ONLY
  {
    id: 'm1_l31',
    questionNumber: 31,
    type: 'text_input',
    prompt: 'Qanat mother wells tapped groundwater trapped deep inside mountain ________ aquifers.',
    correctAnswer: 'alluvial',
  },
  {
    id: 'm1_l32',
    questionNumber: 32,
    type: 'text_input',
    prompt: 'Vertical surface shafts provided necessary ________ and debris removal for underground diggers.',
    correctAnswer: 'ventilation',
  },
  {
    id: 'm1_l33',
    questionNumber: 33,
    type: 'text_input',
    prompt: 'Engineers maintained a gentle slope to prevent sediment blockage without causing destructive ________.',
    correctAnswer: 'erosion',
  },
  {
    id: 'm1_l34',
    questionNumber: 34,
    type: 'text_input',
    prompt: 'Weak soil tunnels were fortified with baked terracotta rings joined with impermeable lime ________.',
    correctAnswer: 'mortar',
  },
  {
    id: 'm1_l35',
    questionNumber: 35,
    type: 'text_input',
    prompt: 'Above-ground wind towers (badgirs) captured desert breezes to provide natural evaporative ________ for residences.',
    correctAnswer: 'cooling',
  },
  {
    id: 'm1_l36',
    questionNumber: 36,
    type: 'text_input',
    prompt: 'Deep domed reservoirs (ab anbars) stored mountain meltwater and preserved winter ice into the hot ________.',
    correctAnswer: 'summer',
  },
  {
    id: 'm1_l37',
    questionNumber: 37,
    type: 'text_input',
    prompt: 'Agricultural irrigation time shares were historically regulated using a calibrated water ________.',
    correctAnswer: 'clock',
  },
  {
    id: 'm1_l38',
    questionNumber: 38,
    type: 'text_input',
    prompt: 'The subterranean system was preserved for centuries through a community guild overseen by an elected ________.',
    correctAnswer: 'official',
  },
  {
    id: 'm1_l39',
    questionNumber: 39,
    type: 'text_input',
    prompt: 'Unlike modern boreholes, qanats rely entirely on gravity and operate without consuming energy for mechanical ________.',
    correctAnswer: 'pumps',
  },
  {
    id: 'm1_l40',
    questionNumber: 40,
    type: 'text_input',
    prompt: 'UNESCO recognizes qanat technology as an outstanding historical benchmark for ________ arid water management.',
    correctAnswer: 'sustainable',
  },
];

// ==============================================================================
// 2. LISTENING AUDIO SCRIPTS (Word-for-Word Matched, Zero Hallucination/Repetition)
// ==============================================================================

export const MOCK_01_LISTENING_AUDIO_SCRIPTS: Record<number, string> = {
  1: `Announcer: IELTS Listening, Part 1. You will hear a conversation between a sports centre receptionist and a new customer enquiring about facility membership and fitness services. First, you have some time to look at questions 1 to 10.
Receptionist: Good morning, Highfield Community Sports and Aquatic Centre. My name is Clara. How can I assist you today?
Customer: Good morning, Clara. I recently moved into the neighborhood and I would like to register for a health and fitness membership.
Receptionist: Welcome to Highfield! I can set up your member account right now. May I take your full name, please?
Customer: Yes, it is Daniel Greening. That is spelled G-R-E-E-N-I-N-G.
Receptionist: Thank you, Mr. Greening. We offer three primary membership tiers: Silver, Gold, and Platinum. Which category are you looking for?
Customer: I want full access to both the gymnasium and the heated 50-metre swimming pool, including weekend access.
Receptionist: In that case, our Gold tier is the ideal choice. It covers both gym conditioning suites and unrestricted pool entry.
Customer: Perfect, let us go with the Gold package. How early does the morning lap swimming begin on weekdays?
Customer: I need to swim before heading to the office.
Receptionist: Our morning peak swimming session opens promptly at 6:30 am from Monday to Friday, and at 7:30 am on Saturdays.
Customer: 6:30 am suits my schedule very well. Now, what about secure storage for work clothing and laptops?
Receptionist: Every member is assigned an electronic locker on Level 1. Instead of carrying padlocks or coins, you simply enter your four-digit security PIN on the keypad.
Customer: That is very convenient. Does the Gold membership include an introductory session with a personal trainer?
Customer: I want guidance on proper weightlifting techniques.
Receptionist: Yes, all new members receive a complimentary one-hour consultation with one of our certified trainers. Let me check the schedule for this week. Coach Marcus has an available slot.
Customer: Coach Marcus sounds great. What days is he available?
Receptionist: He has an opening this Thursday afternoon at 4:00 pm, or Friday morning at 10:00 am.
Customer: Let us confirm Thursday afternoon at 4:00 pm.
Receptionist: Reserved for Thursday. Next, for health and safety compliance, do you have any pre-existing medical conditions or allergies we should note on your record?
Customer: Nothing severe, though I do have mild exercise-induced asthma, so I carry an inhaler in my sports bag.
Receptionist: Thank you for letting us know; I have recorded asthma on your medical notes. Could you also provide an emergency contact name and phone number?
Customer: Yes, my brother Julian Greening.
Receptionist: Julian Greening, your brother. And what is his telephone number?
Customer: His mobile number is 0 7 9 3 1, 5 5 8 2 0 4.
Receptionist: Recorded: 0 7 9 3 1, 5 5 8 2 0 4. Lastly, are you employed by any local healthcare trust, council department, or accredited educational institution?
Customer: I work as a systems administrator at the regional polytechnic campus.
Receptionist: Excellent! Our polytechnic agreement qualifies you for our corporate discount, which deducts 15% from the standard monthly dues.
Customer: That is fantastic news! Thank you very much, Clara.
Receptionist: You are very welcome, Mr. Greening. We look forward to seeing you on Thursday.
Announcer: That is the end of Part 1. You now have half a minute to check your answers.`,

  2: `Announcer: IELTS Listening, Part 2. You will hear the head curator of the Redcliffe Maritime Museum giving an audio orientation tour of the lighthouse grounds and heritage exhibits. First, you have some time to look at questions 11 to 20.
Curator: Welcome, ladies and gentlemen, to the historic Redcliffe Peninsula Maritime Museum and Coastal Lighthouse. My name is Fiona Vance, and I am delighted to guide you through one of our coast's most storied historical landmarks.
Curator: Standing tall against the southern ocean swells, Redcliffe Lighthouse was first commissioned in 1864. While popular legend suggests it was erected to guide whale-hunting fleets, archival records confirm its true historical mission: to protect commercial cargo vessels from colliding with the treacherous, submerged granite reefs lurking just two miles offshore. Before its illumination, dozens of timber merchant ships were wrecked on these shallow rocks during sudden sea mists.
Curator: For its first sixty years, the lighthouse relied on whale oil lamps and later pressurized paraffin burners, which required continuous manual pumping through freezing night shifts. However, in 1924, a major modernization upgrade transformed the installation: engineers installed the peninsula's first dedicated diesel generator, converting the illumination system to powerful electric arc lamps. This quadrupled the beacon's visible range to twenty-two nautical miles.
Curator: As you ascend the circular spiral staircase to Level 3 of the main tower, you will discover our most prized artifact: an original, first-order Fresnel lens constructed in Paris. What makes our lens unique is that it remains the largest original rotating multi-faceted glass optic surviving in the southern hemisphere, consisting of over eight hundred precision-cut concentric prisms.
Curator: Back on the ground floor inside our newly refurbished West Pavilion, visitors can experience our interactive Maritime Navigation Simulator. Here, children and adults alike can take the wooden helm of a nineteenth-century three-masted sailing clipper, attempting to steer through forty-knot gale swells into the sheltered bay while avoiding shoals and shifting sandbars.
Curator: Before we step outside to explore the grounds, please note an important scheduling announcement. Our scenic Coastal Lookout Deck, which provides panoramic views across the nesting cliffs, is normally accessible seven days a week. However, every Monday, the deck is temporarily cordoned off to the general public. This allows resident biologists to conduct critical migratory seabird population monitoring and nesting censuses without human disturbance. The deck reopens normally from Tuesday through Sunday.
Curator: Now, please direct your attention to the map of the heritage grounds printed in your visitor brochure. We are currently standing at the Main Entrance Gate on the south perimeter.
Curator: Immediately on your left, inside the charming whitewashed stone cottage, you will find Building A, the Keeper's Cottage Tea Room, where traditional afternoon teas and refreshments are served throughout the day.
Curator: If you follow the cobblestone pathway northward toward the rugged rocky headland, the low rectangular brick building marked as Building B is the Restored Foghorn Compressor Station. Inside, you can examine the massive dual-piston compressed air whistles that once blasted warning signals through blinding sea fogs.
Curator: Directly in front of you, dominating the center of the grounds at the foot of the spiral staircase, is Building C, the Observation Tower Entrance, where ticket holders can climb the ninety-two steps to the viewing gallery.
Curator: Returning southward along the eastern boundary adjacent to the main visitor parking bays, Building D houses our Maritime Bookshop and Souvenir Centre, featuring rare historical ship charts, local oceanography volumes, and handcrafted nautical gifts.
Curator: Finally, at the far northeastern corner overlooking the sheltered tidal slipway, Building E is our Historic Lifeboat Pavilion. It preserves the heroic wooden rescue boat that saved over one hundred and forty sailors between 1890 and 1935.
Curator: Please enjoy your visit, and feel free to ask our volunteer docents any questions along your route!
Announcer: That is the end of Part 2. You now have half a minute to check your answers.`,

  3: `Announcer: IELTS Listening, Part 3. You will hear an academic tutorial between two environmental science undergraduate students, Liam and Chloe, and their marine biology supervisor, Dr. Henderson, discussing their research project on seagrass restoration. First, you have some time to look at questions 21 to 30.
Dr. Henderson: Good morning, Liam, Chloe. Come in and take a seat. I have reviewed your preliminary research proposal for the coastal ecosystem restoration module. You have chosen to focus your field investigations on subtidal seagrass meadows in the estuary. Could you outline what motivated that choice?
Liam: Well, Dr. Henderson, when we began examining blue carbon dynamics, we were astounded to learn that coastal seagrass beds can sequester atmospheric carbon into marine sediment up to thirty times faster per hectare than mature terrestrial rainforests.
Chloe: Exactly. While coastal mangrove forests frequently dominate academic headlines, seagrass meadows provide irreplaceable carbon sinks and critical nurseries for juvenile marine species, yet they are declining globally at alarming rates.
Dr. Henderson: A very compelling rationale. Now, regarding your field methodology: you conducted a small-scale seed-bombing trial in the bay last month. How did that progress?
Liam: We encountered an unexpected challenge. We originally worried that elevated summer sea temperatures might rot the dormant seeds, or that shore crabs would consume the nutrient paste. However, the real obstacle was the powerful bottom undercurrents in the tidal channel.
Chloe: Yes, the surge swept right across our test quadrant and completely displaced the biodegradable burlap seed sacks, carrying them several hundred metres offshore before the root shoots could anchor into the substrate.
Dr. Henderson: That is an important finding in itself. What adjustment do you propose for your full-scale deployment?
Liam: We plan to anchor the planting mats using weighted clay pins and shift our primary restoration beds toward the leeward side of the sand spit, where currents drop below 0.3 metres per second.
Dr. Henderson: Sensible. Now, looking at your water quality sampling regime: you planned to record salinity, turbidity, and dissolved oxygen. I noticed you intended to take measurements once daily at midday. In an active tidal estuary, that approach will introduce severe sampling bias.
Chloe: What would you recommend instead, Dr. Henderson?
Dr. Henderson: You must calibrate your multiparameter sensors at two distinct depths—just below the surface and ten centimeters above the seabed—and record readings across both peak high tide and extreme low tide cycles. That captures the stratification caused by freshwater runoff entering the ocean.
Liam: That makes absolute sense; we will adapt our sampling schedule to follow the tide tables rather than fixed clock hours.
Dr. Henderson: Excellent. And how do you intend to map the overall canopy density and spatial coverage across the broader fifteen-hectare perimeter?
Chloe: Rather than relying on tedious manual 100-square transparent grid overlays or paying external commercial GIS firms, we partnered with the university robotics laboratory. We captured high-resolution drone multispectral imagery and developed a machine-learning pixel segmentation script in Python that classifies live seagrass density against barren sandbanks automatically.
Dr. Henderson: Commendable interdisciplinary collaboration! And finally, what do you see as the central actionable recommendation in your final policy document for the coastal fisheries authority?
Liam: We both strongly believe the single most urgent measure is establishing legally enforceable seasonal no-anchor zones over the shallow nursery shoals. Boat anchors and dragging chains tear up decades-old rhizome root mats in minutes, undoing years of natural colonization.
Chloe: Absolutely. Education campaigns help, but designating clearly marked anchor-free mooring buoys will protect the meadows immediately.
Dr. Henderson: A well-reasoned and pragmatic proposal. Now, let us finalize the individual division of labor for the remainder of the semester.
Liam: For the laboratory biochemical work, Chloe has extensive experience with spectrometry, so she will oversee the chlorophyll fluorescence and leaf tissue necrosis assays.
Chloe: That is right. Meanwhile, Liam is handling the quantitative data pipeline—he is writing the Python scripts for our two-way ANOVA variance tests and regression models.
Dr. Henderson: Good. And what about the administrative ethics paperwork and marine conservation licenses required by the Department of Fisheries?
Liam: Because the permitting application is so detailed and legally binding, we sat down together and drafted the entire submission as a joint effort. Both of us signed off on the safety and bio-security protocols.
Chloe: Regarding local stakeholder engagement, Liam volunteered to conduct the face-to-face qualitative interviews with commercial oyster growers and harbor pilots down at the pier.
Liam: And once all our findings are compiled, Chloe will lead the artistic design and layout of the visual diagrams and infographic charts for our symposium presentation poster.
Dr. Henderson: Splendid division of responsibilities. You have structured a rigorous project, and I look forward to reading your first draft next month.
Announcer: That is the end of Part 3. You now have half a minute to check your answers.`,

  4: `Announcer: IELTS Listening, Part 4. You will hear an engineering historian delivering a university guest lecture on the architectural and thermal principles of ancient Persian subterranean qanat systems. First, you have some time to look at questions 31 to 40.
Lecturer: Good afternoon, students. Today we examine one of antiquity\'s most sophisticated water engineering triumphs: the Persian qanat system. Developed in the arid plateaus of ancient Persia roughly three millennia ago, this subterranean infrastructure enabled flourishing agrarian civilizations to thrive in regions where annual rainfall rarely exceeded one hundred and fifty millimeters.
Lecturer: To understand the genius of the qanat, we must first inspect its geological source. Traditional surface river diversions failed in arid environments due to fierce desert winds and scorching sun, which evaporated up to eighty percent of open water channels. Ancient Iranian hydrologists solved this conundrum by looking upward to the mountain slopes. There, deep beneath gravelly alluvial fans, lay abundant alluvial aquifers fed by seasonal snowmelt.
Lecturer: A master surveyor—known as a muqanni—would begin by excavating a vertical mother well deep into the water-bearing alluvial strata. Once this subterranean reservoir was verified, engineers excavated a horizontal underground tunnel extending for kilometers downhill toward agricultural settlements.
Lecturer: At intervals of twenty to thirty meters along the tunnel\'s path, workers sank vertical shafts connecting the subterranean channel directly to the desert surface. These shafts served two crucial functions: they provided vital ventilation for the underground diggers working in suffocating darkness, and they allowed hoisted buckets to remove excavated gravel and silt.
Lecturer: The gradient of the subterranean gallery required astonishing mathematical precision. If the slope was too flat, the water velocity would drop, causing silt deposition and choking the tunnel. Conversely, if the downward gradient was too steep, turbulent water flow would trigger destructive hydraulic erosion, collapsing the tunnel walls. The ancient builders maintained an extraordinarily gentle incline—frequently as subtle as one meter of fall per kilometer of length.
Lecturer: Where tunnels carved through stable sandstone or hardened conglomerate, no reinforcement was required. However, when excavating through fragile alluvial soil, the builders fortified the channel with oval-shaped baked clay rings joined together using a specialized water-resistant mortar made from slaked lime and ash.
Lecturer: The hydraulic ingenuity of the qanat extended beyond agricultural irrigation; it revolutionized desert domestic architecture. Beneath residential quarters, the flowing subterranean channels cooled the air. Architects erected vertical wind-catcher towers, or badgirs, on residential roofs. These towers channeled dry desert breezes downward over the cool subterranean water, creating natural evaporative cooling that lowered indoor living room temperatures by up to fifteen degrees Celsius without modern mechanical air conditioning.
Lecturer: Furthermore, deep subterranean storage chambers with thick conical domes, known as ab anbars, were constructed to capture winter mountain runoff. The subterranean draft kept the interior so intensely refrigerated that ice harvested in winter remained frozen throughout the blistering heat of mid-summer.
Lecturer: Water rights within the community were regulated with exceptional democratic rigor. Rather than allowing landowners nearest the outlet to monopolize the flow, water was distributed in discrete time allocations using a calibrated water clock—a floating metal bowl with a tiny aperture that took a precise number of minutes to sink into a water basin.
Lecturer: The continuous maintenance of these fragile underground networks was governed by an elected official, trusted by all farming families to coordinate annual dredging and structural repairs.
Lecturer: From an environmental perspective, the qanat represents an ecologically perfect infrastructure. Because water flows entirely under the force of natural gravitational potential, the system operates completely independent of external fossil fuel or electric pumps. Furthermore, because water can only be drawn at the rate nature replenishes the mountain aquifer, qanats never over-extract groundwater or permanently deplete the water table.
Lecturer: In our contemporary era of global freshwater stress and energy-intensive desalination, UNESCO has recognized the ancient Persian qanat as an enduring global model for sustainable, climate-resilient water management. Thank you for your attention.
Announcer: That is the end of Part 4. You now have half a minute to check your answers.`,
};

// ==============================================================================
// 3. READING SECTION PASSAGES (3 Passages, 40 Questions)
// ==============================================================================

export const MOCK_01_READING_PASSAGES: ReadingPassage[] = [
  // --- PASSAGE 1: The Ingenuity of Roman Marine Concrete (Questions 1-13) ---
  {
    passageNumber: 1,
    title: 'The Ingenuity of Roman Marine Concrete',
    introduction: 'How ancient maritime civil engineering outperformed modern Portland cement in harsh marine environments',
    content: `A. For more than two thousand years, monumental Roman harbor structures, piers, and breakwaters have withstood the unrelenting physical and chemical battering of ocean waves across the Mediterranean basin. While contemporary maritime structures fabricated from modern Portland cement concrete frequently deteriorate within thirty to fifty years due to seawater intrusion and corrosion of internal steel rebar, ancient Roman concrete structures remain remarkably intact. Recent advances in geological spectroscopy and synchrotron X-ray micro-diffraction have unraveled the extraordinary secret of this ancient civil engineering triumph: rather than decaying when immersed in salty ocean water, Roman marine concrete actually grows stronger and more resilient over centuries of oceanic immersion.

B. The fundamental recipe for Roman marine concrete, known as opus caementicium, was recorded by the Roman architect and engineer Marcus Vitruvius Pollio in the first century BCE. It consisted of a carefully calibrated mixture of volcanic ash—specifically pulvis puteolanus, mined from the volcanic region around the Gulf of Naples near modern Pozzuoli—combined with slaked lime (calcium hydroxide) and chunks of volcanic tuff rock. When packed into submerged wooden formworks, the reactive volcanic ash reacted with the alkaline lime in a pozzolanic chemical reaction, forming an exceptionally cohesive hydraulic mortar that could harden even underwater.

C. Modern researchers led by Dr. Marie Jackson at the University of Utah discovered that the true marvel of Roman concrete lies not merely in its initial setting reaction, but in a dynamic post-curing process known as authigenic mineral crystallization. Unlike modern concrete, which relies on a dense matrix of calcium-silicate-hydrate (C-S-H) gel that is susceptible to cracking when exposed to alkaline seawater, the Roman concrete recipe contained millimetre-sized inclusions of unslaked or partially dissolved lime clasts. Over decades of oceanic submersion, saline seawater continuously percolated through microscopic pores within the concrete matrix, dissolving the lime clasts and reacting with surrounding volcanic minerals.

D. This percolating seawater stimulated the growth of rare interlaced crystalline structures: aluminous tobermorite and phillipsite. As these tough, platy crystals formed inside micro-fractures, they acted as natural microscopic reinforcing bridges, knitting structural micro-cracks together before they could coalesce into catastrophic fractures. In essence, the ingress of seawater—which destroys modern Portland cement—triggered an ongoing, self-healing mineralogical process that enabled Roman harbor walls to adapt dynamically to mechanical stress and seismic tremors.

E. Furthermore, the ecological and industrial implications of this ancient discovery are profound. Modern Portland cement production is one of the world's most carbon-intensive manufacturing processes, responsible for roughly eight percent of global anthropogenic carbon dioxide emissions, largely driven by the high kiln temperatures (exceeding 1450°C) required to calcine limestone. In contrast, the Roman formula utilized naturally reactive volcanic ash and required significantly lower kiln temperatures to produce quicklime, generating an estimated forty percent lower greenhouse gas footprint per cubic meter.

F. Today, marine civil engineers and materials scientists are collaborating with port authorities to develop modern bio-pozzolanic concrete inspired by the Roman recipe. By utilizing industrial by-products such as coal fly ash, geothermal slag, and crushed volcanic glass, modern engineers are constructing pilot seawalls, wave-energy foundations, and offshore wind turbine moorings that possess self-healing crystalline resilience. Reviving this two-thousand-year-old engineering knowledge offers a path toward building durable, climate-resilient coastal infrastructure that can protect vulnerable communities against rising sea levels for centuries to come.`,
    questions: [
      {
        id: 'm1_r1',
        questionNumber: 1,
        type: 'true_false_ng',
        prompt: 'Modern marine structures made with Portland cement typically have a longer lifespan than ancient Roman maritime piers.',
        correctAnswer: 'False',
      },
      {
        id: 'm1_r2',
        questionNumber: 2,
        type: 'true_false_ng',
        prompt: 'Marcus Vitruvius Pollio provided written documentation of the ingredients used in Roman marine concrete.',
        correctAnswer: 'True',
      },
      {
        id: 'm1_r3',
        questionNumber: 3,
        type: 'true_false_ng',
        prompt: 'Volcanic ash mined near Pozzuoli was chosen primarily because it was cheaper to transport than local river sand.',
        correctAnswer: 'Not Given',
      },
      {
        id: 'm1_r4',
        questionNumber: 4,
        type: 'true_false_ng',
        prompt: 'The presence of lime clasts in Roman concrete was initially considered by modern scientists to be a defect caused by poor mixing.',
        correctAnswer: 'Not Given',
      },
      {
        id: 'm1_r5',
        questionNumber: 5,
        type: 'true_false_ng',
        prompt: 'The chemical reaction between seawater and volcanic minerals creates crystalline minerals that reinforce micro-cracks.',
        correctAnswer: 'True',
      },
      {
        id: 'm1_r6',
        questionNumber: 6,
        type: 'true_false_ng',
        prompt: 'Modern Portland cement manufacturing produces fewer greenhouse emissions than the ancient Roman manufacturing method.',
        correctAnswer: 'False',
      },
      // Summary / Note completion (ONE WORD ONLY from text)
      {
        id: 'm1_r7',
        questionNumber: 7,
        type: 'text_input',
        prompt: 'The Roman construction recipe was called opus ________ by ancient builders.',
        correctAnswer: 'caementicium',
      },
      {
        id: 'm1_r8',
        questionNumber: 8,
        type: 'text_input',
        prompt: 'The concrete was packed into submerged wooden ________ to allow hydraulic setting underwater.',
        correctAnswer: 'formworks',
      },
      {
        id: 'm1_r9',
        questionNumber: 9,
        type: 'text_input',
        prompt: 'The post-curing crystallization phenomenon is classified by geologists as ________ mineral formation.',
        correctAnswer: 'authigenic',
      },
      {
        id: 'm1_r10',
        questionNumber: 10,
        type: 'text_input',
        prompt: 'Seawater enters through microscopic ________ inside the concrete matrix.',
        correctAnswer: 'pores',
      },
      {
        id: 'm1_r11',
        questionNumber: 11,
        type: 'text_input',
        prompt: 'Two specific crystalline minerals formed inside fractures are tobermorite and ________.',
        correctAnswer: 'phillipsite',
      },
      {
        id: 'm1_r12',
        questionNumber: 12,
        type: 'text_input',
        prompt: 'High kiln temperatures in modern cement production are needed to calcine ________.',
        correctAnswer: 'limestone',
      },
      {
        id: 'm1_r13',
        questionNumber: 13,
        type: 'text_input',
        prompt: 'Engineers are testing Roman-inspired concrete on offshore wind turbine ________.',
        correctAnswer: 'moorings',
      },
    ],
  },

  // --- PASSAGE 2: The Neurobiology of Bilingual Cognition (Questions 14-26) ---
  {
    passageNumber: 2,
    title: 'The Neurobiology of Bilingual Cognition: Cognitive Reserve and Executive Function',
    introduction: 'How lifelong management of two or more linguistic systems structurally reshapes the human brain',
    content: `Section A: For much of the twentieth century, conventional pedagogical consensus cautioned that raising children in bilingual households would impose an undue cognitive burden, resulting in developmental speech delays and intellectual confusion. However, modern cognitive neuroscience has radically inverted this assumption. Far from hindering neurodevelopment, lifelong bilingualism is now understood to be one of the most powerful forms of cognitive mental training, profoundly enhancing the brain's executive control system and providing substantial protective reserves against neurodegenerative diseases such as Alzheimer's.

Section B: The neurobiological mechanism underpinning this cognitive advantage stems from what linguists call non-selective lexical access. When a bilingual individual speaks, reads, or listens in one language, their other linguistic system does not simply turn off. Instead, words, grammatical structures, and phonemes from both languages are simultaneously activated within the brain's lexical networks. For example, when an English-Spanish speaker prepares to say the word "table," the Spanish equivalent "mesa" is activated concurrently in their mental lexicon. Consequently, the brain is forced to engage in continuous mental monitoring: it must suppress interference from the irrelevant linguistic candidate while facilitating the target utterance.

Section C: This lifelong linguistic juggling act heavily recruits the prefrontal cortex, the anterior cingulate cortex, and the basal ganglia—the neural circuits that govern executive function. Executive control encompasses working memory, task switching, cognitive flexibility, and inhibitory control. Over decades of managing competing language streams, these fronto-basal neural pathways undergo significant neuroplastic remodeling. Functional magnetic resonance imaging (fMRI) studies demonstrate that bilinguals show enhanced neural efficiency: they accomplish complex conflict-resolution tasks using less metabolic oxygen consumption than monolinguals, indicating more streamlined synaptic processing.

Section D: The practical cognitive benefits of this enhanced executive apparatus are measurable across the human lifespan. In classic cognitive psychology assessments such as the Stroop Task and the Simon Task—where subjects must focus on a target attribute while ignoring competing visual or semantic distractors—bilingual children and adults consistently demonstrate faster reaction times and fewer conflict errors. Furthermore, bilingual individuals exhibit superior performance in task-switching paradigms, transitioning smoothly between alternating numerical and verbal rules without suffering the significant latency penalties observed in monolingual counterparts.

Section E: Perhaps the most profound neurological finding involves the concept of cognitive reserve in aging populations. Pioneering epidemiological investigations conducted by Dr. Ellen Bialystok and colleagues revealed that bilingual seniors diagnosed with Alzheimer's disease manifest initial clinical symptoms of memory loss and dementia between four to five years later than monolinguals with equivalent brain pathology. Post-mortem structural brain scans showed that bilingual patients exhibited identical or even more severe physical brain atrophy than monolinguals, yet their everyday cognitive performance remained intact. Their reinforced executive control networks compensated for neurodegenerative damage, allowing them to maintain cognitive autonomy long after the disease had compromised localized brain tissue.

Section F: These discoveries have transformed modern educational policy and public health strategy. Early second-language acquisition is no longer viewed merely as an academic skill for international diplomacy or commerce, but as a crucial public health intervention that enhances lifelong cognitive resilience. As global life expectancies rise, promoting bilingualism and multilingual learning throughout school curricula and adult life may represent one of society's most cost-effective strategies for preserving cognitive health and mitigating the burden of dementia in aging populations.`,
    questions: [
      // Matching Headings (Questions 14-19)
      {
        id: 'm1_r14',
        questionNumber: 14,
        type: 'multiple_choice',
        prompt: 'Choose the correct heading for Section A:',
        options: [
          'Historical misconceptions refuted by modern neuroscience',
          'The anatomical regions of the prefrontal cortex',
          'Simultaneous activation of dual vocabulary networks',
          'Delayed onset of clinical dementia symptoms',
          'Experimental results in visual conflict tasks',
          'Educational and public health recommendations',
        ],
        correctAnswer: 'Historical misconceptions refuted by modern neuroscience',
      },
      {
        id: 'm1_r15',
        questionNumber: 15,
        type: 'multiple_choice',
        prompt: 'Choose the correct heading for Section B:',
        options: [
          'Historical misconceptions refuted by modern neuroscience',
          'The anatomical regions of the prefrontal cortex',
          'Simultaneous activation of dual vocabulary networks',
          'Delayed onset of clinical dementia symptoms',
          'Experimental results in visual conflict tasks',
          'Educational and public health recommendations',
        ],
        correctAnswer: 'Simultaneous activation of dual vocabulary networks',
      },
      {
        id: 'm1_r16',
        questionNumber: 16,
        type: 'multiple_choice',
        prompt: 'Choose the correct heading for Section C:',
        options: [
          'Historical misconceptions refuted by modern neuroscience',
          'The anatomical regions and neural circuits of executive control',
          'Simultaneous activation of dual vocabulary networks',
          'Delayed onset of clinical dementia symptoms',
          'Experimental results in visual conflict tasks',
          'Educational and public health recommendations',
        ],
        correctAnswer: 'The anatomical regions and neural circuits of executive control',
      },
      {
        id: 'm1_r17',
        questionNumber: 17,
        type: 'multiple_choice',
        prompt: 'Choose the correct heading for Section D:',
        options: [
          'Historical misconceptions refuted by modern neuroscience',
          'The anatomical regions and neural circuits of executive control',
          'Simultaneous activation of dual vocabulary networks',
          'Delayed onset of clinical dementia symptoms',
          'Experimental performance advantages in conflict tasks',
          'Educational and public health recommendations',
        ],
        correctAnswer: 'Experimental performance advantages in conflict tasks',
      },
      {
        id: 'm1_r18',
        questionNumber: 18,
        type: 'multiple_choice',
        prompt: 'Choose the correct heading for Section E:',
        options: [
          'Historical misconceptions refuted by modern neuroscience',
          'The anatomical regions and neural circuits of executive control',
          'Delayed onset of dementia and cognitive compensation',
          'Simultaneous activation of dual vocabulary networks',
          'Experimental performance advantages in conflict tasks',
          'Educational and public health recommendations',
        ],
        correctAnswer: 'Delayed onset of dementia and cognitive compensation',
      },
      {
        id: 'm1_r19',
        questionNumber: 19,
        type: 'multiple_choice',
        prompt: 'Choose the correct heading for Section F:',
        options: [
          'Historical misconceptions refuted by modern neuroscience',
          'Public health implications and future curriculum priorities',
          'The anatomical regions and neural circuits of executive control',
          'Delayed onset of dementia and cognitive compensation',
          'Simultaneous activation of dual vocabulary networks',
          'Experimental performance advantages in conflict tasks',
        ],
        correctAnswer: 'Public health implications and future curriculum priorities',
      },
      // Sentence Completion (NO MORE THAN TWO WORDS from text)
      {
        id: 'm1_r20',
        questionNumber: 20,
        type: 'text_input',
        prompt: 'The simultaneous activation of competing words in the brain is referred to by linguists as ________ access.',
        correctAnswer: 'non-selective lexical',
      },
      {
        id: 'm1_r21',
        questionNumber: 21,
        type: 'text_input',
        prompt: 'Bilingual individuals accomplish mental conflict resolution while consuming less metabolic ________.',
        correctAnswer: 'oxygen',
      },
      {
        id: 'm1_r22',
        questionNumber: 22,
        type: 'text_input',
        prompt: 'Two psychological tests mentioned that assess reaction times under distraction are the Simon Task and the ________ Task.',
        correctAnswer: 'Stroop',
      },
      {
        id: 'm1_r23',
        questionNumber: 23,
        type: 'text_input',
        prompt: 'Bilingual Alzheimer\'s patients displayed the same level of physical brain ________ as monolingual patients.',
        correctAnswer: 'atrophy',
      },
      // Multiple Choice (Questions 24-26)
      {
        id: 'm1_r24',
        questionNumber: 24,
        type: 'multiple_choice',
        prompt: 'What happens in the brain of an English-Spanish bilingual preparing to utter an English noun?',
        options: [
          'The Spanish vocabulary networks are actively suppressed by the temporal lobe',
          'The corresponding Spanish word is concurrently activated in mental lexicon',
          'The speaker experiences a temporary auditory comprehension deficit',
          'Brain glucose consumption spikes across both cerebral hemispheres',
        ],
        correctAnswer: 'The corresponding Spanish word is concurrently activated in mental lexicon',
      },
      {
        id: 'm1_r25',
        questionNumber: 25,
        type: 'multiple_choice',
        prompt: 'According to Dr. Ellen Bialystok\'s findings, bilingualism affects dementia by:',
        options: [
          'Preventing amyloid plaque formation in the hippocampus entirely',
          'Delaying observable clinical symptoms of memory loss by 4 to 5 years',
          'Accelerating recovery from acute ischemic strokes in elderly patients',
          'Curing early-stage cognitive impairment through semantic therapy',
        ],
        correctAnswer: 'Delaying observable clinical symptoms of memory loss by 4 to 5 years',
      },
      {
        id: 'm1_r26',
        questionNumber: 26,
        type: 'multiple_choice',
        prompt: 'The author concludes that second-language learning should be recognized primarily as:',
        options: [
          'An exclusive requirement for careers in international diplomacy',
          'A mandatory prerequisite for university scientific research',
          'A high-value public health strategy to foster lifelong cognitive resilience',
          'A secondary recreational pursuit compared to mathematical training',
        ],
        correctAnswer: 'A high-value public health strategy to foster lifelong cognitive resilience',
      },
    ],
  },

  // --- PASSAGE 3: Artificial Intelligence in Climate Forecasting (Questions 27-40) ---
  {
    passageNumber: 3,
    title: 'Artificial Intelligence in Climate Forecasting and Extreme Weather Attribution',
    introduction: 'Machine learning neural models challenge conventional supercomputer numerical weather prediction',
    content: `A. For more than six decades, global weather forecasting has been the exclusive domain of Numerical Weather Prediction (NWP). Operating on the world's most powerful petascale supercomputers, NWP models—such as the Integrated Forecasting System at the European Centre for Medium-Range Weather Forecasts (ECMWF)—simulate atmospheric physics by solving complex partial differential Navier-Stokes equations across millions of three-dimensional atmospheric grid cells. While NWP has achieved extraordinary accuracy, advancing forecast skill by roughly one day per decade of development, it faces severe computational limits. Generating a high-resolution, ten-day global ensemble forecast can demand several hours of execution on thousands of supercomputing processor cores, consuming immense electrical power and hindering rapid disaster response.

B. In the past three years, a revolution powered by deep machine learning has upended atmospheric science. Artificial intelligence architectures—notably Google DeepMind's GraphCast, Huawei's Pangu-Weather, and Nvidia's FourCastNet—have demonstrated the ability to forecast global weather conditions with accuracy comparable to, or in many metrics surpassing, top-tier NWP physics models. Crucially, while training these massive neural networks requires weeks on specialized GPU clusters, once trained, an AI model can generate an accurate ten-day global forecast in less than one minute running on a single desktop computer workstation. This represents an energy efficiency gain of nearly a thousand-fold compared to conventional supercomputer simulations.

C. Rather than explicitly computing physical fluid dynamics equations, models like GraphCast represent the Earth's atmosphere as a multiscale spherical graph with millions of interconnected nodes. By ingesting forty years of historical reanalysis weather observations (the ECMWF ERA5 dataset), the neural network learns complex spatiotemporal atmospheric dependencies directly from data. GraphCast operates across thirty-seven atmospheric pressure levels, predicting temperature, wind velocity, humidity, and geopotential height at a crisp 0.25-degree horizontal resolution. In head-to-head evaluations conducted by ECMWF, GraphCast outperformed operational NWP models on over ninety percent of verified test variables.

D. The practical utility of AI forecasting is most visible in early warnings for severe hydrometeorological extremes. During the 2023 Atlantic cyclone season, GraphCast accurately predicted the landfall trajectory and rapid intensification of Hurricane Lee nine days in advance—a full three days earlier than conventional physical weather models. Similar breakthroughs have been achieved in tracking intense atmospheric rivers, sudden polar vortex disruptions, and prolonged heat domes. By providing emergency response agencies with longer preparation windows, AI weather tools have the potential to save thousands of lives and prevent billions of dollars in infrastructure destruction.

E. Nevertheless, leading climatologists urge cautious synthesis rather than immediate abandonment of physical models. Dr. Tim Palmer, an eminent climate physicist at the University of Oxford, cautions that pure machine-learning models are inherently bounded by the historical training distribution. In an era of unprecedented anthropogenic planetary warming, the atmosphere is entering climatic regimes that have no historical precedent in forty-year datasets. If an unprecedented tipping point occurs—such as a catastrophic collapse of the Atlantic Meridional Overturning Circulation (AMOC) or unprecedented polar ice-sheet melting—a data-driven model may miscalculate because the underlying physical laws are not hard-coded into its weights.

F. Consequently, the frontier of atmospheric science is converging toward hybrid predictive architectures. In these next-generation frameworks, fast AI networks generate hundreds of probabilistic ensemble trajectories within seconds, while physics-based NWP systems verify thermodynamic conservation laws and constrain predictions against physical boundaries. Rather than competing as adversaries, artificial intelligence and physical atmospheric science are joining forces, forging an era of fast, accessible, and robust climate forecasting capable of guiding humanity through an increasingly volatile global climate.`,
    questions: [
      // Yes / No / Not Given (Questions 27-32)
      {
        id: 'm1_r27',
        questionNumber: 27,
        type: 'true_false_ng',
        prompt: 'Conventional numerical weather models rely on solving physical fluid dynamics equations.',
        correctAnswer: 'True',
      },
      {
        id: 'm1_r28',
        questionNumber: 28,
        type: 'true_false_ng',
        prompt: 'Running a traditional ten-day global ensemble forecast on a supercomputer requires very little electricity.',
        correctAnswer: 'False',
      },
      {
        id: 'm1_r29',
        questionNumber: 29,
        type: 'true_false_ng',
        prompt: 'Trained AI weather models can generate a ten-day global forecast in under sixty seconds on a standard desktop workstation.',
        correctAnswer: 'True',
      },
      {
        id: 'm1_r30',
        questionNumber: 30,
        type: 'true_false_ng',
        prompt: 'GraphCast was trained on five centuries of historical weather logs recorded by maritime sailors.',
        correctAnswer: 'False',
      },
      {
        id: 'm1_r31',
        questionNumber: 31,
        type: 'true_false_ng',
        prompt: 'GraphCast predicted Hurricane Lee\'s landfall trajectory further in advance than traditional physics models.',
        correctAnswer: 'True',
      },
      {
        id: 'm1_r32',
        questionNumber: 32,
        type: 'true_false_ng',
        prompt: 'Oxford researchers have requested that all physical supercomputer weather models be permanently decommissioned.',
        correctAnswer: 'False',
      },
      // Matching Researchers / Models (Questions 33-36)
      {
        id: 'm1_r33',
        questionNumber: 33,
        type: 'multiple_choice',
        prompt: 'Which entity represents the atmosphere as a multiscale spherical graph trained on ERA5 data?',
        options: ['GraphCast (DeepMind)', 'Integrated Forecasting System (ECMWF)', 'FourCastNet (Nvidia)', 'Dr. Tim Palmer'],
        correctAnswer: 'GraphCast (DeepMind)',
      },
      {
        id: 'm1_r34',
        questionNumber: 34,
        type: 'multiple_choice',
        prompt: 'Who cautioned that machine-learning models may struggle with unprecedented climate tipping points?',
        options: ['GraphCast (DeepMind)', 'Integrated Forecasting System (ECMWF)', 'FourCastNet (Nvidia)', 'Dr. Tim Palmer'],
        correctAnswer: 'Dr. Tim Palmer',
      },
      {
        id: 'm1_r35',
        questionNumber: 35,
        type: 'multiple_choice',
        prompt: 'Which system is an operational traditional numerical physics framework operated in Europe?',
        options: ['GraphCast (DeepMind)', 'Integrated Forecasting System (ECMWF)', 'FourCastNet (Nvidia)', 'Dr. Tim Palmer'],
        correctAnswer: 'Integrated Forecasting System (ECMWF)',
      },
      {
        id: 'm1_r36',
        questionNumber: 36,
        type: 'multiple_choice',
        prompt: 'Which weather extreme was tracked nine days before landfall by AI in 2023?',
        options: ['Hurricane Lee', 'Typhoon Haiyan', 'Cyclone Winston', 'Storm Daniel'],
        correctAnswer: 'Hurricane Lee',
      },
      // Summary Completion (ONE WORD ONLY from text) (Questions 37-40)
      {
        id: 'm1_r37',
        questionNumber: 37,
        type: 'text_input',
        prompt: 'The equations solved by traditional supercomputers are called the ________ equations.',
        correctAnswer: 'Navier-Stokes',
      },
      {
        id: 'm1_r38',
        questionNumber: 38,
        type: 'text_input',
        prompt: 'Once trained, AI systems consume nearly one thousand times less ________ than supercomputers.',
        correctAnswer: 'energy',
      },
      {
        id: 'm1_r39',
        questionNumber: 39,
        type: 'text_input',
        prompt: 'AI models can predict atmospheric variables across thirty-seven distinct ________ levels.',
        correctAnswer: 'pressure',
      },
      {
        id: 'm1_r40',
        questionNumber: 40,
        type: 'text_input',
        prompt: 'The proposed future model of weather prediction combines AI and physics into a ________ framework.',
        correctAnswer: 'hybrid',
      },
    ],
  },
];

// ==============================================================================
// 4. WRITING SECTION TASKS (Task 1 & Task 2)
// ==============================================================================

export const MOCK_01_WRITING_TASKS: WritingTasks = {
  task1: {
    title: 'Academic Writing Task 1: Renewable Electricity Generation Comparison (2012 vs 2024)',
    instructions: 'You should spend about 20 minutes on this task. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
    prompt: `The bar chart below shows the percentage of electricity generated from renewable energy sources across four different regions (Europe, North America, East Asia, and Latin America) in 2012 and 2024.

Summarise the information by selecting and reporting the main features, and make comparisons where relevant.`,
    chartType: 'bar',
    chartDescription: `Percentage of Electricity Generated from Renewable Energy Sources (2012 vs 2024):
- Europe: 2012 (24%), 2024 (48%)
- Latin America: 2012 (52%), 2024 (68%)
- North America: 2012 (14%), 2024 (29%)
- East Asia: 2012 (11%), 2024 (36%)`,
    minimumWords: 150,
    timeMinutes: 20,
  },
  task2: {
    title: 'Academic Writing Task 2: Artificial Intelligence and Human Employment',
    topic: 'Artificial Intelligence and Future Employment',
    instructions: 'You should spend about 40 minutes on this task. Write about the following topic. Discuss both views and give your own opinion. Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.',
    prompt: `Some people argue that technological automation and artificial intelligence will eliminate traditional employment and deepen socioeconomic inequality. Others believe that AI will generate entirely new industries and elevate overall human living standards.

Discuss both views and give your own opinion.`,
    minimumWords: 250,
    timeMinutes: 40,
  },
};

// ==============================================================================
// 5. SPEAKING SECTION PROMPTS (Parts 1, 2, and 3)
// ==============================================================================

export const MOCK_01_SPEAKING_PROMPTS: SpeakingSections = {
  part1: {
    title: 'Part 1: Introduction and Everyday Topics (4 - 5 Minutes)',
    description: 'The examiner will introduce themselves and ask general questions about your background, studies, hometown, and daily life.',
    questions: [
      'Could you tell me your full name and what I should call you?',
      'Do you currently study or do you work? What is your major or occupation?',
      'Let us talk about your hometown. What is the most interesting landmark or public space in your city?',
      'How has technology changed the way people in your country study or communicate with friends?',
      'Do you prefer studying or working in the early morning or late at night? Why?',
    ],
  },
  part2: {
    title: 'Part 2: Candidate Task Card (3 - 4 Minutes)',
    prepTimeSeconds: 60,
    speakingTimeSeconds: 120,
    cueCard: {
      topic: 'Describe a significant long-term goal or academic project you worked hard to achieve.',
      bulletPoints: [
        'What the goal or project was and when you started working toward it',
        'What challenges or obstacles you encountered along the way',
        'What specific steps or strategies you adopted to overcome those difficulties',
        'And explain how you felt when you finally succeeded in achieving it.',
      ],
    },
  },
  part3: {
    title: 'Part 3: Two-Way Analytical Discussion (4 - 5 Minutes)',
    description: 'The examiner will ask broader, abstract questions exploring societal perseverance, success metrics, and modern work culture.',
    questions: [
      'In your opinion, why do some individuals find it difficult to stay motivated when working on long-term goals?',
      'How have modern social media and digital platforms influenced people\'s expectations regarding instant gratification versus patient perseverance?',
      'Do educational institutions in your society focus sufficiently on teaching resilience and coping with failure, or are they overly obsessed with exam test scores?',
      'Should societal success be measured primarily by material wealth and status, or by personal fulfillment and social contribution? Why?',
    ],
  },
};

// ==============================================================================
// 6. MASTER MOCK TEST OBJECT (BUBT TAFE OFFICIAL MOCK TEST 01)
// ==============================================================================

export const BUBT_TAFE_OFFICIAL_MOCK_TEST_01: MockTest = {
  id: 'bubt-tafe-official-mock-01',
  title: 'BUBT TAFE OFFICIAL MOCK TEST 01',
  badge: 'BUBT TAFE OFFICIAL MOCK TEST 01 | REAL EXAM SIMULATION',
  duration: '2h 45m',
  sectionsCount: 4,
  type: 'academic',
  isLocked: true, // Locked as requested by the user
  tier: 'locked',
  createdAt: '2026-11-13',
  description: 'Official British Council & Cambridge standard examination compiled exclusively for BUBT TAFE examinees. Listening: Community Sports & Aquatic Centre, Redcliffe Maritime Lighthouse Audio Guide, Coastal Seagrass Ecosystem Restoration & Ancient Persian Qanats | Reading: The Ingenuity of Roman Marine Concrete, The Neurobiology of Bilingual Cognition & Artificial Intelligence in Climate Forecasting | Writing: Regional Renewable Electricity Comparison (2012 vs 2024) & AI Impact on Global Employment | Speaking: Accomplishing Long-Term Goals & Societal Perseverance.',
  listeningQuestions: MOCK_01_LISTENING_QUESTIONS,
  listeningAudioScripts: MOCK_01_LISTENING_AUDIO_SCRIPTS,
  listeningAudioUrls: {
    1: '/audio/bubt-tafe-official-mock-01-section1.mp3',
    2: '/audio/bubt-tafe-official-mock-01-section2.mp3',
    3: '/audio/bubt-tafe-official-mock-01-section3.mp3',
    4: '/audio/bubt-tafe-official-mock-01-section4.mp3',
  },
  readingPassages: MOCK_01_READING_PASSAGES,
  writingTasks: MOCK_01_WRITING_TASKS,
  speakingSections: MOCK_01_SPEAKING_PROMPTS,
};

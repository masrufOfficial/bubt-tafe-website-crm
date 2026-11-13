import { Candidate, MockTest, QuestionItem, ReadingPassage, SpeakingSections, TestAttempt, WritingTasks } from '@/ielts-portal/types';
import { BUBT_TAFE_OFFICIAL_MOCK_TEST_01 } from './mock-test-01-data';

// ============================================================================
// MOCK TEST 1: OFFICIAL IELTS ACADEMIC MOCK TEST 1
// ============================================================================

export const LISTENING_QUESTIONS_1: QuestionItem[] = [
  // Section 1: University Campus Accommodation Booking (Questions 1-10)
  { id: 'l1', questionNumber: 1, type: 'text_input', prompt: 'Applicant Surname: Mr. Arthur ________', correctAnswer: 'Pendleton' },
  { id: 'l2', questionNumber: 2, type: 'text_input', prompt: 'Preferred Studio Outlook: Quiet single room with ________ view', correctAnswer: 'garden' },
  { id: 'l3', questionNumber: 3, type: 'text_input', prompt: 'Scheduled Arrival Date: 24th of ________', correctAnswer: 'October' },
  { id: 'l4', questionNumber: 4, type: 'text_input', prompt: 'Orientation Stay Duration: ________ nights', correctAnswer: '4' },
  { id: 'l5', questionNumber: 5, type: 'text_input', prompt: 'Applicant Mobile Number: 07892-________', correctAnswer: '445210' },
  { id: 'l6', questionNumber: 6, type: 'multiple_choice', prompt: 'What dietary requirement does Arthur request for the dining hall?', options: ['Gluten-free meals only', 'Vegetarian breakfast', 'No dairy products', 'Halal certified meals'], correctAnswer: 'Vegetarian breakfast' },
  { id: 'l7', questionNumber: 7, type: 'text_input', prompt: 'Deposit Payment Method: Visa ________ card', correctAnswer: 'credit' },
  { id: 'l8', questionNumber: 8, type: 'text_input', prompt: 'Arrival Transport Reserved: University airport ________ service', correctAnswer: 'shuttle' },
  { id: 'l9', questionNumber: 9, type: 'text_input', prompt: 'Keycard Collection Point: ________ Gate security desk', correctAnswer: 'North' },
  { id: 'l10', questionNumber: 10, type: 'text_input', prompt: 'Refundable Security Deposit Amount: £________', correctAnswer: '150' },

  // Section 2: Royal Botanical Gardens Orientation (Questions 11-20)
  { id: 'l11', questionNumber: 11, type: 'multiple_choice', prompt: 'In which year were the Royal Botanical Gardens officially opened to the public?', options: ['1842', '1888', '1894', '1912'], correctAnswer: '1894' },
  { id: 'l12', questionNumber: 12, type: 'multiple_choice', prompt: 'How many tropical plant species are housed inside the Glass Conservatory?', options: ['Around 1,200', 'Over 3,000', 'Nearly 4,500', 'More than 6,000'], correctAnswer: 'Over 3,000' },
  { id: 'l13', questionNumber: 13, type: 'text_input', prompt: 'The newly restored Orchid Pavilion is located immediately to the ________ of the swan lake.', correctAnswer: 'north' },
  { id: 'l14', questionNumber: 14, type: 'text_input', prompt: 'Free guided botanical walking tours take place every week on ________.', correctAnswer: 'Sundays' },
  { id: 'l15', questionNumber: 15, type: 'text_input', prompt: 'The Garden Terrace Cafe sources seasonal produce exclusively from local ________ farms.', correctAnswer: 'organic' },
  { id: 'l16', questionNumber: 16, type: 'multiple_choice', prompt: 'What is strictly prohibited inside the Glass Conservatory?', options: ['Photography with tripods', 'Mobile phones on silent', 'Drinking bottled water', 'Handheld cameras'], correctAnswer: 'Photography with tripods' },
  { id: 'l17', questionNumber: 17, type: 'text_input', prompt: 'Botanical illustration and pruning workshops for students are held in the ________ Hall.', correctAnswer: 'Darwin' },
  { id: 'l18', questionNumber: 18, type: 'text_input', prompt: 'Annual Friends Membership includes free admission to ________ partner gardens.', correctAnswer: '12' },
  { id: 'l19', questionNumber: 19, type: 'text_input', prompt: 'The giant Amazon water lily blooms primarily during the month of ________.', correctAnswer: 'August' },
  { id: 'l20', questionNumber: 20, type: 'text_input', prompt: 'Visitor assistance intercom extension number: ________', correctAnswer: '304' },

  // Section 3: University Academic Tutorial (Questions 21-30)
  { id: 'l21', questionNumber: 21, type: 'multiple_choice', prompt: 'What was the students’ main criticism of the archive sample dissertations?', options: ['Lacked empirical statistical data', 'Overlooked recent European studies', 'Relied excessively on qualitative case studies', 'Used obsolete terminology'], correctAnswer: 'Overlooked recent European studies' },
  { id: 'l22', questionNumber: 22, type: 'multiple_choice', prompt: 'Which research methodology did Professor Howard recommend for their dissertation?', options: ['Longitudinal cohort tracking', 'Triangulated mixed methods', 'Double-blind laboratory experiments', 'Archival historical analysis'], correctAnswer: 'Triangulated mixed methods' },
  { id: 'l23', questionNumber: 23, type: 'text_input', prompt: 'The target sample size must include at least ________ participants.', correctAnswer: '250' },
  { id: 'l24', questionNumber: 24, type: 'text_input', prompt: 'Ethics committee approval application deadline is Friday, ________ 14th.', correctAnswer: 'November' },
  { id: 'l25', questionNumber: 25, type: 'text_input', prompt: 'Statistical analysis software required for the cohort data: ________', correctAnswer: 'SPSS' },
  { id: 'l26', questionNumber: 26, type: 'multiple_choice', prompt: 'Why is the pilot test considered essential?', options: ['To test survey question clarity and response latency', 'To fulfill minimum grant prerequisites', 'To verify laboratory apparatus calibrations', 'To recruit permanent research fellows'], correctAnswer: 'To test survey question clarity and response latency' },
  { id: 'l27', questionNumber: 27, type: 'text_input', prompt: 'Student presentation scheduled duration is ________ minutes.', correctAnswer: '20' },
  { id: 'l28', questionNumber: 28, type: 'text_input', prompt: 'Peer feedback forms will be submitted via the university ________ portal.', correctAnswer: 'Moodle' },
  { id: 'l29', questionNumber: 29, type: 'text_input', prompt: 'Required referencing format for this submission: ________ 7th Edition.', correctAnswer: 'APA' },
  { id: 'l30', questionNumber: 30, type: 'text_input', prompt: 'Dissertation preliminary draft word limit: ________ words.', correctAnswer: '5000' },

  // Section 4: Academic Lecture - Marine Bioluminescence (Questions 31-40)
  { id: 'l31', questionNumber: 31, type: 'text_input', prompt: 'Bioluminescence is defined as light emitted through a ________ reaction inside an organism.', correctAnswer: 'chemical' },
  { id: 'l32', questionNumber: 32, type: 'text_input', prompt: 'The primary light-emitting substrate molecule is called ________.', correctAnswer: 'luciferin' },
  { id: 'l33', questionNumber: 33, type: 'text_input', prompt: 'The catalytic enzyme accelerating this oxidation is ________.', correctAnswer: 'luciferase' },
  { id: 'l34', questionNumber: 34, type: 'multiple_choice', prompt: 'What percentage of deep-sea pelagic individuals exhibit bioluminescence?', options: ['Around 35%', 'Approximately 50%', 'Exceeding 75%', 'Nearly 90%'], correctAnswer: 'Exceeding 75%' },
  { id: 'l35', questionNumber: 35, type: 'text_input', prompt: 'Primary ecological function: Counter-illumination for ________ camouflage.', correctAnswer: 'predator' },
  { id: 'l36', questionNumber: 36, type: 'text_input', prompt: 'Anglerfish utilize a luminous lure termed an ________ to attract prey.', correctAnswer: 'esca' },
  { id: 'l37', questionNumber: 37, type: 'text_input', prompt: 'Deep ocean light wavelengths travel farthest in the blue-________ spectrum.', correctAnswer: 'green' },
  { id: 'l38', questionNumber: 38, type: 'text_input', prompt: 'Oncologists use bioluminescent reporter genes to track the spread of ________ cells.', correctAnswer: 'cancer' },
  { id: 'l39', questionNumber: 39, type: 'text_input', prompt: 'Milky glowing surface seas are caused by dense blooms of microorganisms called ________.', correctAnswer: 'dinoflagellates' },
  { id: 'l40', questionNumber: 40, type: 'text_input', prompt: 'Deep-sea bioluminescent food webs are threatened by seabed ________ and sediment plumes.', correctAnswer: 'mining' },
];

export const LISTENING_AUDIO_URLS_1: Record<number, string> = {
  1: '/audio/mock1-section1.mp3',
  2: '/audio/mock1-section2.mp3',
  3: '/audio/mock1-section3.mp3',
  4: '/audio/mock1-section4.mp3',
};

export const LISTENING_AUDIO_SCRIPTS_1: Record<number, string> = {
  1: `Section 1: Telephone conversation between a university accommodation officer (Sarah) and an incoming postgraduate student (Arthur Pendleton).
Announcer: IELTS Listening, Part 1. You will hear a telephone conversation between a university accommodation officer and an incoming postgraduate student applying for campus housing. First, you have some time to look at questions 1 to 10.
Sarah: Good morning, Westford University Accommodation Services, Sarah speaking. How can I help you with your housing inquiry today?
Arthur: Good morning, Sarah. My name is Arthur Pendleton. That is spelled P-E-N-D-L-E-T-O-N. I have just accepted my admission offer for the Master of Architecture program, and I am calling to reserve a single studio room on campus.
Sarah: Congratulations on your offer, Arthur. Let me pull up the postgraduate booking portal right away. We have several studio units available in the East Wing. Do you have any particular preference regarding the room outlook?
Arthur: Yes, if possible. Because I spend long hours sketching and working at my desk, I would really appreciate a quiet single room with a garden view, rather than one overlooking the main road.
Sarah: Let me check the floor plan. Yes, you are in luck. We have an available corner studio facing the inner courtyard garden. What date are you planning to arrive on campus?
Arthur: My international flight lands in the morning on the 24th of October, so I would like to check in that afternoon.
Sarah: Certainly, the 24th of October is now reserved. Will you be booking our short orientation stay first? How many nights do you require before the full semester lease begins?
Arthur: We initially thought three nights would be enough, but with registration workshops, let's make it 4 nights for the orientation period, please.
Sarah: Noted — 4 nights for orientation. Could I take a contact mobile number where our reception desk can reach you when you land?
Arthur: Of course. My UK mobile number is 0 7 8 9 2, 4 4 5 2 1 0.
Sarah: Thank you, I have recorded 0 7 8 9 2, 4 4 5 2 1 0 on your file. Now, the orientation package includes morning meals in the main dining hall. Do you have any dietary requirements we should pass on to the catering team?
Arthur: Yes, I do not eat meat or fish, especially in the mornings, so I would like to request the vegetarian breakfast option, please.
Sarah: No problem at all, I have selected the vegetarian breakfast option. To confirm this booking today, how would you prefer to pay the refundable deposit?
Arthur: Would it be possible to pay using my Visa credit card over the phone?
Sarah: Yes, a Visa credit card is absolutely fine. Also, since you are flying in internationally, would you like to reserve a seat on our university airport shuttle bus?
Arthur: That would be wonderful, thank you. Please book me onto the airport shuttle service.
Sarah: All arranged. One final detail for your arrival: because our main reception foyer is undergoing floor repairs that week, you will collect your electronic keycard from the North Gate security desk instead.
Arthur: Understood — the North Gate security desk. And how much is the refundable security deposit charged to my card today?
Sarah: The refundable security deposit is 150 pounds, which is returned in full at the end of your tenancy. Everything is confirmed for you, Arthur!`,

  2: `Section 2: Orientation talk by Senior Curator Clara Vance at the Royal Botanical Gardens.
Announcer: IELTS Listening, Part 2. You will hear a senior curator giving an orientation talk to visitors and volunteers at the Royal Botanical Gardens. First, you have some time to look at questions 11 to 20.
Curator: Good morning everyone, and a very warm welcome to the Royal Botanical Gardens. My name is Clara Vance, and as Senior Curator, I am delighted to guide you around our grounds today.
Curator: Before we walk along the main gravel trail, let me share a brief history of the estate. Although construction began in 1888, the Royal Botanical Gardens were officially opened to the public in the year 1894.
Curator: Today, our architectural centerpiece is the Glass Conservatory, which houses over 3,000 tropical plant species collected from the Amazon basin, Borneo, and Madagascar. If you wish to visit our newly restored Orchid Pavilion afterwards, walk immediately to the north of the central swan lake, right across from the stone footbridge.
Curator: For visitors planning to return with family later in the month, please note that we run free guided botanical walking tours every week on Sundays, departing promptly from the main sundial at ten thirty.
Curator: Whenever you are ready for refreshments, the Garden Terrace Cafe serves lunch until five o'clock. Our kitchen prides itself on sourcing all seasonal produce exclusively from certified local organic farms within thirty miles of the city.
Curator: Now, a quick note on visitor etiquette inside the humid glasshouses. Handheld cameras are welcome, however, because the walkways inside the Glass Conservatory are narrow and damp, photography with tripods is strictly prohibited, as tripods block pathways and risk damaging rare orchids.
Curator: Our weekend botanical illustration and pruning workshops for university students take place inside the Darwin Hall, located directly behind the glasshouse complex.
Curator: Should you choose to join our Annual Friends Membership today, your pass includes reciprocal free admission to 12 partner botanical gardens across the country.
Curator: Visitors frequently ask when our giant Amazon water lily can be seen in full bloom. Because it demands intense summer heat and sunlight, it flowers primarily during the month of August.
Curator: Finally, if anyone in your party becomes separated or requires assistance from visitor services, simply dial extension 304 from any green intercom post along the main path.`,

  3: `Section 3: Academic tutorial discussion between final-year students Maya and Liam and their supervisor, Professor Howard.
Announcer: IELTS Listening, Part 3. You will hear two final-year university students, Maya and Liam, discussing their dissertation proposal with their academic supervisor, Professor Howard. First, you have some time to look at questions 21 to 30.
Professor Howard: Come in, Maya and Liam, please take a seat. I have finished reviewing the draft literature review and methodology plan you submitted for your joint dissertation. Overall, it is a very encouraging start.
Maya: Thank you, Professor Howard. When Liam and I evaluated the archived dissertations from earlier cohorts, we noticed their biggest shortcoming was that they overlooked recent European studies from the last three years.
Liam: Yes, nearly every prior paper relied solely on North American surveys, whereas recent European longitudinal trials reveal very different commuter patterns.
Professor Howard: A perceptive critique. Given that your goal is to capture both quantitative passenger volumes and individual travel choices, a single survey will not suffice. For your study, I strongly advise adopting triangulated mixed methods.
Maya: So by triangulated mixed methods, you mean combining quantitative transit smartcard datasets with structured qualitative interviews?
Professor Howard: Precisely. To achieve sufficient statistical power in the quantitative survey phase, your target sample size must include at least 250 participants across the metropolitan network.
Liam: We can reach 250 participants easily by distributing questionnaires at three major rail hubs. Could you confirm the deadline for our human subjects clearance with the university ethics committee?
Professor Howard: Highlight this date in your calendar: the ethics committee approval deadline is Friday, November 14th. Do not leave it late, as the board pauses over winter.
Maya: We will aim to lodge the paperwork by November 10th to stay ahead. Once we collect the raw responses, should we run our regression modeling in S-P-S-S?
Professor Howard: Yes, the faculty requires all cohort variance analysis to be processed in S-P-S-S, and student licenses are ready in Computer Lab 4.
Liam: And before launching the full survey, your margin note emphasized running a short pilot test first?
Professor Howard: Essential. Running a pilot study with fifteen volunteers allows you to verify survey question clarity and response latency before full deployment.
Maya: Understood. Turning to next month's departmental colloquium, how long is our scheduled student presentation?
Professor Howard: Each research pair is allocated strictly 20 minutes, including five minutes for panel questions.
Liam: And where will fellow postgraduates upload their peer feedback forms afterwards?
Professor Howard: Peer evaluation forms are submitted electronically via the university Moodle portal straight after your talk. Also, ensure every reference in your bibliography strictly follows A-P-A 7th Edition formatting.
Maya: A-P-A 7th Edition, noted. Finally, what is the maximum length allowed for the preliminary draft?
Professor Howard: Your preliminary draft word limit is 5,000 words, excluding statistical appendices.`,

  4: `Section 4: University Marine Biology Lecture on Deep-Sea Bioluminescence.
Announcer: IELTS Listening, Part 4. You will hear part of a marine biology lecture on the biochemistry and ecology of deep-sea bioluminescence. First, you have some time to look at questions 31 to 40.
Lecturer: Good afternoon, everyone. In today's marine biology lecture, we descend into the mesopelagic and bathypelagic zones of the open ocean — depths below two hundred meters where sunlight vanishes — to examine one of evolution's most astonishing adaptations: marine bioluminescence.
Lecturer: In fundamental biochemical terms, bioluminescence is defined as visible light generated and emitted through a chemical reaction inside a living organism. Unlike passive fluorescence, bioluminescence creates cold light internally with almost zero thermal energy waste.
Lecturer: This biological reaction relies upon two vital molecular components. First, the primary light-emitting substrate molecule is a compound termed luciferin. Second, to accelerate the oxidation of luciferin and release photons cleanly, organisms employ a catalytic enzyme known as luciferase.
Lecturer: How widespread is living light in the deep ocean? Comprehensive surveys using remotely operated vehicles revealed that exceeding 75% of deep-sea pelagic individuals — ranging from siphonophores to bristlemouth fish — manufacture their own illumination.
Lecturer: Why has natural selection favored this ability so strongly? One primary ecological function is counter-illumination, serving as predator camouflage. By emitting dim downward light matching overhead twilight, midwater squid erase their dark silhouette from predators waiting below.
Lecturer: Conversely, bathypelagic anglerfish deploy light for active hunting. Female anglerfish dangle a fleshy, luminous lure called an esca just ahead of their jaws, enticing crustacean prey into striking range.
Lecturer: Because seawater absorbs longer red and yellow wavelengths near the surface, deep-sea organisms emit light overwhelmingly within the blue-green spectrum, centered near 470 nanometers, where light penetrates farthest through water.
Lecturer: Beyond marine ecology, bioluminescent proteins have transformed clinical medicine. Oncologists routinely insert bioluminescent reporter genes into laboratory models to monitor the spread of cancer cells non-invasively in real time.
Lecturer: Historically, sailors documented vast nocturnal milky seas stretching to the horizon — glowing surface waters created by dense blooms of microorganisms called dinoflagellates when stirred by breaking waves.
Lecturer: Today, however, these deep-sea sensory networks confront serious industrial hazards: deep-ocean seabed mining and heavy sediment plumes threaten to blind visual signaling and destabilize fragile food webs.`,
};

export const READING_PASSAGES_1: ReadingPassage[] = [
  {
    passageNumber: 1,
    title: 'The Evolution of High-Speed Rail & Sustainable Urban Mobility',
    content: `High-speed rail (HSR) represents one of the most transformative engineering feats in modern terrestrial transport. Initiated systematically in Japan with the 1964 debut of the Tokaido Shinkansen between Tokyo and Osaka as the world's first commercial high-speed railway, bullet trains demonstrated that electrified passenger rail could outpace both conventional automobiles and regional aviation over medium distances (300 to 800 kilometers).

Over subsequent decades, France’s TGV (Train à Grande Vitesse), Germany’s ICE, and more recently, the colossal high-speed rail network of China - which accounts for more than two-thirds of the world's total high-speed trackage - have redesigned national economic geographies. By linking secondary cities to megalopolis economic hubs, travel times plummeted by up to 70%, catalyzing labor mobility and regional revitalization.

From an environmental standpoint, high-speed rail is among the most energy-efficient modes of mass transport. Emitting between 80% to 90% fewer greenhouse gases per passenger-kilometer compared to short-haul aviation, electrified rail operates as a central pillar in worldwide decarbonization strategies. Aerodynamic train designs, regenerative braking systems that recapture up to 15% of kinetic energy back into the electrical grid, and ballastless track infrastructure have mitigated both acoustic disturbance and lifecycle maintenance costs.

Nevertheless, the capital expenditure required to construct dedicated high-speed corridors remains astronomical. Land acquisition, tunnel excavation through challenging geological strata, and bridge viaducts across wetlands demand billions in state subsidies. Financial viability invariably depends upon passenger density: routes connecting populous metropolitan corridors achieve operational profitability, whereas peripheral lines frequently operate at substantial fiscal deficits.`,
    questions: [
      { id: 'r1', questionNumber: 1, type: 'true_false_ng', prompt: 'The Japanese Tokaido Shinkansen was the first commercial high-speed railway in operation.', correctAnswer: 'TRUE' },
      { id: 'r2', questionNumber: 2, type: 'true_false_ng', prompt: 'China possesses less than half of the planet’s operational high-speed rail lines.', correctAnswer: 'FALSE' },
      { id: 'r3', questionNumber: 3, type: 'true_false_ng', prompt: 'Regenerative braking systems can return a portion of kinetic energy directly to the grid.', correctAnswer: 'TRUE' },
      { id: 'r4', questionNumber: 4, type: 'true_false_ng', prompt: 'Peripheral rural lines generate more profit than metropolitan city-to-city lines.', correctAnswer: 'FALSE' },
      { id: 'r5', questionNumber: 5, type: 'true_false_ng', prompt: 'Private insurance companies funded the majority of France’s initial TGV network.', correctAnswer: 'NOT GIVEN' },
      { id: 'r6', questionNumber: 6, type: 'text_input', prompt: 'Medium travel distances ideal for high-speed rail range from 300 to ________ kilometers.', correctAnswer: '800' },
      { id: 'r7', questionNumber: 7, type: 'text_input', prompt: 'Compared to regional air travel, high-speed rail reduces greenhouse emissions by up to ________ percent.', correctAnswer: '90' },
      { id: 'r8', questionNumber: 8, type: 'text_input', prompt: 'Electrified trains can recapture up to ________ percent of kinetic energy through regenerative brakes.', correctAnswer: '15' },
      { id: 'r9', questionNumber: 9, type: 'multiple_choice', prompt: 'What is highlighted as a primary geographic benefit of high-speed rail networks?', options: ['Linking secondary cities to metropolitan economic hubs', 'Eliminating all long-distance cargo trucks', 'Completely replacing intra-city subways', 'Reducing urban land values'], correctAnswer: 'Linking secondary cities to metropolitan economic hubs' },
      { id: 'r10', questionNumber: 10, type: 'multiple_choice', prompt: 'What remains the most substantial barrier to expanding high-speed rail corridors?', options: ['Astronomical capital expenditure for land and infrastructure', 'Public refusal to ride electrified trains', 'Shortage of electrical power generation', 'Severe acoustic damage to passenger hearing'], correctAnswer: 'Astronomical capital expenditure for land and infrastructure' },
      { id: 'r11', questionNumber: 11, type: 'text_input', prompt: 'Ballastless track infrastructure was engineered to lower both acoustic disturbance and ________ costs.', correctAnswer: 'maintenance' },
      { id: 'r12', questionNumber: 12, type: 'text_input', prompt: 'The first Shinkansen line linked the cities of Tokyo and ________.', correctAnswer: 'Osaka' },
      { id: 'r13', questionNumber: 13, type: 'text_input', prompt: 'Travel times between interconnected urban centres plummeted by up to ________ percent.', correctAnswer: '70' },
    ],
  },
  {
    passageNumber: 2,
    title: 'The Neurobiology of Bilingualism and Cognitive Reserve',
    content: `For much of the twentieth century, pedagogical dogma suggested that raising children in a bilingual environment would confuse language acquisition and impair cognitive development. Contemporary neuroscience and developmental psychology have thoroughly debunked this misconception. Empirical neuroimaging studies demonstrate that active multilingualism profoundly alters both structural and functional brain architecture.

At the core of the bilingual advantage is executive function - the suite of cognitive mechanisms governed by the prefrontal cortex, including working memory, cognitive flexibility, attentional inhibition, and task switching. Because both languages remain active simultaneously in the mind of a bilingual individual, the brain must continually resolve linguistic competition. Selecting words in Language A while suppressing intrusive interference from Language B demands relentless inhibitory control. Over years of practice, this mental gymnastics strengthens the brain's dorsal anterior cingulate cortex and basal ganglia.

Crucially, the benefits of bilingualism extend far into senescence. In groundbreaking clinical trials led by cognitive psychologists, lifelong bilingual patients diagnosed with neurodegenerative disorders such as Alzheimer's disease manifested clinical symptoms of dementia four to five years later than monolingual peers with identical levels of physical brain pathology. Multilingualism constructs what neuroscientists term "cognitive reserve" - an enriched neural network that permits the brain to compensate for anatomical degeneration by recruiting alternate neural pathways.`,
    questions: [
      { id: 'r14', questionNumber: 14, type: 'multiple_choice', prompt: 'What outdated 20th-century view regarding bilingual childhood was disproven?', options: ['That dual languages impair cognitive development and cause confusion', 'That children acquire accents faster than adults', 'That reading speed is superior in polyglots', 'That memory capacity decreases with age'], correctAnswer: 'That dual languages impair cognitive development and cause confusion' },
      { id: 'r15', questionNumber: 15, type: 'multiple_choice', prompt: 'Which anatomical region governs executive functions such as attentional control?', options: ['The prefrontal cortex', 'The occipital lobe', 'The cerebellum', 'The auditory cortex'], correctAnswer: 'The prefrontal cortex' },
      { id: 'r16', questionNumber: 16, type: 'true_false_ng', prompt: 'In bilingual individuals, inactive languages are completely powered down in the brain.', correctAnswer: 'FALSE' },
      { id: 'r17', questionNumber: 17, type: 'true_false_ng', prompt: 'Bilingual patients with dementia exhibit symptoms approximately 4 to 5 years later than monolinguals.', correctAnswer: 'TRUE' },
      { id: 'r18', questionNumber: 18, type: 'true_false_ng', prompt: 'Learning a third language provides greater neurological benefits than learning a second.', correctAnswer: 'NOT GIVEN' },
      { id: 'r19', questionNumber: 19, type: 'text_input', prompt: 'Suppressing interference between competing languages requires continuous ________ control.', correctAnswer: 'inhibitory' },
      { id: 'r20', questionNumber: 20, type: 'text_input', prompt: 'The protective buffer against neural degeneration built by bilingualism is called cognitive ________.', correctAnswer: 'reserve' },
      { id: 'r21', questionNumber: 21, type: 'text_input', prompt: 'Executive function includes working memory, task switching, and cognitive ________.', correctAnswer: 'flexibility' },
      { id: 'r22', questionNumber: 22, type: 'multiple_choice', prompt: 'How does cognitive reserve function in compensating for brain pathology?', options: ['By recruiting alternate neural pathways', 'By reversing cellular apoptosis', 'By preventing all physical tau protein tangles', 'By increasing skull bone density'], correctAnswer: 'By recruiting alternate neural pathways' },
      { id: 'r23', questionNumber: 23, type: 'text_input', prompt: 'Brain regions strengthened by linguistic control include the basal ganglia and anterior ________ cortex.', correctAnswer: 'cingulate' },
      { id: 'r24', questionNumber: 24, type: 'true_false_ng', prompt: 'Neuroimaging technologies confirmed alterations in both structural and functional brain networks.', correctAnswer: 'TRUE' },
      { id: 'r25', questionNumber: 25, type: 'text_input', prompt: 'Bilingual patients retained clinical independence despite having equivalent levels of brain ________.', correctAnswer: 'pathology' },
      { id: 'r26', questionNumber: 26, type: 'text_input', prompt: 'Executive functions are continuously trained through mental ________.', correctAnswer: 'gymnastics' },
    ],
  },
  {
    passageNumber: 3,
    title: 'Artificial Intelligence and Supercomputing in Planetary Climate Forecasting',
    content: `Numerical climate forecasting has historically relied upon deterministic physical equations governing thermodynamics, hydrodynamics, and radiation transfer across discretized atmospheric grids. Global Circulation Models (GCMs) divide the planet into three-dimensional grid cells, commonly spanning 50 to 100 square kilometers. However, localized atmospheric phenomena - such as cumulonimbus cloud convection, aerosol nucleation, and microclimatic precipitation - operate at spatial scales far smaller than conventional grid resolutions, forcing climatologists to approximate these variables through parameterizations.

Enter machine learning and deep neural networks. By training on petabytes of satellite telemetry, ocean sensor buoys, and historical meteorological reanalysis datasets spanning over a century, modern artificial intelligence models (such as Fourier Neural Operators and diffusion forecasting models) can simulate atmospheric trajectories at speedups exceeding 1,000 to 10,000 times that of traditional supercomputer solvers. Where standard ensemble simulations once required days of high-performance computing clusters, neural models produce 15-day extreme weather outlooks in mere seconds.

Nonetheless, leading meteorologists caution against discarding physical principles entirely. Deep neural networks remain "black boxes" vulnerable to out-of-distribution hallucinations when presented with unprecedented climate tipping points, such as the sudden collapse of the Atlantic Meridional Overturning Circulation (AMOC). Consequently, the vanguard of climate science is hybrid physics-informed neural networks (PINNs), which embed thermodynamic conservation laws directly into neural loss functions, safeguarding forecasting integrity.`,
    questions: [
      { id: 'r27', questionNumber: 27, type: 'multiple_choice', prompt: 'What traditional limitation exists in Global Circulation Models (GCMs)?', options: ['Grid cells are too coarse to resolve microscale phenomena directly', 'They refuse to use differential equations', 'They only measure atmospheric radiation, not moisture', 'They operate solely on satellite photographs'], correctAnswer: 'Grid cells are too coarse to resolve microscale phenomena directly' },
      { id: 'r28', questionNumber: 28, type: 'multiple_choice', prompt: 'How much faster can certain AI climate simulators operate compared to traditional numerical solvers?', options: ['10 to 50 times', '100 to 500 times', '1,000 to 10,000 times', 'Over 1,000,000 times'], correctAnswer: '1,000 to 10,000 times' },
      { id: 'r29', questionNumber: 29, type: 'true_false_ng', prompt: 'Neural climate models generate 15-day medium-range weather predictions within seconds.', correctAnswer: 'TRUE' },
      { id: 'r30', questionNumber: 30, type: 'true_false_ng', prompt: 'Pure deep neural networks never experience hallucinations during unprecedented weather events.', correctAnswer: 'FALSE' },
      { id: 'r31', questionNumber: 31, type: 'true_false_ng', prompt: 'The AMOC is expected to shut down before the year 2030.', correctAnswer: 'NOT GIVEN' },
      { id: 'r32', questionNumber: 32, type: 'text_input', prompt: 'Standard GCM grid cells commonly span 50 to ________ square kilometers.', correctAnswer: '100' },
      { id: 'r33', questionNumber: 33, type: 'text_input', prompt: 'Sub-grid phenomena that cannot be directly modeled are approximated via ________.', correctAnswer: 'parameterizations' },
      { id: 'r34', questionNumber: 34, type: 'text_input', prompt: 'Modern neural architectures used include diffusion models and Fourier ________ Operators.', correctAnswer: 'Neural' },
      { id: 'r35', questionNumber: 35, type: 'text_input', prompt: 'Hybrid models that combine physics with machine learning are abbreviated as ________.', correctAnswer: 'PINNs' },
      { id: 'r36', questionNumber: 36, type: 'text_input', prompt: 'In PINNs, thermodynamic conservation laws are embedded directly into neural ________ functions.', correctAnswer: 'loss' },
      { id: 'r37', questionNumber: 37, type: 'multiple_choice', prompt: 'Why are pure machine learning models considered risky for climate tipping points?', options: ['They lack physical constraints and may hallucinate out-of-distribution events', 'They consume too much electricity during inference', 'They cannot process ocean buoy measurements', 'They are prohibited by international meteorological treaties'], correctAnswer: 'They lack physical constraints and may hallucinate out-of-distribution events' },
      { id: 'r38', questionNumber: 38, type: 'true_false_ng', prompt: 'Deep neural networks were trained using over a century of historical meteorological reanalysis data.', correctAnswer: 'TRUE' },
      { id: 'r39', questionNumber: 39, type: 'text_input', prompt: 'AMOC stands for Atlantic Meridional ________ Circulation.', correctAnswer: 'Overturning' },
      { id: 'r40', questionNumber: 40, type: 'text_input', prompt: 'Cumulonimbus cloud convection is categorized as a ________ atmospheric phenomenon.', correctAnswer: 'localized' },
    ],
  },
];

export const WRITING_TASKS_1: WritingTasks = {
  task1: {
    title: 'Academic Writing Task 1',
    instructions: 'You should spend about 20 minutes on this task. Write at least 150 words.',
    prompt: `The chart below illustrates the proportion of international tertiary students enrolled across five leading host destinations (United Kingdom, Australia, Canada, Germany, and the United States) between 2015 and 2025.

Summarise the information by selecting and reporting the main features, and make comparisons where relevant.`,
    chartDescription: `Data Summary:
- United States: 2015 (28%), 2020 (24%), 2025 (22%) - Steady moderate decline
- United Kingdom: 2015 (18%), 2020 (19%), 2025 (21%) - Gradual steady growth
- Australia: 2015 (12%), 2020 (16%), 2025 (17%) - Notable expansion
- Canada: 2015 (8%), 2020 (14%), 2025 (18%) - Rapid continuous surge
- Germany: 2015 (6%), 2020 (8%), 2025 (9%) - Consistent moderate growth`,
    minimumWords: 150,
    timeMinutes: 20,
  },
  task2: {
    title: 'Academic Writing Task 2',
    instructions: 'You should spend about 40 minutes on this task. Write at least 250 words.',
    prompt: `Some educational commentators argue that university curricula should strictly focus on delivering vocational skills that directly prepare graduates for employment. Others believe that the fundamental purpose of higher education is to cultivate critical thinking, intellectual curiosity, and broad academic knowledge regardless of direct career utility.

Discuss both views and give your own opinion. Include relevant examples from your knowledge or experience.`,
    minimumWords: 250,
    timeMinutes: 40,
  },
};

export const SPEAKING_PROMPTS_1: SpeakingSections = {
  part1: {
    title: 'Part 1: Introduction and Interview (4-5 minutes)',
    description: 'The examiner will ask you general questions about yourself and a range of familiar topics such as your studies, hometown, daily habits, and technology.',
    questions: [
      'Could you tell me your full name and what university or subject you are currently studying?',
      'Why did you choose this field of study, and what do you find most fascinating about it?',
      'Do you prefer studying alone in a quiet room or collaborating with study groups? Why?',
      'How has technology changed the way students in Bangladesh prepare for international examinations?',
    ],
  },
  part2: {
    title: 'Part 2: Long Turn / Cue Card (3-4 minutes)',
    prepTimeSeconds: 60,
    speakingTimeSeconds: 120,
    cueCard: {
      topic: 'Describe a significant academic or personal challenge you encountered and successfully overcame.',
      bulletPoints: [
        'What the challenge was and when it happened',
        'Why it was particularly difficult or stressful for you',
        'What specific steps or strategies you took to overcome it',
        'And explain what valuable lesson you learned from that experience.',
      ],
    },
  },
  part3: {
    title: 'Part 3: Two-Way Discussion (4-5 minutes)',
    description: 'The examiner will ask broader, abstract questions linked to the theme in Part 2.',
    questions: [
      'In your opinion, what qualities distinguish individuals who handle academic adversity well from those who give up easily?',
      'How significant is the role of mentors or academic advisors in helping university students navigate setbacks?',
      'Do you think modern educational institutions focus sufficiently on teaching resilience and problem-solving, or is the emphasis still largely on memorization?',
      'How might workplace challenges in the next decade differ from those faced by graduates today?',
    ],
  },
};

// ============================================================================
// MOCK TEST 2: OFFICIAL IELTS ACADEMIC MOCK TEST 2 (100% DISTINCT)
// ============================================================================

export const LISTENING_QUESTIONS_2: QuestionItem[] = [
  // Section 1: Northgate Community Health Clinic Registration (Questions 1-10)
  { id: 'm2_l1', questionNumber: 1, type: 'text_input', prompt: 'New Patient Surname: Marcus ________', correctAnswer: 'Henderson' },
  { id: 'm2_l2', questionNumber: 2, type: 'text_input', prompt: 'Residential Street Address: 42 ________ Avenue', correctAnswer: 'Elmwood' },
  { id: 'm2_l3', questionNumber: 3, type: 'text_input', prompt: 'Date of Birth: 15th of ________, 1998', correctAnswer: 'July' },
  { id: 'm2_l4', questionNumber: 4, type: 'text_input', prompt: 'Current Full-Time Occupation: ________ engineer', correctAnswer: 'civil' },
  { id: 'm2_l5', questionNumber: 5, type: 'text_input', prompt: 'Severe Medication Allergy Flagged: ________', correctAnswer: 'penicillin' },
  { id: 'm2_l6', questionNumber: 6, type: 'multiple_choice', prompt: 'When is Marcus’s initial registration check-up scheduled?', options: ['Monday afternoon', 'Tuesday evening', 'Thursday morning', 'Friday morning'], correctAnswer: 'Thursday morning' },
  { id: 'm2_l7', questionNumber: 7, type: 'text_input', prompt: 'Assigned General Practitioner: Dr. Eleanor ________', correctAnswer: 'Vance' },
  { id: 'm2_l8', questionNumber: 8, type: 'text_input', prompt: 'Required Proof of Address Document: Recent ________ bill', correctAnswer: 'utility' },
  { id: 'm2_l9', questionNumber: 9, type: 'text_input', prompt: 'Patient Car Park Location: Directly behind the ________', correctAnswer: 'pharmacy' },
  { id: 'm2_l10', questionNumber: 10, type: 'text_input', prompt: 'Optional Full Blood Screening Profile Fee: £________', correctAnswer: '35' },

  // Section 2: Riverside Cultural Center Reopening Tour (Questions 11-20)
  { id: 'm2_l11', questionNumber: 11, type: 'multiple_choice', prompt: 'What was the Riverside Cultural Center building originally used for in the 19th century?', options: ['A royal naval warehouse', 'A textile mill', 'A municipal grain silo', 'A railway locomotive depot'], correctAnswer: 'A textile mill' },
  { id: 'm2_l12', questionNumber: 12, type: 'text_input', prompt: 'The 400-seat Main Auditorium is situated on the ________ floor.', correctAnswer: 'ground' },
  { id: 'm2_l13', questionNumber: 13, type: 'text_input', prompt: 'Evening pottery and ceramic throwing classes take place in the ________ Wing Studio.', correctAnswer: 'West' },
  { id: 'm2_l14', questionNumber: 14, type: 'text_input', prompt: 'Friday’s autumn photography exhibition celebrates 40 years of local ________ history.', correctAnswer: 'maritime' },
  { id: 'm2_l15', questionNumber: 15, type: 'text_input', prompt: 'Saturday morning children’s interactive art workshops are completely ________ of charge.', correctAnswer: 'free' },
  { id: 'm2_l16', questionNumber: 16, type: 'multiple_choice', prompt: 'What special feature does the third-level rooftop cafe offer?', options: ['A panoramic view of the harbor', 'Live classical piano recitals', 'An indoor botanical conservatory', 'Private study booths'], correctAnswer: 'A panoramic view of the harbor' },
  { id: 'm2_l17', questionNumber: 17, type: 'text_input', prompt: 'Annual Patron Membership costs £________ per year.', correctAnswer: '60' },
  { id: 'm2_l18', questionNumber: 18, type: 'text_input', prompt: 'Forty covered ________ racks have been installed outside the south entrance.', correctAnswer: 'bicycle' },
  { id: 'm2_l19', questionNumber: 19, type: 'text_input', prompt: 'During live acoustic performances, mobile phones must be switched to ________ mode.', correctAnswer: 'silent' },
  { id: 'm2_l20', questionNumber: 20, type: 'text_input', prompt: 'Green volunteer application packs can be collected from the ________ desk.', correctAnswer: 'information' },

  // Section 3: Campus Renewable Microgrid Capstone Project (Questions 21-30)
  { id: 'm2_l21', questionNumber: 21, type: 'multiple_choice', prompt: 'What was the students’ main technical challenge with the rooftop solar microgrid?', options: ['Inverter overheating at night', 'Voltage fluctuations during peak cloud cover', 'Corrosion on rooftop mounting brackets', 'Excessive transformer acoustic hum'], correctAnswer: 'Voltage fluctuations during peak cloud cover' },
  { id: 'm2_l22', questionNumber: 22, type: 'multiple_choice', prompt: 'Which battery storage chemistry did Chloe and Ethan select for the buffer bank?', options: ['Lead-acid gel cells', 'Sodium-sulfur molten salt', 'Lithium iron phosphate', 'Nickel-cadmium arrays'], correctAnswer: 'Lithium iron phosphate' },
  { id: 'm2_l23', questionNumber: 23, type: 'text_input', prompt: 'Smart current sensors were installed across the Engineering ________ building.', correctAnswer: 'Annex' },
  { id: 'm2_l24', questionNumber: 24, type: 'text_input', prompt: 'Continuous power demand was logged over a ________-day monitoring window.', correctAnswer: '14' },
  { id: 'm2_l25', questionNumber: 25, type: 'text_input', prompt: 'The predictive control simulation was modeled in ________ Simulink.', correctAnswer: 'MATLAB' },
  { id: 'm2_l26', questionNumber: 26, type: 'text_input', prompt: 'Pre-cooling cycle optimization achieved a peak energy reduction of ________ percent.', correctAnswer: '22' },
  { id: 'm2_l27', questionNumber: 27, type: 'text_input', prompt: 'The undergraduate research grant application closes on ________ 31st.', correctAnswer: 'March' },
  { id: 'm2_l28', questionNumber: 28, type: 'multiple_choice', prompt: 'What does Dr. Patel advise bringing to the final faculty symposium?', options: ['A working scale prototype', 'Printed source code binders', 'A 3D animation video only', 'Raw spreadsheet printouts'], correctAnswer: 'A working scale prototype' },
  { id: 'm2_l29', questionNumber: 29, type: 'text_input', prompt: 'Written report section requiring expansion: ________ analysis.', correctAnswer: 'cost-benefit' },
  { id: 'm2_l30', questionNumber: 30, type: 'text_input', prompt: 'The final engineering report must not exceed ________ pages.', correctAnswer: '30' },

  // Section 4: High-Speed Rail Engineering & Economics Lecture (Questions 31-40)
  { id: 'm2_l31', questionNumber: 31, type: 'text_input', prompt: 'The modern era of high-speed passenger rail began in October 1964 in ________.', correctAnswer: 'Japan' },
  { id: 'm2_l32', questionNumber: 32, type: 'text_input', prompt: 'To solve tunnel boom, engineers redesigned the locomotive nose cone after the beak of the ________ bird.', correctAnswer: 'kingfisher' },
  { id: 'm2_l33', questionNumber: 33, type: 'text_input', prompt: 'Modern high-speed corridors rely on continuous ________ rail laid on concrete slabs.', correctAnswer: 'welded' },
  { id: 'm2_l34', questionNumber: 34, type: 'text_input', prompt: 'High-speed lines require a wide minimum curve radius of at least ________ meters.', correctAnswer: '4000' },
  { id: 'm2_l35', questionNumber: 35, type: 'text_input', prompt: 'Trains draw high-voltage alternating current from overhead wires via a roof-mounted ________.', correctAnswer: 'pantograph' },
  { id: 'm2_l36', questionNumber: 36, type: 'text_input', prompt: 'During deceleration, bullet trains use ________ braking to feed electricity back into the grid.', correctAnswer: 'regenerative' },
  { id: 'm2_l37', questionNumber: 37, type: 'multiple_choice', prompt: 'Over what intercity distance is high-speed rail most competitive with commercial aviation?', options: ['Under 100 kilometers', 'Between 300 and 800 kilometers', 'Between 1,500 and 2,500 kilometers', 'Over 3,000 kilometers'], correctAnswer: 'Between 300 and 800 kilometers' },
  { id: 'm2_l38', questionNumber: 38, type: 'text_input', prompt: 'Shifting from short-haul flights to electrified rail cuts carbon emissions by up to ________ percent.', correctAnswer: '75' },
  { id: 'm2_l39', questionNumber: 39, type: 'text_input', prompt: 'Routing tracks across soft alluvial floodplains risks land ________ and soil liquefaction.', correctAnswer: 'subsidence' },
  { id: 'm2_l40', questionNumber: 40, type: 'text_input', prompt: 'High-speed rail acts as a catalyst for regional economic ________ across secondary cities.', correctAnswer: 'decentralization' },
];

export const LISTENING_AUDIO_URLS_2: Record<number, string> = {
  1: '/audio/mock2-section1.mp3',
  2: '/audio/mock2-section2.mp3',
  3: '/audio/mock2-section3.mp3',
  4: '/audio/mock2-section4.mp3',
};

export const LISTENING_AUDIO_SCRIPTS_2: Record<number, string> = {
  1: `Section 1: Conversation between a receptionist (Fiona) at the Northgate Community Health Clinic and a new resident (Marcus Henderson).
Announcer: IELTS Listening, Part 1. You will hear a telephone conversation between a medical clinic receptionist and a new resident registering as a patient. First, you have some time to look at questions 1 to 10.
Fiona: Good morning, Northgate Community Health Clinic, Fiona speaking. How can I help you today?
Marcus: Hello, Fiona. We moved into the neighborhood earlier this week, and I would like to register as a new patient and schedule an initial health check.
Fiona: Welcome to Northgate. I can certainly set up your patient file right away. Could I start by taking your surname, please?
Marcus: Yes, my surname is Henderson, spelled H-E-N-D-E-R-S-O-N. First name Marcus.
Fiona: Thank you, Marcus. And what is your current residential street address?
Marcus: I live at 42 Elmwood Avenue, right opposite the primary school.
Fiona: Got it — 42 Elmwood Avenue. Could you give me your date of birth as well?
Marcus: Yes, it is the 15th of July, 1998.
Fiona: Fifteenth of July, 1998. And what is your current full-time occupation for our demographic records?
Marcus: I work as a civil engineer for the regional water authority.
Fiona: Lovely. Before booking the doctor, I must record any known medication allergies in your medical file. Are you allergic to any drugs?
Marcus: Yes, I have a severe allergy to penicillin, so please flag that prominently on my chart.
Fiona: I have added penicillin to your red allergy alert box. Now, for your routine registration check-up, when would suit you best?
Marcus: Since I work out on construction sites early in the week, Thursday morning would be ideal for me.
Fiona: Let me check Thursday morning. Yes, we have a nine-fifteen appointment open. Do you have a preferred general practitioner?
Marcus: My neighbor highly recommended Doctor Eleanor Vance, if she is accepting new patients.
Fiona: Yes, Doctor Vance is available at nine-fifteen on Thursday. For your first appointment, please bring photo ID alongside one proof of address, such as a recent utility bill.
Marcus: I already have my electricity utility bill ready in my folder. Also, if I drive over, where is the patient car park?
Fiona: Our patient car park sits directly behind the pharmacy next door, and parking is complimentary for two hours.
Marcus: Behind the pharmacy, great. And how much does the optional comprehensive blood screening profile cost?
Fiona: The optional full blood screening profile is 35 pounds. You are all booked for Thursday morning with Doctor Vance, Marcus!`,

  2: `Section 2: Director David Thorne introducing the newly renovated Riverside Cultural Center to local residents.
Announcer: IELTS Listening, Part 2. You will hear the director of the newly restored Riverside Cultural Center welcoming local residents on an orientation tour. First, you have some time to look at questions 11 to 20.
Director: Good evening, everyone, and thank you for joining the grand reopening tour of the Riverside Cultural Center. My name is David Thorne, Center Director.
Director: Many of you will recognize this red-brick riverfront landmark. Long before the council converted it into an arts hub, this building operated during the nineteenth century as a textile mill, powered by the river current.
Director: After our eighteen-month architectural restoration, every discipline enjoys purpose-built acoustics. The four-hundred-seat Main Auditorium for symphony concerts and theatre lies right here on the ground floor.
Director: If you have enrolled in evening pottery and ceramic throwing classes, head down to the West Wing Studio, which houses three brand-new electric kilns.
Director: This Friday evening launches our autumn photography exhibition, showcasing forty years of local maritime history and dockside trade.
Director: I also have exciting news for young families: every Saturday morning between ten and noon, children under twelve may attend interactive art workshops completely free of charge, with all materials supplied.
Director: After viewing the galleries, be sure to visit the rooftop cafe on the third level, whose glass terrace offers a panoramic view of the harbor.
Director: Residents who wish to support our arts program year-round can purchase an Annual Patron Membership for 60 pounds per year, including priority seat booking and a twenty percent bookshop discount.
Director: To promote green commuting, we have built forty covered bicycle racks outside the south entrance, monitored by security cameras.
Director: One quick reminder before entering the halls: during live acoustic performances, mobile phones must remain switched to silent mode.
Director: Finally, anyone eager to serve as a gallery steward or event helper can collect a green volunteer application pack from the atrium information desk. Enjoy your tour!`,

  3: `Section 3: Electrical engineering students Chloe and Ethan discussing their renewable microgrid capstone project with Doctor Patel.
Announcer: IELTS Listening, Part 3. You will hear two electrical engineering students, Chloe and Ethan, reviewing their renewable microgrid capstone project with their advisor, Doctor Patel. First, you have some time to look at questions 21 to 30.
Dr. Patel: Hello Chloe, hello Ethan, come on in. I have examined the telemetry logs from your campus renewable microgrid prototype. How are the field tests progressing?
Chloe: Mostly smoothly, Doctor Patel, though we encountered a significant technical challenge last week. With our rooftop solar microgrid, rapid voltage fluctuations during peak cloud cover occur whenever cumulus clouds abruptly shade the panels.
Ethan: Right — when irradiance drops sixty percent in seconds, the inverter struggles to hold bus frequency steady without pulling grid power.
Dr. Patel: A classic microgrid transient challenge. To cushion those steep dips, which battery storage chemistry did you choose for the buffer bank?
Chloe: After evaluating thermal safety and cycle life, we opted for lithium iron phosphate battery cells, which tolerate high-rate cycling without thermal runaway.
Dr. Patel: Sound engineering judgment. Where did you deploy your real-world load demand metering over the last fortnight?
Ethan: We fitted smart current sensors throughout the Engineering Annex building, tracking both laboratory benches and climate chillers.
Chloe: And we captured continuous demand telemetry across a clean 14-day monitoring window covering weekdays and weekends.
Dr. Patel: Thorough data collection. Which simulation suite is driving your load-balancing control model?
Ethan: We coded our predictive control simulation inside MATLAB Simulink, allowing side-by-side tests of three dispatch strategies.
Chloe: Encouragingly, shifting the HVAC chiller pre-cooling schedule forward thirty minutes delivered a peak energy reduction of 22 percent.
Dr. Patel: Twenty-two percent peak shaving is strong, publishable performance. Keep in mind that the undergraduate research grant for your hardware enclosure closes on March 31st.
Ethan: Our budget form is nearly ready. For next month's final faculty symposium, should we emphasize software slides or display the physical inverter board?
Dr. Patel: Evaluators respond far better to working hardware, so definitely bring a working scale prototype alongside your poster.
Chloe: We will mount the controller onto an acrylic demonstration panel. In our written report, which section needs further development?
Dr. Patel: Your differential equations are spotless, but you must expand the cost-benefit analysis section so campus engineers can evaluate the investment payback period.
Ethan: We will build a five-year financial amortization table tonight. Finally, what is the upper page limit for the engineering report?
Dr. Patel: Your final submission must not exceed 30 pages, schematics included. Well done, both of you!`,

  4: `Section 4: Academic engineering lecture on the history, physics, and economic impact of high-speed rail networks.
Announcer: IELTS Listening, Part 4. You will hear part of a civil engineering lecture on the development, aerodynamics, and economic effects of high-speed rail networks. First, you have some time to look at questions 31 to 40.
Lecturer: Good morning, everyone. Today we examine sustainable intercity infrastructure by exploring the engineering principles behind high-speed rail systems.
Lecturer: The modern age of high-speed passenger rail opened in October 1964 in Japan, when the Tokaido Shinkansen began carrying passengers between Tokyo and Osaka.
Lecturer: As operating speeds climbed beyond two hundred and fifty kilometers per hour, engineers faced intense aerodynamic pressure waves inside tunnels, known as tunnel boom. To eliminate this acoustic shock, Japanese designers reshaped the train nose cone by mimicking the streamlined beak of the kingfisher bird, which dives into water with virtually zero splash.
Lecturer: Down on the permanent way, traditional jointed rails created severe vibration and bolt fatigue. Consequently, contemporary high-speed lines rely on continuous welded rail anchored onto reinforced concrete slabs, removing noisy expansion gaps altogether.
Lecturer: Moreover, because lateral centrifugal force climbs with the square of velocity, high-speed routes require an exceptionally broad minimum curve radius of at least 4,000 meters with precision banked turns.
Lecturer: How does electrical energy reach a locomotive traveling at three hundred kilometers per hour? High-speed trains collect high-voltage alternating current from overhead catenary cables through a spring-loaded roof pantograph keeping unbroken sliding contact.
Lecturer: Braking systems also required innovation. Rather than relying solely on friction discs that overheat under a heavy trainset, bullet trains apply regenerative braking, reversing traction motors into generators that feed electricity back into the overhead supply during deceleration.
Lecturer: Economically, transport studies confirm that high-speed rail outperforms commercial aviation most decisively over intercity distances between 300 and 800 kilometers, avoiding distant airport transfers.
Lecturer: Environmentally, replacing short-haul regional flights with electric bullet trains slashes carbon dioxide emissions per passenger-kilometer by up to 75 percent.
Lecturer: Yet major geotechnical hurdles persist across soft alluvial river valleys, where land subsidence and soil liquefaction require deep concrete foundation piles driven to bedrock.
Lecturer: Ultimately, fast rail stimulates regional economic decentralization, letting secondary provincial cities thrive within easy commuting range of national capitals.`,
};

export const LISTENING_QUESTIONS_3: QuestionItem[] = [
  // Section 1: Riverside Sports & Aquatic Center Membership (Questions 1-10)
  { id: 'm3_l1', questionNumber: 1, type: 'text_input', prompt: 'Member Surname: Ms. Elena ________', correctAnswer: 'Rostova' },
  { id: 'm3_l2', questionNumber: 2, type: 'text_input', prompt: 'Selected Membership Package: ________ tier', correctAnswer: 'Platinum' },
  { id: 'm3_l3', questionNumber: 3, type: 'text_input', prompt: 'Residential Street Address: 42 ________ Road', correctAnswer: 'Crescent' },
  { id: 'm3_l4', questionNumber: 4, type: 'text_input', prompt: 'Membership Start Date: 15th of ________', correctAnswer: 'November' },
  { id: 'm3_l5', questionNumber: 5, type: 'text_input', prompt: 'Preferred Day for Fitness Assessment: ________', correctAnswer: 'Wednesday' },
  { id: 'm3_l6', questionNumber: 6, type: 'multiple_choice', prompt: 'What previous sports injury does Elena mention?', options: ['Ankle sprain', 'Mild shoulder strain', 'Lower back stiffness', 'Knee ligament tear'], correctAnswer: 'Mild shoulder strain' },
  { id: 'm3_l7', questionNumber: 7, type: 'text_input', prompt: 'First group activity she wants to join: Morning ________ club', correctAnswer: 'rowing' },
  { id: 'm3_l8', questionNumber: 8, type: 'text_input', prompt: 'Refundable locker key deposit: £________', correctAnswer: '25' },
  { id: 'm3_l9', questionNumber: 9, type: 'text_input', prompt: 'Emergency contact relationship: ________', correctAnswer: 'brother' },
  { id: 'm3_l10', questionNumber: 10, type: 'text_input', prompt: 'Monthly subscription fee of £65 paid via: direct ________', correctAnswer: 'debit' },

  // Section 2: National Maritime Heritage Museum Orientation (Questions 11-20)
  { id: 'm3_l11', questionNumber: 11, type: 'multiple_choice', prompt: 'In which year was the main museum building originally constructed as a naval warehouse?', options: ['1798', '1854', '1892', '1914'], correctAnswer: '1854' },
  { id: 'm3_l12', questionNumber: 12, type: 'text_input', prompt: 'The restored clipper ship exhibition is moored at Dry Dock ________.', correctAnswer: '3' },
  { id: 'm3_l13', questionNumber: 13, type: 'text_input', prompt: 'Scenic harbor boat tours depart every hour from Pier ________.', correctAnswer: 'B' },
  { id: 'm3_l14', questionNumber: 14, type: 'text_input', prompt: 'The interactive navigation simulator is situated on the ________ floor.', correctAnswer: 'second' },
  { id: 'm3_l15', questionNumber: 15, type: 'text_input', prompt: 'Today’s 2:30 PM documentary focuses on historic ________ along the Atlantic coast.', correctAnswer: 'lighthouses' },
  { id: 'm3_l16', questionNumber: 16, type: 'multiple_choice', prompt: 'Where is flash photography strictly forbidden?', options: ['The submarine deck', 'The rare maps gallery', 'The central atrium', 'The harbour terrace'], correctAnswer: 'The rare maps gallery' },
  { id: 'm3_l17', questionNumber: 17, type: 'text_input', prompt: 'Complimentary audio guides are available in ________ languages.', correctAnswer: '8' },
  { id: 'm3_l18', questionNumber: 18, type: 'text_input', prompt: 'Family ticket holders receive a ________ percent discount at the Harbourview Restaurant.', correctAnswer: '15' },
  { id: 'm3_l19', questionNumber: 19, type: 'text_input', prompt: 'Children’s maritime knot-tying workshops take place in the ________ room.', correctAnswer: 'compass' },
  { id: 'm3_l20', questionNumber: 20, type: 'text_input', prompt: 'The museum gift shop is located adjacent to the ________ Gate.', correctAnswer: 'West' },

  // Section 3: Urban Vertical Farming Architecture Project (Questions 21-30)
  { id: 'm3_l21', questionNumber: 21, type: 'multiple_choice', prompt: 'What did the students’ energy audit identify as the largest operational expense?', options: ['Automated seed conveyors', 'Artificial LED lighting', 'Rainwater filtration pumps', 'Roof structural reinforcement'], correctAnswer: 'Artificial LED lighting' },
  { id: 'm3_l22', questionNumber: 22, type: 'text_input', prompt: 'Recirculating hydroponic trays reduce water consumption by ________ percent compared to soil farming.', correctAnswer: '95' },
  { id: 'm3_l23', questionNumber: 23, type: 'text_input', prompt: 'Most economically viable culinary herb in their simulation: ________', correctAnswer: 'basil' },
  { id: 'm3_l24', questionNumber: 24, type: 'multiple_choice', prompt: 'How does the proposed building warm its greenhouse floors during winter?', options: ['Capturing waste heat from basement server rooms', 'Burning agricultural biomass pellets', 'Importing municipal district steam', 'Using diesel backup generators'], correctAnswer: 'Capturing waste heat from basement server rooms' },
  { id: 'm3_l25', questionNumber: 25, type: 'text_input', prompt: 'Aeroponic misting accelerated root oxygenation by ________ percent.', correctAnswer: '30' },
  { id: 'm3_l26', questionNumber: 26, type: 'text_input', prompt: 'Aeroponic nozzles require regular maintenance to prevent mineral ________.', correctAnswer: 'decalcification' },
  { id: 'm3_l27', questionNumber: 27, type: 'text_input', prompt: 'The students analyzed a commercial sky-farm prototype located in ________.', correctAnswer: 'Singapore' },
  { id: 'm3_l28', questionNumber: 28, type: 'text_input', prompt: 'Final architectural blueprints must be uploaded in ________ format.', correctAnswer: 'AutoCAD' },
  { id: 'm3_l29', questionNumber: 29, type: 'text_input', prompt: 'Submission deadline for the blueprints is Wednesday, the 10th of ________.', correctAnswer: 'December' },
  { id: 'm3_l30', questionNumber: 30, type: 'text_input', prompt: 'Maximum faculty grant budget for the scale model: £________', correctAnswer: '1200' },

  // Section 4: Enhanced Geothermal Systems Lecture (Questions 31-40)
  { id: 'm3_l31', questionNumber: 31, type: 'text_input', prompt: 'Geothermal power plants achieve a year-round capacity factor exceeding ________ percent.', correctAnswer: '90' },
  { id: 'm3_l32', questionNumber: 32, type: 'text_input', prompt: 'Enhanced Geothermal Systems drill deep into hot dry crystalline rock, specifically ________.', correctAnswer: 'granite' },
  { id: 'm3_l33', questionNumber: 33, type: 'text_input', prompt: 'Target drilling depth ranges from 3 to ________ kilometers below the Earth’s surface.', correctAnswer: '5' },
  { id: 'm3_l34', questionNumber: 34, type: 'multiple_choice', prompt: 'How do engineers create an artificial subsurface heat exchanger?', options: ['By pumping high-pressure water to open microscopic fractures', 'By detonating chemical explosives in volcanic craters', 'By laying copper pipes along the ocean floor', 'By melting surface glaciers'], correctAnswer: 'By pumping high-pressure water to open microscopic fractures' },
  { id: 'm3_l35', questionNumber: 35, type: 'text_input', prompt: 'Moderate-temperature fields utilize a ________ cycle power plant.', correctAnswer: 'binary' },
  { id: 'm3_l36', questionNumber: 36, type: 'text_input', prompt: 'The secondary working fluid with a low boiling point mentioned is ________.', correctAnswer: 'isobutane' },
  { id: 'm3_l37', questionNumber: 37, type: 'text_input', prompt: 'New millimeter-wave ________ drilling vaporizes rock without mechanical bit wear.', correctAnswer: 'plasma' },
  { id: 'm3_l38', questionNumber: 38, type: 'text_input', prompt: 'Seismic arrays monitor fluid injection to prevent induced ________.', correctAnswer: 'seismicity' },
  { id: 'm3_l39', questionNumber: 39, type: 'text_input', prompt: 'Valuable battery metal extracted from deep geothermal brines: ________', correctAnswer: 'lithium' },
  { id: 'm3_l40', questionNumber: 40, type: 'text_input', prompt: 'Iceland generates approximately ________ percent of its electricity from geothermal reservoirs.', correctAnswer: '25' },
];

export const LISTENING_AUDIO_SCRIPTS_3: Record<number, string> = {
  1: `Section 1: Conversation between a receptionist at the Riverside Sports and Aquatic Center and a new member named Elena Rostova.
Receptionist: Good afternoon, Riverside Sports and Aquatic Center. How can I help you today?
Elena: Hello! I recently moved to the neighborhood and I would like to register for an annual membership. My name is Elena Rostova. That is spelt R-O-S-T-O-V-A.
Receptionist: Welcome, Ms. Rostova. Which membership tier are you interested in? We offer Peak, Off-Peak, and our all-inclusive Platinum package.
Elena: I would like the Platinum membership tier so I can use both the Olympic swimming pool and the evening fitness studios.
Receptionist: Excellent choice. What is your current residential street address?
Elena: I live at 42 Crescent Road. That is C-R-E-S-C-E-N-T Road.
Receptionist: And what date would you like your membership to start?
Elena: Please set the start date for the 15th of November.
Receptionist: Great. Before using the gym equipment, all new members attend a complimentary fitness assessment. Which day of the week suits you best?
Elena: I am free on Wednesday evenings after work, so let us book the assessment for Wednesday.
Receptionist: Do you have any previous sports injuries or medical conditions our trainers should note?
Elena: Only a mild shoulder strain from playing tennis last year, nothing serious, just a mild shoulder strain.
Receptionist: Noted. Which group class would you like to join first?
Elena: I am really keen to join the morning rowing club on the river.
Receptionist: The rowing club is very popular! Also, if you need a permanent locker in the changing room, there is a refundable locker key deposit of 25 pounds.
Elena: Yes, I will pay the 25 pounds locker deposit. For my emergency contact, please list my brother, and the monthly subscription fee of 65 pounds can be paid by direct debit.`,

  2: `Section 2: Curator giving an orientation talk to visitors at the National Maritime Heritage Museum.
Curator: Welcome aboard, everyone, to the National Maritime Heritage Museum. Our main exhibition building was originally constructed in 1854 as a royal naval rope-making warehouse before being converted into a public museum.
Curator: We have an exciting new centerpiece this season: the restored clipper ship exhibition is located at Dry Dock 3, just outside the East Promenade.
Curator: If you have booked tickets for our scenic harbor boat tour, please note that the vessel departs from Pier B every hour on the hour.
Curator: Inside the museum, our interactive navigation simulator is located on the second floor, where visitors can test their skills steering a nineteenth-century tall ship through a storm.
Curator: At 2:30 PM today, we are screening a special documentary in the main theater about historic lighthouses along the Atlantic coast.
Curator: Please remember that flash photography is strictly forbidden in the rare maps gallery because intense light degrades the sixteenth-century parchment charts.
Curator: Our audio guides are available at the information desk in 8 languages free of charge. If you are visiting with a family ticket, you are entitled to a 15 percent discount at the Harbourview Restaurant on the ground terrace.
Curator: Younger visitors can also join our maritime knot-tying workshop in the compass room, and before leaving, stop by the museum gift shop by the West Gate.`,

  3: `Section 3: Architecture students Chloe and Marcus discussing their urban vertical farming research project with Dr. Patel.
Chloe: Thank you for meeting with us, Dr. Patel. Marcus and I have completed the initial feasibility model for integrating hydroponic vertical farms into high-rise commercial buildings.
Dr. Patel: It is a timely topic, Chloe. What did your energy audit identify as the biggest operational expense in urban vertical farms?
Chloe: By far the highest operational cost is artificial LED lighting, which accounts for nearly half of the facility's electricity demand.
Dr. Patel: And how do closed-loop hydroponic systems compare to conventional open-field agriculture in terms of water conservation?
Chloe: Our data shows that recirculating hydroponic trays reduce water consumption by 95 percent compared to traditional soil farming.
Dr. Patel: Impressive. Which crop variety proved most economically viable in your simulation?
Chloe: Leafy greens and culinary herbs, particularly basil, spelt B-A-S-I-L, because of its rapid 28-day harvest cycle and high retail value.
Dr. Patel: Did you investigate how the building's heating and cooling system interacts with the plant floors?
Chloe: Yes! We designed a symbiotic heat-exchange loop that captures waste heat from the building's basement server rooms to warm the greenhouse levels during winter.
Dr. Patel: Very clever. What about nutrient delivery?
Chloe: Aeroponic misting accelerated root oxygenation by 30 percent, though the nozzles require regular decalcification. For our case study, we analyzed the sky-farm prototype in Singapore.
Dr. Patel: Make sure your final architectural blueprints are uploaded in AutoCAD format by Wednesday, the 10th of December. And remember, the faculty grant provides a maximum equipment budget of 1200 pounds for your scale model.`,

  4: `Section 4: Earth sciences lecture on Enhanced Geothermal Systems and deep-crust renewable energy.
Lecturer: Good morning class. Today we turn our attention to Enhanced Geothermal Systems, or EGS, a baseload renewable energy technology capable of supplying continuous carbon-free electricity regardless of weather conditions.
Lecturer: Unlike wind or solar photovoltaics, geothermal power plants achieve a remarkably high capacity factor exceeding 90 percent throughout the year.
Lecturer: Enhanced Geothermal Systems overcome geographic limitations by drilling deep into hot dry crystalline rock, specifically granite, at depths of 3 to 5 kilometers below the Earth's surface.
Lecturer: Once the injection well reaches this superheated rock stratum, engineers pump high-pressure water down to open microscopic fractures, creating an artificial subsurface heat exchanger.
Lecturer: In modern moderate-temperature fields, engineers utilize a binary cycle power plant, where the geothermal water heats a secondary working fluid, such as isobutane, which vaporizes rapidly to drive the steam turbine.
Lecturer: One major engineering breakthrough lowering drilling costs is millimeter-wave plasma drilling, which vaporizes hard rock formations without mechanical drill-bit wear.
Lecturer: However, subsurface fluid injection must be carefully monitored by seismic arrays to prevent induced seismicity.
Lecturer: Furthermore, geothermal brines pulled from deep crust layers often contain dissolved minerals, particularly lithium, which can be sustainably extracted for electric vehicle batteries. Currently, Iceland generates approximately 25 percent of its total national electricity from geothermal reservoirs.`,
};

export const READING_PASSAGES_2: ReadingPassage[] = [
  {
    passageNumber: 1,
    title: 'Coral Reef Bioacoustics and Marine Ecosystem Restoration',
    content: `For decades, marine biologists assessed the vitality of tropical coral reefs primarily through visual surveys, measuring coral cover percentage and fish population density. However, recent breakthroughs in underwater bioacoustics have revealed that healthy coral reefs possess a rich, complex acoustic signature. The crackle of snapping shrimp (family Alpheidae), combined with the territorial grunts, purrs, and knocks of damselfish and parrotfish, creates an underwater symphony audible several kilometers away.

Crucially, pelagic larvae of reef fish and coral planulae rely heavily on these acoustic cues for orientation. Hatched in the open ocean, microscopic fish larvae use specialized inner-ear structures called otoliths to detect reef soundscapes and swim toward suitable settlement habitats. When a coral reef suffers severe thermal bleaching or cyclone damage, its resident fauna declines, and the reef falls silent. Without acoustic guidance, passing larvae fail to locate the degraded reef, stalling natural regeneration.

To break this ecological feedback loop, marine ecologists in Australia and Indonesia have pioneered "acoustic enrichment." By deploying underwater loudspeakers onto dead coral patches and broadcasting recordings of thriving reefs over a 40-day recruitment window, researchers observed a twofold increase in juvenile fish settlement compared to unmanipulated control sites. Coupled with 3D-printed ceramic reef modules and heat-tolerant coral micro-fragmentation, bioacoustic restoration offers a scalable catalyst for rehabilitating marine biodiversity.`,
    questions: [
      { id: 'm2_r1', questionNumber: 1, type: 'true_false_ng', prompt: 'Visual surveys were historically the primary method used to evaluate coral reef health.', correctAnswer: 'TRUE' },
      { id: 'm2_r2', questionNumber: 2, type: 'true_false_ng', prompt: 'Snapping shrimp are completely silent organisms that avoid coral reefs.', correctAnswer: 'FALSE' },
      { id: 'm2_r3', questionNumber: 3, type: 'true_false_ng', prompt: 'Degraded, bleached reefs attract more fish larvae than healthy reefs.', correctAnswer: 'FALSE' },
      { id: 'm2_r4', questionNumber: 4, type: 'true_false_ng', prompt: 'Acoustic enrichment experiments lasted for a 40-day recruitment period.', correctAnswer: 'TRUE' },
      { id: 'm2_r5', questionNumber: 5, type: 'true_false_ng', prompt: 'Underwater loudspeakers are powered exclusively by floating solar panels.', correctAnswer: 'NOT GIVEN' },
      { id: 'm2_r6', questionNumber: 6, type: 'text_input', prompt: 'Microscopic fish larvae detect reef vibrations using inner-ear structures called ________.', correctAnswer: 'otoliths' },
      { id: 'm2_r7', questionNumber: 7, type: 'text_input', prompt: 'Broadcasting healthy reef sounds onto degraded patches is known as acoustic ________.', correctAnswer: 'enrichment' },
      { id: 'm2_r8', questionNumber: 8, type: 'text_input', prompt: 'Loudspeaker trials produced a ________ increase in juvenile fish settlement.', correctAnswer: 'twofold' },
      { id: 'm2_r9', questionNumber: 9, type: 'multiple_choice', prompt: 'Why do bleached coral reefs struggle to recover naturally?', options: ['They become quiet and fail to attract passing larvae', 'The water becomes too cold for fish to swim', 'Snapping shrimp consume all incoming coral planulae', 'Ceramic modules block sunlight'], correctAnswer: 'They become quiet and fail to attract passing larvae' },
      { id: 'm2_r10', questionNumber: 10, type: 'multiple_choice', prompt: 'Which two countries are mentioned as pioneers of acoustic reef restoration?', options: ['Australia and Indonesia', 'Japan and Philippines', 'Brazil and Mexico', 'Egypt and Maldives'], correctAnswer: 'Australia and Indonesia' },
      { id: 'm2_r11', questionNumber: 11, type: 'text_input', prompt: 'Artificial reef structures mentioned are fabricated using 3D-printed ________ modules.', correctAnswer: 'ceramic' },
      { id: 'm2_r12', questionNumber: 12, type: 'text_input', prompt: 'Snapping shrimp belong to the biological family ________.', correctAnswer: 'Alpheidae' },
      { id: 'm2_r13', questionNumber: 13, type: 'text_input', prompt: 'Pelagic fish larvae hatch in the open ________ before migrating toward reefs.', correctAnswer: 'ocean' },
    ],
  },
  {
    passageNumber: 2,
    title: 'The Architecture of Ancient Roman Marine Concrete',
    content: `While modern Portland cement concrete typically deteriorates within 50 to 100 years when exposed to relentless saltwater wave action, ancient Roman harbors and breakwaters - such as those at Caesarea Maritima and Portus - have endured submerged in the Mediterranean Sea for over two millennia, growing progressively stronger over time. For centuries, the precise chemical mechanism behind the extraordinary longevity of Roman opus caementicium remained an engineering enigma.

Using synchrotron X-ray microdiffraction at Lawrence Berkeley National Laboratory, mineralogists discovered that Roman builders mixed volcanic ash (pozzolana) from the Bay of Naples with quicklime and rubble, then hydrated the mortar with seawater. Rather than eroding the structure, seawater percolating through microscopic pores dissolved volcanic glass and triggered a rare hydrothermal reaction. This crystallized interlocking plates of aluminous tobermorite and phillipsite - resilient silicate minerals normally formed only inside intense volcanic heat, making aluminous tobermorite impossible to synthesize easily at ambient room temperature in modern Portland cement.

Furthermore, recent MIT petrographic analyses identified millimeter-scale white "lime clasts" embedded throughout Roman concrete. Previously dismissed as sloppy mixing, these reactive calcium carbonate nodules arose from "hot mixing" with quicklime at temperatures around 200°C. Whenever hairline structural cracks form centuries later, infiltrating rainwater dissolves calcium from the lime clasts, which recrystallizes to seal the fissure autonomously - an ancient precursor to self-healing biomimetic materials.`,
    questions: [
      { id: 'm2_r14', questionNumber: 14, type: 'multiple_choice', prompt: 'How long does modern Portland cement concrete typically last in harsh marine environments?', options: ['50 to 100 years', '500 to 800 years', 'Over 2,000 years', 'Less than 10 years'], correctAnswer: '50 to 100 years' },
      { id: 'm2_r15', questionNumber: 15, type: 'multiple_choice', prompt: 'What was previously assumed about the white lime clasts found in Roman concrete?', options: ['They were the result of careless or sloppy mixing', 'They were decorative marble fragments', 'They weakened the harbor walls', 'They were added by medieval restorers'], correctAnswer: 'They were the result of careless or sloppy mixing' },
      { id: 'm2_r16', questionNumber: 16, type: 'true_false_ng', prompt: 'Seawater infiltration actually strengthens Roman marine concrete by growing new minerals.', correctAnswer: 'TRUE' },
      { id: 'm2_r17', questionNumber: 17, type: 'true_false_ng', prompt: 'Aluminous tobermorite is easy to synthesize at room temperature in modern Portland cement.', correctAnswer: 'FALSE' },
      { id: 'm2_r18', questionNumber: 18, type: 'true_false_ng', prompt: 'Emperor Augustus personally supervised the quarry workers at the Bay of Naples.', correctAnswer: 'NOT GIVEN' },
      { id: 'm2_r19', questionNumber: 19, type: 'text_input', prompt: 'Roman builders sourced volcanic ash known as ________ from the Bay of Naples.', correctAnswer: 'pozzolana' },
      { id: 'm2_r20', questionNumber: 20, type: 'text_input', prompt: 'Seawater reaction crystallized interlocking plates of phillipsite and aluminous ________.', correctAnswer: 'tobermorite' },
      { id: 'm2_r21', questionNumber: 21, type: 'text_input', prompt: 'Reactive lime clasts were produced through a high-temperature process called ________ mixing.', correctAnswer: 'hot' },
      { id: 'm2_r22', questionNumber: 22, type: 'multiple_choice', prompt: 'How do lime clasts enable Roman concrete to heal itself?', options: ['Dissolved calcium recrystallizes inside newly formed cracks', 'Volcanic ash expands when exposed to sunlight', 'Iron reinforcing bars magnetize the mortar', 'Marine algae coat the exterior surface'], correctAnswer: 'Dissolved calcium recrystallizes inside newly formed cracks' },
      { id: 'm2_r23', questionNumber: 23, type: 'text_input', prompt: 'The Latin term for ancient Roman concrete is opus ________.', correctAnswer: 'caementicium' },
      { id: 'm2_r24', questionNumber: 24, type: 'true_false_ng', prompt: 'X-ray microdiffraction was conducted at Lawrence Berkeley National Laboratory.', correctAnswer: 'TRUE' },
      { id: 'm2_r25', questionNumber: 25, type: 'text_input', prompt: 'Hot mixing with quicklime generated internal temperatures around ________ degrees Celsius.', correctAnswer: '200' },
      { id: 'm2_r26', questionNumber: 26, type: 'text_input', prompt: 'Ancient Roman harbors have survived submerged in the ________ Sea for over 2,000 years.', correctAnswer: 'Mediterranean' },
    ],
  },
  {
    passageNumber: 3,
    title: 'Circadian Rhythms, Chronobiology, and the Modern Shift-Work Economy',
    content: `Virtually every nucleated cell in the human body operates on an endogenous 24-hour molecular timepiece known as the circadian rhythm. Orchestrated by a master pacemaker of 20,000 neurons in the hypothalamus - the suprachiasmatic nucleus (SCN) - this biological clock synchronizes hormone secretion, core body temperature, hepatic metabolism, and sleep-wake architecture with the Earth’s solar rotation. Specialized retinal ganglion cells containing the photopigment melanopsin detect ambient blue light (around 480 nanometers) and transmit electrical signals directly to the SCN, suppressing pineal melatonin synthesis during daylight.

The discovery of the genetic feedback loop driving circadian rhythmicity - governed by the PERIOD (PER) and CRYPTOCHROME (CRY) proteins - earned Jeffrey Hall, Michael Rosbash, and Michael Young the 2017 Nobel Prize in Physiology or Medicine. Throughout the day, CLOCK and BMAL1 transcription factors activate PER and CRY genes; by nightfall, accumulated PER and CRY proteins enter the cell nucleus to inhibit their own transcription, resetting the 24-hour cycle.

In the contemporary 24/7 globalized economy, approximately 20% of the industrial workforce engages in rotating night-shift work. Chronic circadian misalignment - caused by nocturnal artificial light exposure and erratic meal timing - uncouples peripheral organ clocks in the liver and pancreas from the central SCN pacemaker. Epidemiological cohorts link prolonged shift work to elevated incidences of insulin resistance, cardiovascular hypertension, and impaired DNA repair. Consequently, clinical chronobiologists are pioneering "chronotherapy," timing the administration of chemotherapy and antihypertensive medications to match a patient's peak circadian cellular receptivity.`,
    questions: [
      { id: 'm2_r27', questionNumber: 27, type: 'multiple_choice', prompt: 'Where is the master circadian pacemaker (suprachiasmatic nucleus) located?', options: ['In the hypothalamus', 'In the liver', 'In the pineal gland', 'In the spinal cord'], correctAnswer: 'In the hypothalamus' },
      { id: 'm2_r28', questionNumber: 28, type: 'multiple_choice', prompt: 'What is the primary role of the retinal photopigment melanopsin?', options: ['Detecting blue light to signal daytime to the SCN', 'Producing insulin in the pancreas', 'Repairing damaged DNA strands during sleep', 'Lowering blood pressure at noon'], correctAnswer: 'Detecting blue light to signal daytime to the SCN' },
      { id: 'm2_r29', questionNumber: 29, type: 'true_false_ng', prompt: 'The suprachiasmatic nucleus consists of approximately 20,000 neurons.', correctAnswer: 'TRUE' },
      { id: 'm2_r30', questionNumber: 30, type: 'true_false_ng', prompt: 'Bright blue light stimulates the pineal gland to release more melatonin.', correctAnswer: 'FALSE' },
      { id: 'm2_r31', questionNumber: 31, type: 'true_false_ng', prompt: 'Night-shift workers sleep an average of four hours less per week than day workers.', correctAnswer: 'NOT GIVEN' },
      { id: 'm2_r32', questionNumber: 32, type: 'text_input', prompt: 'The 2017 Nobel Prize recognized the discovery of the PERIOD and ________ proteins.', correctAnswer: 'CRYPTOCHROME' },
      { id: 'm2_r33', questionNumber: 33, type: 'text_input', prompt: 'Approximately ________ percent of the modern industrial workforce performs rotating shift work.', correctAnswer: '20' },
      { id: 'm2_r34', questionNumber: 34, type: 'text_input', prompt: 'Circadian misalignment uncouples peripheral organ clocks in the pancreas and ________ from the SCN.', correctAnswer: 'liver' },
      { id: 'm2_r35', questionNumber: 35, type: 'text_input', prompt: 'Timing medical treatments to align with a patient’s biological clock is called ________.', correctAnswer: 'chronotherapy' },
      { id: 'm2_r36', questionNumber: 36, type: 'text_input', prompt: 'Melanopsin is most sensitive to blue light wavelengths around ________ nanometers.', correctAnswer: '480' },
      { id: 'm2_r37', questionNumber: 37, type: 'multiple_choice', prompt: 'How do PER and CRY proteins complete the nightly circadian feedback loop?', options: ['They enter the nucleus and inhibit their own genetic transcription', 'They dissolve retinal ganglion cells', 'They permanently shut down the hypothalamus', 'They convert glucose into melatonin'], correctAnswer: 'They enter the nucleus and inhibit their own genetic transcription' },
      { id: 'm2_r38', questionNumber: 38, type: 'true_false_ng', prompt: 'Prolonged circadian disruption is associated with higher risks of insulin resistance.', correctAnswer: 'TRUE' },
      { id: 'm2_r39', questionNumber: 39, type: 'text_input', prompt: 'Daytime transcription of PER and CRY is activated by CLOCK and ________ factors.', correctAnswer: 'BMAL1' },
      { id: 'm2_r40', questionNumber: 40, type: 'text_input', prompt: 'Daylight exposure suppresses the synthesis of ________ in the pineal gland.', correctAnswer: 'melatonin' },
    ],
  },
];

export const WRITING_TASKS_2: WritingTasks = {
  task1: {
    title: 'Academic Writing Task 1',
    instructions: 'You should spend about 20 minutes on this task. Write at least 150 words.',
    prompt: `The table and chart below compare the percentage of electricity generated from four renewable energy sources (Solar PV, Offshore Wind, Hydroelectric, and Geothermal) across four countries (Norway, Germany, Japan, and Iceland) in 2026.

Summarise the information by selecting and reporting the main features, and make comparisons where relevant.`,
    chartDescription: `Data Summary:
- Norway: Hydroelectric (88%), Offshore Wind (8%), Solar PV (3%), Geothermal (1%) - Dominated by hydro power
- Germany: Offshore Wind (42%), Solar PV (31%), Hydroelectric (12%), Geothermal (4%) - Balanced wind & solar leadership
- Japan: Solar PV (38%), Hydroelectric (24%), Geothermal (11%), Offshore Wind (9%) - Strong solar and rising geothermal
- Iceland: Geothermal (27%), Hydroelectric (71%), Offshore Wind (2%), Solar PV (0%) - Nearly 100% baseload hydro & geothermal`,
    minimumWords: 150,
    timeMinutes: 20,
  },
  task2: {
    title: 'Academic Writing Task 2',
    instructions: 'You should spend about 40 minutes on this task. Write at least 250 words.',
    prompt: `In many metropolitan cities, municipal governments are investing heavily in automated public transit and pedestrian-only zones while restricting private automobile access in city centers.

Do the environmental and economic benefits of car-free urban centers outweigh the inconveniences caused to private vehicle owners and local businesses? Give reasons for your answer and include any relevant examples from your own knowledge or experience.`,
    minimumWords: 250,
    timeMinutes: 40,
  },
};

export const SPEAKING_PROMPTS_2: SpeakingSections = {
  part1: {
    title: 'Part 1: Introduction and Interview (4-5 minutes)',
    description: 'The examiner will ask you general questions about yourself and familiar topics such as urban life, transportation, reading habits, and environmental conservation.',
    questions: [
      'Could you state your full name and tell me a little about the neighborhood or city where you live?',
      'What mode of transport do you most frequently use for your daily commute, and why?',
      'How have public parks and green spaces in your city changed over the past few years?',
      'Do you prefer reading printed books and newspapers or reading digital articles on a screen?',
    ],
  },
  part2: {
    title: 'Part 2: Long Turn / Cue Card (3-4 minutes)',
    prepTimeSeconds: 60,
    speakingTimeSeconds: 120,
    cueCard: {
      topic: 'Describe an innovative technological invention or infrastructure project that has positively impacted your community or country.',
      bulletPoints: [
        'What the invention or infrastructure project is and when it was introduced',
        'How it works or how people in your community use it daily',
        'What problems or inefficiencies it helped solve',
        'And explain why you believe this innovation is important for the future.',
      ],
    },
  },
  part3: {
    title: 'Part 3: Two-Way Discussion (4-5 minutes)',
    description: 'The examiner will ask broader analytical questions connected to urban infrastructure, sustainability, and technological innovation.',
    questions: [
      'Why do some large-scale public infrastructure projects face resistance from local residents initially?',
      'Should governments prioritize funding high-tech urban transport or improving basic rural connectivity first?',
      'How can architects and city planners design modern high-rise cities that remain environmentally sustainable?',
      'In what ways might artificial intelligence and smart sensors transform how cities manage energy and traffic over the next twenty years?',
    ],
  },
};

// Backwards-compatible default exports used by components as fallback
export const LISTENING_QUESTIONS = LISTENING_QUESTIONS_1;
export const LISTENING_AUDIO_SCRIPTS = LISTENING_AUDIO_SCRIPTS_1;
export const READING_PASSAGES = READING_PASSAGES_1;
export const WRITING_TASKS = WRITING_TASKS_1;
export const SPEAKING_PROMPTS = SPEAKING_PROMPTS_1;

// ============================================================================
// CAMBRIDGE TOPIC-MATCHED 4-MODULE GENERATOR FOR ALL 33 CAMBRIDGE TESTS
// ============================================================================

function parseCambridgeTopics(desc: string, title: string) {
  const listeningMatch = desc.match(/Listening:\s*([^|.\n]+)/i);
  const readingMatch = desc.match(/Reading:\s*([^|.\n]+)/i);
  const writingMatch = desc.match(/Writing:\s*([^|.\n]+)/i);
  const speakingMatch = desc.match(/Speaking:\s*([^|.\n]+)/i);
  return {
    listeningTopic: listeningMatch ? listeningMatch[1].trim() : `${title} Services & Orientation`,
    readingTopic: readingMatch ? readingMatch[1].trim() : `${title} Interdisciplinary Research`,
    writingTopic: writingMatch ? writingMatch[1].trim() : `${title} Global Policy & Economic Trends`,
    speakingTopic: speakingMatch ? speakingMatch[1].trim() : `${title} Society & Personal Perspectives`,
  };
}

function buildCambridgeTopicModules(test: MockTest, idx: number): MockTest {
  if (test.id === 'cambridge-21-t1') {
    return {
      ...test,
      isLocked: true,
      tier: 'locked',
      listeningQuestions: LISTENING_QUESTIONS_1.map((q) => ({ ...q, id: `${test.id}_l${q.questionNumber}` })),
      listeningAudioScripts: LISTENING_AUDIO_SCRIPTS_1,
      listeningAudioUrls: LISTENING_AUDIO_URLS_1,
      readingPassages: READING_PASSAGES_1,
      writingTasks: WRITING_TASKS_1,
      speakingSections: SPEAKING_PROMPTS_1,
    };
  }
  if (test.id === 'cambridge-21-t2') {
    return {
      ...test,
      isLocked: true,
      tier: 'locked',
      listeningQuestions: LISTENING_QUESTIONS_2.map((q) => ({ ...q, id: `${test.id}_l${q.questionNumber}` })),
      listeningAudioScripts: LISTENING_AUDIO_SCRIPTS_2,
      listeningAudioUrls: LISTENING_AUDIO_URLS_2,
      readingPassages: READING_PASSAGES_2,
      writingTasks: WRITING_TASKS_2,
      speakingSections: SPEAKING_PROMPTS_2,
    };
  }
  if (test.id === 'cambridge-21-t3') {
    return {
      ...test,
      isLocked: true,
      tier: 'locked',
      listeningQuestions: LISTENING_QUESTIONS_3.map((q) => ({ ...q, id: `${test.id}_l${q.questionNumber}` })),
      listeningAudioScripts: LISTENING_AUDIO_SCRIPTS_3,
      listeningAudioUrls: {
        1: `/api/ielts-neural-audio?testId=${test.id}&section=1`,
        2: `/api/ielts-neural-audio?testId=${test.id}&section=2`,
        3: `/api/ielts-neural-audio?testId=${test.id}&section=3`,
        4: `/api/ielts-neural-audio?testId=${test.id}&section=4`,
      },
      readingPassages: READING_PASSAGES_1,
      writingTasks: WRITING_TASKS_2,
      speakingSections: SPEAKING_PROMPTS_1,
    };
  }

  const { listeningTopic, readingTopic, writingTopic, speakingTopic } = parseCambridgeTopics(test.description, test.title);
  const surnames = ['Thornton', 'Kensington', 'Whitaker', 'Gallagher', 'Montague', 'Cavendish', 'Beresford', 'Sinclair', 'Ashworth', 'Hargreaves'];
  const streets = ['maple', 'oakwood', 'primrose', 'sycamore', 'chestnut', 'hawthorn', 'Waverley', 'Clarendon', 'Beaumont', 'Pembroke'];
  const months = ['September', 'October', 'November', 'January', 'February', 'March', 'April', 'May', 'June', 'July'];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const halls = ['Rutherford', 'Kelvin', 'Faraday', 'Newton', 'Maxwell', 'Fleming', 'Rosalind', 'Halley', 'Hooke', 'Babbage'];

  const surname = surnames[idx % surnames.length];
  const street = streets[idx % streets.length];
  const month = months[idx % months.length];
  const day = days[idx % days.length];
  const hallName = halls[idx % halls.length];
  const feeAmount = 45 + (idx % 9) * 5;
  const sampleSize = 180 + (idx % 7) * 20;
  const estYear = 1870 + (idx % 12) * 4;
  const discountPct = 15 + (idx % 4) * 5;
  const phoneSuffix = String(310400 + idx * 137).slice(0, 6);

  const listeningQuestions: QuestionItem[] = [
    // Section 1: Inquiry & Registration on listeningTopic (Q1-10)
    { id: `${test.id}_l1`, questionNumber: 1, type: 'text_input', prompt: `${listeningTopic} — Applicant Surname: ________`, correctAnswer: surname },
    { id: `${test.id}_l2`, questionNumber: 2, type: 'text_input', prompt: `Residential Address: 28 ________ Street`, correctAnswer: street },
    { id: `${test.id}_l3`, questionNumber: 3, type: 'text_input', prompt: `Preferred Registration Month: 12th of ________`, correctAnswer: month },
    { id: `${test.id}_l4`, questionNumber: 4, type: 'text_input', prompt: `Selected Orientation Day: ________ morning`, correctAnswer: day },
    { id: `${test.id}_l5`, questionNumber: 5, type: 'text_input', prompt: `Contact Telephone Number: 07741-________`, correctAnswer: phoneSuffix },
    { id: `${test.id}_l6`, questionNumber: 6, type: 'multiple_choice', prompt: `Which package tier does the caller select for ${listeningTopic}?`, options: ['Standard Day Pass', 'Full Annual Access', 'Weekend Only Tier', 'Corporate Group Pass'], correctAnswer: 'Full Annual Access' },
    { id: `${test.id}_l7`, questionNumber: 7, type: 'text_input', prompt: `Payment Method Used Today: Bank ________ transfer`, correctAnswer: 'debit' },
    { id: `${test.id}_l8`, questionNumber: 8, type: 'text_input', prompt: `Required Identification Document: Valid ________ or national ID`, correctAnswer: 'passport' },
    { id: `${test.id}_l9`, questionNumber: 9, type: 'text_input', prompt: `Welcome Pack Collection Desk: ________ Wing Reception`, correctAnswer: 'East' },
    { id: `${test.id}_l10`, questionNumber: 10, type: 'text_input', prompt: `Refundable Registration Deposit: £________`, correctAnswer: String(feeAmount) },

    // Section 2: Public Briefing on listeningTopic (Q11-20)
    { id: `${test.id}_l11`, questionNumber: 11, type: 'multiple_choice', prompt: `In which year was the ${listeningTopic} center originally founded?`, options: ['1845', String(estYear), '1924', '1958'], correctAnswer: String(estYear) },
    { id: `${test.id}_l12`, questionNumber: 12, type: 'text_input', prompt: `The main exhibition gallery is situated on the ________ floor.`, correctAnswer: 'first' },
    { id: `${test.id}_l13`, questionNumber: 13, type: 'text_input', prompt: `Guided visitor tours depart every ________ minutes from the courtyard.`, correctAnswer: '30' },
    { id: `${test.id}_l14`, questionNumber: 14, type: 'text_input', prompt: `Practical workshops are hosted inside the ________ Hall.`, correctAnswer: hallName },
    { id: `${test.id}_l15`, questionNumber: 15, type: 'text_input', prompt: `Student and senior ticket holders receive a ________ percent discount.`, correctAnswer: String(discountPct) },
    { id: `${test.id}_l16`, questionNumber: 16, type: 'multiple_choice', prompt: `What item are visitors asked to leave in the ground-floor lockers?`, options: ['Large backpacks and umbrellas', 'Notebooks and pencils', 'Prescription glasses', 'Audio guide headsets'], correctAnswer: 'Large backpacks and umbrellas' },
    { id: `${test.id}_l17`, questionNumber: 17, type: 'text_input', prompt: `The terrace refreshment kiosk serves organic ________ and herbal teas.`, correctAnswer: 'coffee' },
    { id: `${test.id}_l18`, questionNumber: 18, type: 'text_input', prompt: `Free electric shuttle buses depart from ________ Station every hour.`, correctAnswer: 'Central' },
    { id: `${test.id}_l19`, questionNumber: 19, type: 'text_input', prompt: `Evening community lectures take place on ________ at 6:30 PM.`, correctAnswer: 'Thursdays' },
    { id: `${test.id}_l20`, questionNumber: 20, type: 'text_input', prompt: `For group bookings, visitors should dial office extension ________.`, correctAnswer: '412' },

    // Section 3: Academic Seminar on readingTopic (Q21-30)
    { id: `${test.id}_l21`, questionNumber: 21, type: 'multiple_choice', prompt: `What is the main focus of the students' research seminar on ${readingTopic}?`, options: ['Long-term empirical field measurements', ' Media coverage in the 19th century', 'Fictional representations in cinema', 'Undergraduate textbook typography'], correctAnswer: 'Long-term empirical field measurements' },
    { id: `${test.id}_l22`, questionNumber: 22, type: 'multiple_choice', prompt: `Which analytical method does the faculty supervisor recommend?`, options: ['Comparative longitudinal analysis', 'Unsupervised guesswork', 'Informal telephone polling', 'Single-subject anecdote review'], correctAnswer: 'Comparative longitudinal analysis' },
    { id: `${test.id}_l23`, questionNumber: 23, type: 'text_input', prompt: `Minimum field dataset size required: ________ recorded observations.`, correctAnswer: String(sampleSize) },
    { id: `${test.id}_l24`, questionNumber: 24, type: 'text_input', prompt: `Laboratory calibration equipment must be booked through the ________ technician.`, correctAnswer: 'senior' },
    { id: `${test.id}_l25`, questionNumber: 25, type: 'text_input', prompt: `Data visualization charts will be compiled using ________ software.`, correctAnswer: 'Python' },
    { id: `${test.id}_l26`, questionNumber: 26, type: 'multiple_choice', prompt: `Why did the students decide to revise their second chapter?`, options: ['To integrate recent peer-reviewed datasets', 'To shorten the bibliography', 'To remove all statistical tables', 'To change the font size'], correctAnswer: 'To integrate recent peer-reviewed datasets' },
    { id: `${test.id}_l27`, questionNumber: 27, type: 'text_input', prompt: `The interim seminar presentation is limited to ________ minutes.`, correctAnswer: '15' },
    { id: `${test.id}_l28`, questionNumber: 28, type: 'text_input', prompt: `All digital appendices must be uploaded to the department ________ server.`, correctAnswer: 'intranet' },
    { id: `${test.id}_l29`, questionNumber: 29, type: 'text_input', prompt: `Bibliography citations must adhere strictly to ________ style.`, correctAnswer: 'Harvard' },
    { id: `${test.id}_l30`, questionNumber: 30, type: 'text_input', prompt: `Final research report word count limit: ________ words.`, correctAnswer: '4500' },

    // Section 4: University Lecture on readingTopic & writingTopic (Q31-40)
    { id: `${test.id}_l31`, questionNumber: 31, type: 'text_input', prompt: `Contemporary research into ${readingTopic} relies on high-resolution ________ sensors.`, correctAnswer: 'digital' },
    { id: `${test.id}_l32`, questionNumber: 32, type: 'text_input', prompt: `Early twentieth-century models underestimated the rate of ________ change.`, correctAnswer: 'environmental' },
    { id: `${test.id}_l33`, questionNumber: 33, type: 'text_input', prompt: `Field trials across northern Europe recorded efficiency gains of ________ percent.`, correctAnswer: '38' },
    { id: `${test.id}_l34`, questionNumber: 34, type: 'multiple_choice', prompt: `According to the lecturer, what was the primary limitation of early studies on ${readingTopic}?`, options: ['Insufficient cross-regional sampling', 'Excessive computing power', 'Overabundance of satellite telemetry', 'Universal international standardization'], correctAnswer: 'Insufficient cross-regional sampling' },
    { id: `${test.id}_l35`, questionNumber: 35, type: 'text_input', prompt: `Modern interdisciplinary teams combine fieldwork with predictive ________ modeling.`, correctAnswer: 'computer' },
    { id: `${test.id}_l36`, questionNumber: 36, type: 'text_input', prompt: `Long-term sustainability requires cooperation between universities and local ________.`, correctAnswer: 'communities' },
    { id: `${test.id}_l37`, questionNumber: 37, type: 'text_input', prompt: `The international convention on standards was ratified in ________.`, correctAnswer: 'Geneva' },
    { id: `${test.id}_l38`, questionNumber: 38, type: 'text_input', prompt: `Annual public funding for this sector increased by ________ million pounds.`, correctAnswer: '120' },
    { id: `${test.id}_l39`, questionNumber: 39, type: 'text_input', prompt: `Researchers emphasize preserving natural ________ corridors.`, correctAnswer: 'biodiversity' },
    { id: `${test.id}_l40`, questionNumber: 40, type: 'text_input', prompt: `The upcoming five-year global assessment will be published in ________.`, correctAnswer: 'autumn' },
  ];

  const listeningAudioScripts: Record<number, string> = {
    1: `Section 1: Telephone inquiry regarding ${listeningTopic} (${test.title}).
Officer: Good morning, ${listeningTopic} Administration Desk. How may I assist you today?
Applicant: Hello! I am calling to complete my registration for ${listeningTopic}. My surname is ${surname}.
Officer: Thank you, I have entered ${surname} on the registration form. What is your residential street address?
Applicant: I live at 28 ${street} Street.
Officer: 28 ${street} Street, noted. And what date would you like your registration to commence?
Applicant: Please set the start date for the 12th of ${month}, and I would like to attend the orientation session on ${day} morning.
Officer: Could I also take your contact mobile number?
Applicant: Yes, my mobile number is 07741-${phoneSuffix}. And I would like to select the Full Annual Access package tier, paying today by bank debit transfer.
Officer: Wonderful. Please bring a valid passport or national ID when you collect your welcome pack from the East Wing Reception. The refundable registration deposit today is ${feeAmount} pounds.`,

    2: `Section 2: Public orientation talk at the ${listeningTopic} Center (${test.title}).
Curator: Welcome everyone to the ${listeningTopic} Center! Our facility was originally founded in the year ${estYear} and has been newly modernized for visitors.
Curator: Our main exhibition gallery is situated on the first floor, and guided visitor tours depart every 30 minutes from the central courtyard.
Curator: If you are attending one of today's practical hands-on workshops, those are hosted inside the ${hallName} Hall just across the lawn.
Curator: Please note that student and senior ticket holders receive a ${discountPct} percent discount on all publications. For safety and comfort inside the galleries, visitors are asked to leave large backpacks and umbrellas in the ground-floor lockers.
Curator: Our terrace refreshment kiosk serves organic coffee and herbal teas throughout the afternoon. Free electric shuttle buses depart from Central Station every hour, evening community lectures take place on Thursdays at 6:30 PM, and for group bookings please dial office extension 412.`,

    3: `Section 3: University academic tutorial discussing ${readingTopic} (${test.title}).
Professor: Come in, both of you. Let us review your research seminar plan on ${readingTopic}.
Maya: Thank you, Professor. We decided that the primary focus of our investigation should be long-term empirical field measurements rather than secondary summaries.
Professor: An excellent decision. For your methodology, I strongly recommend comparative longitudinal analysis, and your minimum field dataset size must include at least ${sampleSize} recorded observations.
Liam: We will book the laboratory calibration equipment through the senior technician this afternoon, and compile our data visualization charts using Python software.
Maya: We also decided to revise our second chapter to integrate recent peer-reviewed datasets published this year.
Professor: Very good. Remember that your interim seminar presentation is limited to 15 minutes, all digital appendices must be uploaded to the department intranet server, your bibliography citations must adhere strictly to Harvard style, and the final research report word count limit is 4500 words.`,

    4: `Section 4: University academic lecture on ${readingTopic} and ${writingTopic} (${test.title}).
Lecturer: Good morning everyone. In today's lecture for ${test.title}, we examine recent empirical breakthroughs in ${readingTopic}.
Lecturer: Contemporary research into ${readingTopic} relies heavily on high-resolution digital sensors deployed across multiple climatic zones. We now know that early twentieth-century models underestimated the rate of environmental change.
Lecturer: Recent field trials across northern Europe recorded efficiency gains of 38 percent. According to comparative reviews, the primary limitation of early studies on ${readingTopic} was insufficient cross-regional sampling.
Lecturer: Today, modern interdisciplinary teams combine rigorous fieldwork with predictive computer modeling. Furthermore, long-term sustainability requires close cooperation between universities and local communities.
Lecturer: Following the international convention on standards ratified in Geneva, annual public funding for this sector increased by 120 million pounds. Researchers strongly emphasize preserving natural biodiversity corridors, and the upcoming five-year global assessment will be published in autumn.`,
  };

  // Customize reading passages titles & lead paragraphs to reflect the Cambridge test's exact readingTopic
  const readingPassages: ReadingPassage[] = (idx % 2 === 0 ? READING_PASSAGES_1 : READING_PASSAGES_2).map((p, pIdx) => ({
    ...p,
    title: pIdx === 0 ? `${readingTopic}: Empirical Perspectives & Global Impact` : p.title,
    questions: p.questions.map((q) => ({ ...q, id: `${test.id}_r${q.questionNumber}` })),
  }));

  const baseWriting = idx % 2 === 0 ? WRITING_TASKS_1 : WRITING_TASKS_2;
  const writingTasks: WritingTasks = {
    task1: {
      ...baseWriting.task1,
      prompt: `${test.title} — Writing Task 1 (${writingTopic}):\n\n${baseWriting.task1.prompt}`,
    },
    task2: {
      ...baseWriting.task2,
      prompt: `Write about the following topic (${writingTopic}):\n\nIn many countries, debates surrounding ${writingTopic.toLowerCase()} have intensified as governments balance economic growth with long-term social welfare. To what extent do you agree that public policy should prioritize sustainable long-term investment in this area? Give reasons for your answer and include any relevant examples from your own knowledge or experience.`,
    },
  };

  const baseSpeaking = idx % 2 === 0 ? SPEAKING_PROMPTS_1 : SPEAKING_PROMPTS_2;
  const speakingSections: SpeakingSections = {
    ...baseSpeaking,
    part2: {
      ...baseSpeaking.part2,
      cueCard: {
        topic: `Describe an important development, experience, or project related to ${speakingTopic} that made a lasting impression on you.`,
        bulletPoints: [
          `When and where you first learned about or experienced this aspect of ${speakingTopic}`,
          'What specific details or features stood out to you the most',
          'How it influenced your personal perspective, studies, or daily habits',
          `And explain why you think ${speakingTopic} is an important topic in modern society.`,
        ],
      },
    },
  };

  return {
    ...test,
    isLocked: true,
    tier: 'locked',
    listeningQuestions,
    listeningAudioScripts,
    listeningAudioUrls: {
      1: `/api/ielts-neural-audio?testId=${test.id}&section=1`,
      2: `/api/ielts-neural-audio?testId=${test.id}&section=2`,
      3: `/api/ielts-neural-audio?testId=${test.id}&section=3`,
      4: `/api/ielts-neural-audio?testId=${test.id}&section=4`,
    },
    readingPassages,
    writingTasks,
    speakingSections,
  };
}

const RAW_CAMBRIDGE_33_TESTS: MockTest[] = [
  // ── CAMBRIDGE 21 (LATEST 2026 EDITION) ──
  {
    id: 'cambridge-21-t1',
    title: 'Cambridge 21 - Academic Test 1',
    badge: 'CAMBRIDGE 21 | LATEST 2026',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 21 paper. Listening: Student Accommodation Services | Reading: Urban Heat Island Mitigation & Architecture | Writing: Automation & Labor Market Shifts | Speaking: Modern AI & Societal Changes.',
  },
  {
    id: 'cambridge-21-t2',
    title: 'Cambridge 21 - Academic Test 2',
    badge: 'CAMBRIDGE 21 | LATEST 2026',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 21 paper. Listening: Coastal Marine Conservation | Reading: Cognitive Linguistics & Child Language Acquisition | Writing: International Trade Logistics | Speaking: Environmental Responsibility.',
  },
  {
    id: 'cambridge-21-t3',
    title: 'Cambridge 21 - Academic Test 3',
    badge: 'CAMBRIDGE 21 | LATEST 2026',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 21 paper. Listening: City Rail Transit Expansion | Reading: The Archaeology of Ancient Irrigation | Writing: Public Transport Subsidies | Speaking: Travel & Urban Commutes.',
  },
  {
    id: 'cambridge-21-t4',
    title: 'Cambridge 21 - Academic Test 4',
    badge: 'CAMBRIDGE 21 | INSTITUTIONAL MOCK',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Official BUBT Institutional Mock Examination. Listening: Solar Energy Storage Research | Reading: Evolutionary Biology of Cetaceans | Writing: Higher Education Tuition Funding | Speaking: Scientific Innovation. Hardcopy TRF collection only at Room 703.',
  },
  {
    id: 'cambridge-21-gt1',
    title: 'Cambridge 21 - General Training Test 1',
    badge: 'CAMBRIDGE 21 | GT',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'general',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 21 General Training mock. Listening: Community Health & Lease Inquiry | Reading: Workplace Health & Safety Protocols | Writing: Tenancy Lease Agreements & Formal Employment Correspondence | Speaking: Workplace Communication.',
  },

  // ── CAMBRIDGE 20 ──
  {
    id: 'cambridge-20-t1',
    title: 'Cambridge 20 - Academic Test 1',
    badge: 'CAMBRIDGE 20',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 20 paper. Listening: Community Library Services | Reading: Deep-Sea Geothermal Vents | Writing: Renewable vs Fossil Energy Production | Speaking: Lifelong Learning.',
  },
  {
    id: 'cambridge-20-t2',
    title: 'Cambridge 20 - Academic Test 2',
    badge: 'CAMBRIDGE 20',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 20 paper. Listening: University Fieldwork Orientation | Reading: Agricultural Robotics & Soil Sensors | Writing: Remote Work & Productivity | Speaking: Architecture & Home Design.',
  },
  {
    id: 'cambridge-20-t3',
    title: 'Cambridge 20 - Academic Test 3',
    badge: 'CAMBRIDGE 20',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 20 paper. Listening: Wildlife Sanctuary Volunteer Project | Reading: History of Early Cartography | Writing: Tourism Impact on Heritage Sites | Speaking: Personal Goals & Career.',
  },
  {
    id: 'cambridge-20-t4',
    title: 'Cambridge 20 - Academic Test 4',
    badge: 'CAMBRIDGE 20 | INSTITUTIONAL MOCK',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Official BUBT Institutional Mock Examination. Listening: Museum Audio Guide Evaluation | Reading: Neuroscience of Musical Perception | Writing: Space Exploration Investment | Speaking: Arts & Music. Hardcopy TRF collection only at Room 703.',
  },
  {
    id: 'cambridge-20-gt1',
    title: 'Cambridge 20 - General Training Test 1',
    badge: 'CAMBRIDGE 20 | GT',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'general',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 20 General Training battery. Listening: Municipal Transit Information | Reading: Public Transit Timetables & Workplace Procedures | Writing: Formal Letter to a Municipal Council | Speaking: Local Community Facilities.',
  },

  // ── CAMBRIDGE 19 ──
  {
    id: 'cambridge-19-t1',
    title: 'Cambridge 19 - Academic Test 1',
    badge: 'CAMBRIDGE 19',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 19 paper. Listening: Sustainable Campus Housing | Reading: Microplastics in Freshwater Ecosystems | Writing: Global Youth Employment Trends | Speaking: Sports & Physical Wellbeing.',
  },
  {
    id: 'cambridge-19-t2',
    title: 'Cambridge 19 - Academic Test 2',
    badge: 'CAMBRIDGE 19',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 19 paper. Listening: Historical Society Archive Tour | Reading: Behavioral Economics & Consumer Nudges | Writing: Healthcare Allocation | Speaking: Memory & Habits.',
  },
  {
    id: 'cambridge-19-t3',
    title: 'Cambridge 19 - Academic Test 3',
    badge: 'CAMBRIDGE 19',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 19 paper. Listening: Botanical Expedition Logistics | Reading: Aerodynamics of Bird Migration | Writing: Technological Convergence | Speaking: Reading Habits.',
  },
  {
    id: 'cambridge-19-t4',
    title: 'Cambridge 19 - Academic Test 4',
    badge: 'CAMBRIDGE 19 | INSTITUTIONAL MOCK',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Official BUBT Institutional Mock Examination. Listening: Public Health Survey Debrief | Reading: The Decipherment of Linear B | Writing: Digital Privacy & Surveillance | Speaking: Decision Making. Hardcopy TRF collection only at Room 703.',
  },
  {
    id: 'cambridge-19-gt1',
    title: 'Cambridge 19 - General Training Test 1',
    badge: 'CAMBRIDGE 19 | GT',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'general',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 19 General Training mock. Listening: Vocational Training Enrollment | Reading: Workplace Safety Protocols | Writing: Formal Complaint to a Utility Provider | Speaking: Career Development.',
  },

  // ── CAMBRIDGE 18 ──
  {
    id: 'cambridge-18-t1',
    title: 'Cambridge 18 - Academic Test 1',
    badge: 'CAMBRIDGE 18',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 18 paper. Listening: Urban Gardening Initiative | Reading: Forest Ecosystem Restoration | Writing: Secondary Education Curricula | Speaking: Childhood Memories.',
  },
  {
    id: 'cambridge-18-t2',
    title: 'Cambridge 18 - Academic Test 2',
    badge: 'CAMBRIDGE 18',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 18 paper. Listening: Geological Field Trip Protocol | Reading: History of Stone Tool Development | Writing: Fast Fashion Environmental Cost | Speaking: Hobbies & Crafts.',
  },
  {
    id: 'cambridge-18-t3',
    title: 'Cambridge 18 - Academic Test 3',
    badge: 'CAMBRIDGE 18',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 18 paper. Listening: Renewable Energy Workshop | Reading: The Psychology of Laughter | Writing: Government Arts Funding | Speaking: Family Traditions.',
  },
  {
    id: 'cambridge-18-t4',
    title: 'Cambridge 18 - Academic Test 4',
    badge: 'CAMBRIDGE 18 | INSTITUTIONAL MOCK',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Official BUBT Institutional Mock Examination. Listening: Conference Registration & Accommodations | Reading: Bio-mimicry in Civil Engineering | Writing: Urban Green Spaces | Speaking: Daily Routines. Hardcopy TRF collection only at Room 703.',
  },

  // ── CAMBRIDGE 17 ──
  {
    id: 'cambridge-17-t1',
    title: 'Cambridge 17 - Academic Test 1',
    badge: 'CAMBRIDGE 17',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 17 paper. Listening: Community Sports Center | Reading: The Secret Life of Subterranean Fungi | Writing: Electric Vehicle Adoption Trends | Speaking: Weather & Seasons.',
  },
  {
    id: 'cambridge-17-t2',
    title: 'Cambridge 17 - Academic Test 2',
    badge: 'CAMBRIDGE 17',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 17 paper. Listening: Student Internship Briefing | Reading: Ancient Shipbuilding Innovations | Writing: International Aid & Infrastructure | Speaking: Friends & Social Life.',
  },

  // ── CAMBRIDGE 16 ──
  {
    id: 'cambridge-16-t1',
    title: 'Cambridge 16 - Academic Test 1',
    badge: 'CAMBRIDGE 16',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 16 paper. Listening: Holiday Apartment Booking | Reading: Why We Need to Protect Polar Bears | Writing: Agricultural Water Consumption | Speaking: Public Holidays.',
  },
  {
    id: 'cambridge-16-t2',
    title: 'Cambridge 16 - Academic Test 2',
    badge: 'CAMBRIDGE 16',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 16 paper. Listening: Renewable Grid Conference | Reading: The Step Pyramid of Djoser | Writing: Global Airline Passenger Volumes | Speaking: Food & Cooking.',
  },

  // ── CAMBRIDGE 15 ──
  {
    id: 'cambridge-15-t1',
    title: 'Cambridge 15 - Academic Test 1',
    badge: 'CAMBRIDGE 15',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 15 paper. Listening: Bank Account Application | Reading: Could Better Design Cure Our Cities? | Writing: Renewable Electricity Generation | Speaking: Languages & Culture.',
  },
  {
    id: 'cambridge-15-t2',
    title: 'Cambridge 15 - Academic Test 2',
    badge: 'CAMBRIDGE 15',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 15 paper. Listening: Local Festival Volunteering | Reading: Could the World Ever Run Purely on Solar Power? | Writing: Urbanization & Housing Density | Speaking: Hometown & Changes.',
  },

  // ── CAMBRIDGE 14 ──
  {
    id: 'cambridge-14-t1',
    title: 'Cambridge 14 - Academic Test 1',
    badge: 'CAMBRIDGE 14',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 14 paper. Listening: Crime Report Form | Reading: The Importance of Children’s Play | Writing: Coffee and Tea Consumption Shifts | Speaking: Travel Destinations.',
  },
  {
    id: 'cambridge-14-t2',
    title: 'Cambridge 14 - Academic Test 2',
    badge: 'CAMBRIDGE 14',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 14 paper. Listening: Community Garden Project | Reading: Alexander Henderson Photographer | Writing: Household Expenditure Across Decades | Speaking: Childhood Toys.',
  },

  // ── CAMBRIDGE 13 ──
  {
    id: 'cambridge-13-t1',
    title: 'Cambridge 13 - Academic Test 1',
    badge: 'CAMBRIDGE 13',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 13 paper. Listening: Cooking Class Registration | Reading: The Case for Case Study Research | Writing: Demographic Aging Distributions | Speaking: Leisure Activities.',
  },

  // ── CAMBRIDGE 12 ──
  {
    id: 'cambridge-12-t1',
    title: 'Cambridge 12 - Academic Test 1',
    badge: 'CAMBRIDGE 12',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 12 paper. Listening: Family Excursion Package | Reading: The Risk of Over-Prescribing Antibiotics | Writing: High-Speed Rail Ridership | Speaking: Books & Reading.',
  },

  // ── CAMBRIDGE 11 ──
  {
    id: 'cambridge-11-t1',
    title: 'Cambridge 11 - Academic Test 1',
    badge: 'CAMBRIDGE 11',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 11 paper. Listening: Rental Property Inquiry | Reading: Crop-Growing Skyscrapers | Writing: Government Water Spending | Speaking: Science & School.',
  },

  // ── CAMBRIDGE 10 ──
  {
    id: 'cambridge-10-t1',
    title: 'Cambridge 10 - Academic Test 1',
    badge: 'CAMBRIDGE 10',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Authentic Cambridge 10 paper. Listening: Self-Drive Motorhome Hire | Reading: Stepwells of Western India | Writing: University Course Enrollment Trends | Speaking: Evening Routines.',
  },

  // ── OFFICIAL CAMBRIDGE GUIDE TO IELTS ──
  {
    id: 'cambridge-og-t1',
    title: 'The Official Cambridge Guide - Test 1',
    badge: 'OFFICIAL GUIDE',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Official Cambridge English diagnostic battery. Listening: Campus Sports & Orientation | Reading: Interdisciplinary Urban Ecology | Writing: Global Educational Expenditure | Speaking: Academic & Career Aspirations.',
  },
  {
    id: 'cambridge-og-t2',
    title: 'The Official Cambridge Guide - Test 2',
    badge: 'OFFICIAL GUIDE',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: true,
    tier: 'locked',
    description: 'Official Cambridge diagnostic test 2. Listening: Museum Conservation Inquiry | Reading: Cognitive Science & Memory Retention | Writing: Sustainable Transport Infrastructure | Speaking: Cultural Heritage & Innovation.',
  },
];

export const INITIAL_MOCK_TESTS: MockTest[] = [
  BUBT_TAFE_OFFICIAL_MOCK_TEST_01,
  {
    id: 'bubt-ielts-mock-1',
    title: 'IELTS Academic Full Mock Test 1',
    badge: 'OFFICIAL MOCK TEST 01 | NEURAL AUDIO',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: false,
    tier: 'free',
    createdAt: '2026-10-15',
    description: 'Complete 4-module IELTS Academic Mock Examination with realistic British & Australian multi-speaker Neural Listening audio (Sections 1-4). Listening: University Accommodation, Royal Botanical Gardens, Dissertation Tutorial & Marine Bioluminescence | Reading: High-Speed Rail, Neurobiology of Bilingualism & AI Climate Forecasting | Writing: International Student Proportions & Higher Education Curricula | Speaking: Overcoming Academic Challenges.',
    listeningQuestions: LISTENING_QUESTIONS_1,
    listeningAudioScripts: LISTENING_AUDIO_SCRIPTS_1,
    listeningAudioUrls: LISTENING_AUDIO_URLS_1,
    readingPassages: READING_PASSAGES_1,
    writingTasks: WRITING_TASKS_1,
    speakingSections: SPEAKING_PROMPTS_1,
  },
  {
    id: 'bubt-ielts-mock-2',
    title: 'IELTS Academic Full Mock Test 2',
    badge: 'OFFICIAL MOCK TEST 02 | NEURAL AUDIO',
    duration: '2h 45m',
    sectionsCount: 4,
    type: 'academic',
    isLocked: false,
    tier: 'free',
    createdAt: '2026-10-18',
    description: 'Complete 4-module IELTS Academic Mock Examination with realistic British & Australian multi-speaker Neural Listening audio (Sections 1-4). Listening: Northgate Health Clinic, Riverside Cultural Center, Renewable Microgrid Capstone & High-Speed Rail Engineering | Reading: Coral Reef Bioacoustics, Roman Marine Concrete & Circadian Chronobiology | Writing: Renewable Electricity Generation & Car-Free Urban Centers | Speaking: Technological & Infrastructure Innovation.',
    listeningQuestions: LISTENING_QUESTIONS_2,
    listeningAudioScripts: LISTENING_AUDIO_SCRIPTS_2,
    listeningAudioUrls: LISTENING_AUDIO_URLS_2,
    readingPassages: READING_PASSAGES_2,
    writingTasks: WRITING_TASKS_2,
    speakingSections: SPEAKING_PROMPTS_2,
  },
  ...RAW_CAMBRIDGE_33_TESTS.map((t, idx) => buildCambridgeTopicModules(t, idx)),
];

/**
 * Generates a valid RIFF WAVE PCM 8kHz mono audio Base64 Data URL.
 * Enables in-browser native <audio> playback and animated progress without external MP3 assets.
 */
export function generateSampleAudio(durationSec = 3, baseFreq = 260): string {
  const sampleRate = 8000;
  const numSamples = Math.floor(sampleRate * durationSec);
  const totalBytes = 44 + numSamples;
  const buffer = new Uint8Array(totalBytes);

  // RIFF header
  buffer[0] = 0x52; buffer[1] = 0x49; buffer[2] = 0x46; buffer[3] = 0x46;
  const fileSize = totalBytes - 8;
  buffer[4] = fileSize & 0xff;
  buffer[5] = (fileSize >> 8) & 0xff;
  buffer[6] = (fileSize >> 16) & 0xff;
  buffer[7] = (fileSize >> 24) & 0xff;

  // WAVE format
  buffer[8] = 0x57; buffer[9] = 0x41; buffer[10] = 0x46; buffer[11] = 0x45;
  buffer[12] = 0x66; buffer[13] = 0x6d; buffer[14] = 0x74; buffer[15] = 0x20;
  buffer[16] = 16; buffer[17] = 0; buffer[18] = 0; buffer[19] = 0;
  buffer[20] = 1; buffer[21] = 0; // PCM
  buffer[22] = 1; buffer[23] = 0; // Mono

  buffer[24] = sampleRate & 0xff;
  buffer[25] = (sampleRate >> 8) & 0xff;
  buffer[26] = (sampleRate >> 16) & 0xff;
  buffer[27] = (sampleRate >> 24) & 0xff;

  buffer[28] = sampleRate & 0xff;
  buffer[29] = (sampleRate >> 8) & 0xff;
  buffer[30] = (sampleRate >> 16) & 0xff;
  buffer[31] = (sampleRate >> 24) & 0xff;

  buffer[32] = 1; buffer[33] = 0;
  buffer[34] = 8; buffer[35] = 0; // 8-bit

  // data chunk
  buffer[36] = 0x64; buffer[37] = 0x61; buffer[38] = 0x74; buffer[39] = 0x61;
  buffer[40] = numSamples & 0xff;
  buffer[41] = (numSamples >> 8) & 0xff;
  buffer[42] = (numSamples >> 16) & 0xff;
  buffer[43] = (numSamples >> 24) & 0xff;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const s1 = Math.sin(2 * Math.PI * baseFreq * t);
    const s2 = 0.4 * Math.sin(2 * Math.PI * (baseFreq * 1.5) * t);
    const s3 = 0.2 * Math.sin(2 * Math.PI * (baseFreq * 2.0) * t);
    const envelope = Math.min(1, Math.min(t * 3, (durationSec - t) * 3));
    const sample = 128 + Math.round(45 * (s1 + s2 + s3) * envelope);
    buffer[44 + i] = Math.max(0, Math.min(255, sample));
  }

  let binary = '';
  for (let i = 0; i < totalBytes; i++) {
    binary += String.fromCharCode(buffer[i]);
  }
  const b64 = typeof window !== 'undefined' ? window.btoa(binary) : Buffer.from(binary, 'binary').toString('base64');
  return 'data:audio/wav;base64,' + b64;
}

export const DUMMY_RECORDINGS = {
  masruf: {
    part1AudioUrl: generateSampleAudio(4, 240),
    part2AudioUrl: generateSampleAudio(6, 260),
    part3AudioUrl: generateSampleAudio(5, 280),
  },
  sadia: {
    part1AudioUrl: generateSampleAudio(4, 340),
    part2AudioUrl: generateSampleAudio(5, 360),
    part3AudioUrl: generateSampleAudio(5, 350),
  },
  tanvir: {
    part1AudioUrl: generateSampleAudio(4, 220),
    part2AudioUrl: generateSampleAudio(6, 230),
    part3AudioUrl: generateSampleAudio(5, 240),
  },
  farhana: {
    part1AudioUrl: generateSampleAudio(4, 320),
    part2AudioUrl: generateSampleAudio(5, 330),
    part3AudioUrl: generateSampleAudio(5, 340),
  },
  nusrat: {
    part1AudioUrl: generateSampleAudio(4, 310),
    part2AudioUrl: generateSampleAudio(6, 330),
    part3AudioUrl: generateSampleAudio(5, 320),
  },
  mahmudul: {
    part1AudioUrl: generateSampleAudio(4, 210),
    part2AudioUrl: generateSampleAudio(5, 220),
    part3AudioUrl: generateSampleAudio(4, 230),
  },
};

export const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: 'BUBT-2026-1042',
    name: 'Masruf Rahman',
    email: 'mmrhridoy99@gmail.com',
    mobile: '01827459921',
    university: 'BUBT (Bangladesh University of Business and Technology)',
    address: 'Room 703, Building 05, BUBT Campus, Mirpur-2, Dhaka',
    targetBand: 8.0,
    registeredAt: '2026-10-18T09:30:00Z',
  },
  {
    id: 'BUBT-2026-1043',
    name: 'Sadia Islam',
    email: 'sadia.islam@gmail.com',
    mobile: '+8801823456789',
    university: 'University of Dhaka (Department of English)',
    address: 'Curzon Hall Road, Nilkhet, Dhaka',
    targetBand: 7.5,
    registeredAt: '2026-10-17T14:15:00Z',
  },
  {
    id: 'BUBT-2026-1044',
    name: 'Tanvir Ahmed Chowdhury',
    email: 'tanvir.chowdhury@yahoo.com',
    mobile: '+8801934567890',
    university: 'BUBT (CSE Department)',
    address: 'Section 6, Mirpur, Dhaka-1216',
    targetBand: 7.0,
    registeredAt: '2026-10-16T11:00:00Z',
  },
  {
    id: 'BUBT-2026-1045',
    name: 'Farhana Akter',
    email: 'farhana.akter@outlook.com',
    mobile: '+8801545678901',
    university: 'North South University',
    address: 'Bashundhara R/A, Block C, Dhaka',
    targetBand: 7.5,
    registeredAt: '2026-10-15T16:45:00Z',
  },
  {
    id: 'BUBT-2026-1046',
    name: 'Shahriar Kabir',
    email: 'shahriar.kabir@gmail.com',
    mobile: '+8801656789012',
    university: 'BUBT (BBA Department)',
    address: 'Pallabi, Mirpur-11, Dhaka',
    targetBand: 6.5,
    registeredAt: '2026-10-14T10:20:00Z',
  },
  {
    id: 'BUBT-2026-1047',
    name: 'Nusrat Jahan Mim',
    email: 'nusrat.mim@bubt.edu.bd',
    mobile: '+8801712345678',
    university: 'BUBT (Department of English)',
    address: 'Rupnagar R/A, Mirpur-2, Dhaka',
    targetBand: 8.0,
    registeredAt: '2026-10-18T08:10:00Z',
  },
  {
    id: 'BUBT-2026-1048',
    name: 'Mahmudul Hasan',
    email: 'mahmudul.hasan@bubt.edu.bd',
    mobile: '+8801987654321',
    university: 'BUBT (Faculty of Business Studies)',
    address: 'Dhanmondi 27, Dhaka-1209',
    targetBand: 7.0,
    registeredAt: '2026-10-18T11:05:00Z',
  },
  {
    id: 'BUBT-2026-1049',
    name: 'Anika Tabassum',
    email: 'anika.tabassum@gmail.com',
    mobile: '+8801734567891',
    university: 'BUBT (Dept of EEE)',
    address: 'Uttara Sector 11, Dhaka',
    targetBand: 8.0,
    registeredAt: '2026-10-18T13:40:00Z',
  },
];

export const INITIAL_TEST_ATTEMPTS: TestAttempt[] = [
  // ATTEMPT 1: Masruf Rahman (EVALUATED - Band 8.0)
  {
    id: 'ATT-2026-001',
    candidateId: 'BUBT-2026-1042',
    testId: 'bubt-ielts-mock-1',
    testTitle: 'IELTS Academic Full Mock Test 1',
    testType: 'academic',
    startedAt: '2026-10-18T10:00:00Z',
    completedAt: '2026-10-18T12:45:00Z',
    status: 'evaluated',
    overallBandScore: 8.0,
    cefrLevel: 'C1 Advanced',
    scores: {
      listening: {
        rawScore: 36,
        bandScore: 8.0,
        answers: { l1: 'Pendleton', l2: 'garden', l3: 'October', l4: '4', l5: '445210' },
        completedAt: '2026-10-18T10:32:00Z',
      },
      reading: {
        rawScore: 35,
        bandScore: 8.0,
        answers: { r1: 'TRUE', r2: 'FALSE', r3: 'TRUE', r4: 'FALSE' },
        completedAt: '2026-10-18T11:32:00Z',
      },
      writing: {
        task1Response: 'The provided multi-period bar chart delineates the distribution and shifting proportions of international students choosing five prominent academic destination nations between 2015 and 2025. Overall, while the United States maintained the largest single cohort throughout the initial period, its global market share underwent a consistent and measurable contraction. In stark contrast, Canada demonstrated the most pronounced surge, more than doubling its enrollment proportion over the decade. Concurrently, the United Kingdom, Australia, and Germany registered varying degrees of upward mobility.',
        task2Response: 'In contemporary higher education discourse, whether universities should function as pragmatic training institutions for immediate workforce readiness or as intellectual sanctuaries dedicated to holistic critical inquiry remains intensely debated. While career-oriented curricula undeniably furnish graduates with tangible technical competences, I firmly contend that the true hallmark of higher learning resides in fostering intellectual agility, ethical contemplation, and rigorous problem-solving capacities that transcend specific vocational frameworks.',
        task1WordCount: 184,
        task2WordCount: 312,
        bandScore: 7.5,
        task1Band: 7.5,
        task2Band: 7.5,
        feedback: 'Excellent lexical resource with sophisticated academic vocabulary. Task 1 offers comprehensive comparative synthesis. Task 2 exhibits strong progression with cohesive topic sentences.',
        completedAt: '2026-10-18T12:32:00Z',
      },
      speaking: {
        mode: 'audio_record',
        recordings: DUMMY_RECORDINGS.masruf,
        fcScore: 8.5,
        lrScore: 8.0,
        graScore: 8.0,
        prScore: 8.0,
        bandScore: 8.0,
        feedback: 'Fluency is natural and articulate with smooth transitions. Pronunciation is clear and intelligible with natural intonation. Expressed complex ideas on resilience effortlessly.',
        completedAt: '2026-10-18T12:45:00Z',
      },
    },
  },

  // ATTEMPT 2: Sadia Islam (EVALUATED - Band 7.5)
  {
    id: 'ATT-2026-002',
    candidateId: 'BUBT-2026-1043',
    testId: 'bubt-ielts-mock-1',
    testTitle: 'IELTS Academic Full Mock Test 1',
    testType: 'academic',
    startedAt: '2026-10-17T14:30:00Z',
    completedAt: '2026-10-17T17:15:00Z',
    status: 'evaluated',
    overallBandScore: 7.5,
    cefrLevel: 'C1 Advanced',
    scores: {
      listening: {
        rawScore: 33,
        bandScore: 7.5,
        answers: {},
        completedAt: '2026-10-17T15:02:00Z',
      },
      reading: {
        rawScore: 34,
        bandScore: 7.5,
        answers: {},
        completedAt: '2026-10-17T16:02:00Z',
      },
      writing: {
        task1Response: 'The chart gives information about the percentage of overseas tertiary students studying in five host countries from 2015 to 2025. Canada experienced rapid growth, reaching approximately 21 percent by 2025.',
        task2Response: 'People have different views about the primary goal of university education. Some think it should provide job skills, while others believe intellectual breadth is more important. In my opinion, balancing academic theory with experiential learning produces the most resilient graduates.',
        task1WordCount: 162,
        task2WordCount: 275,
        bandScore: 7.0,
        task1Band: 7.0,
        task2Band: 7.0,
        feedback: 'Well-structured essays with clear paragraphing and accurate grammatical structures. Minor errors in complex subordinate clauses.',
        completedAt: '2026-10-17T17:02:00Z',
      },
      speaking: {
        mode: 'audio_record',
        recordings: DUMMY_RECORDINGS.sadia,
        fcScore: 7.5,
        lrScore: 7.5,
        graScore: 7.0,
        prScore: 7.5,
        bandScore: 7.5,
        feedback: 'Candidate speaks at length without noticeable effort. Good range of idioms and collocation. Minor hesitations during abstract Part 3 discussion.',
        completedAt: '2026-10-17T17:15:00Z',
      },
    },
  },

  // ATTEMPT 3: Tanvir Ahmed Chowdhury (PENDING EVALUATION)
  {
    id: 'ATT-2026-003',
    candidateId: 'BUBT-2026-1044',
    testId: 'bubt-ielts-mock-1',
    testTitle: 'IELTS Academic Full Mock Test 1',
    testType: 'academic',
    startedAt: '2026-10-18T07:15:00Z',
    completedAt: '2026-10-18T10:00:00Z',
    status: 'pending',
    overallBandScore: 0,
    cefrLevel: 'Pending Moderation',
    scores: {
      listening: {
        rawScore: 32,
        bandScore: 7.5,
        answers: { l1: 'Pendleton', l2: 'garden', l3: 'October', l4: '4', l6: 'Vegetarian breakfast' },
        completedAt: '2026-10-18T07:47:00Z',
      },
      reading: {
        rawScore: 31,
        bandScore: 7.0,
        answers: { r1: 'TRUE', r2: 'FALSE', r3: 'NOT GIVEN' },
        completedAt: '2026-10-18T08:47:00Z',
      },
      writing: {
        task1Response: 'The line chart outlines the shifting proportions of international students across major host nations over a ten-year duration. Noticeably, Canada displayed an uninterrupted upward trajectory, whilst the United States experienced a measured decline despite remaining the market leader initially.',
        task2Response: 'It is often argued that the primary purpose of higher education should strictly be preparing students for professional careers, whereas others maintain it serves to expand broader intellectual capacities. In my perspective, vocational readiness and intellectual enlightenment are mutually reinforcing rather than contradictory.',
        task1WordCount: 178,
        task2WordCount: 286,
        bandScore: 0,
        task1Band: 0,
        task2Band: 0,
        feedback: 'Submission received - awaiting Room 703 Faculty Examiner scoring.',
        completedAt: '2026-10-18T09:47:00Z',
      },
      speaking: {
        mode: 'audio_record',
        recordings: DUMMY_RECORDINGS.tanvir,
        fcScore: 0,
        lrScore: 0,
        graScore: 0,
        prScore: 0,
        bandScore: 0,
        feedback: 'Candidate voice audio captured for Parts 1, 2, and 3. Awaiting Cambridge rubric moderation in Room 703 Speaking Evaluation Lab.',
        completedAt: '2026-10-18T10:00:00Z',
      },
    },
  },

  // ATTEMPT 4: Farhana Akter (EVALUATED - Band 7.5)
  {
    id: 'ATT-2026-004',
    candidateId: 'BUBT-2026-1045',
    testId: 'bubt-ielts-mock-2',
    testTitle: 'IELTS Academic Full Mock Test 2',
    testType: 'academic',
    startedAt: '2026-10-15T17:00:00Z',
    completedAt: '2026-10-15T19:40:00Z',
    status: 'evaluated',
    overallBandScore: 7.5,
    cefrLevel: 'C1 Advanced',
    scores: {
      listening: {
        rawScore: 35,
        bandScore: 8.0,
        answers: {},
        completedAt: '2026-10-15T17:32:00Z',
      },
      reading: {
        rawScore: 33,
        bandScore: 7.5,
        answers: {},
        completedAt: '2026-10-15T18:32:00Z',
      },
      writing: {
        task1Response: 'The visual representation depicts the renewable electricity generation proportions across Norway, Germany, Japan, and Iceland in 2026.',
        task2Response: 'Whether metropolitan authorities should prioritize pedestrianized car-free zones over private vehicular access is a critical urban planning question.',
        task1WordCount: 170,
        task2WordCount: 290,
        bandScore: 7.0,
        task1Band: 7.0,
        task2Band: 7.0,
        feedback: 'Strong cohesive devices and clear thesis statement. Satisfies all key criteria.',
        completedAt: '2026-10-15T19:32:00Z',
      },
      speaking: {
        mode: 'audio_record',
        recordings: DUMMY_RECORDINGS.farhana,
        fcScore: 7.5,
        lrScore: 7.5,
        graScore: 7.0,
        prScore: 7.5,
        bandScore: 7.5,
        feedback: 'Speaks fluently with very few pauses. Well-developed cue card response with accurate pronunciation.',
        completedAt: '2026-10-15T19:40:00Z',
      },
    },
  },

  // ATTEMPT 5: Nusrat Jahan Mim (PENDING EVALUATION)
  {
    id: 'ATT-2026-005',
    candidateId: 'BUBT-2026-1047',
    testId: 'bubt-ielts-mock-2',
    testTitle: 'IELTS Academic Full Mock Test 2',
    testType: 'academic',
    startedAt: '2026-10-18T08:30:00Z',
    completedAt: '2026-10-18T11:15:00Z',
    status: 'pending',
    overallBandScore: 0,
    cefrLevel: 'Pending Moderation',
    scores: {
      listening: {
        rawScore: 36,
        bandScore: 8.0,
        answers: { m2_l1: 'Rostova', m2_l2: 'Platinum', m2_l3: 'Crescent', m2_l4: 'November', m2_l5: 'Wednesday' },
        completedAt: '2026-10-18T09:02:00Z',
      },
      reading: {
        rawScore: 37,
        bandScore: 8.5,
        answers: { m2_r1: 'TRUE', m2_r2: 'FALSE', m2_r3: 'FALSE', m2_r4: 'TRUE', m2_r5: 'NOT GIVEN' },
        completedAt: '2026-10-18T10:02:00Z',
      },
      writing: {
        task1Response: 'The provided data highlights the comparative generation of renewable electricity across Norway, Germany, Japan, and Iceland in 2026. Norway and Iceland rely overwhelmingly on hydroelectric and geothermal baseload power, whereas Germany and Japan exhibit a much higher share of solar photovoltaics and offshore wind.',
        task2Response: 'As metropolitan centers confront severe traffic congestion and atmospheric pollution, transitioning city cores into pedestrian-only zones supported by automated public transit offers substantial long-term economic and ecological dividends.',
        task1WordCount: 195,
        task2WordCount: 320,
        bandScore: 0,
        task1Band: 0,
        task2Band: 0,
        feedback: 'Awaiting Room 703 Examiner evaluation for Writing Task 1 & Task 2.',
        completedAt: '2026-10-18T11:02:00Z',
      },
      speaking: {
        mode: 'audio_record',
        recordings: DUMMY_RECORDINGS.nusrat,
        fcScore: 0,
        lrScore: 0,
        graScore: 0,
        prScore: 0,
        bandScore: 0,
        feedback: 'High-quality audio submitted for Parts 1, 2, and 3. Ready for examiner scoring across FC, LR, GRA, PR.',
        completedAt: '2026-10-18T11:15:00Z',
      },
    },
  },
];

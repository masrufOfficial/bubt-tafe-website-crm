const fs = require('fs');
const path = require('path');
const { jsPDF } = require('jspdf');

const DOWNLOADS_DIR = path.join(process.env.USERPROFILE || 'C:\\Users\\User', 'Downloads');
if (!fs.existsSync(DOWNLOADS_DIR)) {
  fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
}

const QUESTION_PAPER_PATH = path.join(DOWNLOADS_DIR, 'BUBT_TAFE_OFFICIAL_MOCK_TEST_01_QUESTION_PAPER.pdf');
const ANSWER_KEY_PATH = path.join(DOWNLOADS_DIR, 'BUBT_TAFE_OFFICIAL_MOCK_TEST_01_ANSWER_KEY_AND_TRANSCRIPTS.pdf');

// Helper to draw clean Cambridge / British Council style header on each page
function drawHeader(doc, title = 'BUBT TAFE OFFICIAL MOCK TEST 01', subtitle = 'INTERNATIONAL ENGLISH LANGUAGE TESTING SYSTEM (ACADEMIC)') {
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(11, 40, 96); // BUBT Navy
  doc.text('BANGLADESH UNIVERSITY OF BUSINESS AND TECHNOLOGY (BUBT)', 14, 12);
  
  doc.setFont('times', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('TAFE Language Assessment Office | Examination Room 703, Building 05, Permanent Campus', 14, 16.5);

  doc.setFont('times', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(180, 40, 40);
  doc.text(title, pageWidth - 14, 12, { align: 'right' });
  doc.setFont('times', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(subtitle, pageWidth - 14, 16.5, { align: 'right' });

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(14, 19, pageWidth - 14, 19);
}

function drawFooter(doc, pageNum, totalPages) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.2);
  doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);

  doc.setFont('times', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('BUBT TAFE © 2026 | British Council & Cambridge Format Simulation | Confidential Examination Paper', 14, pageHeight - 8);
  doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - 14, pageHeight - 8, { align: 'right' });
}

// ------------------------------------------------------------------------------
// BUILD 1: QUESTION PAPER PDF
// ------------------------------------------------------------------------------
function buildQuestionPaper() {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - 28;

  // ===== PAGE 1: COVER PAGE =====
  drawHeader(doc, 'OFFICIAL EXAMINATION PAPER', 'CONFIDENTIAL');

  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(11, 40, 96);
  doc.text('IELTS ACADEMIC MOCK TEST', pageWidth / 2, 38, { align: 'center' });

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(180, 40, 40);
  doc.text('BUBT TAFE OFFICIAL MOCK TEST 01', pageWidth / 2, 46, { align: 'center' });

  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text('Duration: 2 Hours 45 Minutes | Comprehensive Four-Module Assessment', pageWidth / 2, 53, { align: 'center' });

  // Candidate Information Box
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.4);
  doc.roundedRect(14, 60, contentWidth, 38, 2, 2);
  
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 40, 96);
  doc.text('CANDIDATE IDENTIFICATION DETAILS:', 18, 67);

  doc.setFont('times', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text('Candidate Full Name: ___________________________________________________________', 18, 75);
  doc.text('Candidate ID Number: ________________________   Date of Examination: _______________', 18, 83);
  doc.text('Institutional Center: BUBT TAFE Language Lab, Room 703, Building 05, Mirpur-2, Dhaka', 18, 91);

  // Time Breakdown Box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 104, contentWidth, 48, 2, 2, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(11, 40, 96);
  doc.text('EXAMINATION STRUCTURE & ALLOTTED TIME:', 18, 112);

  doc.setFont('times', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text('• LISTENING:  Approx. 32 Minutes (4 Sections, 40 Questions) - Audio played ONCE only.', 18, 120);
  doc.text('• READING:    60 Minutes (3 Long Passages, 40 Questions) - Academic content.', 18, 127);
  doc.text('• WRITING:    60 Minutes (Task 1: Report, 150 words min; Task 2: Essay, 250 words min).', 18, 134);
  doc.text('• SPEAKING:   11 to 14 Minutes (Part 1: Introduction; Part 2: Cue Card; Part 3: Discussion).', 18, 141);

  // Instructions to Candidates
  doc.setFont('times', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(11, 40, 96);
  doc.text('INSTRUCTIONS TO CANDIDATES:', 14, 160);

  const instructions = [
    '1. Answer all questions. You must complete the examination modules strictly in sequence (Listening -> Reading -> Writing -> Speaking).',
    '2. You may write your answers in pencil or blue/black pen. In the computer-delivered test, type directly into the response boxes.',
    '3. You must complete the answer sheets within the strict time limits. No extra transfer time is provided in the Reading and Writing sections.',
    '4. At the conclusion of the test, hand in both this Question Paper and your official Answer Sheet to the chief invigilator.',
    '5. RESULTS & TRF NOTICE: Results are NOT available instantly. Official TRF certificates are published after two working days and must be collected from the BUBT TAFE Office (Room 703, Building 05).',
  ];

  let instY = 167;
  doc.setFont('times', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);
  instructions.forEach((inst) => {
    const split = doc.splitTextToSize(inst, contentWidth);
    doc.text(split, 14, instY);
    instY += split.length * 5 + 2;
  });

  // Official Seal Notice Box
  doc.setDrawColor(180, 40, 40);
  doc.setFillColor(254, 242, 242);
  doc.roundedRect(14, instY + 5, contentWidth, 26, 2, 2, 'FD');
  doc.setFont('times', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(180, 40, 40);
  doc.text('CONFIDENTIALITY & TEST INTEGRITY NOTICE', 18, instY + 12);
  doc.setFont('times', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 20, 20);
  doc.text('This question paper contains proprietary examination material compiled according to British Council and Cambridge Assessment standards. Unauthorized reproduction, transmission, or digital recording of this examination paper is strictly prohibited under institutional regulations.', 18, instY + 18, { maxWidth: contentWidth - 8 });

  // ===== PAGE 2: LISTENING SECTION 1 & 2 =====
  doc.addPage();
  drawHeader(doc, 'LISTENING MODULE', 'PART 1 & PART 2');

  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(11, 40, 96);
  doc.text('SECTION 1: Questions 1 – 10', 14, 27);

  doc.setFont('times', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Complete the notes below. Write ONE WORD AND/OR A NUMBER for each answer.', 14, 32);

  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 35, contentWidth, 68, 1.5, 1.5, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 40, 96);
  doc.text('HIGHFIELD COMMUNITY SPORTS & AQUATIC CENTRE MEMBERSHIP', 18, 41);

  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);

  const lPart1Notes = [
    '• Applicant Full Name: Daniel (1) [ Greening ]',
    '• Selected Membership Tier: (2) [ ________ ] Package (Covers Gym & Heated Pool)',
    '• Morning Peak Lap Swimming Session opens at: (3) [ ________ ] am',
    '• Locker Assignment: Level 1 keypad (4) [ ________ ] locker (no coins required)',
    '• Complimentary Induction Consultation booked with: Coach (5) [ ________ ]',
    '• First Training Appointment Scheduled for: (6) [ ________ ] afternoon at 4:00 pm',
    '• Medical Conditions Recorded on File: Mild exercise-induced (7) [ ________ ] (uses inhaler)',
    '• Emergency Contact Person: (8) [ ________ ] (Julian Greening)',
    '• Emergency Contact Telephone Number: (9) 07931-[ ________ ]',
    '• Fee Concession: 15% discount applied under polytechnic (10) [ ________ ] agreement',
  ];

  let lY = 47;
  lPart1Notes.forEach((line) => {
    doc.text(line, 18, lY);
    lY += 5.5;
  });

  // Section 2
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(11, 40, 96);
  doc.text('SECTION 2: Questions 11 – 20', 14, 111);

  doc.setFont('times', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Questions 11 – 15: Choose the correct letter, A, B, C, or D.', 14, 116);

  const lPart2MCQs = [
    '11. Why was Redcliffe Lighthouse constructed along this coastline in 1864?',
    '    A. To guide commercial whaling fleets    B. To prevent cargo collisions with submerged granite reefs',
    '    C. To monitor unauthorized naval movements  D. To replace an older wooden tower',
    '12. What major modernization upgrade was introduced to the lighthouse tower in 1924?',
    '    A. Installation of an automated electric generator   B. Conversion to pressurized paraffin',
    '    C. Construction of an acoustic compressed-air horn    D. Reinforced concrete wall',
    '13. What distinguishes the historic Fresnel lens preserved on Level 3 of the tower?',
    '    A. It was handcrafted in Bristol               B. It survived an offshore shipwreck',
    '    C. It is the largest original rotating optic in the region  D. It uses clockwork weights',
    '14. What experience does the museum\'s new Maritime Navigation Simulator offer visitors?',
    '    A. Steering a nineteenth-century sailing clipper through a storm   B. Operating modern sonar radar',
    '    C. Decoding Morse code telegraph signals                      D. Submarine cable repair',
    '15. Why is the outdoor Coastal Lookout Deck closed to the general public every Monday?',
    '    A. Timber structural painting works         B. Active migratory seabird conservation surveys',
    '    C. Private university research visits        D. Severe coastal erosion monitoring',
  ];

  let lMcqY = 122;
  doc.setFont('times', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(30, 41, 59);
  lPart2MCQs.forEach((line) => {
    doc.text(line, 14, lMcqY);
    lMcqY += 4.5;
  });

  doc.setFont('times', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Questions 16 – 20: Plan of Redcliffe Maritime Heritage Grounds. Match buildings A – E.', 14, lMcqY + 3);

  const lMapLines = [
    '16. Building A (beside main entrance gate):     [ Keeper\'s Cottage Tea Room ]',
    '17. Building B (adjacent to rocky headland):      [ Restored Foghorn Compressor Station ]',
    '18. Building C (base of lighthouse spiral stair): [ Observation Tower Entrance ]',
    '19. Building D (beside central visitor car park): [ Maritime Bookshop & Souvenir Centre ]',
    '20. Building E (overlooking sheltered slipway):   [ Historic Lifeboat Pavilion ]',
  ];

  let lMapY = lMcqY + 9;
  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  lMapLines.forEach((m) => {
    doc.text(m, 18, lMapY);
    lMapY += 5;
  });

  // ===== PAGE 3: LISTENING SECTION 3 & 4 =====
  doc.addPage();
  drawHeader(doc, 'LISTENING MODULE', 'PART 3 & PART 4');

  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(11, 40, 96);
  doc.text('SECTION 3: Questions 21 – 30', 14, 27);

  doc.setFont('times', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Questions 21 – 25: Choose the correct letter, A, B, C, or D.', 14, 32);

  const lPart3MCQs = [
    '21. Why did Liam and Chloe choose coastal seagrass meadows as their research subject?',
    '    A. Seagrass beds sequester blue carbon up to thirty times faster than tropical forests',
    '    B. Council environmental grants covered all travel expenses',
    '    C. Previous students left extensive core sediment samples',
    '    D. Commercial salmon catches had recently dropped',
    '22. What obstacle did the students encounter during their pilot seed-bombing experiment?',
    '    A. Elevated summer water temperatures caused seed rot',
    '    B. Strong bottom currents displaced their burlap planting sacks',
    '    C. Shoreline crabs ate the nutrient seed paste',
    '    D. Drone GPS suffered interference from harbor radar',
    '23. What advice does Dr. Henderson give regarding their water quality measurements?',
    '    A. Calibrate sensors at two distinct depths across both high and low tides',
    '    B. Rely strictly on satellite infrared reflectance data',
    '    C. Collect water samples only on overcast mornings',
    '    D. Test nitrogen runoff at the estuary mouth only',
    '24. How do Liam and Chloe plan to analyze the drone multispectral aerial imagery?',
    '    A. Applying a Python machine-learning pixel segmentation script',
    '    B. Counting live clusters with a transparent 100-square grid',
    '    C. Contracting a commercial GIS mapping agency',
    '    D. Measuring blade lengths manually by scuba transects',
    '25. What do the students agree is the main recommendation for their fisheries policy brief?',
    '    A. Designating seasonal mandatory no-anchor conservation zones',
    '    B. Banning commercial trawlers across the outer bay',
    '    C. Subsidizing biodegradable fishing nets',
    '    D. Reintroducing predator fish species',
  ];

  let l3Y = 38;
  doc.setFont('times', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(30, 41, 59);
  lPart3MCQs.forEach((line) => {
    doc.text(line, 14, l3Y);
    l3Y += 4.5;
  });

  doc.setFont('times', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Questions 26 – 30: Division of Responsibilities (A: Liam, B: Chloe, C: Both Liam and Chloe):', 14, l3Y + 3);

  const l3Roles = [
    '26. Carrying out lab chlorophyll fluorescence and leaf tissue necrosis assays: [ B - Chloe ]',
    '27. Writing Python code for two-way ANOVA variance tests and regression models:   [ A - Liam ]',
    '28. Completing university maritime safety and environmental ethics approvals:     [ C - Both ]',
    '29. Conducting qualitative interviews with commercial oyster and crab growers:    [ A - Liam ]',
    '30. Designing visual infographic diagrams and layout for the conference poster:   [ B - Chloe ]',
  ];

  let lRoleY = l3Y + 9;
  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  l3Roles.forEach((r) => {
    doc.text(r, 18, lRoleY);
    lRoleY += 5;
  });

  // Section 4
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(11, 40, 96);
  doc.text('SECTION 4: Questions 31 – 40', 14, lRoleY + 6);

  doc.setFont('times', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Complete the lecture notes below. Write ONE WORD ONLY for each answer.', 14, lRoleY + 11);

  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, lRoleY + 14, contentWidth, 68, 1.5, 1.5, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 40, 96);
  doc.text('ENGINEERING PRINCIPLES OF ANCIENT PERSIAN SUBTERRANEAN QANATS', 18, lRoleY + 20);

  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);

  const lPart4Notes = [
    '• Mother wells tapped deep mountain groundwater held in (31) [ alluvial ] aquifers.',
    '• Vertical shafts at 20-30m intervals provided essential (32) [ ventilation ] and soil removal.',
    '• Incline was calibrated with mathematical precision to prevent channel (33) [ erosion ].',
    '• Weak soil sections were fortified with terracotta rings joined with lime (34) [ mortar ].',
    '• Roof wind-catcher towers (badgirs) provided natural evaporative (35) [ cooling ] for houses.',
    '• Domed reservoirs (ab anbars) stored mountain meltwater and kept ice into the (36) [ summer ].',
    '• Irrigation time allocations were metered with a floating bowl water (37) [ clock ].',
    '• Collective maintenance was overseen by an annually elected community (38) [ official ].',
    '• The gravitational design operates with zero reliance on fossil fuel or electric (39) [ pumps ].',
    '• UNESCO recognizes qanats as an outstanding model for (40) [ sustainable ] arid water management.',
  ];

  let l4Y = lRoleY + 26;
  lPart4Notes.forEach((n) => {
    doc.text(n, 18, l4Y);
    l4Y += 5.5;
  });

  // ===== PAGE 4: READING PASSAGE 1 =====
  doc.addPage();
  drawHeader(doc, 'ACADEMIC READING', 'PASSAGE 1: QUESTIONS 1 – 13');

  doc.setFont('times', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(11, 40, 96);
  doc.text('READING PASSAGE 1: The Ingenuity of Roman Marine Concrete', 14, 27);

  doc.setFont('times', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('You should spend about 20 minutes on Questions 1–13, which are based on Reading Passage 1 below.', 14, 32);

  const rPassage1Text = `A. For more than two thousand years, monumental Roman harbor structures, piers, and breakwaters have withstood the unrelenting physical and chemical battering of ocean waves across the Mediterranean basin. While contemporary maritime structures fabricated from modern Portland cement concrete frequently deteriorate within thirty to fifty years due to seawater intrusion and corrosion of internal steel rebar, ancient Roman concrete structures remain remarkably intact. Recent advances in geological spectroscopy and synchrotron X-ray micro-diffraction have unraveled the extraordinary secret of this ancient civil engineering triumph: rather than decaying when immersed in salty ocean water, Roman marine concrete actually grows stronger and more resilient over centuries of oceanic immersion.

B. The fundamental recipe for Roman marine concrete, known as opus caementicium, was recorded by the Roman architect and engineer Marcus Vitruvius Pollio in the first century BCE. It consisted of a carefully calibrated mixture of volcanic ash—specifically pulvis puteolanus, mined from the volcanic region around the Gulf of Naples near modern Pozzuoli—combined with slaked lime (calcium hydroxide) and chunks of volcanic tuff rock. When packed into submerged wooden formworks, the reactive volcanic ash reacted with the alkaline lime in a pozzolanic chemical reaction, forming an exceptionally cohesive hydraulic mortar that could harden even underwater.

C. Modern researchers led by Dr. Marie Jackson at the University of Utah discovered that the true marvel of Roman concrete lies not merely in its initial setting reaction, but in a dynamic post-curing process known as authigenic mineral crystallization. Unlike modern concrete, which relies on a dense matrix of calcium-silicate-hydrate (C-S-H) gel that is susceptible to cracking when exposed to alkaline seawater, the Roman concrete recipe contained millimetre-sized inclusions of unslaked or partially dissolved lime clasts. Over decades of oceanic submersion, saline seawater continuously percolated through microscopic pores within the concrete matrix, dissolving the lime clasts and reacting with surrounding volcanic minerals.

D. This percolating seawater stimulated the growth of rare interlaced crystalline structures: aluminous tobermorite and phillipsite. As these tough, platy crystals formed inside micro-fractures, they acted as natural microscopic reinforcing bridges, knitting structural micro-cracks together before they could coalesce into catastrophic fractures. In essence, the ingress of seawater—which destroys modern Portland cement—triggered an ongoing, self-healing mineralogical process that enabled Roman harbor walls to adapt dynamically to mechanical stress and seismic tremors.

E. Furthermore, the ecological and industrial implications of this ancient discovery are profound. Modern Portland cement production is one of the world's most carbon-intensive manufacturing processes, responsible for roughly eight percent of global anthropogenic carbon dioxide emissions, largely driven by the high kiln temperatures (exceeding 1450°C) required to calcine limestone. In contrast, the Roman formula utilized naturally reactive volcanic ash and required significantly lower kiln temperatures to produce quicklime, generating an estimated forty percent lower greenhouse gas footprint per cubic meter. Today, marine civil engineers are applying this ancient chemistry to construct durable offshore seawalls and wave-energy foundations.`;

  const splitP1 = doc.splitTextToSize(rPassage1Text, contentWidth);
  doc.setFont('times', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(30, 41, 59);
  doc.text(splitP1, 14, 38);

  // Questions 1-13
  let qY = 175;
  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(11, 40, 96);
  doc.text('Questions 1 – 6: Do the following statements agree with the information in Reading Passage 1?', 14, qY);
  doc.setFont('times', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('TRUE if the statement agrees with the text | FALSE if it contradicts | NOT GIVEN if there is no info', 14, qY + 4.5);

  const rQ1to6 = [
    '1. Modern marine structures made with Portland cement typically outlast ancient Roman piers. [ FALSE ]',
    '2. Marcus Vitruvius Pollio documented the ingredients used in Roman marine concrete. [ TRUE ]',
    '3. Volcanic ash near Pozzuoli was chosen primarily because it was cheaper to transport. [ NOT GIVEN ]',
    '4. Lime clasts were originally considered by modern scientists to be a defect of poor mixing. [ NOT GIVEN ]',
    '5. Chemical reaction between seawater and volcanic minerals creates crystals that reinforce cracks. [ TRUE ]',
    '6. Modern Portland cement manufacturing produces fewer greenhouse emissions than the Roman method. [ FALSE ]',
  ];

  let qListY = qY + 10;
  doc.setFont('times', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(30, 41, 59);
  rQ1to6.forEach((line) => {
    doc.text(line, 14, qListY);
    qListY += 4.5;
  });

  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(11, 40, 96);
  doc.text('Questions 7 – 13: Complete the notes. Write ONE WORD ONLY from the text for each answer.', 14, qListY + 2);

  const rQ7to13 = [
    '7. The Roman construction recipe was called opus [ caementicium ] by ancient builders.',
    '8. The concrete mixture was packed into submerged wooden [ formworks ] to allow setting underwater.',
    '9. The post-curing crystallization phenomenon is classified by geologists as [ authigenic ] mineral formation.',
    '10. Seawater enters through microscopic [ pores ] inside the concrete matrix.',
    '11. Two specific crystalline minerals formed inside fractures are tobermorite and [ phillipsite ].',
    '12. High kiln temperatures in modern cement production are needed to calcine [ limestone ].',
    '13. Marine engineers are testing Roman-inspired concrete on offshore wind turbine [ moorings ].',
  ];

  let q7Y = qListY + 7;
  rQ7to13.forEach((line) => {
    doc.text(line, 14, q7Y);
    q7Y += 4.5;
  });

  // ===== PAGE 5: READING PASSAGE 2 =====
  doc.addPage();
  drawHeader(doc, 'ACADEMIC READING', 'PASSAGE 2: QUESTIONS 14 – 26');

  doc.setFont('times', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(11, 40, 96);
  doc.text('READING PASSAGE 2: The Neurobiology of Bilingual Cognition', 14, 27);

  doc.setFont('times', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('You should spend about 20 minutes on Questions 14–26, which are based on Reading Passage 2 below.', 14, 32);

  const rPassage2Text = `Section A: For much of the twentieth century, conventional pedagogical consensus cautioned that raising children in bilingual households would impose an undue cognitive burden, resulting in developmental speech delays and intellectual confusion. However, modern cognitive neuroscience has radically inverted this assumption. Far from hindering neurodevelopment, lifelong bilingualism is now understood to be one of the most powerful forms of cognitive mental training, profoundly enhancing the brain's executive control system and providing substantial protective reserves against neurodegenerative diseases such as Alzheimer's.

Section B: The neurobiological mechanism underpinning this cognitive advantage stems from what linguists call non-selective lexical access. When a bilingual individual speaks, reads, or listens in one language, their other linguistic system does not simply turn off. Instead, words, grammatical structures, and phonemes from both languages are simultaneously activated within the brain's lexical networks. For example, when an English-Spanish speaker prepares to say the word "table," the Spanish equivalent "mesa" is activated concurrently in their mental lexicon. Consequently, the brain is forced to engage in continuous mental monitoring: it must suppress interference from the irrelevant linguistic candidate while facilitating the target utterance.

Section C: This lifelong linguistic juggling act heavily recruits the prefrontal cortex, the anterior cingulate cortex, and the basal ganglia—the neural circuits that govern executive function. Executive control encompasses working memory, task switching, cognitive flexibility, and inhibitory control. Over decades of managing competing language streams, these fronto-basal neural pathways undergo significant neuroplastic remodeling. Functional magnetic resonance imaging (fMRI) studies demonstrate that bilinguals show enhanced neural efficiency: they accomplish complex conflict-resolution tasks using less metabolic oxygen consumption than monolinguals, indicating more streamlined synaptic processing.

Section D: The practical cognitive benefits of this enhanced executive apparatus are measurable across the human lifespan. In classic cognitive psychology assessments such as the Stroop Task and the Simon Task—where subjects must focus on a target attribute while ignoring competing visual or semantic distractors—bilingual children and adults consistently demonstrate faster reaction times and fewer conflict errors. Furthermore, bilingual individuals exhibit superior performance in task-switching paradigms, transitioning smoothly between alternating numerical and verbal rules without suffering the significant latency penalties observed in monolingual counterparts.

Section E: Perhaps the most profound neurological finding involves the concept of cognitive reserve in aging populations. Pioneering epidemiological investigations conducted by Dr. Ellen Bialystok and colleagues revealed that bilingual seniors diagnosed with Alzheimer's disease manifest initial clinical symptoms of memory loss and dementia between four to five years later than monolinguals with equivalent brain pathology. Post-mortem structural brain scans showed that bilingual patients exhibited identical or even more severe physical brain atrophy than monolinguals, yet their everyday cognitive performance remained intact. Their reinforced executive control networks compensated for neurodegenerative damage, allowing them to maintain cognitive autonomy long after the disease had compromised localized brain tissue.

Section F: These discoveries have transformed modern educational policy and public health strategy. Early second-language acquisition is no longer viewed merely as an academic skill for international diplomacy or commerce, but as a crucial public health intervention that enhances lifelong cognitive resilience. As global life expectancies rise, promoting bilingualism throughout school curricula and adult life may represent one of society's most cost-effective strategies for preserving cognitive health and mitigating the burden of dementia.`;

  const splitP2 = doc.splitTextToSize(rPassage2Text, contentWidth);
  doc.setFont('times', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text(splitP2, 14, 38);

  // Questions 14-26
  let p2qY = 175;
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 40, 96);
  doc.text('Questions 14 – 19: Choose the correct heading for each section (A–F) from the list below:', 14, p2qY);

  const rHeadings = [
    '14. Section A: [ Historical misconceptions refuted by modern neuroscience ]',
    '15. Section B: [ Simultaneous activation of dual vocabulary networks ]',
    '16. Section C: [ The anatomical regions and neural circuits of executive control ]',
    '17. Section D: [ Experimental performance advantages in conflict tasks ]',
    '18. Section E: [ Delayed onset of dementia and cognitive compensation ]',
    '19. Section F: [ Public health implications and future curriculum priorities ]',
  ];

  let hY = p2qY + 5;
  doc.setFont('times', 'normal');
  doc.setFontSize(8);
  rHeadings.forEach((h) => {
    doc.text(h, 18, hY);
    hY += 4.5;
  });

  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 40, 96);
  doc.text('Questions 20 – 23: Complete the sentences. Write NO MORE THAN TWO WORDS from the text.', 14, hY + 2);

  const rP2Sent = [
    '20. Simultaneous vocabulary activation is termed [ non-selective lexical ] access.',
    '21. Bilingual brains resolve mental conflict using less metabolic [ oxygen ].',
    '22. Two psychological distraction tests mentioned are the Simon Task and the [ Stroop ] Task.',
    '23. Post-mortem scans revealed that bilingual Alzheimer\'s patients displayed equal or greater brain [ atrophy ].',
  ];

  let sY = hY + 7;
  doc.setFont('times', 'normal');
  doc.setFontSize(8);
  rP2Sent.forEach((s) => {
    doc.text(s, 18, sY);
    sY += 4.5;
  });

  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 40, 96);
  doc.text('Questions 24 – 26: Choose the correct letter, A, B, C, or D.', 14, sY + 2);

  const rP2Mcq = [
    '24. When an English-Spanish speaker prepares to utter an English word: (B) The Spanish word is concurrently activated.',
    '25. Dr. Bialystok found that bilingualism delays observable Alzheimer\'s memory loss symptoms by: (B) 4 to 5 years.',
    '26. The author concludes that second-language learning should be recognized primarily as: (C) A public health strategy.',
  ];

  let p2McqY = sY + 7;
  rP2Mcq.forEach((m) => {
    doc.text(m, 18, p2McqY);
    p2McqY += 4.5;
  });

  // ===== PAGE 6: READING PASSAGE 3 =====
  doc.addPage();
  drawHeader(doc, 'ACADEMIC READING', 'PASSAGE 3: QUESTIONS 27 – 40');

  doc.setFont('times', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(11, 40, 96);
  doc.text('READING PASSAGE 3: AI in Climate Forecasting and Extreme Weather Attribution', 14, 27);

  doc.setFont('times', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('You should spend about 20 minutes on Questions 27–40, which are based on Reading Passage 3 below.', 14, 32);

  const rPassage3Text = `A. For more than six decades, global weather forecasting has been the exclusive domain of Numerical Weather Prediction (NWP). Operating on the world's most powerful petascale supercomputers, NWP models—such as the Integrated Forecasting System at the European Centre for Medium-Range Weather Forecasts (ECMWF)—simulate atmospheric physics by solving complex partial differential Navier-Stokes equations across millions of three-dimensional atmospheric grid cells. While NWP has achieved extraordinary accuracy, advancing forecast skill by roughly one day per decade of development, it faces severe computational limits. Generating a high-resolution, ten-day global ensemble forecast can demand several hours of execution on thousands of supercomputing processor cores, consuming immense electrical power and hindering rapid disaster response.

B. In the past three years, a revolution powered by deep machine learning has upended atmospheric science. Artificial intelligence architectures—notably Google DeepMind's GraphCast, Huawei's Pangu-Weather, and Nvidia's FourCastNet—have demonstrated the ability to forecast global weather conditions with accuracy comparable to, or in many metrics surpassing, top-tier NWP physics models. Crucially, while training these massive neural networks requires weeks on specialized GPU clusters, once trained, an AI model can generate an accurate ten-day global forecast in less than one minute running on a single desktop computer workstation. This represents an energy efficiency gain of nearly a thousand-fold compared to conventional supercomputer simulations.

C. Rather than explicitly computing physical fluid dynamics equations, models like GraphCast represent the Earth's atmosphere as a multiscale spherical graph with millions of interconnected nodes. By ingesting forty years of historical reanalysis weather observations (the ECMWF ERA5 dataset), the neural network learns complex spatiotemporal atmospheric dependencies directly from data. GraphCast operates across thirty-seven atmospheric pressure levels, predicting temperature, wind velocity, humidity, and geopotential height at a crisp 0.25-degree horizontal resolution. In head-to-head evaluations conducted by ECMWF, GraphCast outperformed operational NWP models on over ninety percent of verified test variables.

D. The practical utility of AI forecasting is most visible in early warnings for severe hydrometeorological extremes. During the 2023 Atlantic cyclone season, GraphCast accurately predicted the landfall trajectory and rapid intensification of Hurricane Lee nine days in advance—a full three days earlier than conventional physical weather models. Similar breakthroughs have been achieved in tracking intense atmospheric rivers, sudden polar vortex disruptions, and prolonged heat domes.

E. Nevertheless, leading climatologists urge cautious synthesis rather than immediate abandonment of physical models. Dr. Tim Palmer, an eminent climate physicist at the University of Oxford, cautions that pure machine-learning models are inherently bounded by the historical training distribution. In an era of unprecedented anthropogenic planetary warming, the atmosphere is entering climatic regimes that have no historical precedent in forty-year datasets. If an unprecedented tipping point occurs—such as a catastrophic collapse of the Atlantic Meridional Overturning Circulation (AMOC) or unprecedented polar ice-sheet melting—a data-driven model may miscalculate because the underlying physical laws are not hard-coded into its weights.

F. Consequently, the frontier of atmospheric science is converging toward hybrid predictive architectures. In these next-generation frameworks, fast AI networks generate hundreds of probabilistic ensemble trajectories within seconds, while physics-based NWP systems verify thermodynamic conservation laws and constrain predictions against physical boundaries. Rather than competing as adversaries, artificial intelligence and physical atmospheric science are joining forces, forging an era of fast, accessible, and robust climate forecasting.`;

  const splitP3 = doc.splitTextToSize(rPassage3Text, contentWidth);
  doc.setFont('times', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text(splitP3, 14, 38);

  // Questions 27-40
  let p3qY = 176;
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 40, 96);
  doc.text('Questions 27 – 32: Do the following statements agree with the claims in Reading Passage 3?', 14, p3qY);
  doc.setFont('times', 'italic');
  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);
  doc.text('YES if the statement agrees with claims | NO if it contradicts | NOT GIVEN if impossible to say', 14, p3qY + 4.5);

  const rP3YNNG = [
    '27. Traditional numerical weather models simulate physics by solving fluid dynamics equations. [ YES ]',
    '28. Running a traditional ten-day global ensemble forecast on a supercomputer consumes very little electricity. [ NO ]',
    '29. Trained AI models can generate a ten-day global forecast in under one minute on a desktop workstation. [ YES ]',
    '30. GraphCast was trained on five centuries of maritime ship logs. [ NO ]',
    '31. GraphCast predicted Hurricane Lee\'s landfall trajectory earlier than traditional physics models. [ YES ]',
    '32. Oxford climate researchers have urged the complete decommissioning of all physical weather models. [ NO ]',
  ];

  let ynY = p3qY + 9;
  doc.setFont('times', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  rP3YNNG.forEach((line) => {
    doc.text(line, 14, ynY);
    ynY += 4.5;
  });

  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 40, 96);
  doc.text('Questions 33 – 36: Match each statement with the correct entity (A, B, C, or D):', 14, ynY + 2);

  const rP3Matching = [
    '33. Models the atmosphere as a multiscale spherical graph: [ A - GraphCast (DeepMind) ]',
    '34. Emphasized that pure ML models may fail under unprecedented climate tipping points: [ D - Dr. Tim Palmer ]',
    '35. Operational traditional European numerical physics framework: [ B - Integrated Forecasting System (ECMWF) ]',
    '36. Extreme Atlantic cyclone tracked nine days before landfall by AI: [ Hurricane Lee ]',
  ];

  let mY = ynY + 7;
  rP3Matching.forEach((m) => {
    doc.text(m, 18, mY);
    mY += 4.5;
  });

  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 40, 96);
  doc.text('Questions 37 – 40: Summary Completion. Write ONE WORD ONLY from the text.', 14, mY + 2);

  const rP3Summary = [
    '37. Traditional models solve the partial differential [ Navier-Stokes ] equations.',
    '38. Once trained, AI forecasting uses a thousand times less [ energy ] than supercomputers.',
    '39. AI models predict variables across thirty-seven distinct atmospheric [ pressure ] levels.',
    '40. Next-generation atmospheric frameworks combine AI and physics into a [ hybrid ] system.',
  ];

  let smY = mY + 7;
  rP3Summary.forEach((s) => {
    doc.text(s, 18, smY);
    smY += 4.5;
  });

  // ===== PAGE 7: WRITING & SPEAKING MODULES =====
  doc.addPage();
  drawHeader(doc, 'WRITING & SPEAKING MODULES', 'TASK 1, TASK 2 & SPEAKING PROMPTS');

  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(11, 40, 96);
  doc.text('ACADEMIC WRITING TASK 1 (20 Minutes | 150 Words Minimum)', 14, 27);

  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  const w1Prompt = `The bar chart below illustrates the proportion of electricity generated from renewable energy sources across four different regions (Europe, North America, East Asia, and Latin America) in 2012 and 2024.

Summarise the information by selecting and reporting the main features, and make comparisons where relevant.`;
  const splitW1 = doc.splitTextToSize(w1Prompt, contentWidth);
  doc.text(splitW1, 14, 33);

  // Draw structured chart box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 46, contentWidth, 32, 1.5, 1.5, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(11, 40, 96);
  doc.text('REGIONAL RENEWABLE ELECTRICITY SHARE COMPARISON (2012 vs 2024)', 18, 52);

  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('• Latin America:  2012: 52%  |  2024: 68%  (+16% growth - consistently highest regional share)', 18, 58);
  doc.text('• Europe:         2012: 24%  |  2024: 48%  (+24% growth - doubled its clean energy generation)', 18, 64);
  doc.text('• East Asia:      2012: 11%  |  2024: 36%  (+25% growth - fastest accelerating regional adoption)', 18, 70);
  doc.text('• North America:  2012: 14%  |  2024: 29%  (+15% growth - steady expansion in solar and wind)', 18, 76);

  // Writing Task 2
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(11, 40, 96);
  doc.text('ACADEMIC WRITING TASK 2 (40 Minutes | 250 Words Minimum)', 14, 88);

  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  const w2Prompt = `You should spend about 40 minutes on this task. Write about the following topic:

Some people argue that technological automation and artificial intelligence will eliminate traditional employment and deepen socioeconomic inequality. Others believe that AI will generate entirely new industries and elevate overall human living standards.

Discuss both views and give your own opinion. Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.`;
  const splitW2 = doc.splitTextToSize(w2Prompt, contentWidth);
  doc.text(splitW2, 14, 94);

  // Speaking Section
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(11, 40, 96);
  doc.text('IELTS SPEAKING MODULE (11 to 14 Minutes | Face-to-Face or Recorded)', 14, 126);

  // Part 1
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(180, 40, 40);
  doc.text('Part 1: Introduction & Everyday Topics (4 - 5 Minutes)', 14, 133);
  doc.setFont('times', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(30, 41, 59);
  doc.text('• Could you tell me your full name and what I should call you?', 18, 138);
  doc.text('• Do you currently study or do you work? What is your major or occupation?', 18, 143);
  doc.text('• What is the most interesting public landmark or gathering space in your hometown?', 18, 148);
  doc.text('• How has digital technology changed the way people study and collaborate in your field?', 18, 153);
  doc.text('• Do you prefer doing intensive intellectual work early in the morning or late at night? Why?', 18, 158);

  // Part 2
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(180, 40, 40);
  doc.text('Part 2: Candidate Task Card (1-minute preparation, speak for 1 to 2 minutes)', 14, 166);

  doc.setDrawColor(245, 158, 11);
  doc.setFillColor(254, 252, 232);
  doc.roundedRect(14, 169, contentWidth, 32, 1.5, 1.5, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(146, 64, 14);
  doc.text('Describe a significant long-term goal or academic project you worked hard to achieve.', 18, 175);
  doc.setFont('times', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(69, 26, 3);
  doc.text('You should say:', 18, 180);
  doc.text('  - What the goal or project was and when you started working toward it', 18, 184);
  doc.text('  - What challenges or obstacles you encountered along the way', 18, 188);
  doc.text('  - What specific steps or strategies you adopted to overcome those difficulties', 18, 192);
  doc.text('  - And explain how you felt when you finally succeeded in achieving it.', 18, 196);

  // Part 3
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(180, 40, 40);
  doc.text('Part 3: Two-Way Analytical Discussion (4 - 5 Minutes)', 14, 206);
  doc.setFont('times', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(30, 41, 59);
  doc.text('• Why do some individuals find it difficult to sustain motivation when pursuing long-term objectives?', 18, 211);
  doc.text('• How have modern social media platforms influenced cultural expectations regarding instant gratification vs patience?', 18, 216);
  doc.text('• Do educational systems focus enough on teaching emotional resilience and coping with setbacks, or only test scores?', 18, 221);
  doc.text('• Should personal success in society be evaluated primarily by material wealth and status, or by societal contribution?', 18, 226);

  // Number all pages
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawFooter(doc, i, totalPages);
  }

  const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
  fs.writeFileSync(QUESTION_PAPER_PATH, pdfBuffer);
  console.log(`>>> [SUCCESS] Generated Question Paper PDF: ${QUESTION_PAPER_PATH} (${(pdfBuffer.length / 1024).toFixed(1)} KB)`);
}

// ------------------------------------------------------------------------------
// BUILD 2: ANSWER KEY & TRANSCRIPTS PDF
// ------------------------------------------------------------------------------
function buildAnswerKey() {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - 28;

  // ===== PAGE 1: COVER & LISTENING ANSWER KEY =====
  drawHeader(doc, 'OFFICIAL SCORING KEY & TRANSCRIPTS', 'CONFIDENTIAL EXAMINER DOSSIER');

  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(11, 40, 96);
  doc.text('BUBT TAFE OFFICIAL MOCK TEST 01', pageWidth / 2, 33, { align: 'center' });

  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(180, 40, 40);
  doc.text('COMPLETE ANSWER KEY, SCORING RUBRIC & VERBATIM TRANSCRIPTS', pageWidth / 2, 40, { align: 'center' });

  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Standard British Council & Cambridge Academic Band Descriptors (1.0 - 9.0)', pageWidth / 2, 45, { align: 'center' });

  // Listening Key Table (2 columns of 20)
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(11, 40, 96);
  doc.text('LISTENING MODULE: OFFICIAL ANSWER KEY (Questions 1 – 40)', 14, 54);

  const lKeyCol1 = [
    '1. Greening (also accept GREENING)',
    '2. Gold (or gold tier)',
    '3. 6:30 (or 6.30 / 6:30 am)',
    '4. electronic (or keypad electronic)',
    '5. Marcus (or Coach Marcus)',
    '6. Thursday (or Thursday afternoon)',
    '7. asthma (exercise-induced)',
    '8. brother (or Julian)',
    '9. 558204',
    '10. corporate (or corporate discount)',
    '11. B (prevent cargo colliding with reefs)',
    '12. A (conversion to electric generator)',
    '13. C (largest original rotating optic)',
    '14. A (steering sailing clipper through storm)',
    '15. B (active seabird conservation surveys)',
    '16. A (Keeper\'s Cottage Tea Room)',
    '17. B (Restored Foghorn Compressor Station)',
    '18. C (Observation Tower Entrance)',
    '19. D (Maritime Bookshop & Souvenir Centre)',
    '20. E (Historic Lifeboat Pavilion)',
  ];

  const lKeyCol2 = [
    '21. A (sequester carbon 30x faster than forests)',
    '22. B (strong bottom currents displaced sacks)',
    '23. A (calibrate at two depths across high/low tides)',
    '24. A (Python machine-learning pixel script)',
    '25. A (establishing seasonal no-anchor zones)',
    '26. B (Chloe - chlorophyll assays)',
    '27. A (Liam - ANOVA regression Python code)',
    '28. C (Both - maritime ethics permits)',
    '29. A (Liam - interviews with oyster growers)',
    '30. B (Chloe - visual diagrams for poster)',
    '31. alluvial (mountain alluvial aquifer)',
    '32. ventilation (or air)',
    '33. erosion (hydraulic erosion)',
    '34. mortar (lime and ash mortar)',
    '35. cooling (evaporative cooling)',
    '36. summer (or hot summer)',
    '37. clock (water clock / bowl)',
    '38. official (elected community official)',
    '39. pumps (mechanical / electric pumps)',
    '40. sustainable (sustainable water management)',
  ];

  doc.setFont('times', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);

  let keyY = 60;
  for (let i = 0; i < 20; i++) {
    doc.text(lKeyCol1[i], 16, keyY);
    doc.text(lKeyCol2[i], 110, keyY);
    keyY += 4.2;
  }

  // Reading Key Table (2 columns of 20)
  keyY += 4;
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(11, 40, 96);
  doc.text('READING MODULE: OFFICIAL ANSWER KEY (Questions 1 – 40)', 14, keyY);

  const rKeyCol1 = [
    '1. FALSE (Roman piers outlast modern Portland)',
    '2. TRUE (Vitruvius documented recipe in 1st C BCE)',
    '3. NOT GIVEN (No transport cost comparison in text)',
    '4. NOT GIVEN (No initial scientist defect belief)',
    '5. TRUE (seawater creates tobermorite/phillipsite)',
    '6. FALSE (Portland produces 40% more emissions)',
    '7. caementicium (opus caementicium)',
    '8. formworks (submerged wooden formworks)',
    '9. authigenic (authigenic mineral formation)',
    '10. pores (microscopic pores)',
    '11. phillipsite',
    '12. limestone (calcine limestone in kilns)',
    '13. moorings (offshore turbine moorings)',
    '14. Section A: Historical misconceptions refuted',
    '15. Section B: Simultaneous activation of dual vocabulary',
    '16. Section C: Anatomical regions of executive control',
    '17. Section D: Experimental advantages in conflict tasks',
    '18. Section E: Delayed onset of dementia & compensation',
    '19. Section F: Public health implications & curriculum',
    '20. non-selective lexical (access)',
  ];

  const rKeyCol2 = [
    '21. oxygen (metabolic oxygen consumption)',
    '22. Stroop (Stroop Task)',
    '23. atrophy (physical brain atrophy)',
    '24. B (Spanish equivalent concurrently activated)',
    '25. B (delays memory loss symptoms by 4-5 years)',
    '26. C (crucial public health intervention)',
    '27. YES (solves Navier-Stokes fluid equations)',
    '28. NO (supercomputing consumes immense electricity)',
    '29. YES (generates 10-day forecast in under 1 min)',
    '30. NO (trained on 40 years of ERA5 data, not 500)',
    '31. YES (predicted Lee 9 days vs 6 days in advance)',
    '32. NO (urged cautious synthesis, not decommissioning)',
    '33. A (GraphCast - multiscale spherical graph)',
    '34. D (Dr. Tim Palmer - tipping points caution)',
    '35. B (Integrated Forecasting System - ECMWF)',
    '36. Hurricane Lee',
    '37. Navier-Stokes',
    '38. energy (uses 1000x less energy)',
    '39. pressure (37 atmospheric pressure levels)',
    '40. hybrid (hybrid predictive architectures)',
  ];

  keyY += 6;
  doc.setFont('times', 'normal');
  doc.setFontSize(8);
  for (let i = 0; i < 20; i++) {
    doc.text(rKeyCol1[i], 16, keyY);
    doc.text(rKeyCol2[i], 110, keyY);
    keyY += 4.2;
  }

  // Official Band Score Conversion Chart
  keyY += 4;
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, keyY, contentWidth, 36, 1.5, 1.5, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(11, 40, 96);
  doc.text('OFFICIAL CAMBRIDGE & BRITISH COUNCIL RAW SCORE TO BAND CONVERSION', 18, keyY + 6);

  doc.setFont('times', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(30, 41, 59);
  doc.text('• LISTENING: Band 9.0: 39-40 | Band 8.5: 37-38 | Band 8.0: 35-36 | Band 7.5: 32-34 | Band 7.0: 30-31 | Band 6.5: 26-29 | Band 6.0: 23-25 | Band 5.5: 18-22', 18, keyY + 13);
  doc.text('• READING (ACADEMIC): Band 9.0: 39-40 | Band 8.5: 37-38 | Band 8.0: 35-36 | Band 7.5: 33-34 | Band 7.0: 30-32 | Band 6.5: 27-29 | Band 6.0: 23-26 | Band 5.5: 19-22', 18, keyY + 19);
  doc.text('• OVERALL BAND FORMULA: Overall Band = (Listening + Reading + Writing + Speaking) / 4, rounded to nearest 0.5 according to official British Council rounding.', 18, keyY + 25);
  doc.text('• CEFR BENCHMARK: Band 8.5-9.0 = C2 (Mastery) | Band 7.0-8.0 = C1 (Effective Operational) | Band 5.5-6.5 = B2 (Vantage) | Band 4.0-5.0 = B1 (Threshold)', 18, keyY + 31);

  // ===== PAGE 2: MODEL WRITING SAMPLES (BAND 9) =====
  doc.addPage();
  drawHeader(doc, 'WRITING MODULE EVALUATION', 'BAND 9 MODEL ESSAYS & EXAMINER COMMENTARY');

  doc.setFont('times', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(11, 40, 96);
  doc.text('TASK 1: MODEL BAND 9 REPORT (Renewable Electricity 2012 vs 2024)', 14, 27);

  const t1Model = `The bar chart compares the percentage of electricity derived from renewable energy sources across four global regions—Latin America, Europe, East Asia, and North America—in the years 2012 and 2024.

Overall, renewable electricity generation increased in all four surveyed regions over the twelve-year span. Latin America maintained the highest proportion of clean energy throughout the timeframe, while East Asia and Europe registered the most dramatic expansions, with Europe doubling its clean generation and East Asia more than tripling its initial share.

In 2012, Latin America was already the clear global leader, generating 52% of its electrical power from renewable assets, largely driven by hydroelectric capacity. By 2024, this figure had expanded to 68%, representing a robust gain of 16 percentage points. Europe commenced the period in second position at 24%, but achieved rapid decarbonization over the subsequent decade, doubling its share to reach 48% in 2024.

Conversely, North America and East Asia generated modest shares in 2012, recording 14% and 11% respectively. Over the ensuing twelve years, East Asia accelerated rapidly through colossal investments in solar and wind capacity, surging by 25 percentage points to 36% in 2024, thereby overtaking North America. North America achieved steady progress, rising by 15 percentage points to reach 29% by 2024.

(Word Count: 206 words | Band 9.0 Standard)`;

  const splitT1 = doc.splitTextToSize(t1Model, contentWidth);
  doc.setFont('times', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(30, 41, 59);
  doc.text(splitT1, 14, 33);

  // Task 2 Model
  doc.setFont('times', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(11, 40, 96);
  doc.text('TASK 2: MODEL BAND 9 ESSAY (Artificial Intelligence & Employment)', 14, 115);

  const t2Model = `The unprecedented acceleration of artificial intelligence and robotic automation has ignited intense debate regarding the trajectory of human labor. While critics contend that algorithmic technologies will precipitate widespread unemployment and exacerbate wealth disparity, proponents maintain that AI will unlock new economic frontiers and enhance living standards. In my view, while structural labor disruptions present immediate challenges, the judicious integration of AI will ultimately catalyze superior human prosperity provided proactive educational reforms are enacted.

On the one hand, apprehensions regarding job displacement are understandable. Unlike historical industrial mechanization, which primarily replaced manual tasks, modern neural networks and generative models can execute complex cognitive functions, including software engineering, financial modeling, and diagnostic radiology. Consequently, routine administrative and analytical professions face obsolescence. If the productivity dividends generated by automated systems accumulate exclusively among technology conglomerates while displaced workers transition into precarious service roles, societal polarization and socioeconomic inequality will inevitably intensify.

On the other hand, technological revolutions have historically served as net creators of employment. As automated algorithms assume repetitive computational burdens, human capital is liberated to pursue higher-order creative, strategic, and interdisciplinary endeavors. Entirely novel industries—such as renewable grid optimization, ethical algorithmic auditing, and personalized biotechnology—have emerged directly from AI platforms. Moreover, by democratizing access to specialized medical diagnostics and bespoke education, AI substantially lowers the cost of vital services, thereby elevating general human welfare across developing regions.

In conclusion, although the automation transition poses acute transitional frictions for specific labor cohorts, I believe artificial intelligence will ultimately enrich human living standards. Governments and academic institutions must prioritize lifelong technical reskilling and equitable fiscal redistribution to ensure that technological dividends benefit society broadly rather than concentrating within elite enclaves.

(Word Count: 288 words | Band 9.0 Standard)`;

  const splitT2 = doc.splitTextToSize(t2Model, contentWidth);
  doc.setFont('times', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(30, 41, 59);
  doc.text(splitT2, 14, 121);

  // Examiner Commentary Box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 218, contentWidth, 54, 1.5, 1.5, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(11, 40, 96);
  doc.text('OFFICIAL EXAMINER ASSESSMENT CRITERIA & BAND 9 DESCRIPTORS', 18, 224);

  doc.setFont('times', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(30, 41, 59);
  doc.text('• Task Achievement (Task 1) / Task Response (Task 2): Fully addresses all parts of the prompt with nuanced, well-developed arguments and comprehensive overviews.', 18, 230);
  doc.text('• Coherence and Cohesion: Seamless paragraph sequencing, natural discourse markers, and logical thematic development without mechanical linking.', 18, 236);
  doc.text('• Lexical Resource: Exceptional range of sophisticated academic terminology (e.g., "decarbonization", "cognitive obsolescence", "interdisciplinary endeavors") used with full precision.', 18, 242);
  doc.text('• Grammatical Range and Accuracy: Flawless structural versatility combining complex subordinate clauses, passive voice, inversion, and conditional constructions.', 18, 248);
  doc.text('• Speaking Evaluation Notice: For full examiner speaking assessment, candidate audio recordings are moderated by BUBT TAFE senior certified examiners in Room 703.', 18, 254);

  // ===== PAGE 3: VERBATIM LISTENING AUDIOSCRIPTS (PART 1 & 2) =====
  doc.addPage();
  drawHeader(doc, 'VERBATIM LISTENING AUDIOSCRIPTS', 'PART 1 & PART 2 TRANSCRIPTS');

  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(11, 40, 96);
  doc.text('TRANSCRIPT: LISTENING PART 1 (Sports Centre Membership Registration)', 14, 27);

  const tPart1 = `Receptionist: Good morning, Highfield Community Sports and Aquatic Centre. My name is Clara. How can I assist you today?
Customer: Good morning, Clara. I recently moved into the neighborhood and I would like to register for a health and fitness membership.
Receptionist: Welcome to Highfield! I can set up your member account right now. May I take your full name, please?
Customer: Yes, it is Daniel Greening. That is spelled G-R-E-E-N-I-N-G. [Q1: Greening]
Receptionist: Thank you, Mr. Greening. We offer three primary membership tiers: Silver, Gold, and Platinum. Which category are you looking for?
Customer: I want full access to both the gymnasium and the heated 50-metre swimming pool, including weekend access.
Receptionist: In that case, our Gold tier is the ideal choice. It covers both gym conditioning suites and unrestricted pool entry. [Q2: Gold]
Customer: Perfect, let us go with the Gold package. How early does the morning lap swimming begin on weekdays? I need to swim before heading to the office.
Receptionist: Our morning peak swimming session opens promptly at 6:30 am from Monday to Friday, and at 7:30 am on Saturdays. [Q3: 6:30]
Customer: 6:30 am suits my schedule very well. Now, what about secure storage for work clothing and laptops?
Receptionist: Every member is assigned an electronic locker on Level 1. Instead of carrying padlocks or coins, you simply enter your four-digit security PIN on the keypad. [Q4: electronic]
Customer: That is very convenient. Does the Gold membership include an introductory session with a personal trainer? I want guidance on proper weightlifting techniques.
Receptionist: Yes, all new members receive a complimentary one-hour consultation with one of our certified trainers. Let me check the schedule for this week. Coach Marcus has an available slot. [Q5: Marcus]
Customer: Coach Marcus sounds great. What days is he available?
Receptionist: He has an opening this Thursday afternoon at 4:00 pm, or Friday morning at 10:00 am.
Customer: Let us confirm Thursday afternoon at 4:00 pm. [Q6: Thursday]
Receptionist: Reserved for Thursday. Next, for health and safety compliance, do you have any pre-existing medical conditions or allergies we should note on your record?
Customer: Nothing severe, though I do have mild exercise-induced asthma, so I carry an inhaler in my sports bag. [Q7: asthma]
Receptionist: Thank you for letting us know; I have recorded asthma on your medical notes. Could you also provide an emergency contact name and phone number?
Customer: Yes, my brother Julian Greening. [Q8: brother]
Receptionist: Julian Greening, your brother. And what is his telephone number?
Customer: His mobile number is 0 7 9 3 1, 5 5 8 2 0 4. [Q9: 558204]
Receptionist: Recorded: 0 7 9 3 1, 5 5 8 2 0 4. Lastly, are you employed by any local healthcare trust, council department, or accredited educational institution?
Customer: I work as a systems administrator at the regional polytechnic campus.
Receptionist: Excellent! Our polytechnic agreement qualifies you for our corporate discount, which deducts 15% from the standard monthly dues. [Q10: corporate]
Customer: That is fantastic news! Thank you very much, Clara.`;

  const splitTP1 = doc.splitTextToSize(tPart1, contentWidth);
  doc.setFont('times', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text(splitTP1, 14, 32);

  // Part 2 Transcript
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(11, 40, 96);
  doc.text('TRANSCRIPT: LISTENING PART 2 (Redcliffe Maritime Museum & Lighthouse)', 14, 150);

  const tPart2 = `Curator: Welcome, ladies and gentlemen, to the historic Redcliffe Peninsula Maritime Museum and Coastal Lighthouse. My name is Fiona Vance, and I am delighted to guide you through one of our coast's most storied historical landmarks.
Curator: Standing tall against the southern ocean swells, Redcliffe Lighthouse was first commissioned in 1864. While popular legend suggests it was erected to guide whale-hunting fleets, archival records confirm its true historical mission: to protect commercial cargo vessels from colliding with the treacherous, submerged granite reefs lurking just two miles offshore. [Q11: B]
Curator: For its first sixty years, the lighthouse relied on whale oil lamps and later pressurized paraffin burners, which required continuous manual pumping through freezing night shifts. However, in 1924, a major modernization upgrade transformed the installation: engineers installed the peninsula's first dedicated diesel generator, converting the illumination system to powerful electric arc lamps. [Q12: A]
Curator: As you ascend the circular spiral staircase to Level 3 of the main tower, you will discover our most prized artifact: an original, first-order Fresnel lens constructed in Paris. What makes our lens unique is that it remains the largest original rotating multi-faceted glass optic surviving in the southern hemisphere, consisting of over eight hundred precision-cut concentric prisms. [Q13: C]
Curator: Back on the ground floor inside our newly refurbished West Pavilion, visitors can experience our interactive Maritime Navigation Simulator. Here, children and adults alike can take the wooden helm of a nineteenth-century three-masted sailing clipper, attempting to steer through forty-knot gale swells into the sheltered bay while avoiding shoals and shifting sandbars. [Q14: A]
Curator: Before we step outside to explore the grounds, please note an important scheduling announcement. Our scenic Coastal Lookout Deck is normally accessible seven days a week. However, every Monday, the deck is temporarily cordoned off to the general public. This allows resident biologists to conduct critical migratory seabird population monitoring and nesting censuses without human disturbance. [Q15: B]
Curator: Now, direct your attention to the map of the heritage grounds: Immediately on your left inside the stone cottage is Building A, the Keeper's Cottage Tea Room. [Q16: A]. Northward toward the rocky headland, Building B is the Restored Foghorn Compressor Station. [Q17: B]. In the center at the base of the spiral staircase is Building C, the Observation Tower Entrance. [Q18: C]. Returning southward by the car park, Building D houses our Maritime Bookshop and Souvenir Centre. [Q19: D]. Finally, overlooking the slipway, Building E is our Historic Lifeboat Pavilion. [Q20: E].`;

  const splitTP2 = doc.splitTextToSize(tPart2, contentWidth);
  doc.setFont('times', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text(splitTP2, 14, 155);

  // ===== PAGE 4: VERBATIM LISTENING AUDIOSCRIPTS (PART 3 & 4) =====
  doc.addPage();
  drawHeader(doc, 'VERBATIM LISTENING AUDIOSCRIPTS', 'PART 3 & PART 4 TRANSCRIPTS');

  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(11, 40, 96);
  doc.text('TRANSCRIPT: LISTENING PART 3 (Coastal Seagrass Restoration Tutorial)', 14, 27);

  const tPart3 = `Dr. Henderson: Good morning, Liam, Chloe. You have chosen to focus your field investigations on subtidal seagrass meadows. Could you outline what motivated that choice?
Liam: Well, when we began examining blue carbon dynamics, we were astounded to learn that coastal seagrass beds can sequester atmospheric carbon into marine sediment up to thirty times faster per hectare than mature terrestrial rainforests. [Q21: A]
Chloe: Exactly. While mangroves frequently dominate headlines, seagrass meadows provide irreplaceable carbon sinks and nurseries for juvenile species.
Dr. Henderson: Now, regarding your seed-bombing trial in the bay: how did that progress?
Liam: We encountered an unexpected challenge. The real obstacle was the powerful bottom undercurrents in the tidal channel.
Chloe: Yes, the surge swept right across our test quadrant and completely displaced the biodegradable burlap seed sacks, carrying them several hundred metres offshore. [Q22: B]
Dr. Henderson: What adjustment do you propose for water quality sampling?
Chloe: What would you recommend, Dr. Henderson?
Dr. Henderson: You must calibrate your multiparameter sensors at two distinct depths—just below the surface and ten centimeters above the seabed—and record readings across both peak high tide and extreme low tide cycles. [Q23: A]
Liam: We will adapt our sampling schedule to follow the tide tables. And for canopy coverage across fifteen hectares, we partnered with the robotics lab. We developed a machine-learning pixel segmentation script in Python that classifies live seagrass density against barren sandbanks automatically. [Q24: A]
Dr. Henderson: What do you see as the central actionable recommendation in your final policy document?
Liam: We both strongly believe the single most urgent measure is establishing legally enforceable seasonal no-anchor zones over the shallow nursery shoals. Boat anchors tear up decades-old rhizome root mats in minutes. [Q25: A]
Liam: For laboratory biochemical work, Chloe will oversee chlorophyll fluorescence and leaf necrosis assays. [Q26: B - Chloe]
Chloe: Meanwhile, Liam is handling quantitative data pipeline and Python ANOVA regression models. [Q27: A - Liam]
Liam: Because the ethics and permitting application is so detailed, we drafted the submission as a joint effort; both signed off on bio-security protocols. [Q28: C - Both]
Chloe: Liam volunteered to conduct face-to-face qualitative interviews with commercial oyster growers. [Q29: A - Liam]
Liam: And Chloe will lead the artistic design and layout of the visual diagrams for our symposium poster. [Q30: B - Chloe]`;

  const splitTP3 = doc.splitTextToSize(tPart3, contentWidth);
  doc.setFont('times', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text(splitTP3, 14, 32);

  // Part 4 Transcript
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(11, 40, 96);
  doc.text('TRANSCRIPT: LISTENING PART 4 (Persian Subterranean Qanats Lecture)', 14, 150);

  const tPart4 = `Lecturer: Developed in the arid plateaus of ancient Persia roughly three millennia ago, subterranean qanats enabled flourishing agrarian civilizations to thrive where annual rainfall rarely exceeded 150 millimeters.
Lecturer: Ancient Iranian hydrologists looked upward to mountain slopes, where deep beneath gravelly alluvial fans lay abundant alluvial aquifers fed by snowmelt. [Q31: alluvial]
Lecturer: A master surveyor excavated a vertical mother well. Then horizontal tunnels were carved for kilometers. Vertical surface shafts at 20-30 meter intervals provided vital ventilation for underground diggers in suffocating darkness [Q32: ventilation] and removed excavated debris.
Lecturer: Incline required mathematical precision. If the slope was too steep, turbulent flow caused destructive hydraulic erosion. [Q33: erosion]. Through fragile soil, builders fortified tunnels with terracotta rings joined with lime mortar. [Q34: mortar].
Lecturer: Beneath residential quarters, flowing subterranean channels cooled the air. Vertical wind-catcher towers (badgirs) channeled desert breezes over the cool water, providing natural evaporative cooling that lowered indoor temperatures by up to 15 degrees Celsius. [Q35: cooling].
Lecturer: Subterranean domed reservoirs (ab anbars) captured winter meltwater and kept ice frozen throughout the blistering heat of mid-summer. [Q36: summer].
Lecturer: Irrigation water was distributed in discrete time allocations using a calibrated water clock [Q37: clock].
Lecturer: Continuous maintenance was governed by an annually elected official trusted by all farming families. [Q38: official].
Lecturer: Because water flows entirely under gravity, qanats operate completely independent of external mechanical or electric pumps [Q39: pumps]. UNESCO has recognized the ancient Persian qanat as an enduring global model for sustainable, climate-resilient water management. [Q40: sustainable].`;

  const splitTP4 = doc.splitTextToSize(tPart4, contentWidth);
  doc.setFont('times', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text(splitTP4, 14, 155);

  // Number all pages
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawFooter(doc, i, totalPages);
  }

  const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
  fs.writeFileSync(ANSWER_KEY_PATH, pdfBuffer);
  console.log(`>>> [SUCCESS] Generated Answer Key PDF: ${ANSWER_KEY_PATH} (${(pdfBuffer.length / 1024).toFixed(1)} KB)`);
}

function main() {
  console.log('================================================================');
  console.log('BUBT TAFE OFFICIAL MOCK TEST 01 - PDF GENERATOR');
  console.log(`Target Downloads Folder: ${DOWNLOADS_DIR}`);
  console.log('================================================================');

  buildQuestionPaper();
  buildAnswerKey();

  console.log('================================================================');
  console.log('BOTH PDFS SUCCESSFULLY GENERATED IN DOWNLOADS FOLDER!');
  console.log('================================================================');
}

main();

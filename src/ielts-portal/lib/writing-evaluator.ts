/**
 * IELTS Academy BUBT  -  Automated Writing Assessment Engine
 * 
 * Provides automated evaluation of IELTS Task 1 (Academic Report / GT Letter)
 * and Task 2 (Discursive Essay) based on official Cambridge IELTS criteria:
 * 1. Task Achievement / Task Response (TR)
 * 2. Coherence & Cohesion (CC)
 * 3. Lexical Resource (LR)
 * 4. Grammatical Range & Accuracy (GRA)
 * 
 * Computes individual criteria scores, Task 1 band, Task 2 band,
 * and the official weighted Writing Band: roundToHalf(0.33 * Task1 + 0.67 * Task2).
 */

export interface WritingCriteriaScores {
  tr: number;  // Task Response / Achievement (0-9)
  cc: number;  // Coherence & Cohesion (0-9)
  lr: number;  // Lexical Resource (0-9)
  gra: number; // Grammatical Range & Accuracy (0-9)
  band: number; // Overall task band (0-9)
  wordCount: number;
  paragraphCount: number;
  feedback: string;
}

export interface WritingEvaluationResult {
  overallBand: number; // Official weighted band (0-9, rounded to 0.5)
  task1: WritingCriteriaScores;
  task2: WritingCriteriaScores;
  summaryFeedback: string;
  evaluatedAt: string;
}

// Sophisticated academic vocabulary lists for Lexical Resource evaluation
const ACADEMIC_WORDS = new Set([
  'accommodate', 'adjacent', 'advocate', 'aggregate', 'allocate', 'alter', 'alternative',
  'ambiguity', 'analogy', 'analyze', 'annual', 'anticipate', 'apparent', 'append',
  'appreciable', 'approach', 'appropriate', 'approximate', 'arbitrary', 'aspect',
  'assemble', 'assess', 'assign', 'assist', 'assume', 'assure', 'attain', 'attribute',
  'automate', 'available', 'benefit', 'bias', 'category', 'cease', 'channel', 'chapter',
  'chart', 'circumstance', 'cite', 'clarify', 'classic', 'coherent', 'coincide', 'collapse',
  'commence', 'commission', 'commit', 'commodity', 'compatible', 'compensate', 'compile',
  'complement', 'complex', 'component', 'compound', 'comprehensive', 'comprise', 'compute',
  'conceive', 'concentrate', 'concept', 'conclude', 'concurrent', 'conduct', 'confer',
  'confine', 'confirm', 'conflict', 'conform', 'consent', 'consequent', 'considerable',
  'consist', 'constant', 'constitute', 'constrain', 'construct', 'consult', 'consume',
  'contact', 'contemporary', 'context', 'contract', 'contradict', 'contrary', 'contrast',
  'contribute', 'controversy', 'convene', 'converse', 'convert', 'convince', 'cooperate',
  'coordinate', 'core', 'corporate', 'correspond', 'couple', 'create', 'credit', 'criteria',
  'crucial', 'culture', 'currency', 'cycle', 'data', 'debate', 'decade', 'decline', 'deduce',
  'define', 'definite', 'demonstrate', 'denote', 'deny', 'depress', 'derive', 'design',
  'despite', 'dimension', 'diminish', 'discrete', 'discriminate', 'displace', 'display',
  'dispose', 'distinct', 'distort', 'distribute', 'diverse', 'document', 'domain', 'domestic',
  'dominate', 'draft', 'drama', 'duration', 'dynamic', 'economy', 'element', 'eliminate',
  'emerge', 'emphasis', 'empirical', 'enable', 'encounter', 'energy', 'enforce', 'enhance',
  'enormous', 'ensure', 'entity', 'environment', 'equate', 'equip', 'equivalent', 'erode',
  'error', 'establish', 'estate', 'estimate', 'ethic', 'ethnic', 'evaluate', 'eventual',
  'evident', 'evolve', 'exceed', 'exclude', 'exhibit', 'expand', 'expert', 'explicit',
  'exploit', 'export', 'expose', 'external', 'extract', 'facilitate', 'factor', 'feature',
  'federal', 'fee', 'file', 'final', 'finance', 'finite', 'flexible', 'fluctuate', 'focus',
  'format', 'formula', 'forthcoming', 'foundation', 'framework', 'function', 'fund',
  'fundamental', 'furthermore', 'gender', 'generate', 'generation', 'globe', 'goal', 'grade',
  'grant', 'guarantee', 'guideline', 'hence', 'hierarchy', 'highlight', 'hypothesis',
  'identical', 'identify', 'ideology', 'ignorance', 'illustrate', 'image', 'immigrate',
  'impact', 'implement', 'implicate', 'implicit', 'imply', 'impose', 'incentive', 'incidence',
  'incline', 'income', 'incorporate', 'index', 'indicate', 'individual', 'induce', 'inevitable',
  'infer', 'infrastructure', 'inherent', 'inhibit', 'initial', 'initiate', 'injure', 'innovate',
  'input', 'insert', 'insight', 'inspect', 'instance', 'institute', 'instruct', 'integral',
  'integrate', 'integrity', 'intelligence', 'intense', 'interact', 'intermediate', 'internal',
  'interpret', 'interval', 'intervene', 'intrinsic', 'invest', 'investigate', 'invoke',
  'involve', 'isolate', 'issue', 'item', 'job', 'journal', 'justify', 'label', 'labor',
  'layer', 'lecture', 'legal', 'legislate', 'levy', 'liberal', 'license', 'likewise', 'link',
  'locate', 'logic', 'maintain', 'major', 'manipulate', 'manual', 'margin', 'mature', 'maximize',
  'mechanism', 'media', 'mediate', 'medical', 'medium', 'mental', 'method', 'migrate',
  'military', 'minimal', 'minimize', 'minimum', 'ministry', 'minor', 'mode', 'modify',
  'monitor', 'motive', 'mutual', 'negate', 'network', 'neutral', 'nevertheless', 'nonetheless',
  'norm', 'notion', 'nuclear', 'objective', 'obtain', 'obvious', 'occupy', 'occur', 'odd',
  'offset', 'ongoing', 'option', 'orient', 'outcome', 'output', 'overall', 'overlap', 'overseas',
  'panel', 'paradigm', 'paragraph', 'parallel', 'parameter', 'participate', 'partner',
  'passive', 'perceive', 'percent', 'period', 'persist', 'perspective', 'phase', 'phenomenon',
  'philosophy', 'physical', 'plus', 'policy', 'portion', 'pose', 'positive', 'potential',
  'practitioner', 'precede', 'precise', 'predict', 'predominant', 'preliminary', 'presume',
  'previous', 'primary', 'prime', 'principal', 'principle', 'prior', 'priority', 'proceed',
  'process', 'professional', 'prohibit', 'project', 'promote', 'proportion', 'prospect',
  'protocol', 'psychology', 'publication', 'publish', 'purchase', 'pursue', 'qualitative',
  'quote', 'radical', 'random', 'range', 'ratio', 'rational', 'react', 'recover', 'refine',
  'regime', 'region', 'register', 'regulate', 'reinforce', 'reject', 'relax', 'release',
  'relevant', 'reluctance', 'rely', 'remove', 'require', 'research', 'reside', 'resolve',
  'resource', 'respond', 'restore', 'restrain', 'restrict', 'retain', 'reveal', 'revenue',
  'reverse', 'revise', 'revolution', 'rigid', 'role', 'route', 'scenario', 'schedule', 'scheme',
  'scope', 'section', 'sector', 'secure', 'seek', 'select', 'sequence', 'series', 'sex',
  'shift', 'significant', 'similar', 'simulate', 'site', 'so-called', 'sole', 'somewhat',
  'source', 'specific', 'specify', 'sphere', 'stable', 'statistic', 'status', 'straightforward',
  'strategy', 'stress', 'structure', 'style', 'submit', 'subordinate', 'subsequent', 'subsidy',
  'substitute', 'successor', 'sufficient', 'sum', 'summary', 'supplement', 'survey', 'survive',
  'suspend', 'sustain', 'symbol', 'tape', 'target', 'task', 'team', 'technical', 'technique',
  'technology', 'temporary', 'tense', 'terminate', 'text', 'theme', 'theory', 'thereby',
  'thesis', 'topic', 'trace', 'tradition', 'transfer', 'transform', 'transit', 'transmit',
  'transport', 'trend', 'trigger', 'ultimate', 'undergo', 'underlie', 'undertake', 'uniform',
  'unify', 'unique', 'utilize', 'valid', 'vary', 'vehicle', 'version', 'via', 'violate',
  'virtual', 'visible', 'vision', 'visual', 'volume', 'voluntary', 'welfare', 'whereas',
  'whereby', 'widespread'
]);

// Cohesive devices / discourse markers
const COHESIVE_MARKERS = [
  'furthermore', 'moreover', 'in addition', 'additionally', 'consequently', 'as a result',
  'therefore', 'thus', 'hence', 'however', 'nevertheless', 'nonetheless', 'on the other hand',
  'on the contrary', 'in contrast', 'by comparison', 'conversely', 'whereas', 'while',
  'although', 'even though', 'despite', 'in spite of', 'firstly', 'secondly', 'thirdly',
  'finally', 'in conclusion', 'to conclude', 'to summarize', 'in summary', 'for instance',
  'for example', 'namely', 'such as', 'specifically', 'in particular', 'similarly',
  'likewise', 'in the same vein', 'subsequently', 'meanwhile', 'overall', 'notably'
];

function roundToHalf(val: number): number {
  return Math.round(val * 2) / 2;
}

function analyzeText(text: string, isTask1: boolean): WritingCriteriaScores {
  const clean = text.trim();
  if (!clean) {
    return {
      tr: 0,
      cc: 0,
      lr: 0,
      gra: 0,
      band: 0,
      wordCount: 0,
      paragraphCount: 0,
      feedback: 'No response submitted for this task.'
    };
  }

  // 1. Word Count & Paragraph Analysis
  const words = clean.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const paragraphs = clean.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  const paragraphCount = paragraphs.length;

  const minWords = isTask1 ? 150 : 250;

  // ── 2. TASK ACHIEVEMENT / TASK RESPONSE (TR) ──
  let tr = 6.0;

  if (wordCount >= minWords) {
    tr = 6.5;
    if (wordCount >= (isTask1 ? 170 : 280)) tr = 7.0;
    if (wordCount >= (isTask1 ? 190 : 320)) tr = 7.5;
  } else if (wordCount >= minWords * 0.8) {
    tr = 5.5; // Minor word penalty
  } else if (wordCount >= minWords * 0.5) {
    tr = 5.0; // Significant word penalty
  } else {
    tr = 4.0; // Severe under-length penalty
  }

  // Paragraph structure impact on TR
  if (paragraphCount >= (isTask1 ? 3 : 4)) {
    tr = Math.min(9.0, tr + 0.5);
  } else if (paragraphCount <= 1) {
    tr = Math.max(4.0, tr - 1.0); // No paragraphing penalty
  }

  // Overview / Conclusion check
  const lowerText = clean.toLowerCase();
  const hasOverviewOrConclusion =
    lowerText.includes('overall') ||
    lowerText.includes('in conclusion') ||
    lowerText.includes('to conclude') ||
    lowerText.includes('in summary') ||
    lowerText.includes('it is clear that') ||
    lowerText.includes('it is evident that');

  if (hasOverviewOrConclusion) {
    tr = Math.min(9.0, tr + 0.5);
  }

  // ── 3. COHERENCE & COHESION (CC) ──
  let cc = 5.5;
  let cohesiveCount = 0;
  COHESIVE_MARKERS.forEach((marker) => {
    const regex = new RegExp(`\\b${marker}\\b`, 'gi');
    const matches = clean.match(regex);
    if (matches) cohesiveCount += matches.length;
  });

  const cohesiveDensity = (cohesiveCount / wordCount) * 100;
  if (cohesiveDensity >= 2.0 && paragraphCount >= 3) {
    cc = 7.5;
  } else if (cohesiveDensity >= 1.2 && paragraphCount >= 2) {
    cc = 7.0;
  } else if (cohesiveDensity >= 0.6) {
    cc = 6.5;
  } else if (cohesiveCount > 0) {
    cc = 6.0;
  }

  // Check paragraph balance
  if (paragraphCount >= 3) {
    const avgParaLength = wordCount / paragraphCount;
    if (avgParaLength >= 35 && avgParaLength <= 100) {
      cc = Math.min(9.0, cc + 0.5);
    }
  }

  // ── 4. LEXICAL RESOURCE (LR) ──
  let lr = 6.0;
  const uniqueWords = new Set(words.map((w) => w.toLowerCase().replace(/[^a-z]/g, ''))).size;
  const ttr = uniqueWords / wordCount; // Type-Token Ratio

  let academicWordCount = 0;
  words.forEach((w) => {
    const sanitized = w.toLowerCase().replace(/[^a-z]/g, '');
    if (ACADEMIC_WORDS.has(sanitized)) {
      academicWordCount++;
    }
  });

  const academicDensity = (academicWordCount / wordCount) * 100;

  if (academicDensity >= 5.0 && ttr >= 0.50) {
    lr = 8.0;
  } else if (academicDensity >= 3.5 && ttr >= 0.45) {
    lr = 7.5;
  } else if (academicDensity >= 2.0 && ttr >= 0.40) {
    lr = 7.0;
  } else if (academicDensity >= 1.0) {
    lr = 6.5;
  } else {
    lr = 5.5;
  }

  // ── 5. GRAMMATICAL RANGE & ACCURACY (GRA) ──
  let gra = 6.0;
  const sentences = clean.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const sentenceCount = sentences.length || 1;
  const avgSentenceLength = wordCount / sentenceCount;

  // Detect complex sentence indicators (subordinating conjunctions & relative pronouns)
  const complexMarkers = ['which', 'that', 'who', 'whose', 'whom', 'where', 'when', 'while', 'whereas', 'although', 'because', 'since', 'if', 'unless'];
  let complexCount = 0;
  complexMarkers.forEach((m) => {
    const regex = new RegExp(`\\b${m}\\b`, 'gi');
    const matches = clean.match(regex);
    if (matches) complexCount += matches.length;
  });

  const complexRatio = complexCount / sentenceCount;

  if (complexRatio >= 0.7 && avgSentenceLength >= 16 && avgSentenceLength <= 28) {
    gra = 7.5;
  } else if (complexRatio >= 0.4 && avgSentenceLength >= 14) {
    gra = 7.0;
  } else if (complexRatio >= 0.2) {
    gra = 6.5;
  } else {
    gra = 5.5;
  }

  // Calculate task band as average of the 4 criteria with strict minimum-sample & repetition guards
  const spamRatio = wordCount >= 30 ? uniqueWords / wordCount : 1;
  let adjustedTr = tr;
  let adjustedCc = cc;
  let adjustedLr = lr;
  let adjustedGra = gra;

  if (wordCount < 20) {
    adjustedTr = 1.5;
    adjustedCc = 1.5;
    adjustedLr = 1.5;
    adjustedGra = 1.5;
  } else if (wordCount < minWords * 0.35) {
    adjustedTr = Math.min(adjustedTr, 3.0);
    adjustedCc = Math.min(adjustedCc, 3.5);
    adjustedLr = Math.min(adjustedLr, 3.5);
    adjustedGra = Math.min(adjustedGra, 3.5);
  } else if (wordCount < minWords * 0.6) {
    adjustedTr = Math.min(adjustedTr, 4.5);
    adjustedCc = Math.min(adjustedCc, 5.0);
    adjustedLr = Math.min(adjustedLr, 5.0);
    adjustedGra = Math.min(adjustedGra, 5.0);
  }

  if (spamRatio < 0.22) {
    adjustedTr = Math.min(adjustedTr, 3.0);
    adjustedCc = Math.min(adjustedCc, 3.0);
    adjustedLr = Math.min(adjustedLr, 2.5);
    adjustedGra = Math.min(adjustedGra, 3.0);
  }

  const rawAvg = (adjustedTr + adjustedCc + adjustedLr + adjustedGra) / 4;
  const band = roundToHalf(rawAvg);

  // Generate actionable diagnostic feedback
  let feedback = '';
  if (wordCount < minWords) {
    feedback += `Under word count limit (${wordCount}/${minWords} words). Write at least ${minWords} words to avoid length penalties. `;
  } else {
    feedback += `Satisfies official minimum length (${wordCount} words). `;
  }

  if (cohesiveCount < 4) {
    feedback += `Incorporate a wider range of transition markers to enhance logical flow. `;
  } else {
    feedback += `Effective use of cohesive devices throughout the response. `;
  }

  if (academicDensity >= 3.0) {
    feedback += `Strong academic vocabulary demonstrated (${academicWordCount} academic lexical items). `;
  } else {
    feedback += `Incorporate more topic-specific academic collocations. `;
  }

  if (paragraphCount < (isTask1 ? 3 : 4)) {
    feedback += `Ensure structured paragraphing: separate introduction, main body paragraphs, and conclusion.`;
  }

  return {
    tr: roundToHalf(adjustedTr),
    cc: roundToHalf(adjustedCc),
    lr: roundToHalf(adjustedLr),
    gra: roundToHalf(adjustedGra),
    band: Math.min(9.0, Math.max(1.0, band)),
    wordCount,
    paragraphCount,
    feedback: feedback.trim(),
  };
}

/**
 * Evaluates both Writing Task 1 and Task 2 and produces official IELTS weighted band scores.
 */
export function evaluateWritingSubmission(
  task1Text: string,
  task2Text: string,
  testType: 'academic' | 'general' = 'academic'
): WritingEvaluationResult {
  const t1Eval = analyzeText(task1Text, true);
  const t2Eval = analyzeText(task2Text, false);

  // Official IELTS weighting: Task 1 is 1/3 (33.3%), Task 2 is 2/3 (66.7%)
  let overall = 0;
  if (t1Eval.band > 0 && t2Eval.band > 0) {
    overall = roundToHalf((t1Eval.band + 2 * t2Eval.band) / 3);
  } else if (t2Eval.band > 0) {
    overall = roundToHalf(t2Eval.band * (2 / 3)); // Task 1 omitted (0 contributing 1/3)
  } else if (t1Eval.band > 0) {
    overall = roundToHalf(t1Eval.band / 3); // Task 2 omitted (0 contributing 2/3)
  }

  overall = Math.min(9.0, Math.max(0, overall));

  const summaryFeedback =
    `Automated Academic Writing Evaluation (${testType.toUpperCase()}): Task 1 scored Band ${t1Eval.band.toFixed(1)} (${t1Eval.wordCount} words); ` +
    `Task 2 scored Band ${t2Eval.band.toFixed(1)} (${t2Eval.wordCount} words). Overall Writing Band: ${overall.toFixed(1)}. ` +
    `Detailed breakdown  -  Task 1: TR ${t1Eval.tr.toFixed(1)}, CC ${t1Eval.cc.toFixed(1)}, LR ${t1Eval.lr.toFixed(1)}, GRA ${t1Eval.gra.toFixed(1)}. ` +
    `Task 2: TR ${t2Eval.tr.toFixed(1)}, CC ${t2Eval.cc.toFixed(1)}, LR ${t2Eval.lr.toFixed(1)}, GRA ${t2Eval.gra.toFixed(1)}.`;

  return {
    overallBand: overall,
    task1: t1Eval,
    task2: t2Eval,
    summaryFeedback,
    evaluatedAt: new Date().toISOString(),
  };
}

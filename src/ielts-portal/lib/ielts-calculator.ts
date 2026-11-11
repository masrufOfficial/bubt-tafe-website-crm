/**
 * Official IELTS Band Score Calculator
 * Based on Cambridge / British Council / IDP IELTS Assessment Scales
 */

export function rawToListeningBand(raw: number): number {
  if (raw >= 39) return 9.0;
  if (raw >= 37) return 8.5;
  if (raw >= 35) return 8.0;
  if (raw >= 32) return 7.5;
  if (raw >= 30) return 7.0;
  if (raw >= 26) return 6.5;
  if (raw >= 23) return 6.0;
  if (raw >= 18) return 5.5;
  if (raw >= 16) return 5.0;
  if (raw >= 13) return 4.5;
  if (raw >= 10) return 4.0;
  if (raw >= 8) return 3.5;
  if (raw >= 6) return 3.0;
  if (raw >= 4) return 2.5;
  if (raw >= 1) return 2.0;
  return 0.0;
}

export function rawToReadingBand(raw: number, type: 'academic' | 'general' = 'academic'): number {
  if (type === 'general') {
    if (raw >= 40) return 9.0;
    if (raw >= 39) return 8.5;
    if (raw >= 37) return 8.0;
    if (raw >= 36) return 7.5;
    if (raw >= 34) return 7.0;
    if (raw >= 32) return 6.5;
    if (raw >= 30) return 6.0;
    if (raw >= 27) return 5.5;
    if (raw >= 23) return 5.0;
    if (raw >= 19) return 4.5;
    if (raw >= 15) return 4.0;
    if (raw >= 12) return 3.5;
    if (raw >= 9) return 3.0;
    if (raw >= 6) return 2.5;
    if (raw >= 1) return 2.0;
    return 0.0;
  }

  // Academic Reading
  if (raw >= 39) return 9.0;
  if (raw >= 37) return 8.5;
  if (raw >= 35) return 8.0;
  if (raw >= 33) return 7.5;
  if (raw >= 30) return 7.0;
  if (raw >= 27) return 6.5;
  if (raw >= 23) return 6.0;
  if (raw >= 19) return 5.5;
  if (raw >= 15) return 5.0;
  if (raw >= 13) return 4.5;
  if (raw >= 10) return 4.0;
  if (raw >= 8) return 3.5;
  if (raw >= 6) return 3.0;
  if (raw >= 4) return 2.5;
  if (raw >= 1) return 2.0;
  return 0.0;
}

/**
 * Calculates overall IELTS band score using the official IELTS rounding rule:
 * - Average = (L + R + W + S) / 4
 * - If decimal < 0.25 -> rounds down to whole band (e.g. 6.125 -> 6.0)
 * - If decimal >= 0.25 and < 0.75 -> rounds to half band (e.g. 6.25 -> 6.5, 6.625 -> 6.5)
 * - If decimal >= 0.75 -> rounds up to next whole band (e.g. 6.75 -> 7.0)
 */
export function calculateOverallBand(
  listening: number,
  reading: number,
  writing: number,
  speaking: number
): number {
  const avg = (listening + reading + writing + speaking) / 4;
  const base = Math.floor(avg);
  const remainder = avg - base;

  if (remainder < 0.25) {
    return base;
  } else if (remainder < 0.75) {
    return base + 0.5;
  } else {
    return base + 1.0;
  }
}

/**
 * Calculates official IELTS rounding over any non-empty subset of module bands
 * (used for provisional 3-module L+R+W indicator before Speaking is evaluated).
 */
export function calculateProvisionalBand(bands: number[]): number {
  const valid = bands.filter((b) => Number.isFinite(b) && b > 0);
  if (valid.length === 0) return 0;
  const avg = valid.reduce((sum, b) => sum + b, 0) / valid.length;
  const base = Math.floor(avg);
  const remainder = avg - base;
  if (remainder < 0.25) return base;
  if (remainder < 0.75) return base + 0.5;
  return base + 1.0;
}

const NUMBER_WORDS_TO_DIGITS: Record<string, string> = {
  zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5',
  six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
  eleven: '11', twelve: '12', thirteen: '13', fourteen: '14', fifteen: '15',
  sixteen: '16', seventeen: '17', eighteen: '18', nineteen: '19', twenty: '20',
  'twenty one': '21', 'twenty two': '22', 'twenty three': '23', 'twenty four': '24', 'twenty five': '25',
  thirty: '30', 'thirty five': '35', forty: '40', fifty: '50', sixty: '60',
  seventy: '70', 'seventy five': '75', eighty: '80', ninety: '90',
  'one hundred': '100', 'a hundred': '100', 'two hundred': '200',
  'four thousand': '4000', 'five thousand': '5000',
};

const WEEKDAY_SINGULAR_TO_PLURAL: Record<string, string> = {
  monday: 'mondays', tuesday: 'tuesdays', wednesday: 'wednesdays',
  thursday: 'thursdays', friday: 'fridays', saturday: 'saturdays', sunday: 'sundays',
};

function expandIeltsVariants(raw: string): Set<string> {
  const variants = new Set<string>();
  const base = raw
    .normalize('NFKC')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00a3/g, '£')
    .trim()
    .toLowerCase()
    .replace(/[.,;:!?]+$/g, '')
    .replace(/\s+/g, ' ');

  if (!base) return variants;
  variants.add(base);

  // Strip commas inside numbers (e.g., 4,000 -> 4000, Over 3,000 -> over 3000)
  const noNumCommas = base.replace(/(\d),(?=\d{3}\b)/g, '$1');
  variants.add(noNumCommas);

  // Hyphen -> space variant (e.g., cost-benefit -> cost benefit)
  const deHyphen = noNumCommas.replace(/[-–—]+/g, ' ').replace(/\s+/g, ' ').trim();
  variants.add(deHyphen);

  // Pure digit sequences with spaces/hyphens collapsed (e.g., 445 210 -> 445210)
  if (/^[\d\s-]+$/.test(noNumCommas)) {
    variants.add(noNumCommas.replace(/[\s-]+/g, ''));
  }

  // Optional currency/percent/unit cleanup & leading article cleanup
  const strippedCurrency = deHyphen
    .replace(/^[£$€]\s*/g, '')
    .replace(/\s*(%|percent|per cent|pounds?|gbp|usd|dollars?|nights?|minutes?|mins?|meters?|metres?|pages?|words?|years?|days?)$/g, '')
    .trim();
  if (strippedCurrency) {
    variants.add(strippedCurrency);
    variants.add(strippedCurrency.replace(/^[£$€]\s*/g, '').trim());
  }

  const noArticle = strippedCurrency.replace(/^(a|an|the)\s+/i, '').trim();
  if (noArticle) variants.add(noArticle);

  // Number word <-> digit mapping
  for (const cand of Array.from(variants)) {
    if (NUMBER_WORDS_TO_DIGITS[cand]) {
      variants.add(NUMBER_WORDS_TO_DIGITS[cand]);
    }
    if (WEEKDAY_SINGULAR_TO_PLURAL[cand]) {
      variants.add(WEEKDAY_SINGULAR_TO_PLURAL[cand]);
    }
    for (const [sing, plur] of Object.entries(WEEKDAY_SINGULAR_TO_PLURAL)) {
      if (cand === plur) variants.add(sing);
    }
  }

  // Ordinal suffixes on day numbers (e.g., 24th -> 24, october 24th -> october 24)
  for (const cand of Array.from(variants)) {
    const noOrd = cand.replace(/\b(\d+)(st|nd|rd|th)\b/g, '$1');
    if (noOrd !== cand) variants.add(noOrd);
  }

  return variants;
}

/**
 * Standard Cambridge/British Council IELTS answer matcher for Listening & Reading.
 * Supports case-insensitivity, number/comma formatting, currency/unit tolerance,
 * hyphen equivalence, optional articles, number words, and T/F/NG shortcuts.
 */
export function isIeltsAnswerCorrect(
  userAnswer: string,
  correctAnswer: string,
  questionType?: string
): boolean {
  const cleanUser = (userAnswer || '').trim();
  if (!cleanUser) return false;

  const acceptableRawKeys = (correctAnswer || '')
    .split(/\s*\|\s*|\s+\/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (
    questionType === 'true_false_ng' ||
    questionType === 'tfng' ||
    questionType === 'yes_no_ng' ||
    questionType === 'ynng'
  ) {
    const mapTfng = (v: string) => {
      const n = v.trim().toLowerCase().replace(/\s+/g, ' ');
      if (n === 't' || n === 'true') return 'true';
      if (n === 'f' || n === 'false') return 'false';
      if (n === 'y' || n === 'yes') return 'yes';
      if (n === 'n' || n === 'no') return 'no';
      if (n === 'ng' || n === 'notgiven' || n === 'not given') return 'not given';
      return n;
    };
    const u = mapTfng(cleanUser);
    return acceptableRawKeys.some((k) => mapTfng(k) === u);
  }

  const userVariants = expandIeltsVariants(cleanUser);
  for (const key of acceptableRawKeys) {
    const keyVariants = expandIeltsVariants(key);
    for (const uv of userVariants) {
      if (keyVariants.has(uv)) return true;
    }
  }
  return false;
}

export function bandToCEFR(band: number): string {
  if (band >= 8.5) return 'C2 Proficient';
  if (band >= 7.0) return 'C1 Advanced';
  if (band >= 5.5) return 'B2 Independent';
  if (band >= 4.0) return 'B1 Moderate';
  return 'A2 Basic';
}

export function getBandDescription(band: number): string {
  if (band >= 9.0) return 'Expert User  -  Fully operational command of the language: appropriate, accurate and fluent.';
  if (band >= 8.0) return 'Very Good User  -  Fully operational command with only occasional unsystematic inaccuracies.';
  if (band >= 7.0) return 'Good User  -  Operational command, though with occasional inaccuracies, inappropriate usage and misunderstandings in some situations.';
  if (band >= 6.0) return 'Competent User  -  Generally effective command of the language despite some inaccuracies, inappropriate usage and misunderstandings.';
  if (band >= 5.0) return 'Modest User  -  Partial command of the language, coping with overall meaning in most situations.';
  if (band >= 4.0) return 'Limited User  -  Basic competence is limited to familiar situations.';
  return 'Intermittent User  -  Convey and understand only general meaning in very familiar situations.';
}

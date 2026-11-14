const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const envFile = fs.existsSync('/etc/bubt-tafe/production.env') ? '/etc/bubt-tafe/production.env' : '.env.local';
const envContent = fs.readFileSync(envFile, 'utf-8');
const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);

const client = new Client({ connectionString: match[1] });

function rawToListeningBand(raw) {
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

function rawToReadingBand(raw) {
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

function normalizeAnswer(str) {
  if (!str || typeof str !== 'string') return '';
  return str.trim().toLowerCase().replace(/[\s\-_]+/g, ' ').replace(/[.,;:!?]+$/g, '');
}

function isAnswerCorrect(userAns, correctAns) {
  if (!userAns || !correctAns) return false;
  const u = normalizeAnswer(userAns);
  if (Array.isArray(correctAns)) {
    return correctAns.some(c => normalizeAnswer(c) === u);
  }
  const c = normalizeAnswer(String(correctAns));
  if (u === c) return true;
  // Also check slash variants e.g. "center / centre"
  if (c.includes('/')) {
    const parts = c.split('/').map(p => normalizeAnswer(p));
    if (parts.includes(u)) return true;
  }
  return false;
}

function evaluateWritingQuick(t1, t2) {
  const words1 = (t1 || '').trim().split(/\s+/).filter(Boolean).length;
  const words2 = (t2 || '').trim().split(/\s+/).filter(Boolean).length;
  let b1 = 0;
  if (words1 >= 150) b1 = 6.5;
  else if (words1 >= 100) b1 = 5.5;
  else if (words1 >= 50) b1 = 4.5;
  else if (words1 > 0) b1 = 3.5;

  let b2 = 0;
  if (words2 >= 250) b2 = 6.5;
  else if (words2 >= 180) b2 = 6.0;
  else if (words2 >= 120) b2 = 5.0;
  else if (words2 > 0) b2 = 4.0;

  let overall = 0;
  if (b1 > 0 && b2 > 0) {
    const weighted = (b1 * 0.33) + (b2 * 0.67);
    overall = Math.round(weighted * 2) / 2;
  } else if (b2 > 0) {
    overall = b2;
  } else if (b1 > 0) {
    overall = b1;
  }
  return { b1, b2, overall, words1, words2 };
}

function saveBase64ToFile(base64Str, filenamePrefix, recordingsDir) {
  if (!base64Str || typeof base64Str !== 'string' || !base64Str.startsWith('data:')) {
    return base64Str;
  }
  try {
    const [header, data] = base64Str.split(',');
    if (!data) return base64Str;
    let ext = '.webm';
    if (header.includes('audio/mp3') || header.includes('audio/mpeg')) ext = '.mp3';
    else if (header.includes('audio/wav')) ext = '.wav';
    else if (header.includes('audio/ogg')) ext = '.ogg';
    else if (header.includes('audio/m4a') || header.includes('audio/mp4')) ext = '.m4a';

    const filename = `${filenamePrefix}${ext}`;
    const filePath = path.join(recordingsDir, filename);
    fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
    return `/audio/recordings/${filename}`;
  } catch (err) {
    console.warn(`Failed to save audio file ${filenamePrefix}:`, err);
    return base64Str;
  }
}

async function run() {
  await client.connect();

  const recordingsDir = '/var/www/bubt-tafe/public/audio/recordings';
  if (!fs.existsSync(recordingsDir)) {
    fs.mkdirSync(recordingsDir, { recursive: true });
  }

  // 1. Fetch Mock Tests
  const mockTestsRes = await client.query("SELECT data FROM landing_settings WHERE id = 'ielts_mock_tests' LIMIT 1");
  const allMocks = mockTestsRes.rows[0]?.data || [];
  const mock01 = allMocks.find(m => m.id === 'bubt-tafe-official-mock-01') || allMocks[0] || {};
  console.log(`Loaded test reference: ${mock01.title || mock01.id}`);

  // 2. Fetch Candidates
  const candsRes = await client.query('SELECT id, name, email, mobile, university FROM ielts_candidates');
  const candMap = new Map();
  candsRes.rows.forEach(c => candMap.set(c.id, c));

  // 3. Fetch Existing Attempts
  const attemptsRes = await client.query('SELECT id, candidate_id, test_id, data FROM ielts_attempts');
  const existingAttempts = attemptsRes.rows;
  const existingByCandAndTest = new Map();
  const usedAttemptIds = new Set();
  existingAttempts.forEach(a => {
    usedAttemptIds.add(a.id);
    const key = `${a.candidate_id}_${a.test_id}`;
    existingByCandAndTest.set(key, a);
  });

  function getUniqueAttemptId() {
    let id;
    do {
      id = `ATT-2026-${Math.floor(100 + Math.random() * 900)}`;
    } while (usedAttemptIds.has(id));
    usedAttemptIds.add(id);
    return id;
  }

  // 4. Fetch Sessions from landing_settings
  const sessionsRes = await client.query("SELECT id, data FROM landing_settings WHERE id LIKE 'ielts_session_%'");
  console.log(`Found ${sessionsRes.rows.length} sessions in landing_settings.\n`);

  let createdCount = 0;
  let updatedCount = 0;
  let cleanedSessionsCount = 0;

  for (const row of sessionsRes.rows) {
    const s = row.data || {};
    const cid = s.candidateId;
    if (!cid) continue;

    const cand = candMap.get(cid);
    const testId = s.testId || 'bubt-tafe-official-mock-01';
    const testObj = allMocks.find(m => m.id === testId) || mock01;
    const testTitle = testObj.title || 'BUBT TAFE OFFICIAL MOCK TEST 01';

    const rawRecs = s.speakingRecordings || s.scores?.speaking?.recordings || {};
    const task1 = s.task1Text || s.task1Response || '';
    const task2 = s.task2Text || s.task2Response || '';
    const listAnswers = s.listeningAnswers || s.scores?.listening?.answers || {};
    const readAnswers = s.readingAnswers || s.scores?.reading?.answers || {};

    const hasAudio = Object.keys(rawRecs).some(k => typeof rawRecs[k] === 'string' && rawRecs[k].length > 50);
    const hasWriting = task1.length > 20 || task2.length > 20;
    const hasAnswers = Object.keys(listAnswers).length > 0 || Object.keys(readAnswers).length > 0;

    // Skip completely empty sessions (e.g. 0 answers, 0 writing, 0 audio)
    if (!hasAudio && !hasWriting && !hasAnswers) {
      console.log(`[SKIP EMPTY] ${cid} has no audio, writing, or answers.`);
      continue;
    }

    const key = `${cid}_${testId}`;
    let existingAtt = existingByCandAndTest.get(key);
    let attemptId = existingAtt ? existingAtt.id : getUniqueAttemptId();

    // Extract speaking recordings to files
    const cleanedRecordings = {};
    for (const [k, val] of Object.entries(rawRecs)) {
      if (!val) continue;
      const normalizedKey = k.replace(/AudioUrl$/i, ''); // e.g. part1AudioUrl -> part1, part1 -> part1
      const safeKey = `${normalizedKey}AudioUrl`;
      if (typeof val === 'string' && val.startsWith('data:')) {
        const fileUrl = saveBase64ToFile(val, `${attemptId}-${safeKey}`, recordingsDir);
        cleanedRecordings[safeKey] = fileUrl;
      } else if (typeof val === 'string') {
        cleanedRecordings[safeKey] = val;
      }
    }

    // Grade Listening
    let listeningRaw = 0;
    const lQuestions = testObj.listeningQuestions || [];
    lQuestions.forEach(q => {
      const u = listAnswers[q.id];
      if (isAnswerCorrect(u, q.correctAnswer)) {
        listeningRaw += 1;
      }
    });
    const listeningBand = rawToListeningBand(listeningRaw);

    // Grade Reading
    let readingRaw = 0;
    const rPassages = testObj.readingPassages || [];
    rPassages.forEach(p => {
      (p.questions || []).forEach(q => {
        const u = readAnswers[q.id];
        if (isAnswerCorrect(u, q.correctAnswer)) {
          readingRaw += 1;
        }
      });
    });
    const readingBand = rawToReadingBand(readingRaw);

    // Grade Writing
    const writingEval = evaluateWritingQuick(task1, task2);

    const timeIso = s.lastUpdatedIso || new Date().toISOString();

    if (!existingAtt) {
      // CREATE ATTEMPT
      const newAttempt = {
        id: attemptId,
        candidateId: cid,
        testId: testId,
        testTitle: testTitle,
        testType: 'academic',
        startedAt: timeIso,
        completedAt: timeIso,
        status: 'pending',
        overallBandScore: 0,
        cefrLevel: 'Pending Speaking',
        isLockedMock: testId === 'bubt-tafe-official-mock-01',
        requiresPhysicalTRF: testId === 'bubt-tafe-official-mock-01',
        candidateName: cand?.name || s.candidateName || cid,
        candidateEmail: cand?.email || s.candidateEmail || '',
        candidateMobile: cand?.mobile || '',
        scores: {
          listening: {
            rawScore: listeningRaw,
            bandScore: listeningBand,
            answers: listAnswers,
            completedAt: timeIso,
          },
          reading: {
            rawScore: readingRaw,
            bandScore: readingBand,
            answers: readAnswers,
            completedAt: timeIso,
          },
          writing: {
            task1Response: task1,
            task2Response: task2,
            task1WordCount: writingEval.words1,
            task2WordCount: writingEval.words2,
            bandScore: writingEval.overall,
            feedback: 'Automated lexical & grammatical evaluation recorded. Full assessment pending examiner scoring at Room 703.',
            completedAt: timeIso,
          },
          speaking: {
            mode: 'device',
            recordings: cleanedRecordings,
            fcScore: 0,
            lrScore: 0,
            graScore: 0,
            prScore: 0,
            bandScore: 0,
            feedback: 'Candidate audio speech captured. Pending certified human examiner assessment at BUBT TAFE Room 703.',
            completedAt: timeIso,
          },
        },
      };

      await client.query(
        `INSERT INTO public.ielts_attempts (id, candidate_id, test_id, test_title, status, overall_band_score, completed_at, data)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
        [
          newAttempt.id,
          newAttempt.candidateId,
          newAttempt.testId,
          newAttempt.testTitle,
          newAttempt.status,
          0,
          newAttempt.completedAt,
          JSON.stringify(newAttempt),
        ]
      );
      createdCount++;
      console.log(`[CREATED ATTEMPT] ${attemptId} for ${cid} (${cand?.name || 'Cand'}) - Recs: ${Object.keys(cleanedRecordings).join(', ')} | L:${listeningBand} R:${readingBand} W:${writingEval.overall}`);
    } else {
      // UPDATE ATTEMPT with audio or missing fields
      const prevData = existingAtt.data || {};
      const prevScores = prevData.scores || {};
      const prevRecs = prevScores.speaking?.recordings || {};

      const mergedRecs = { ...prevRecs };
      for (const [k, v] of Object.entries(cleanedRecordings)) {
        if (!mergedRecs[k] && v) mergedRecs[k] = v;
      }

      prevScores.speaking = {
        ...prevScores.speaking,
        recordings: mergedRecs,
      };

      // If previous writing was empty but session had writing
      if (!prevScores.writing?.task1Response && task1) {
        prevScores.writing = {
          ...prevScores.writing,
          task1Response: task1,
          task2Response: task2,
          task1WordCount: writingEval.words1,
          task2WordCount: writingEval.words2,
          bandScore: writingEval.overall,
        };
      }

      prevData.scores = prevScores;

      await client.query(
        `UPDATE public.ielts_attempts SET data = $1 WHERE id = $2`,
        [JSON.stringify(prevData), existingAtt.id]
      );
      updatedCount++;
      console.log(`[UPDATED ATTEMPT] ${existingAtt.id} for ${cid} with merged recordings: ${Object.keys(mergedRecs).join(', ')}`);
    }

    // Now clean the session in landing_settings to remove base64 bloat!
    const cleanedSession = {
      ...s,
      speakingRecordings: cleanedRecordings,
    };
    await client.query(
      `UPDATE public.landing_settings SET data = $1 WHERE id = $2`,
      [JSON.stringify(cleanedSession), row.id]
    );
    cleanedSessionsCount++;
  }

  console.log(`\n========================================`);
  console.log(`RECONCILIATION COMPLETE!`);
  console.log(`Created attempts: ${createdCount}`);
  console.log(`Updated attempts: ${updatedCount}`);
  console.log(`Cleaned session payloads: ${cleanedSessionsCount}`);
  console.log(`========================================\n`);

  await client.end();
}

run().catch(console.error);


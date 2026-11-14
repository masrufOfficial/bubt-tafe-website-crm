const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const envFile = fs.existsSync('/etc/bubt-tafe/production.env') ? '/etc/bubt-tafe/production.env' : '.env.local';
const envContent = fs.readFileSync(envFile, 'utf-8');
const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);

const client = new Client({ connectionString: match[1] });

async function run() {
  await client.connect();

  const [attemptsRes, sessionsRes, candidatesRes] = await Promise.all([
    client.query('SELECT id, candidate_id, test_id, data FROM ielts_attempts'),
    client.query("SELECT id, data FROM landing_settings WHERE id LIKE 'ielts_session_%'"),
    client.query('SELECT id, name, email, data FROM ielts_candidates'),
  ]);

  const existingAttemptsByCand = new Map();
  attemptsRes.rows.forEach(a => {
    const list = existingAttemptsByCand.get(a.candidate_id) || [];
    list.push(a);
    existingAttemptsByCand.set(a.candidate_id, list);
  });

  const candMap = new Map();
  candidatesRes.rows.forEach(c => candMap.set(c.id, c));

  console.log(`Total attempts in DB: ${attemptsRes.rows.length}`);
  console.log(`Total sessions in DB: ${sessionsRes.rows.length}`);
  console.log(`Total candidates in DB: ${candidatesRes.rows.length}\n`);

  let countToCreate = 0;
  let countToUpdate = 0;

  for (const sRow of sessionsRes.rows) {
    const s = sRow.data || {};
    const cid = s.candidateId;
    if (!cid) continue;

    const cand = candMap.get(cid);
    const candName = cand?.name || s.candidateName || cid;
    const testId = s.testId || 'bubt-tafe-official-mock-01';
    const testTitle = s.testTitle || 'BUBT TAFE OFFICIAL MOCK TEST 01';

    const existingAtts = existingAttemptsByCand.get(cid) || [];
    const matchingAtt = existingAtts.find(a => a.test_id === testId);

    const recs = s.speakingRecordings || s.scores?.speaking?.recordings || {};
    const recKeys = Object.keys(recs);
    const hasAudio = recKeys.some(k => typeof recs[k] === 'string' && recs[k].length > 100);

    const task1 = s.task1Response || s.task1Text || s.scores?.writing?.task1Response || '';
    const task2 = s.task2Response || s.task2Text || s.scores?.writing?.task2Response || '';
    const hasWriting = task1.length > 20 || task2.length > 20;

    const answers = s.answers || {};
    const ansCount = Object.keys(answers).length;

    console.log(`Session: ${cid} (${candName})`);
    console.log(`  Existing attempt? ${matchingAtt ? `YES (id: ${matchingAtt.id})` : 'NO'}`);
    console.log(`  Audio recs: [${recKeys.join(', ')}] (has audio: ${hasAudio})`);
    console.log(`  Writing: T1 len=${task1.length}, T2 len=${task2.length} (has writing: ${hasWriting})`);
    console.log(`  Answers count: ${ansCount}`);

    if (!matchingAtt) {
      if (hasAudio || hasWriting || ansCount > 0) {
        countToCreate++;
        console.log(`  --> PLAN: CREATE new attempt in ielts_attempts for ${cid}`);
      }
    } else {
      const attData = matchingAtt.data || {};
      const attRecs = attData.scores?.speaking?.recordings || {};
      const attHasAudio = Object.keys(attRecs).some(k => typeof attRecs[k] === 'string' && attRecs[k].length > 0);
      if (!attHasAudio && hasAudio) {
        countToUpdate++;
        console.log(`  --> PLAN: UPDATE existing attempt ${matchingAtt.id} with session audio recordings!`);
      }
    }
    console.log('');
  }

  console.log(`SUMMARY: ${countToCreate} attempts to create, ${countToUpdate} attempts to update.`);

  await client.end();
}

run().catch(console.error);


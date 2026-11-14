const { Client } = require('pg');
const fs = require('fs');

const envFile = fs.existsSync('/etc/bubt-tafe/production.env') ? '/etc/bubt-tafe/production.env' : '.env.local';
const envContent = fs.readFileSync(envFile, 'utf-8');
const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);

const client = new Client({ connectionString: match[1] });

async function run() {
  await client.connect();

  const sessions = await client.query(`
    SELECT s.id, s.data, c.name, c.email, c.university
    FROM landing_settings s
    LEFT JOIN ielts_candidates c ON c.id = s.data->>'candidateId'
    WHERE s.id LIKE 'ielts_session_%'
  `);

  console.log(`Analyzing ${sessions.rows.length} sessions:`);
  for (const row of sessions.rows) {
    const d = row.data || {};
    const cid = d.candidateId;
    const name = row.name || d.candidateName || cid;
    const recs = d.speakingRecordings || d.scores?.speaking?.recordings || {};
    const recKeys = Object.keys(recs);
    const recSizes = recKeys.map(k => `${k}: ${typeof recs[k] === 'string' ? recs[k].length : 'not-string'}`);
    
    const ans = d.answers || {};
    const task1 = (d.task1Response || d.task1Text || d.scores?.writing?.task1Response || '').length;
    const task2 = (d.task2Response || d.task2Text || d.scores?.writing?.task2Response || '').length;
    const hasScores = !!d.scores;
    const testTitle = d.testTitle || d.testId;

    console.log(`Candidate: ${name} (${cid})`);
    console.log(`  Test: ${testTitle} | Module: ${d.activeModule} | Completed: ${d.isCompleted}`);
    console.log(`  Writing: Task1 len=${task1}, Task2 len=${task2}`);
    console.log(`  Speaking recs: ${recKeys.length > 0 ? recSizes.join(', ') : 'none'}`);
    console.log(`  Has scores: ${hasScores}`);
  }

  await client.end();
}

run().catch(console.error);


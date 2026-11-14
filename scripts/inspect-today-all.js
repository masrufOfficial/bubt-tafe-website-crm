const { Client } = require('pg');
const fs = require('fs');

const envFile = fs.existsSync('/etc/bubt-tafe/production.env') ? '/etc/bubt-tafe/production.env' : '.env.local';
const envContent = fs.readFileSync(envFile, 'utf-8');
const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);

const client = new Client({ connectionString: match[1] });

async function run() {
  await client.connect();

  console.log('=== CHECKING ATTEMPTS ===');
  const attempts = await client.query(`
    SELECT id, candidate_id, test_id, test_title,
           data->>'candidateName' as name,
           data->>'completedAt' as completed_at,
           data->>'startedAt' as started_at,
           (data->'scores'->'speaking'->'recordings' IS NOT NULL) as has_recs,
           data->'scores'->'speaking'->'recordings' as recs
    FROM ielts_attempts
    ORDER BY id DESC
  `);
  console.log(`Found ${attempts.rows.length} total rows in ielts_attempts.`);
  attempts.rows.forEach(a => {
    const recKeys = a.recs ? Object.keys(a.recs) : [];
    console.log(`[ATTEMPT] id: ${a.id} | cid: ${a.candidate_id} | name: ${a.name} | test: ${a.test_title} | completed: ${a.completed_at} | recs: ${recKeys.join(', ')}`);
  });

  console.log('\n=== CHECKING SESSIONS (landing_settings) ===');
  const sessions = await client.query(`
    SELECT id, data->>'candidateId' as cid,
           data->>'candidateName' as name,
           data->>'testId' as tid,
           data->>'activeModule' as module,
           data->>'isCompleted' as is_completed,
           data->>'lastUpdatedIso' as last_updated,
           data->'scores' as scores,
           data->'speakingRecordings' as speaking_recordings,
           data->'answers' as answers
    FROM landing_settings
    WHERE id LIKE 'ielts_session_%'
  `);
  console.log(`Found ${sessions.rows.length} active sessions in landing_settings.`);
  sessions.rows.forEach(s => {
    const recKeys = s.speaking_recordings ? Object.keys(s.speaking_recordings) : [];
    const ansCount = s.answers ? Object.keys(s.answers).length : 0;
    console.log(`[SESSION] id: ${s.id} | cid: ${s.cid} | name: ${s.name} | test: ${s.tid} | module: ${s.module} | completed: ${s.is_completed} | updated: ${s.last_updated} | answers: ${ansCount} | recs: ${recKeys.join(', ')}`);
  });

  console.log('\n=== CHECKING CANDIDATES (ielts_candidates) ===');
  const candidates = await client.query(`
    SELECT id, name, email, registered_at
    FROM ielts_candidates
    ORDER BY registered_at DESC
  `);
  console.log(`Found ${candidates.rows.length} candidates in ielts_candidates.`);

  await client.end();
}

run().catch(console.error);


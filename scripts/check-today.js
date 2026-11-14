const { Client } = require('pg');
const fs = require('fs');

const envFile = fs.existsSync('/etc/bubt-tafe/production.env') ? '/etc/bubt-tafe/production.env' : '.env.local';
const envContent = fs.readFileSync(envFile, 'utf-8');
const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);

const client = new Client({ connectionString: match[1] });

async function run() {
  await client.connect();
  
  // 1. Check all attempts
  const attempts = await client.query(`
    SELECT id, candidate_id, test_id, test_title, 
           data->>'completedAt' as completed, 
           data->>'date' as date, 
           data->>'createdAt' as created,
           (data->'scores'->'speaking'->'recordings' IS NOT NULL) as has_recs,
           length((data->'scores'->'speaking'->'recordings')::text) as rec_len
    FROM ielts_attempts 
    ORDER BY id DESC
  `);
  console.log(`Total attempts in ielts_attempts: ${attempts.rows.length}`);
  console.log('Sample recent attempts:', attempts.rows.slice(0, 15));

  // 2. Check candidates
  const candidates = await client.query(`
    SELECT id, name, email, (data->>'createdAt') as created, (data->>'lastSeen') as last_seen
    FROM ielts_candidates
    ORDER BY id DESC
  `);
  console.log(`Total candidates: ${candidates.rows.length}`);
  console.log('Sample recent candidates:', candidates.rows.slice(0, 15));

  // 3. Check active sessions in landing_settings
  const sessions = await client.query(`
    SELECT id, length(data::text) as bytes, 
           data->>'candidateId' as cid, 
           data->>'testId' as tid,
           data->>'lastUpdated' as updated,
           (data->'speakingRecordings' IS NOT NULL) as has_recs
    FROM landing_settings
    WHERE id LIKE 'ielts_session_%'
  `);
  console.log(`Total active sessions in landing_settings: ${sessions.rows.length}`);
  console.log('Active sessions:', sessions.rows);

  // 4. Check global ielts records in landing_settings or files
  const ieltsSetting = await client.query(`SELECT id, length(data::text) as bytes FROM landing_settings WHERE id = 'ielts_mock_tests'`);
  console.log('ielts_mock_tests setting:', ieltsSetting.rows);

  await client.end();
}

run().catch(console.error);


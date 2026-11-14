const { Client } = require('pg');
const fs = require('fs');

const envFile = fs.existsSync('/etc/bubt-tafe/production.env') ? '/etc/bubt-tafe/production.env' : '.env.local';
const envContent = fs.readFileSync(envFile, 'utf-8');
const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);

const client = new Client({ connectionString: match[1] });

async function run() {
  await client.connect();
  const r = await client.query("SELECT data FROM landing_settings WHERE id = 'ielts_session_BUBT-26-3M797A'");
  const d = r.rows[0].data;
  console.log('Session Keys:', Object.keys(d));
  console.log('Listening answers count:', Object.keys(d.listeningAnswers || {}).length);
  console.log('Reading answers count:', Object.keys(d.readingAnswers || {}).length);
  console.log('Answers count:', Object.keys(d.answers || {}).length);
  console.log('Task1 text sample:', (d.task1Text || d.task1Response || '').slice(0, 100));
  console.log('Task2 text sample:', (d.task2Text || d.task2Response || '').slice(0, 100));
  console.log('Scores:', d.scores);
  console.log('Speaking recordings keys:', Object.keys(d.speakingRecordings || {}));
  await client.end();
}

run().catch(console.error);


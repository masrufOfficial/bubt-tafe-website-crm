const { Client } = require('pg');
const fs = require('fs');

const envFile = fs.existsSync('/etc/bubt-tafe/production.env') ? '/etc/bubt-tafe/production.env' : '.env.local';
const envContent = fs.readFileSync(envFile, 'utf-8');
const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);

const client = new Client({ connectionString: match[1] });

async function run() {
  await client.connect();
  const res = await client.query("SELECT id, data->'scores'->'speaking'->'recordings' as recs FROM ielts_attempts WHERE id = 'ATT-2026-421'");
  const recs = res.rows[0]?.recs;
  console.log('Keys in recordings:', Object.keys(recs || {}));
  for (const k of Object.keys(recs || {})) {
    const val = recs[k];
    console.log(k, typeof val, val ? val.slice(0, 60) + '... (len: ' + val.length + ')' : null);
  }
  await client.end();
}

run().catch(console.error);


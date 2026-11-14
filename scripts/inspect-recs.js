const { Client } = require('pg');
const fs = require('fs');

const envFile = fs.existsSync('/etc/bubt-tafe/production.env') ? '/etc/bubt-tafe/production.env' : '.env.local';
const envContent = fs.readFileSync(envFile, 'utf-8');
const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);

const client = new Client({ connectionString: match[1] });

async function run() {
  await client.connect();
  const res = await client.query("SELECT id, candidate_id, test_title, (data->'scores'->'speaking'->'recordings' IS NOT NULL) as has_recs, length((data->'scores'->'speaking'->'recordings')::text) as rec_len FROM ielts_attempts ORDER BY length(data::text) DESC LIMIT 5");
  console.log('Top attempts recording sizes:', res.rows);
  await client.end();
}

run().catch(console.error);


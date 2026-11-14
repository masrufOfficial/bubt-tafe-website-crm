const { Client } = require('pg');
const fs = require('fs');

const envFile = fs.existsSync('/etc/bubt-tafe/production.env') ? '/etc/bubt-tafe/production.env' : '.env.local';
const envContent = fs.readFileSync(envFile, 'utf-8');
const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);

const client = new Client({ connectionString: match[1] });

async function run() {
  await client.connect();

  const res = await client.query(`
    SELECT id, candidate_id, test_title, status, overall_band_score,
           (data->'scores'->'speaking'->>'bandScore')::numeric as sp_band,
           data->'scores'->'speaking'->>'fcScore' as fc,
           data->'scores'->'speaking'->>'lrScore' as lr,
           data->'scores'->'speaking'->>'graScore' as gra,
           data->'scores'->'speaking'->>'prScore' as pr
    FROM ielts_attempts
    WHERE (data->'scores'->'speaking'->>'bandScore')::numeric > 0
  `);
  console.log(`Found ${res.rows.length} evaluated attempts with speaking band > 0:`);
  console.log(res.rows);

  await client.end();
}

run().catch(console.error);


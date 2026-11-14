const { Client } = require('pg');
const fs = require('fs');

const envFile = fs.existsSync('/etc/bubt-tafe/production.env') ? '/etc/bubt-tafe/production.env' : '.env.local';
const envContent = fs.readFileSync(envFile, 'utf-8');
const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);

const client = new Client({ connectionString: match[1] });

async function run() {
  await client.connect();

  const cands = await client.query('SELECT count(*), sum(length(data::text)) as bytes FROM ielts_candidates');
  console.log('Candidates:', cands.rows[0]);

  const atts = await client.query('SELECT count(*), sum(length(data::text)) as bytes FROM ielts_attempts');
  console.log('Attempts:', atts.rows[0]);

  const topAtts = await client.query('SELECT id, candidate_id, length(data::text) as bytes FROM ielts_attempts ORDER BY length(data::text) DESC LIMIT 5');
  console.log('Top 5 biggest attempts:', topAtts.rows);

  const settings = await client.query('SELECT id, length(data::text) as bytes FROM landing_settings');
  console.log('Landing Settings:', settings.rows);

  await client.end();
}

run().catch(console.error);


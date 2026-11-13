const { Client } = require('pg');
const fs = require('fs');

const envFile = fs.existsSync('/etc/bubt-tafe/production.env') ? '/etc/bubt-tafe/production.env' : '.env.local';
const envContent = fs.readFileSync(envFile, 'utf-8');
const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);

if (!match) {
  console.error('DATABASE_URL not found in', envFile);
  process.exit(1);
}

const dbUrl = match[1];
const client = new Client({ connectionString: dbUrl });

const localJsonPath = fs.existsSync('/var/www/bubt-tafe/data/ielts-portal-db.json')
  ? '/var/www/bubt-tafe/data/ielts-portal-db.json'
  : './data/ielts-portal-db.json';

const localData = JSON.parse(fs.readFileSync(localJsonPath, 'utf-8'));

async function sync() {
  await client.connect();
  console.log('Connected to PostgreSQL. Local tests count:', localData.mockTests.length);

  const mock01 = localData.mockTests.find(t => t.id === 'bubt-tafe-official-mock-01');
  console.log('Mock 01 found in local JSON:', Boolean(mock01), mock01?.title);

  // Position BUBT TAFE OFFICIAL MOCK TEST 01 at index 0
  const otherMocks = localData.mockTests.filter(t => t.id !== 'bubt-tafe-official-mock-01');
  const orderedMocks = mock01 ? [mock01, ...otherMocks] : localData.mockTests;

  console.log('Total mock tests to persist in PG:', orderedMocks.length);

  const res = await client.query(
    `INSERT INTO public.landing_settings (id, data, updated_at)
     VALUES ('ielts_mock_tests', $1, NOW())
     ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
     RETURNING id`,
    [JSON.stringify(orderedMocks)]
  );

  console.log('PostgreSQL landing_settings sync completed:', res.rows[0]);
  await client.end();
  console.log('Done!');
}

sync().catch(err => {
  console.error('Fatal sync error:', err);
  process.exit(1);
});


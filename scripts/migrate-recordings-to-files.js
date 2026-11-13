const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const envFile = fs.existsSync('/etc/bubt-tafe/production.env')
  ? '/etc/bubt-tafe/production.env'
  : (fs.existsSync('.env.local') ? '.env.local' : (fs.existsSync('.env.production') ? '.env.production' : null));

const envContent = envFile ? fs.readFileSync(envFile, 'utf-8') : '';
const match = envContent.match(/DATABASE_URL="?([^"\n]+)"?/);
const dbUrl = match ? match[1] : null;

const recordingsDir = fs.existsSync('/var/www/bubt-tafe/public/audio')
  ? '/var/www/bubt-tafe/public/audio/recordings'
  : path.join(__dirname, '..', 'public', 'audio', 'recordings');

if (!fs.existsSync(recordingsDir)) {
  fs.mkdirSync(recordingsDir, { recursive: true });
}

function saveBase64ToFile(attemptId, partKey, dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
    return dataUrl;
  }

  try {
    const [header, base64Data] = dataUrl.split(',');
    if (!base64Data) return dataUrl;

    let ext = '.webm';
    if (header.includes('audio/mp3') || header.includes('audio/mpeg')) ext = '.mp3';
    else if (header.includes('audio/wav')) ext = '.wav';
    else if (header.includes('audio/ogg')) ext = '.ogg';
    else if (header.includes('audio/m4a') || header.includes('audio/mp4')) ext = '.m4a';

    const safePart = partKey.replace(/[^a-zA-Z0-9_-]/g, '');
    const filename = `${attemptId}-${safePart}${ext}`;
    const filePath = path.join(recordingsDir, filename);

    const buffer = Buffer.from(base64Data, 'base64');
    fs.writeFileSync(filePath, buffer);
    console.log(`  Saved ${filename} (${buffer.length} bytes)`);

    return `/audio/recordings/${filename}`;
  } catch (err) {
    console.warn(`  Failed to extract audio for ${attemptId} ${partKey}:`, err);
    return dataUrl;
  }
}

async function migrate() {
  if (dbUrl) {
    const client = new Client({ connectionString: dbUrl });
    await client.connect();
    console.log('Connected to PostgreSQL. Inspecting ielts_attempts...');

    const { rows } = await client.query('SELECT id, data FROM ielts_attempts');
    console.log(`Found ${rows.length} total attempts in database.`);

    let migratedCount = 0;
    let totalBytesSaved = 0;

    for (const row of rows) {
      const attempt = row.data;
      const oldStr = JSON.stringify(attempt);
      const oldBytes = oldStr.length;

      let hasChanges = false;
      const recs = attempt?.scores?.speaking?.recordings;

      if (recs && typeof recs === 'object') {
        for (const [k, v] of Object.entries(recs)) {
          if (typeof v === 'string' && v.startsWith('data:')) {
            console.log(`Migrating ${row.id} - ${k} (size: ${(v.length / 1024 / 1024).toFixed(2)} MB)...`);
            const fileUrl = saveBase64ToFile(row.id, k, v);
            recs[k] = fileUrl;
            hasChanges = true;
          }
        }
      }

      if (hasChanges) {
        const newStr = JSON.stringify(attempt);
        const newBytes = newStr.length;
        totalBytesSaved += (oldBytes - newBytes);

        await client.query('UPDATE ielts_attempts SET data = $1 WHERE id = $2', [newStr, row.id]);
        console.log(`  ✓ Updated ${row.id} in PG (shrunk from ${(oldBytes/1024).toFixed(1)} KB to ${(newBytes/1024).toFixed(1)} KB)`);
        migratedCount++;
      }
    }

    console.log('================================================================');
    console.log(`MIGRATION FINISHED: ${migratedCount} attempts updated.`);
    console.log(`Total database payload reduction: ${(totalBytesSaved / 1024 / 1024).toFixed(2)} MB!`);
    console.log('================================================================');
    await client.end();
  } else {
    console.log('No DATABASE_URL configured locally. Skipping PostgreSQL step.');
  }

  // Also clean data/ielts-portal-db.json if present
  const dbJsonPath = fs.existsSync('/var/www/bubt-tafe/data/ielts-portal-db.json')
    ? '/var/www/bubt-tafe/data/ielts-portal-db.json'
    : path.join(__dirname, '..', 'data', 'ielts-portal-db.json');

  if (fs.existsSync(dbJsonPath)) {
    try {
      const localStore = JSON.parse(fs.readFileSync(dbJsonPath, 'utf-8'));
      let localChanges = false;
      if (Array.isArray(localStore.attempts)) {
        for (const att of localStore.attempts) {
          const recs = att?.scores?.speaking?.recordings;
          if (recs && typeof recs === 'object') {
            for (const [k, v] of Object.entries(recs)) {
              if (typeof v === 'string' && v.startsWith('data:')) {
                recs[k] = saveBase64ToFile(att.id, k, v);
                localChanges = true;
              }
            }
          }
        }
      }
      if (localChanges) {
        fs.writeFileSync(dbJsonPath, JSON.stringify(localStore, null, 2), 'utf-8');
        console.log('Cleaned local ielts-portal-db.json successfully.');
      }
    } catch (e) {
      console.warn('Could not clean db.json:', e);
    }
  }
}

migrate().catch(err => {
  console.error('Fatal migration error:', err);
  process.exit(1);
});

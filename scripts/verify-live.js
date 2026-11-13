const https = require('https');

https.get('https://bubttafe.duckdns.org/api/db?table=ielts', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log('Total mock tests:', json.mockTests?.length);
      const m1 = json.mockTests?.find(t => t.id === 'bubt-tafe-official-mock-01');
      if (m1) {
        console.log('>>> [SUCCESS] BUBT TAFE OFFICIAL MOCK TEST 01 found on live server!');
        console.log('    ID:', m1.id);
        console.log('    Title:', m1.title);
        console.log('    isLocked:', m1.isLocked);
        console.log('    tier:', m1.tier);
        console.log('    Listening questions:', m1.listeningQuestions?.length);
        console.log('    Reading passages:', m1.readingPassages?.length);
        console.log('    Writing tasks:', Object.keys(m1.writingTasks || {}));
        console.log('    Speaking sections:', Object.keys(m1.speakingSections || {}));
      } else {
        console.log('>>> [FAIL] Mock 01 not found. Available IDs:', json.mockTests?.map(t => t.id).slice(0, 5));
      }
    } catch (e) {
      console.error('Error parsing response:', e);
    }
  });
}).on('error', err => {
  console.error('HTTP Error:', err);
});


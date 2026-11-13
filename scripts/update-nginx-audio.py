with open('/etc/nginx/sites-available/bubt-tafe', 'r') as f:
    content = f.read()

audio_block = """    location /audio/ {
        alias /var/www/bubt-tafe/public/audio/;
        expires 30d;
        add_header Cache-Control "public, max-age=2592000";
        access_log off;
    }

"""

if 'location /audio/' not in content:
    content = content.replace('    location /_next/static/ {', audio_block + '    location /_next/static/ {')
    with open('/etc/nginx/sites-available/bubt-tafe', 'w') as f:
        f.write(content)
    print('Updated nginx config with /audio/ location block')
else:
    print('Already configured')


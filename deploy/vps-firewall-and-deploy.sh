#!/usr/bin/env bash
# ==============================================================================
# BUBT TAFE Website, CRM & IELTS Mock Test Portal — VPS Hardening & Deploy Script
# Target OS: Ubuntu 22.04 / 24.04 LTS or Debian 12
# Usage: sudo bash deploy/vps-firewall-and-deploy.sh your-domain.com
# ==============================================================================

set -euo pipefail

DOMAIN="${1:-tafe.bubt.edu.bd}"
APP_PORT=3000

echo "=== [1/6] Updating system packages & installing security tools ==="
apt-get update -y
apt-get install -y ufw fail2ban nginx curl git postgresql postgresql-contrib

echo "=== [2/6] Configuring UFW Firewall (Ports 22, 80, 443 Only) ==="
ufw default deny incoming
ufw default allow outgoing
# Rate-limit SSH (Port 22) to block brute-force attacks
ufw limit 22/tcp
# Allow HTTP & HTTPS traffic through Nginx
ufw allow 80/tcp
ufw allow 443/tcp
# Explicitly block external direct access to PostgreSQL (5432) and Node.js (3000)
ufw deny 5432/tcp
ufw deny 3000/tcp
ufw --force enable
ufw status verbose

echo "=== [3/6] Enabling Fail2Ban Intrusion Prevention ==="
cat >/etc/fail2ban/jail.local <<'EOF'
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[sshd]
enabled = true
port = ssh
logpath = %(sshd_log)s
backend = %(sshd_backend)s
EOF
systemctl enable fail2ban
systemctl restart fail2ban

echo "=== [4/6] Configuring Nginx Reverse Proxy with Rate Limiting & WAF Headers ==="
cat >/etc/nginx/sites-available/bubt-tafe <<EOF
limit_req_zone \$binary_remote_addr zone=bubt_api_limit:10m rate=15r/s;

server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN};

    server_tokens off;
    client_max_body_size 12M;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Block hidden files (.env, .git, etc.)
    location ~ /\. {
        deny all;
        access_log off;
        log_not_found off;
    }

    # Rate-limited API endpoints
    location /api/ {
        limit_req zone=bubt_api_limit burst=30 nodelay;
        proxy_pass http://127.0.0.1:${APP_PORT};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # Main Application & IELTS Portal
    location / {
        proxy_pass http://127.0.0.1:${APP_PORT};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

ln -sf /etc/nginx/sites-available/bubt-tafe /etc/nginx/sites-enabled/bubt-tafe
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl restart nginx

echo "=== [5/6] Building Production Bundle ==="
npm install --legacy-peer-deps --ignore-scripts
npm run build

echo "=== [6/6] Starting Application with PM2 ==="
if ! command -v pm2 >/dev/null 2>&1; then
    npm install -g pm2
fi
pm2 startOrReload ecosystem.config.cjs
pm2 save

echo "=================================================================="
echo "BUBT TAFE Website + IELTS Mock Test Portal is live and hardened!"
echo "Main Website:       http://${DOMAIN}/"
echo "Main Admin Panel:   http://${DOMAIN}/admin"
echo "IELTS Mock Portal:  http://${DOMAIN}/ielts-portal"
echo "IELTS Admin Panel:  http://${DOMAIN}/ielts-portal/admin"
echo "To enable HTTPS SSL: sudo apt install certbot python3-certbot-nginx && sudo certbot --nginx -d ${DOMAIN}"
echo "=================================================================="


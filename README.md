<div align="center">

<img src="public/bubt-tafe-logo.png" alt="BUBT TAFE Official Logo" width="110" />

# BUBT TAFE — Official Training Center Website, Enterprise CRM & CD-IELTS Mock Test Portal

**Bangladesh University of Business and Technology (BUBT) — Technical & Further Education (TAFE) Training Center**  
*Plot # 77-78, Road No. 7, Rupnagar R/A, Mirpur-2, Dhaka-1216, Bangladesh*

[![Next.js 14](https://img.shields.io/badge/Next.js-14.2_(App_Router)-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16_(Direct_Pool)-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![WAF Protected](https://img.shields.io/badge/Security-WAF_%2B_UFW_%2B_Fail2Ban-10B981?style=for-the-badge&logo=shield&logoColor=white)](#security-waf--vps-hardening)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

[**Official Website**](#1-public-website--student-application-portal-) • [**CD-IELTS Mock Test Portal**](#2-computer-delivered-ielts-mock-test-portal-ielts-portal) • [**Certificate Verification**](#3-certificate-verification-portal-verify) • [**Enterprise CRM**](#4-bubt-tafe-enterprise-crm--admin-suite-admin) • [**VPS Deployment**](#vps-production-deployment--firewall-setup)

</div>

---

## Overview

The **BUBT TAFE Digital Ecosystem** is a production-hardened, full-stack educational management platform, student admission portal, credential verification registry, and computer-delivered IELTS mock testing system built for the **Technical & Further Education (TAFE) Training Center** at **Bangladesh University of Business and Technology (BUBT)**.

This repository houses **two separated web applications and two separated administration suites** under a unified Next.js 14 deployment powered by a direct **PostgreSQL (`pg`)** database connection:

1. **BUBT TAFE Main Institutional Website & Enterprise CRM** (`/`, `/apply`, `/verify`, `/admin`, `/intern`)
2. **IELTS Academy BUBT — Official Computer-Delivered Mock Test Portal** (`/ielts-portal`, `/ielts-portal/tests`, `/ielts-portal/mobile-mic`, `/ielts-portal/admin`)

---

## Interface Previews & Screenshots

<div align="center">

### 1. Institutional Hero & Brand Experience (`Plus Jakarta Sans` + `Inter`)
<img src="docs/screenshots/hero-section.png" alt="BUBT TAFE Hero Section" width="85%" />

<br /><br />

### 2. Featured Industry & Vocational Training Programs + Interactive Navigation Dock
<img src="docs/screenshots/training-programs.jpg" alt="BUBT TAFE Featured Training Programs" width="92%" />

<br /><br />

### 3. Official Certificate Verification Registry (`/verify`)
<img src="docs/screenshots/certificate-verification.jpg" alt="BUBT TAFE Certificate Verification Portal" width="92%" />

<br /><br />

### 4. Institutional Footer & Campus Helpline
<img src="docs/screenshots/institutional-footer.png" alt="BUBT TAFE Institutional Footer" width="92%" />

</div>

---

## Dual-Platform Architecture (Separated Portals & Admin Suites)

| Portal / Suite | Route Path | Target Audience | Key Capabilities |
| :--- | :--- | :--- | :--- |
| **BUBT TAFE Main Website** | `/` | Prospective Students & Public | Bilingual (`EN` primary / `বাং`), hover-reveal icon navigation dock, course & batch showcase, British Council IELTS partnership section, CD-IELTS showcase, AI Counselor widget |
| **Online Admission Form** | `/apply` | Course Applicants | Multi-step enrollment wizard, automatic **50% Govt. & BUBT Waiver** calculation, bKash/Nagad/Cash verification, instant PDF Admission Slip download |
| **Certificate Verification** | `/verify` | Employers, Embassies & Graduates | Tamper-proof certificate authenticity lookup, QR code deep-linking (`/verify?id=...`), printable verification slip |
| **BUBT TAFE Admin CRM** | `/admin` | TAFE Center Director & Admins | 11-module Enterprise CRM: Student Pipeline, Payments, Batches, Attendance, Certificate Registry & Bulk CSV Import, Notices, CMS, Analytics |
| **Staff / Intern Portal** | `/intern` | TAFE Operations & Front-Desk | Role-restricted daily attendance, applicant verification, and student registration assistance |
| **CD-IELTS Mock Test Portal** | `/ielts-portal` | IELTS Candidates | Dedicated landing page, official CD-IELTS format guide, British Council exam standards, direct test launcher |
| **CD-IELTS Exam Engine** | `/ielts-portal/tests` | Registered Test Takers | Full Computer-Delivered **Listening, Reading, Writing & Speaking** simulator, real-time countdown timer, split-screen passages, text highlighter, auto-band scoring |
| **Wireless Mobile Mic Sync** | `/ielts-portal/mobile-mic` | Speaking Test Candidates | Scan QR code on desktop to pair smartphone as a wireless microphone for IELTS Speaking Parts 1, 2 & 3 |
| **IELTS Portal Admin Panel** | `/ielts-portal/admin` | IELTS Examiners & Test Admins | Completely separated admin dashboard for managing mock test sets, passages, audio prompts, speaking evaluations, and candidate score reports |

---

## Core Functional Modules

### 1. Public Website & Student Application Portal (`/`)
- **English-First Bilingual Experience (`EN` / `বাং`)**: Defaults to English (`EN`) with instant one-click switching to Bengali (`বাংলা`) across navigation, course cards, notices, and forms.
- **Hover-Reveal Icon Navigation Dock**: Clean, distraction-free icon dock in the top navbar that smoothly expands pill labels on hover.
- **Dynamic Course & Batch Catalog**: Displays course codes, Saturday/Friday lab schedules, total training hours, seat availability progress bars, and automated **50% Government & BUBT Subsidy** pricing.
- **Instant PDF Admission Slip (`/apply`)**: Generates an official downloadable PDF receipt with Student Application ID, course details, and payment status immediately upon submission.

### 2. Computer-Delivered IELTS Mock Test Portal (`/ielts-portal`)
- **Authentic Exam Interface (`/ielts-portal/tests`)**: Mirrors the official British Council Computer-Delivered IELTS interface with question palette navigation, flag-for-review, split-screen reading passages, and word-count tracking for Writing Task 1 & Task 2.
- **Smartphone Wireless Microphone (`/ielts-portal/mobile-mic`)**: Candidates taking the Speaking test on a desktop PC without a headset can scan a generated QR code to record high-clarity audio directly from their phone (`POST /api/speaking-sync`).
- **Separated IELTS Admin Dashboard (`/ielts-portal/admin`)**: Independent authentication and management console exclusively for IELTS mock test sets, question banks, and candidate band scores.

### 3. Certificate Verification Portal (`/verify`)
- **Official Credential Registry**: Validates certificates issued by BUBT TAFE using unique serial numbers (e.g., `TAFE-BUBT-CERT-2026-0001`).
- **QR Code Deep-Linking**: Every physical and digital certificate generated by the CRM embeds a verification URL (`/verify?id=...`) that auto-runs verification upon scan.
- **Production-Clean Registry**: Free of sample/demo placeholders—queries only official records stored in PostgreSQL.

### 4. BUBT TAFE Enterprise CRM & Admin Suite (`/admin`)
- **Executive KPI & Revenue Analytics**: Live enrollment metrics, collected revenue vs. pending dues, and course-wise seat utilization.
- **Student Lifecycle & Payment Ledger**: Approve/reject applications, verify bKash/Nagad transaction IDs, record partial or full payments, and generate printable financial statements.
- **Certificate Generator & Bulk CSV Upload**: Issue individual certificates, bulk-import graduate spreadsheets, and export print-ready vector PDF certificates with embedded QR codes.
- **Staff & Intern Access Control**: Create staff accounts (`intern` / `admin`), assign task checklists, and monitor activity logs.

---

## Security, WAF & VPS Hardening

This project is engineered for direct deployment on an Ubuntu/Debian VPS:

- **Application-Layer WAF (`src/middleware.ts`)**:
  - **Sliding-Window IP Rate Limiter**: Caps API traffic (`60 req/min` per IP) and general page requests (`180 req/min` per IP) with `429 Too Many Requests` and `Retry-After` headers.
  - **Attack Payload Inspection**: Automatically blocks SQL Injection (`UNION SELECT`, `DROP TABLE`), XSS (`<script>`, `javascript:`), directory traversal (`../`, `/etc/passwd`), and vulnerability scanners (`sqlmap`, `nikto`, `acunetix`, `.env`, `.git`, `wp-admin`) with `403 Forbidden`.
  - **Parameterized SQL Queries (`src/app/api/db/route.ts`)**: Strict table whitelisting (`ALLOWED_TABLES`), column identifier sanitization, and `$1, $2...` parameterized PostgreSQL queries via `pg.Pool`.
- **HTTP Security Headers (`next.config.js`)**:
  - `X-Powered-By` disabled, `Strict-Transport-Security` (HSTS), `Content-Security-Policy` (CSP), `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy`.
- **Technical SEO (`src/app/layout.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`)**:
  - Dynamic `/sitemap.xml` and `/robots.txt` (blocking crawlers from `/admin`, `/intern`, `/login`, `/ielts-portal/admin`, and `/api/`).
  - OpenGraph, Twitter Cards, and Schema.org `EducationalOrganization` JSON-LD structured data.

---

## Local Development Setup

### Prerequisites
- **Node.js** `v18.18+` or `v20 LTS`
- **PostgreSQL** `v14+` or `v16` (running locally or on a remote server)

### 1. Clone the Repository & Install Dependencies
```bash
git clone https://github.com/masrufOfficial/bubt-tafe-website-crm.git
cd bubt-tafe-website-crm
npm install
```

### 2. Configure PostgreSQL Database
Create the database and load the schema:
```bash
psql -U postgres -c "CREATE DATABASE bubt_tafe;"
psql -U postgres -d bubt_tafe -f postgresql_schema.sql
```

Copy `.env.example` to `.env.local` and configure your PostgreSQL connection string:
```bash
cp .env.example .env.local
```

```env
# .env.local
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/bubt_tafe"
POSTGRES_SSL="false"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### 3. Start the Development Server
```bash
npm run dev
```
- **Main Website**: `http://localhost:3000`
- **Certificate Verification**: `http://localhost:3000/verify`
- **CD-IELTS Mock Test Portal**: `http://localhost:3000/ielts-portal`
- **BUBT TAFE Admin CRM**: `http://localhost:3000/admin`
- **CD-IELTS Admin Panel**: `http://localhost:3000/ielts-portal/admin`

---

## VPS Production Deployment & Firewall Setup

An automated Ubuntu/Debian VPS provisioning and hardening script is included in [`deploy/vps-firewall-and-deploy.sh`](deploy/vps-firewall-and-deploy.sh). It configures:
1. **UFW Host Firewall**: Blocks all incoming ports except `22/tcp` (SSH rate-limited), `80/tcp` (HTTP), and `443/tcp` (HTTPS), keeping PostgreSQL (`5432`) and Next.js (`3000`) bound strictly to `127.0.0.1`.
2. **Fail2Ban Intrusion Prevention**: Automatically bans IPs attempting SSH brute-force or Nginx HTTP floods.
3. **PostgreSQL 16**: Automated database creation and schema initialization from `postgresql_schema.sql`.
4. **PM2 Cluster Mode (`ecosystem.config.cjs`)**: Runs Next.js across CPU cores with auto-restart and memory limits.
5. **Nginx Reverse Proxy**: Rate-limiting zones, gzip compression, static asset caching, and Certbot SSL readiness.

```bash
chmod +x deploy/vps-firewall-and-deploy.sh
sudo ./deploy/vps-firewall-and-deploy.sh
```

---

## Project Directory Structure

```text
bubt-tafe-website-crm/
├── deploy/
│   └── vps-firewall-and-deploy.sh   # Automated UFW, Fail2Ban, Nginx, PostgreSQL & PM2 VPS installer
├── docs/
│   └── screenshots/                 # UI screenshots for GitHub documentation
├── public/                          # Institutional logos, course banners & static assets
├── src/
│   ├── app/
│   │   ├── admin/                   # BUBT TAFE Enterprise CRM Dashboard (/admin)
│   │   ├── api/
│   │   │   ├── db/                  # Parameterized PostgreSQL CRUD API (/api/db)
│   │   │   └── speaking-sync/       # Wireless Mobile Mic Sync API (/api/speaking-sync)
│   │   ├── apply/                   # Multi-step Student Admission Wizard (/apply)
│   │   ├── developer/               # System Architecture & Developer Profile (/developer)
│   │   ├── ielts-portal/            # Separated CD-IELTS Mock Test Portal & IELTS Admin
│   │   │   ├── admin/               # IELTS Portal Admin Panel (/ielts-portal/admin)
│   │   │   ├── mobile-mic/          # Smartphone Wireless Microphone (/ielts-portal/mobile-mic)
│   │   │   ├── tests/               # Full CD-IELTS Test Simulator (/ielts-portal/tests)
│   │   │   └── page.tsx             # IELTS Academy BUBT Landing Page (/ielts-portal)
│   │   ├── intern/                  # Staff & Intern Operations Portal (/intern)
│   │   ├── login/                   # Staff & Admin Authentication (/login)
│   │   ├── verify/                  # Official Certificate Verification Portal (/verify)
│   │   ├── layout.tsx               # Root Layout, SEO Metadata, JSON-LD & Typography
│   │   ├── page.tsx                 # Main BUBT TAFE Institutional Website (/)
│   │   ├── robots.ts                # Dynamic robots.txt generator
│   │   └── sitemap.ts               # Dynamic sitemap.xml generator
│   ├── components/                  # Shared UI components (AI Counselor, Loaders)
│   ├── ielts-portal/                # Isolated CD-IELTS components, exam engine & types
│   ├── lib/
│   │   ├── db.ts                    # Direct PostgreSQL connection pool (pg)
│   │   ├── pdfGenerator.ts          # Vector PDF Admission Slip, Certificate & Report generator
│   │   └── store.ts                 # Zustand state store & bilingual dictionary (EN / BN)
│   └── middleware.ts                # Application-layer WAF & sliding-window IP rate limiter
├── ecosystem.config.cjs             # PM2 production cluster configuration
├── next.config.js                   # Next.js configuration & security headers
├── postgresql_schema.sql            # Full PostgreSQL database schema & indexes
└── package.json
```

---

## Credits & Institutional Attribution

- **Institution**: Bangladesh University of Business and Technology (BUBT) — Technical & Further Education (TAFE)
- **System Architecture & Full-Stack Engineering**: **Masruf Rahman**
- **License**: Distributed under the [MIT License](LICENSE).

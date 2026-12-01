# MyArk (माइआर्क) — India's K-12 Opportunity Discovery Platform

> **Democratizing Opportunity Discovery for 250M Indian School Students (Grades 1–12)**  
> 100% Free for Students & Parents • Zero-Cost Bootstrap Architecture

---

## 🌟 Why This Exists

In India, high-value opportunities—such as official Olympiads (HBCSE, SOF), Government Scholarships (PM YASASVI, INSPIRE, Vidyasaarathi), National Debates (Parliamentary Debates, HMUN), Science Fairs (Regeneron ISEF via IRIS), Cultural Competitions (Kala Utsav, Dance World Cup), and Fully Funded Foreign Exchanges (Sakura Science Japan, KL-YES USA)—are scattered across fragmented WhatsApp groups, 20-page obscure government circular PDFs, and elite school networks.

**MyArk** solves this information asymmetry by unifying every competition, audition, and scholarship into a clean, mobile-first discovery platform with **grade-level filtering, eligibility wizards, calendar exports, and automated WhatsApp deadline alerts**.

---

## 🚀 Live Catalog Coverage

MyArk includes detailed, verified metadata and multi-stage roadmaps for all premier Indian and international opportunities:

| Discipline | Featured Opportunities & Official Pipelines |
| :--- | :--- |
| **Scholarships** | PM YASASVI (Pre-Matric & Top Class School), Vidyasaarathi Corporate CSR Grants, DST INSPIRE (SHE & MANAK), Reliance Foundation Undergraduate & Junior Scholarships |
| **Mathematics Olympiads** | HBCSE Pipeline: **IOQM (PRMO) ➔ RMO ➔ INMO ➔ IMOTC ➔ IMO Team India** |
| **Science Olympiads** | HBCSE / IAPT: **NSEJS ➔ INJSO ➔ IJSO**, **NSEP (Physics) ➔ INPhO ➔ IPhO**, **NSEC (Chemistry) ➔ INChO ➔ IChO**, **NSEB (Biology) ➔ INBO ➔ IBO**, **NSEA (Astronomy) ➔ INAO ➔ IOAA** |
| **School Foundation Olympiads** | **SOF Suite:** NSO, IMO, IEO, IGKO, ICSO, ISSO, IHO, ICO<br>**CREST Suite:** CMO, CSO, CEO, CCO, CRO, CIDO, IGWO, CMMO, Spell Bee<br>**SilverZone Suite:** IOM, IOS, IOEL, IIO, SKGKO, ISSO, IRAO, AI Olympiad, STEM Innovation, Little Star |
| **Tech & Science Fairs** | Breakthrough Junior Challenge ($400k), IRIS National Fair (India affiliate to Regeneron ISEF), Regeneron ISEF (USA), ATL Marathon (NITI Aayog), Genius Olympiad, Conrad Challenge (NASA Houston) |
| **Debate, MUN & Speaking** | Harvard US-India MUN (HMUN), National Youth Parliament (Central Hall of Parliament), Viksit Bharat Youth Parliament (MYBharat), World Schools Debating Championships (WSDC Team India), World Scholar’s Cup (WSC Yale), Indian Debating League (IDL IIT Delhi), Oxford & Cambridge Schools Debating, Yale MUN |
| **Film & Auditions** | All American High School Film Festival (AAHSFF Times Square), NFFTY, International Children's Film Festival (The Golden Elephant / CFSI), CIET-NCERT e-Content Award, School Cinema International Film Fest (SCIFF), NSD Bal Sangam, National TV Reality Auditions (DID Li'l Masters, Super Dancer, Indian Idol Jr, Sa Re Ga Ma Pa Li'l Champs) |
| **Dance & Performing Arts** | Kala Utsav (Ministry of Education), CCRT Cultural Talent Search Scholarship (Ministry of Culture), World of Dance (WOD) Junior India, Dance World Cup (DWC) India, Hip Hop International (HHI) India, Jhankriti (Art of Living), National Youth Festival (MYAS), ABSS Global Cultural Olympiad (UNESCO CID) |
| **Music & Theatre** | Trinity College London Graded Exams (Piano, Guitar, Vocals, Drama), ABRSM Music Assessments, International Youth Music Competitions (IYMC Carnegie Hall), National Children's Theatre Festival (Sangeet Natak Akademi) |
| **Art, Design & Writing** | Doodle for Google India (Homepage + ₹5L scholarship), Toyota Dream Car Contest (Tokyo trip), The Queen’s Commonwealth Essay Competition (Buckingham Palace), John Locke Global Essay Prize (Oxford/Princeton), New York Times Student Contests, Tata Building India Essay (Rashtrapati Bhavan), Pariksha Pe Charcha (PPC with PM Modi), Shankar's International Children's Contest |
| **Govt Foreign Exchanges** | Sakura Science High School Program (Japan JST/DST - Fully funded), Kennedy-Lugar YES Program (USA - 1 full academic year), JENESYS Programme (Japan MOFA), Ek Bharat Shreshtha Bharat (EBSB), National Bal Shree Honour (Presidential Honour) |

---

## 🛠️ Architecture & ₹0 Budget Stack

You can run this platform in production for **under ₹500/year (₹40/month)**:

- **Frontend & App Engine:** React 19 + Vite 6 + Tailwind CSS v4 + Lucide Icons (Hosted on **Vercel** or **Cloudflare Pages** at **₹0**)
- **Data Engine:** Static JSON compilation with client-side indexing + browser `localStorage` persistence for community submissions & user bookmarks (Cost: **₹0**)
- **Database & Auth (Optional Backend):** Supabase (PostgreSQL) Free Tier with 500MB DB & 50,000 monthly active users (Cost: **₹0**)
- **Automated Crawlers:** Python scrapers scheduled on **GitHub Actions** (2,000 free runner minutes/month) (Cost: **₹0**)
- **Circular Parsing:** Google Gemini 1.5 Flash Free API (1,500 free requests/day) (Cost: **₹0**)
- **WhatsApp Channel Broadcasts:** WhatsApp Channels are 100% free with unlimited subscribers (Cost: **₹0**)
- **Domain Name:** `.in` domain from GoDaddy/Namecheap (~₹499/year)

---

## 💻 Quick Start (Local Development)

```bash
# 1. Install dependencies
npm install

# 2. Run dataset generator
python scripts/build_opportunities_data.py

# 3. Start local development server
npm run dev

# 4. Build for production (outputs to /dist)
npm run build
```

---

## 📱 Core Product Features

1. **Smart Persona Switcher:** One-click toggle between *All Opportunities*, *Parents (Grades 1–8)*, and *High Schoolers (Grades 9–12)*.
2. **Multi-Faceted Filter System:** Filter by Class (1–12), 9 Disciplines, Fee (Free Only vs Paid), Mode (Online vs In-person), and Organizer (Govt of India, Academic, Foundations, International).
3. **Interactive Roadmap & Pipeline:** Visualizes multi-stage competitions (e.g. Stage 1: IOQM ➔ Stage 2: RMO ➔ Stage 3: INMO ➔ Stage 4: IMOTC ➔ Team India).
4. **Smart Eligibility Wizard:** 30-second quiz for parents to input their child's grade, interests, and fee preference to view curated matches.
5. **1-Click Calendar Sync:** Generates `.ics` calendar invite files for exam/application deadlines.
6. **WhatsApp Share & Alert Engine:** Formatted WhatsApp sharing cards and zero-spam morning digest subscription flow.
7. **Crowdsourced Post-an-Opportunity Portal:** Allows school student councils, NGOs, and fest organizers to submit opportunities directly.
8. **Student Bookmark Drawer & PDF Checklist:** Save shortlisted competitions and print/download an organized deadline schedule.

---

## 📜 License
MIT License. Built for the students, parents, and educators of Bharat.

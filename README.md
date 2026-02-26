# Cynx Engage — AI Marketing Platform

A production-ready Next.js 14 + TypeScript marketing platform for ice sculpture businesses.

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Fonts**: Bricolage Grotesque (display) + Plus Jakarta Sans (body) + JetBrains Mono (code)
- **Icons**: Lucide React
- **AI**: Anthropic Claude API (`claude-sonnet-4-6`)

## Features
- 📅 **Marketing Calendar** — Monthly view with holiday auto-detection (30+ US holidays)
- ✦ **AI Campaign Generator** — 4-step workflow: Brief → AI Generate → Review & Edit → Publish
- 🎨 **AI Image Generation** — SVG ice sculpture illustrations + DALL-E prompts
- 📧 **Email Publisher** — Send to clients / Download HTML / Copy to clipboard
- 👥 **Client Manager** — CSV import, manual add, search, VIP/Active/Cold tagging
- 📊 **Analytics** — Open rates, click rates, campaign performance tracking
- 🗂 **Templates** — 6 pre-built campaign frameworks
- 🖥 **Dashboard** — Overview with upcoming holidays, recent campaigns, quick actions

## Setup

### 1. Install dependencies
\`\`\`bash
npm install
\`\`\`

### 2. Run development server
\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000)

### 3. Add your Anthropic API key
Paste your `sk-ant-...` key in the **API** field in the top navigation bar.

Get your API key at [console.anthropic.com](https://console.anthropic.com)

## Build for Production
\`\`\`bash
npm run build
npm start
\`\`\`

## CSV Import Format
Upload client files in this format:
\`\`\`
Name, Email, Phone, Company, Tag
Jane Smith, jane@example.com, +1 555 000 0000, Acme Corp, vip
\`\`\`
Tags: `vip` | `active` | `cold`

## Project Structure
\`\`\`
cynx-engage/
├── app/
│   ├── layout.tsx          # Root layout with Google Fonts
│   ├── page.tsx            # Main app shell (state management)
│   └── globals.css         # Design tokens + animations
├── components/
│   ├── TopNav.tsx          # Navigation + API key input
│   ├── Dashboard.tsx       # Overview page
│   ├── Calendar.tsx        # Monthly calendar with holiday detection
│   ├── CampaignModal.tsx   # AI generation workflow (4 steps)
│   ├── Campaigns.tsx       # Campaign list & management
│   ├── Clients.tsx         # Client manager with CSV import
│   ├── Analytics.tsx       # Performance metrics
│   ├── Templates.tsx       # Email template gallery
│   └── Toast.tsx           # Notification system
├── lib/
│   └── utils.ts            # Holidays, helpers, sample data
└── types/
    └── index.ts            # TypeScript interfaces
\`\`\`

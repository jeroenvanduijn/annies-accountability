# Annie's Accountability

A simple daily check-in app for building consistency. Built for CrossFit Leiden.

**No perfection. Just awareness.**

## Features

- **Daily Check-in**: Track calories, protein, steps, morning routine, training, and sleep
- **Reflection**: End each day with a gentle self-assessment
- **History & Streaks**: View your journey and celebrate consistency
- **Weekly Summaries**: See your patterns at a glance
- **Offline Support**: Works without internet (PWA)
- **iOS & Android**: Install as an app on your phone
- **Local-First**: All data stays on your device

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- IndexedDB (via idb)
- PWA with Service Worker

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Local Development

1. **Clone and install**
   ```bash
   git clone <your-repo-url>
   cd annies-accountability
   npm install
   ```

2. **Set up environment**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and set:
   ```env
   NEXT_PUBLIC_BOOKING_URL=https://calendly.com/your-booking-link
   NEXT_PUBLIC_CFL_URL=https://www.crossfitleiden.com
   ```

3. **Generate icons** (optional, SVG versions included)
   ```bash
   # Convert SVG icons to PNG using any tool:
   # - Online: cloudconvert.com, svgtopng.com
   # - CLI: inkscape, imagemagick
   # - Node: sharp library
   
   # Example with Inkscape:
   inkscape public/icon-192.svg -w 192 -h 192 -o public/icon-192.png
   inkscape public/icon-512.svg -w 512 -h 512 -o public/icon-512.png
   inkscape public/apple-touch-icon.svg -w 180 -h 180 -o public/apple-touch-icon.png
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open** http://localhost:3000

### Production Build

```bash
npm run build
```

The app exports as static files to the `out/` directory.

## Deployment to Vercel

### Option 1: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add NEXT_PUBLIC_BOOKING_URL
vercel env add NEXT_PUBLIC_CFL_URL
```

### Option 2: GitHub Integration

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Add environment variables in Project Settings:
   - `NEXT_PUBLIC_BOOKING_URL`: Your booking link (e.g., Calendly)
   - `NEXT_PUBLIC_CFL_URL`: CrossFit Leiden website (optional)
5. Deploy

### Option 3: Manual Deploy

```bash
npm run build
# Upload the 'out' folder to any static hosting
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_BOOKING_URL` | Yes | URL for booking 1:1 sessions (e.g., Calendly link) |
| `NEXT_PUBLIC_CFL_URL` | No | CrossFit Leiden website (defaults to crossfitleiden.com) |

## iOS Notification Limitations

iOS Safari has limited support for web push notifications. The app handles this with:

1. **Detection**: Automatically detects iOS devices
2. **Fallback**: Offers calendar (.ics) reminder download instead
3. **Banner**: Shows in-app reminder if notifications unavailable

### How iOS Users Get Reminders

1. During onboarding, tap "Download calendar reminder"
2. This downloads an .ics file with a daily recurring event
3. Open the file to add it to Apple Calendar
4. The calendar will remind you at your chosen time

## PWA Installation

### iOS (Safari)

1. Open the app in Safari
2. Tap the Share button
3. Tap "Add to Home Screen"
4. Name it and tap "Add"

### Android (Chrome)

1. Open the app in Chrome
2. Tap the menu (three dots)
3. Tap "Install app" or "Add to Home Screen"
4. Confirm installation

### Desktop (Chrome/Edge)

1. Open the app
2. Click the install icon in the address bar
3. Or: Menu > Install Annie's Accountability

## Project Structure

```
annies-accountability/
├── public/
│   ├── manifest.json      # PWA manifest
│   ├── sw.js              # Service worker
│   ├── icon-*.svg         # App icons (SVG)
│   └── favicon.svg        # Favicon
├── src/
│   ├── app/
│   │   ├── layout.tsx     # Root layout with metadata
│   │   ├── page.tsx       # Home/Today page
│   │   ├── globals.css    # Global styles
│   │   ├── history/
│   │   │   └── page.tsx   # History/diary page
│   │   └── settings/
│   │       └── page.tsx   # Settings page
│   ├── components/
│   │   ├── Header.tsx     # Navigation header
│   │   ├── Onboarding.tsx # First-time setup
│   │   ├── CheckInForm.tsx# Daily check-in form
│   │   ├── HistoryList.tsx# Entry history & summaries
│   │   ├── BookingCTA.tsx # Booking call-to-action
│   │   └── SettingsForm.tsx# User settings
│   ├── lib/
│   │   ├── db.ts          # IndexedDB operations
│   │   ├── utils.ts       # Utilities (dates, export, etc.)
│   │   └── notifications.ts# Notification handling
│   └── types/
│       └── index.ts       # TypeScript types
├── scripts/
│   └── generate-icons.js  # Icon generation helper
├── tailwind.config.ts     # Tailwind with CFL colors
├── next.config.js         # Next.js config (static export)
├── .env.example           # Environment template
└── README.md              # This file
```

## Data Model

### Entry (daily check-in)

```typescript
{
  id: string;
  dateISO: string;        // "2024-01-15"
  createdAt: string;      // ISO timestamp
  updatedAt: string;      // ISO timestamp
  caloriesInRange: boolean | null;
  proteinHit: boolean | null;
  steps: number | null;
  morningRoutine: boolean | null;
  training: boolean | null;
  sleep: number | null;   // 1-5
  notes: string;
  didBest: boolean | null;
}
```

### Settings

```typescript
{
  name: string;
  reminderTime: string;   // "20:00"
  notificationsEnabled: boolean;
  onboardingComplete: boolean;
}
```

## Customization

### Colors (tailwind.config.ts)

```typescript
colors: {
  cfl: {
    red: '#E34234',      // Primary (Cinnabar Red)
    yellow: '#F4C430',   // Positive/Streaks (Jonquil Yellow)
    teal: '#2A9D8F',     // Secondary (Verdigris Teal)
    dark: '#1F2937',     // Text
    light: '#FAFAFA',    // Background
  }
}
```

### Questions

Edit `src/components/CheckInForm.tsx` to modify the daily questions.

### Branding

- Update `public/manifest.json` for app name/description
- Replace icons in `public/`
- Modify colors in `tailwind.config.ts`

## Privacy

- All data is stored locally on the user's device
- No data is sent to any server
- Users can export and delete their data anytime

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

Private. Built for CrossFit Leiden.

---

Made with care for the CrossFit Leiden community.

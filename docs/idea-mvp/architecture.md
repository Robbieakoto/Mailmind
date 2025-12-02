# Technical Architecture

## Stack
- **Frontend**: React 19 (via ES Modules)
- **Styling**: Tailwind CSS (Utility-first framework)
- **Icons**: Lucide React
- **Build System**: Browser-native ES Modules (no complex bundler configuration required for this MVP phase, though Vite is recommended for production).
- **PWA**: Service Workers for offline caching and native-like installability.

## File Structure

```text
/
├── index.html              # Entry point, PWA meta tags, Tailwind CDN
├── index.tsx               # React root & SW registration
├── App.tsx                 # Main layout and state container
├── sw.js                   # Service Worker (Caching strategies)
├── manifest.json           # PWA Manifest (Icons, names, colors)
├── types.ts                # TypeScript interfaces (Email, CalendarEvent)
├── components/
│   ├── BriefingCard.tsx    # Daily summary dashboard
│   ├── CalendarWidget.tsx  # Sidebar schedule view
│   └── EmailItem.tsx       # Smart email list item component
└── services/
    └── mockData.ts         # Static data mimicking API responses
```

## Data Flow
Currently, the application uses a **Client-Side State** architecture.

1.  **Initialization**: `App.tsx` loads initial data from `services/mockData.ts`.
2.  **State Management**: `useState` hooks in `App.tsx` manage the list of emails and calendar events.
3.  **Props Drilling**: Data is passed down to `BriefingCard`, `EmailItem`, and `CalendarWidget`.
4.  **Actions**: User interactions (e.g., clicking "Schedule") trigger handler functions in `App.tsx` which update the local state.

## Progressive Web App (PWA)
The app is fully PWA-compliant:
- **Manifest**: Defines `standalone` display mode and theme colors.
- **Service Worker**: Uses a `Stale-While-Revalidate` strategy for assets and a `Network First` strategy for the main document. This ensures the app shell loads instantly even on slow connections.

## Future Architectural Considerations
- **Backend**: A Node.js/Python backend will be needed to interface with LLMs (Gemini/OpenAI).
- **Database**: User preferences and processed email IDs will need persistent storage (PostgreSQL/Firebase).
- **Auth**: OAuth2 integration will be required for Gmail/Outlook access.
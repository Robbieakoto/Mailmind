# Integration Guide

This guide details how to transition from the current MVP (Mock Data) to a fully functional application connected to real services.

## 1. Replacing Mock Data
The interface relies on `types.ts` to define the shape of data. Any backend service must return JSON that maps to these interfaces.

**Interface to Map:**
```typescript
interface Email {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  receivedAt: Date;
  suggestedAction: ActionType; // 'SCHEDULE_MEETING' | 'PAYMENT' | etc.
  aiReasoning: string;
}
```

## 2. LLM Prompt Engineering Strategy
To generate the `aiReasoning` and `suggestedAction`, you will need a prompt chain for the LLM (e.g., Gemini 1.5 Flash for speed).

**Sample Prompt:**
> "Analyze the following email.
> 1. Determine if it requires specific action (Meeting, Payment, Review, Reply).
> 2. Extract the sender's intent in one short sentence.
> 3. If it's a meeting request, extract the proposed date/time.
> Return response as JSON matching this schema..."

## 3. Connecting Gmail API
1.  **OAuth**: Implement `react-google-login` or similar to get an Access Token.
2.  **Fetch**: Call `https://gmail.googleapis.com/gmail/v1/users/me/messages`.
3.  **Process**:
    - Fetch list of IDs.
    - Batch fetch details (Snippet, Sender, Date).
    - Send bodies to your LLM Backend for analysis.
    - Return enriched object to the React frontend.

## 4. Calendar Integration
The `CalendarWidget` expects an array of `CalendarEvent` objects.

1.  **Fetch**: Call `https://www.googleapis.com/calendar/v3/calendars/primary/events`.
2.  **Transform**: Map Google's `start.dateTime` and `summary` to our `CalendarEvent` interface.
3.  **Create**: When user clicks "Schedule", send a `POST` request to the Calendar API instead of just updating local React state.

## 5. Deployment
- **Frontend**: Vercel/Netlify (Zero config).
- **Backend (Required for API keys)**: Vercel Functions / AWS Lambda to hold the OpenAI/Gemini API keys and handle OAuth secrets. Do not expose keys in the client-side code.
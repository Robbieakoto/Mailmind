import { Email, EmailStatus, ActionType, UserProfile, CalendarEvent } from '../types';

// ==================================================================================
// 🔑 CONFIGURATION REQUIRED
// ==================================================================================
// Go to https://console.cloud.google.com/apis/credentials
// Create an OAuth 2.0 Client ID (Web Application)
// IMPORTANT: You must add your current browser URL (window.location.origin) 
// to the "Authorized JavaScript origins" list in the Google Console.
const CLIENT_ID: string = '19946950006-5rs5uc74bnte39mpcutbrc4jmn8oqt30.apps.googleusercontent.com'; 
// UPDATED SCOPE: Added calendar.events for write access
const SCOPES = 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/calendar.events';

let tokenClient: any;
let accessToken: string | null = null;

/**
 * Initialize the Google Identity Services Token Client
 */
export const initGoogleAuth = (callback: (token: string) => void) => {
  if (typeof window === 'undefined' || !(window as any).google) {
    return;
  }

  console.log("Initializing Auth with Origin:", window.location.origin);

  try {
    tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID.trim(),
      scope: SCOPES,
      callback: (tokenResponse: any) => {
        if (tokenResponse.access_token) {
          accessToken = tokenResponse.access_token;
          callback(accessToken);
        }
      },
    });
  } catch (err) {
    console.error("Failed to initialize Google Auth:", err);
  }
};

/**
 * Trigger the login popup
 */
export const loginToGoogle = () => {
  // 1. Check if the script loaded
  if (!(window as any).google) {
    throw new Error('Google Sign-In script is not loaded yet. Please check your internet connection or try refreshing.');
  }

  // 2. Check configuration
  if (!tokenClient) {
    throw new Error('Authentication service failed to initialize. Please refresh the page and try again.');
  }
  
  // 3. Request Token
  tokenClient.requestAccessToken();
};

/**
 * Fetch User Profile
 */
export const fetchUserProfile = async (): Promise<UserProfile> => {
  if (!accessToken) throw new Error('No access token');

  const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch user profile');
  }

  return await response.json();
};

/**
 * Fetch latest emails from Gmail API
 */
export const fetchGmailMessages = async (): Promise<Email[]> => {
  // Safety check for Demo Mode calls
  if (!accessToken) {
    console.warn("fetchGmailMessages called without access token. Are you in Demo Mode?");
    throw new Error('No access token available. Please sign in with Google.');
  }

  // 1. Get list of message IDs
  const listResponse = await fetch(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=15&q=in:inbox',
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  
  if (!listResponse.ok) {
     const error = await listResponse.json();
     throw new Error(error.error.message || 'Failed to fetch messages');
  }

  const listData = await listResponse.json();
  if (!listData.messages) return [];

  // 2. Fetch details for each message (in parallel)
  const emails = await Promise.all(
    listData.messages.map((msg: any) => fetchMessageDetails(msg.id))
  );

  return emails;
};

/**
 * Helper to fetch individual message details and parse headers
 */
const fetchMessageDetails = async (messageId: string): Promise<Email> => {
  if (!accessToken) throw new Error('No access token');

  const response = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  const data = await response.json();

  const headers = data.payload.headers;
  const subject = headers.find((h: any) => h.name === 'Subject')?.value || '(No Subject)';
  const from = headers.find((h: any) => h.name === 'From')?.value || 'Unknown';
  const snippet = data.snippet;

  // Extract Body
  let body = snippet; // Fallback
  try {
    body = getBody(data.payload);
  } catch (e) {
    console.warn('Failed to parse email body', e);
  }

  // Clean up "From" field (e.g., "John Doe <john@example.com>" -> "John Doe")
  const senderName = from.split('<')[0].trim().replace(/"/g, '');

  // Perform Analysis
  const analysis = analyzeEmailContent(subject, snippet, body);

  return {
    id: data.id,
    sender: senderName,
    subject: subject,
    preview: snippet,
    body: body,
    receivedAt: new Date(parseInt(data.internalDate)),
    status: EmailStatus.UNREAD,
    suggestedAction: analysis.action,
    aiReasoning: analysis.reasoning,
    suggestedTime: analysis.time
  };
};

/**
 * Recursive function to extract email body from Gmail payload
 */
const getBody = (payload: any): string => {
  // 1. If content is directly in body.data
  if (payload.body && payload.body.data) {
    return decodeBase64(payload.body.data);
  }

  // 2. If multipart, search parts
  if (payload.parts) {
    // PREFER HTML for rich display, fallback to plain text
    const htmlPart = payload.parts.find((p: any) => p.mimeType === 'text/html');
    const textPart = payload.parts.find((p: any) => p.mimeType === 'text/plain');
    
    if (htmlPart && htmlPart.body && htmlPart.body.data) {
      return decodeBase64(htmlPart.body.data);
    }
    
    if (textPart && textPart.body && textPart.body.data) {
      // Wrap plain text in simple styling to make it look decent in the iframe
      const text = decodeBase64(textPart.body.data);
      return `<div style="font-family: system-ui, -apple-system, sans-serif; font-size: 14px; line-height: 1.5; color: #334155; padding: 12px;">${text.replace(/\n/g, '<br>')}</div>`;
    }
    
    // Recursive search if parts are nested
    for (const part of payload.parts) {
      const result = getBody(part);
      if (result) return result;
    }
  }
  return '';
};

const decodeBase64 = (data: string): string => {
  try {
    // Gmail uses URL-safe base64
    const base64 = data.replace(/-/g, '+').replace(/_/g, '/');
    return decodeURIComponent(escape(window.atob(base64)));
  } catch (e) {
    return data;
  }
};

/**
 * Fetch Calendar Events for Today
 */
export const fetchCalendarEvents = async (): Promise<CalendarEvent[]> => {
  if (!accessToken) throw new Error('No access token');

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const params = new URLSearchParams({
    timeMin: startOfDay.toISOString(),
    timeMax: endOfDay.toISOString(),
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: '50'
  });

  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!response.ok) {
     const err = await response.json();
     const msg = err.error?.message || 'Failed to fetch calendar events';
     if (msg.includes('Calendar API has not been used')) {
         throw new Error('Google Calendar API is not enabled in Cloud Console.');
     }
     throw new Error(msg);
  }

  const data = await response.json();
  if (!data.items) return [];

  return data.items.map((item: any) => ({
    id: item.id,
    title: item.summary || '(No Title)',
    start: new Date(item.start.dateTime || item.start.date),
    end: new Date(item.end.dateTime || item.end.date),
    type: 'meeting',
    relatedEmailId: undefined
  }));
};

/**
 * Create a new Event in Google Calendar
 */
export const createCalendarEvent = async (title: string, startTime: Date, durationMinutes: number = 30): Promise<CalendarEvent> => {
  if (!accessToken) throw new Error('No access token');

  const endTime = new Date(startTime.getTime() + durationMinutes * 60000);

  const eventPayload = {
    summary: title,
    description: 'Scheduled via Mailmind',
    start: {
      dateTime: startTime.toISOString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
    end: {
      dateTime: endTime.toISOString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  };

  const response = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventPayload),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error.message || 'Failed to create calendar event');
  }

  const item = await response.json();
  
  return {
    id: item.id,
    title: item.summary,
    start: new Date(item.start.dateTime),
    end: new Date(item.end.dateTime),
    type: 'meeting'
  };
};

/**
 * Analyze Email Content (Heuristic)
 * Simulates AI analysis by scanning text for intent keywords.
 */
interface EmailAnalysis {
  action: ActionType;
  reasoning: string;
  time?: string;
}

const analyzeEmailContent = (subject: string, snippet: string, body: string): EmailAnalysis => {
  const text = `${subject} ${snippet} ${body}`.toLowerCase();
  
  // 1. Payment / Financial
  if (text.match(/invoice|receipt|bill|payment due|subscription renewal|amount due|transaction/)) {
    return {
      action: ActionType.PAYMENT,
      reasoning: "Financial transaction or deadline detected."
    };
  }

  // 2. Meetings / Scheduling
  if (text.match(/meeting|schedule|calendar|zoom|google meet|teams invite|available time|discuss|chat/)) {
    // Try to extract a time loosely
    let timeSuggestion = undefined;
    const timeMatch = text.match(/(tomorrow|today|monday|tuesday|wednesday|thursday|friday) at (\d{1,2}(?::\d{2})?\s?(?:am|pm)?)/i);
    if (timeMatch) {
      timeSuggestion = `${timeMatch[1]} ${timeMatch[2]}`; // e.g., "friday at 2pm"
    }

    return {
      action: ActionType.SCHEDULE_MEETING,
      reasoning: "Scheduling request detected from sender.",
      time: timeSuggestion
    };
  }

  // 3. Document Review
  if (text.match(/attached|pdf|contract|agreement|review|feedback|draft|proposal/)) {
    return {
      action: ActionType.REVIEW_DOC,
      reasoning: "Document review or feedback requested."
    };
  }

  // 4. Urgent Reply
  if (text.match(/urgent|asap|deadline|immediate|action required|reply needed/)) {
    return {
      action: ActionType.REPLY_URGENT,
      reasoning: "High urgency keywords detected in message."
    };
  }

  // 5. Default
  return {
    action: ActionType.NONE,
    reasoning: "Informational content; no specific action detected."
  };
};
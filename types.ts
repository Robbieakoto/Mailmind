export enum ActionType {
  SCHEDULE_MEETING = 'SCHEDULE_MEETING',
  REVIEW_DOC = 'REVIEW_DOC',
  PAYMENT = 'PAYMENT',
  REPLY_URGENT = 'REPLY_URGENT',
  NONE = 'NONE'
}

export enum EmailStatus {
  UNREAD = 'UNREAD',
  PROCESSED = 'PROCESSED',
  ARCHIVED = 'ARCHIVED'
}

export interface UserProfile {
  name: string;
  email: string;
  picture?: string;
}

export interface Email {
  id: string;
  sender: string;
  senderAvatar?: string;
  subject: string;
  preview: string;
  body?: string; // Full content of the email
  receivedAt: Date;
  status: EmailStatus;
  suggestedAction: ActionType;
  aiReasoning: string; // Why the AI flagged this
  suggestedTime?: string; // e.g., "Tomorrow 2pm"
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: 'meeting' | 'task' | 'reminder';
  relatedEmailId?: string;
}

export interface DailyStats {
  emailsScanned: number;
  actionableItems: number;
  meetingsScheduled: number;
  timeSavedMinutes: number;
}
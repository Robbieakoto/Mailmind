import { ActionType, CalendarEvent, Email, EmailStatus } from '../types';

export const MOCK_EMAILS: Email[] = [
  {
    id: '1',
    sender: 'Sarah Jenkins',
    subject: 'Project Kickoff Meeting',
    preview: 'Hi, are you free this Tuesday at 10 AM to discuss the new Q4 roadmap?',
    body: `Hi Alex,

I hope you're having a great week!

We need to get the ball rolling on the Q4 roadmap. There are a few key strategic initiatives I want to align on before we present to the board next week.

Are you free this Tuesday at 10 AM to discuss? It shouldn't take more than 30 minutes.

If that doesn't work, let me know what times you have available.

Best,
Sarah
VP of Product`,
    receivedAt: new Date(new Date().setHours(9, 15)),
    status: EmailStatus.UNREAD,
    suggestedAction: ActionType.SCHEDULE_MEETING,
    aiReasoning: 'Detected scheduling request for Tuesday 10 AM',
    suggestedTime: 'Tuesday, 10:00 AM'
  },
  {
    id: '2',
    sender: 'Stripe',
    subject: 'Invoice #4029 Due',
    preview: 'Your subscription for the Pro plan is due for renewal. Amount: $29.00',
    body: `Hello,

This is a reminder that your subscription for the Pro plan is due for renewal today.

**Invoice Summary**
Invoice #: 4029
Amount Due: $29.00
Due Date: Today

Please ensure your payment method is up to date to avoid service interruption. You can view the full invoice and pay directly via your dashboard.

Thanks,
The Stripe Team`,
    receivedAt: new Date(new Date().setHours(8, 30)),
    status: EmailStatus.UNREAD,
    suggestedAction: ActionType.PAYMENT,
    aiReasoning: 'Financial transaction deadline detected',
  },
  {
    id: '3',
    sender: 'Mike Ross',
    subject: 'Contract Review Needed',
    preview: 'Please take a look at the attached PDF and let me know if the terms look good.',
    body: `Hey Alex,

Attached is the updated service agreement for the Anderson account. Legal has made a few redlines regarding the liability clause.

Could you please take a look at the attached PDF and let me know if the commercial terms still look good to you? We need to get this signed by EOD Friday.

Thanks,
Mike`,
    receivedAt: new Date(new Date().setHours(10, 45)),
    status: EmailStatus.UNREAD,
    suggestedAction: ActionType.REVIEW_DOC,
    aiReasoning: 'Action required: Document review',
  },
  {
    id: '4',
    sender: 'Newsletter Weekly',
    subject: 'Top Tech Trends 2024',
    preview: 'Here are the top stories you missed this week in the world of AI...',
    body: `Weekly Tech Digest

1. The Rise of Small Language Models
2. New CSS Features landing in Chrome
3. Why React 19 is a game changer

Read the full stories on our blog. 

Unsubscribe`,
    receivedAt: new Date(new Date().setHours(7, 0)),
    status: EmailStatus.UNREAD,
    suggestedAction: ActionType.NONE,
    aiReasoning: 'Informational content, no action needed',
  }
];

export const MOCK_EVENTS: CalendarEvent[] = [
  {
    id: 'e1',
    title: 'Daily Standup',
    start: new Date(new Date().setHours(9, 0, 0, 0)),
    end: new Date(new Date().setHours(9, 30, 0, 0)),
    type: 'meeting'
  },
  {
    id: 'e2',
    title: 'Lunch with Client',
    start: new Date(new Date().setHours(12, 30, 0, 0)),
    end: new Date(new Date().setHours(13, 30, 0, 0)),
    type: 'meeting'
  }
];
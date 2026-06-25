export type Language = 'en' | 'ig';

export type TicketStatus = 'Active Alert (contacting Security/Community leader or King (Igwe))' | 'Resolved';

export type Priority = 'Low' | 'Medium' | 'High' | 'Vandalism Alert';

export interface Ticket {
  id: string;
  asset_type: string;
  location: string;
  description: string;
  priority: Priority;
  status: TicketStatus;
  created_at: string;
}


export interface AgendaItem {
  id: string;
  topic: string;
  duration: number; // in minutes
  description: string;
  startTime?: string;
  endTime?: string;
}

export interface MeetingAgenda {
  title: string;
  stakeholders: string[];
  items: AgendaItem[];
  totalDuration: number;
}

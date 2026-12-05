/*
  The shape of everything the house keeps. Shared by the browser and the
  AI function so both always agree on what a "competition" is.
*/

export type Level = 'none' | 'school' | 'regional' | 'state' | 'national' | 'international';

export const LEVELS: { id: Level; label: string }[] = [
  { id: 'none', label: 'No placement' },
  { id: 'school', label: 'School / local' },
  { id: 'regional', label: 'Regional' },
  { id: 'state', label: 'State' },
  { id: 'national', label: 'National' },
  { id: 'international', label: 'International' },
];

export interface Person {
  id: string;
  display_name: string;
  grade: number | null;
  school: string;
  intended_major: string;
  interests: string;
  goals: string;
}

export interface Milestone {
  text: string;
  done: boolean;
}

export type ActivityCategory =
  | 'research'
  | 'volunteering'
  | 'internship'
  | 'leadership'
  | 'project'
  | 'community'
  | 'other';

export const ACTIVITY_CATEGORIES: { id: ActivityCategory; label: string }[] = [
  { id: 'research', label: 'Research' },
  { id: 'volunteering', label: 'Volunteering' },
  { id: 'internship', label: 'Internship' },
  { id: 'leadership', label: 'Club & leadership' },
  { id: 'project', label: 'Independent project' },
  { id: 'community', label: 'Community initiative' },
  { id: 'other', label: 'Other' },
];

export type ActivityStatus = 'idea' | 'active' | 'paused' | 'completed';

export const ACTIVITY_STATUSES: { id: ActivityStatus; label: string }[] = [
  { id: 'idea', label: 'Idea' },
  { id: 'active', label: 'Active' },
  { id: 'paused', label: 'Paused' },
  { id: 'completed', label: 'Completed' },
];

export interface Activity {
  id: string;
  owner: string;
  name: string;
  category: ActivityCategory;
  role: string;
  description: string;
  status: ActivityStatus;
  start_date: string | null;
  end_date: string | null;
  hours_per_week: number | null;
  milestones: Milestone[];
}

export type CompetitionCategory = 'science' | 'math' | 'research' | 'engineering' | 'cs' | 'debate' | 'academic' | 'innovation' | 'other';

export const COMPETITION_CATEGORIES: { id: CompetitionCategory; label: string }[] = [
  { id: 'science', label: 'Science olympiad / fair' },
  { id: 'math', label: 'Mathematics' },
  { id: 'research', label: 'Research' },
  { id: 'engineering', label: 'Engineering & robotics' },
  { id: 'cs', label: 'Computer science' },
  { id: 'debate', label: 'Debate & speech' },
  { id: 'academic', label: 'Academic' },
  { id: 'innovation', label: 'Innovation challenge' },
  { id: 'other', label: 'Other' },
];

export type Registration = 'not-registered' | 'registered' | 'submitted' | 'competed';

export const REGISTRATIONS: { id: Registration; label: string }[] = [
  { id: 'not-registered', label: 'Not registered' },
  { id: 'registered', label: 'Registered' },
  { id: 'submitted', label: 'Submitted' },
  { id: 'competed', label: 'Competed' },
];

export interface Competition {
  id: string;
  owner: string;
  name: string;
  category: CompetitionCategory;
  date: string | null;
  registration: Registration;
  progress: string;
  result: string;
  level: Level;
  notes: string;
  catalog_id: string | null;
}

export type AccomplishmentKind = 'placement' | 'award' | 'research' | 'publication' | 'volunteering' | 'leadership' | 'project';

export const ACCOMPLISHMENT_KINDS: { id: AccomplishmentKind; label: string }[] = [
  { id: 'placement', label: 'Competition placement' },
  { id: 'award', label: 'Award' },
  { id: 'research', label: 'Completed research' },
  { id: 'publication', label: 'Publication' },
  { id: 'volunteering', label: 'Volunteering milestone' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'project', label: 'Major project milestone' },
];

export interface Accomplishment {
  id: string;
  owner: string;
  title: string;
  kind: AccomplishmentKind;
  level: Level;
  date: string | null;
  description: string;
  evidence_url: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/** Everything the two of you track, as one snapshot. */
export interface HouseData {
  people: Person[];
  activities: Activity[];
  competitions: Competition[];
  accomplishments: Accomplishment[];
}

export const labelOf = <T extends string>(list: { id: T; label: string }[], id: T) =>
  list.find((item) => item.id === id)?.label ?? id;

/*
  Sample data for demo mode (no Supabase configured). Clearly labelled in
  the UI as sample data; replaced by your real data once you connect.
*/

import type { HouseData } from '../../shared/types';

export const DEMO_REHAN = 'demo-rehan';
export const DEMO_VIHAAN = 'demo-vihaan';

export const DEMO_DATA: HouseData = {
  people: [
    { id: DEMO_REHAN, display_name: 'Rehan', grade: 11, school: '', intended_major: 'Physics', interests: 'astrophysics, simulation, coding', goals: 'Do real research and qualify for a national-level competition' },
    { id: DEMO_VIHAAN, display_name: 'Vihaan', grade: 11, school: '', intended_major: 'Biology', interests: 'neuroscience, medicine', goals: 'Get into a selective summer research program' },
  ],
  activities: [
    {
      id: 'd-a1', owner: DEMO_REHAN, name: 'N-body gravity simulator', category: 'project', role: 'Creator', status: 'active',
      description: 'Open-source simulation of gravitational systems.', start_date: '2026-06-01', end_date: null, hours_per_week: 4,
      milestones: [{ text: 'Working 2-body demo', done: true }, { text: 'Barnes–Hut speed-up', done: false }, { text: 'Write-up / poster', done: false }],
    },
    {
      id: 'd-a2', owner: DEMO_VIHAAN, name: 'Hospital volunteering', category: 'volunteering', role: 'Volunteer', status: 'active',
      description: 'Weekend shifts at the local hospital.', start_date: '2026-01-10', end_date: null, hours_per_week: 3,
      milestones: [{ text: '50 hours', done: true }, { text: '100 hours', done: false }],
    },
  ],
  competitions: [
    { id: 'd-c1', owner: DEMO_REHAN, name: 'US Physics Team: F=ma → USAPhO', category: 'science', date: null, registration: 'not-registered', progress: 'Doing past papers', result: '', level: 'none', notes: '', catalog_id: 'usapho' },
    { id: 'd-c2', owner: DEMO_VIHAAN, name: 'USA Biology Olympiad (USABO)', category: 'science', date: null, registration: 'registered', progress: 'Campbell ch. 1–12', result: '', level: 'none', notes: '', catalog_id: 'usabo' },
  ],
  accomplishments: [
    { id: 'd-x1', owner: DEMO_VIHAAN, title: 'Regional science fair: 2nd in category', kind: 'placement', level: 'regional', date: '2026-03-14', description: 'Sample entry: replace with your own.', evidence_url: '' },
  ],
};

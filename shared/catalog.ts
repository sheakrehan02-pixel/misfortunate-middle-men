/*
  A hand-built catalog of real, well-known STEM competitions and programs
  for US high schoolers. Each links to its official site.

  "season" is the TYPICAL time of year only. Exact dates and deadlines change
  every year, so the UI and the AI both tell you to confirm on the official
  site before relying on a date. Nothing here is scraped.
*/

import type { CompetitionCategory } from './types.js';

export interface CatalogEntry {
  id: string;
  name: string;
  kind: 'competition' | 'program';
  category: CompetitionCategory;
  fields: string[];
  season: string;
  url: string;
  blurb: string;
  /** Used to count how often it shows up in the pattern dataset. */
  alias: RegExp;
}

export const CATALOG: CatalogEntry[] = [
  // Research & science fairs
  { id: 'isef', name: 'Regeneron ISEF (via affiliated science fairs)', kind: 'competition', category: 'research', fields: ['research', 'biology', 'physics', 'engineering', 'cs', 'chemistry'], season: 'Local/regional fairs in winter, state fairs in spring, ISEF in May', url: 'https://www.societyforscience.org/isef/', blurb: 'The largest pre-college research competition. You qualify through an affiliated regional or state fair.', alias: /isef|science (and|&) engineering fair|science fair/ },
  { id: 'sts', name: 'Regeneron Science Talent Search', kind: 'competition', category: 'research', fields: ['research'], season: 'Seniors apply in the fall', url: 'https://www.societyforscience.org/regeneron-sts/', blurb: 'Senior-year research competition judged on a full written research report.', alias: /\bsts\b|science talent search/ },
  { id: 'jshs', name: 'Junior Science & Humanities Symposium (JSHS)', kind: 'competition', category: 'research', fields: ['research'], season: 'Regional symposia roughly Jan–Mar, nationals in spring', url: 'https://jshs.org/', blurb: 'Present original research as a paper or talk. Regional winners advance to nationals.', alias: /jshs|junior science and humanities/ },
  { id: 'mit-think', name: 'MIT THINK Scholars', kind: 'competition', category: 'research', fields: ['research', 'engineering', 'cs'], season: 'Proposals due around the turn of the year', url: 'https://think.mit.edu/', blurb: 'Submit a research or engineering project proposal. Finalists get funding and mentorship.', alias: /mit think/ },
  { id: 'davidson', name: 'Davidson Fellows Scholarship', kind: 'competition', category: 'research', fields: ['research', 'math', 'science'], season: 'Applications usually due in winter', url: 'https://www.davidsongifted.org/fellows-scholarship/', blurb: 'Large scholarships for a significant completed piece of work.', alias: /davidson fellow/ },
  { id: 'exploravision', name: 'Toshiba/NSTA ExploraVision', kind: 'competition', category: 'innovation', fields: ['science', 'engineering'], season: 'Team entries due in winter', url: 'https://www.exploravision.org/', blurb: 'Teams imagine a technology 10+ years out and write it up.', alias: /exploravision/ },
  { id: 'breakthrough', name: 'Breakthrough Junior Challenge', kind: 'competition', category: 'innovation', fields: ['science', 'math', 'communication'], season: 'Video entries usually due in summer', url: 'https://breakthroughjuniorchallenge.org/', blurb: 'Make a short video that explains a big idea in physics, life science or math.', alias: /breakthrough junior/ },
  { id: 'conrad', name: 'Conrad Challenge', kind: 'competition', category: 'innovation', fields: ['engineering', 'health', 'energy', 'entrepreneurship'], season: 'Registration in the fall, finals in spring', url: 'https://www.conradchallenge.org/', blurb: 'Team innovation and entrepreneurship challenge around real-world problems.', alias: /conrad (challenge|foundation|innovator)/ },
  { id: 'genes-in-space', name: 'Genes in Space', kind: 'competition', category: 'research', fields: ['biology', 'research'], season: 'Proposals usually due in spring', url: 'https://www.genesinspace.org/', blurb: 'Propose a DNA experiment to be run on the International Space Station.', alias: /genes in space/ },
  { id: 'biogenius', name: 'BioGENEius Challenge', kind: 'competition', category: 'research', fields: ['biology', 'biotech', 'research'], season: 'Typically spring', url: 'https://www.biotechinstitute.org/', blurb: 'Biotechnology research competition run by the Biotechnology Institute.', alias: /biogeneius/ },

  // Olympiads
  { id: 'amc', name: 'AMC 10/12 → AIME → USAMO/USAJMO', kind: 'competition', category: 'math', fields: ['math'], season: 'AMC in November, AIME in February, USAMO in spring', url: 'https://maa.org/student-programs/amc/', blurb: 'The main US math olympiad pipeline. Qualifying for AIME is a widely recognised milestone.', alias: /\baime\b|\bamc\b|usamo|usajmo/ },
  { id: 'usabo', name: 'USA Biology Olympiad (USABO)', kind: 'competition', category: 'science', fields: ['biology'], season: 'Open exam in winter, semifinal in spring', url: 'https://www.usabo-trc.org/', blurb: 'Open exam, then semifinal. The top students go to a training camp.', alias: /usabo|biology olympiad|biolympiad/ },
  { id: 'usapho', name: 'US Physics Team: F=ma → USAPhO', kind: 'competition', category: 'science', fields: ['physics'], season: 'F=ma in winter, USAPhO in spring', url: 'https://www.aapt.org/physicsteam/', blurb: 'Take the F=ma exam to qualify for USAPhO.', alias: /usapho|physics olympiad|f=ma/ },
  { id: 'physicsbowl', name: 'AAPT PhysicsBowl', kind: 'competition', category: 'science', fields: ['physics'], season: 'Spring', url: 'https://www.aapt.org/programs/physicsbowl/', blurb: 'A lower-stakes physics exam. Good practice before F=ma.', alias: /physics ?bowl/ },
  { id: 'usnco', name: 'US National Chemistry Olympiad (USNCO)', kind: 'competition', category: 'science', fields: ['chemistry'], season: 'Local exams in winter–spring, nationals in April', url: 'https://www.acs.org/education/olympiad.html', blurb: 'Run through local ACS sections. Top local scorers sit the national exam.', alias: /usnco|chemistry olympiad/ },
  { id: 'usaco', name: 'USA Computing Olympiad (USACO)', kind: 'competition', category: 'cs', fields: ['cs'], season: 'Online contests Dec–Mar', url: 'https://usaco.org/', blurb: 'Online contests that move you up from Bronze to Silver, Gold and Platinum.', alias: /usaco/ },
  { id: 'usaaao', name: 'USA Astronomy & Astrophysics Olympiad (USAAAO)', kind: 'competition', category: 'science', fields: ['physics', 'astronomy'], season: 'Online rounds in winter', url: 'https://usaaao.org/', blurb: 'The route onto the US team for the international astronomy olympiad (IOAA).', alias: /usaaao|ioaa|astronomy (and astrophysics )?olympiad/ },

  // Team science / academic
  { id: 'scioly', name: 'Science Olympiad', kind: 'competition', category: 'science', fields: ['biology', 'chemistry', 'physics', 'engineering', 'earth'], season: 'Invitationals in fall–winter, regionals and states in spring, nationals in May', url: 'https://www.soinc.org/', blurb: 'A team competition across 23 events. You need a school team.', alias: /sci(ence)? ?oly|science olympiad/ },
  { id: 'nsb', name: 'DOE National Science Bowl', kind: 'competition', category: 'academic', fields: ['science', 'math'], season: 'Regionals in winter, nationals in spring', url: 'https://science.osti.gov/wdts/nsb', blurb: 'A fast-buzzer science and math quiz for teams of 4–5.', alias: /science bowl/ },
  { id: 'nosb', name: 'National Ocean Sciences Bowl', kind: 'competition', category: 'academic', fields: ['earth', 'biology'], season: 'Regional bowls in winter', url: 'https://nosb.org/', blurb: 'An ocean-science quiz bowl for school teams.', alias: /ocean sciences? bowl|nosb/ },
  { id: 'envirothon', name: 'Envirothon', kind: 'competition', category: 'science', fields: ['earth', 'biology'], season: 'State events in spring', url: 'https://envirothon.org/', blurb: 'A team environmental-science field competition.', alias: /envirothon/ },
  { id: 'hosa', name: 'HOSA – Future Health Professionals', kind: 'competition', category: 'academic', fields: ['health', 'biology'], season: 'Regionals in winter, states in spring, ILC in June', url: 'https://hosa.org/', blurb: 'Health-science events through your school chapter.', alias: /\bhosa\b/ },

  // Engineering & robotics
  { id: 'first', name: 'FIRST Robotics (FRC / FTC)', kind: 'competition', category: 'engineering', fields: ['engineering', 'cs'], season: 'FRC build season Jan–Feb, events in spring. FTC season runs fall–spring', url: 'https://www.firstinspires.org/', blurb: 'Team robotics. The Dean’s List award recognises individual leaders.', alias: /\bfrc\b|\bftc\b|first robotics|dean'?s list/ },
  { id: 'vex', name: 'VEX Robotics Competition', kind: 'competition', category: 'engineering', fields: ['engineering'], season: 'Season runs fall–spring, Worlds in spring', url: 'https://www.vexrobotics.com/competition', blurb: 'Team robotics with a yearly game. States lead to Worlds.', alias: /\bvex\b/ },
  { id: 'tarc', name: 'American Rocketry Challenge', kind: 'competition', category: 'engineering', fields: ['engineering', 'aerospace'], season: 'Qualifying flights in winter–spring, finals in May', url: 'https://rocketcontest.org/', blurb: 'Teams design model rockets to hit altitude and time targets.', alias: /rocketry (challenge|competition)|american rocketry/ },
  { id: 'tsa', name: 'Technology Student Association (TSA)', kind: 'competition', category: 'engineering', fields: ['engineering', 'cs'], season: 'States in spring, nationals in summer', url: 'https://tsaweb.org/', blurb: 'Many STEM events through school chapters.', alias: /\btsa\b|technology student association/ },

  // Math modelling & CS
  { id: 'm3', name: 'MathWorks Math Modeling Challenge (M3)', kind: 'competition', category: 'math', fields: ['math', 'data'], season: 'One weekend in late winter', url: 'https://m3challenge.siam.org/', blurb: 'Teams solve a real-world modelling problem in 14 hours.', alias: /m3 challenge|math modell?ing challenge|mathworks/ },
  { id: 'himcm', name: 'HiMCM (High School Math Contest in Modeling)', kind: 'competition', category: 'math', fields: ['math'], season: 'Fall', url: 'https://www.comap.com/contests/himcm', blurb: 'A team math-modelling contest from COMAP.', alias: /himcm/ },
  { id: 'hmmt', name: 'HMMT', kind: 'competition', category: 'math', fields: ['math'], season: 'November and February tournaments', url: 'https://www.hmmt.org/', blurb: 'A student-run math tournament at Harvard/MIT.', alias: /hmmt/ },
  { id: 'arml', name: 'ARML', kind: 'competition', category: 'math', fields: ['math'], season: 'Early summer', url: 'https://www.arml.com/', blurb: 'A national team math competition.', alias: /\barml\b/ },
  { id: 'cac', name: 'Congressional App Challenge', kind: 'competition', category: 'cs', fields: ['cs'], season: 'Apps usually due in the fall', url: 'https://www.congressionalappchallenge.us/', blurb: 'Build an app. Judged district by district.', alias: /congressional app/ },
  { id: 'cyberpatriot', name: 'CyberPatriot', kind: 'competition', category: 'cs', fields: ['cs', 'security'], season: 'Rounds in fall–winter', url: 'https://www.uscyberpatriot.org/', blurb: 'A team cybersecurity defence competition.', alias: /cyber ?patriot/ },
  { id: 'picoctf', name: 'picoCTF', kind: 'competition', category: 'cs', fields: ['cs', 'security'], season: 'Annual competition in spring, practice gym all year', url: 'https://picoctf.org/', blurb: 'A capture-the-flag security competition from Carnegie Mellon.', alias: /picoctf|\bctf\b/ },
  { id: 'ncwit', name: 'NCWIT Award for Aspirations in Computing', kind: 'competition', category: 'cs', fields: ['cs'], season: 'Applications in the fall', url: 'https://www.aspirations.org/', blurb: 'Recognises students of marginalised genders for their computing work.', alias: /ncwit|aspirations in computing/ },

  // Debate
  { id: 'nsda', name: 'NSDA Speech & Debate', kind: 'competition', category: 'debate', fields: ['debate'], season: 'Season runs fall–spring, nationals in June', url: 'https://www.speechanddebate.org/', blurb: 'The national speech and debate league. Qualify for nationals through district tournaments.', alias: /nsda|speech and debate|debate/ },

  // Selective summer programs (programs, not competitions)
  { id: 'rsi', name: 'Research Science Institute (RSI)', kind: 'program', category: 'research', fields: ['research'], season: 'Applications due in winter for the summer program', url: 'https://www.cee.org/programs/research-science-institute', blurb: 'A highly selective, free summer research program at MIT.', alias: /\brsi\b|research science institute/ },
  { id: 'ssp', name: 'Summer Science Program (SSP)', kind: 'program', category: 'research', fields: ['physics', 'astronomy', 'biochemistry'], season: 'Applications due in winter', url: 'https://summerscience.org/', blurb: 'A residential team research program in astrophysics, biochemistry and more.', alias: /\bssp\b|summer science program/ },
  { id: 'mites', name: 'MIT MITES (Summer & Semester)', kind: 'program', category: 'research', fields: ['engineering', 'science'], season: 'Applications due in winter', url: 'https://mites.mit.edu/', blurb: 'Free STEM programs at MIT, aimed especially at underrepresented students.', alias: /mites|mostec/ },
  { id: 'promys', name: 'PROMYS', kind: 'program', category: 'math', fields: ['math'], season: 'Applications due in spring', url: 'https://promys.org/', blurb: 'An intensive summer program in number theory at Boston University.', alias: /promys/ },
  { id: 'ross', name: 'Ross Mathematics Program', kind: 'program', category: 'math', fields: ['math'], season: 'Applications due in spring', url: 'https://rossprogram.org/', blurb: 'A summer program built around proof-based number theory.', alias: /ross (program|math)/ },
  { id: 'cosmos', name: 'California COSMOS', kind: 'program', category: 'science', fields: ['science', 'engineering'], season: 'Applications due in winter', url: 'https://cosmos-ucop.ucdavis.edu/', blurb: 'A residential STEM summer program run at UC campuses. Open to California students only.', alias: /cosmos/ },
  { id: 'simr', name: 'Stanford Institutes of Medicine Summer Research (SIMR)', kind: 'program', category: 'research', fields: ['biology', 'health'], season: 'Applications due in winter', url: 'https://simr.stanford.edu/', blurb: 'Summer biomedical research with Stanford labs.', alias: /simr|stanford (institutes of medicine|summer research)/ },
];

export const CATALOG_BY_ID = Object.fromEntries(CATALOG.map((c) => [c.id, c]));

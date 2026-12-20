import {
  Binary,
  Boxes,
  BrainCircuit,
  Cpu,
  Database,
  MonitorSmartphone,
  Network,
  Sparkles,
} from 'lucide-react';

// Official logos come from the Devicon set via CDN (no npm package needed).
// Any logo that fails to load falls back to a generic icon in SkillCard.
const devicon = (name, variant = 'original') =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${name}/${name}-${variant}.svg`;

export const SKILL_ROWS = [
  {
    id: 'mern',
    label: 'MERN Stack Development',
    direction: 'left', // right → left
    skills: [
      { name: 'HTML5', logo: devicon('html5') },
      { name: 'CSS3', logo: devicon('css3') },
      { name: 'JavaScript', logo: devicon('javascript') },
      { name: 'React.js', logo: devicon('react') },
      { name: 'Node.js', logo: devicon('nodejs') },
      { name: 'Express.js', logo: devicon('express') },
      { name: 'MongoDB', logo: devicon('mongodb') },
      { name: 'Mongoose', logo: devicon('mongoose') },
      { name: 'REST APIs', Icon: Network },
      { name: 'Tailwind CSS', logo: devicon('tailwindcss') },
      { name: 'Bootstrap', logo: devicon('bootstrap') },
    ],
  },
  {
    id: 'core',
    label: 'Programming Languages · Computer Science & Development',
    direction: 'right', // left → right
    skills: [
      { name: 'C', logo: devicon('c'), tag: 'Language' },
      { name: 'C++', logo: devicon('cplusplus'), tag: 'Language' },
      { name: 'Java', logo: devicon('java'), tag: 'Language' },
      { name: 'Python', logo: devicon('python'), tag: 'Language' },
      { name: 'Data Structures & Algorithms', Icon: Binary, tag: 'CS' },
      { name: 'Object-Oriented Programming', Icon: Boxes, tag: 'CS' },
      { name: 'Git', logo: devicon('git'), tag: 'Tools' },
      { name: 'GitHub', logo: devicon('github'), tag: 'Tools' },
      { name: 'SQL', Icon: Database, tag: 'CS' },
      { name: 'Responsive Web Design', Icon: MonitorSmartphone, tag: 'Web' },
    ],
  },
  {
    id: 'exploring',
    label: 'Currently Exploring',
    direction: 'left', // right → left
    exploring: true,
    skills: [
      { name: 'Artificial Intelligence', Icon: BrainCircuit },
      { name: 'Machine Learning', Icon: Cpu },
      { name: 'Generative AI', Icon: Sparkles },
    ],
  },
];

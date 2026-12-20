import { BookOpen, GraduationCap, School } from 'lucide-react';

// Personal profile shown in the About section
export const PERSONAL_INFO = [
  { key: 'name', label: 'Full Name', value: 'Amandeep Singh' },
  { key: 'degree', label: 'Degree', value: 'B.Tech – Computer Science and Engineering' },
  { key: 'university', label: 'University', value: 'DAV University' },
  { key: 'duration', label: 'Academic Duration', value: '2024 – 2028' },
  { key: 'year', label: 'Current Academic Year', value: '3rd Year' },
  { key: 'cgpa', label: 'Current Average CGPA', value: '8.2', highlight: true },
  { key: 'location', label: 'Location', value: 'Jalandhar, Punjab, India' },
];

export const INTERESTS = [
  {
    key: 'mern',
    title: 'Full-Stack Web Development',
    detail: 'Completed learning the MERN Stack — building modern, responsive web applications.',
    status: 'Building',
  },
  {
    key: 'aiml',
    title: 'Artificial Intelligence & ML',
    detail: 'Exploring AI and Machine Learning alongside web development.',
    status: 'Exploring',
  },
  {
    key: 'dsa',
    title: 'Data Structures & Algorithms',
    detail: 'Consistently practicing problem solving in C++ and Java.',
    status: 'Practicing',
  },
];

export const ACADEMIC_HIGHLIGHTS = [
  { label: 'Current CGPA', value: '8.2', sub: 'B.Tech CSE' },
  { label: 'Class 12th', value: '90%', sub: 'PSEB · Non-Medical' },
  { label: 'Class 10th', value: '87.6%', sub: 'PSEB' },
];

export const EDUCATION = [
  {
    key: 'btech',
    Icon: GraduationCap,
    title: 'B.Tech – Computer Science and Engineering',
    institution: 'DAV University',
    current: true,
    meta: ['2024 – 2028', '3rd Year', 'Currently Pursuing'],
    scoreLabel: 'Current Average CGPA',
    score: '8.2',
  },
  {
    key: 'class12',
    Icon: BookOpen,
    title: 'Class 12th – Senior Secondary',
    institution: 'Devi Sahai Sanatan Dharam Senior Secondary School',
    meta: ['Non-Medical', 'PSEB'],
    scoreLabel: 'Percentage',
    score: '90%',
  },
  {
    key: 'class10',
    Icon: School,
    title: 'Class 10th – Secondary Education',
    institution: 'Indo German Senior Secondary School',
    meta: ['PSEB'],
    scoreLabel: 'Percentage',
    score: '87.6%',
  },
];

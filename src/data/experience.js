// Content for the "Experience & Achievements" section.
// To add something new, copy an existing entry and edit it. Optional fields can be left out.

// ---------------------------------------------------------------------------
// INTERNSHIPS
// Fields: company*, location*, domain*, focus*, duration (e.g. 'Jun 2025 – Jul 2025'),
//         certificateUrl (link or '/certificates/file.pdf')
// ---------------------------------------------------------------------------
export const INTERNSHIPS = [
  {
    id: 'thinknext',
    company: 'ThinkNEXT Technologies Pvt. Ltd.',
    location: 'Chandigarh, Punjab',
    domain: 'MERN Stack Development',
    focus: 'Practical learning and web development experience using the MERN stack.',
  },
  {
    id: 'o7',
    company: 'O7',
    location: 'Jalandhar, Punjab',
    domain: 'MERN Stack Development',
    focus: 'Gaining practical experience and improving my full-stack development skills.',
  },
];

// ---------------------------------------------------------------------------
// HACKATHONS & EVENTS
// Fields: title*, organization*, location*, role*, description*, team, date, link
// ---------------------------------------------------------------------------
export const HACKATHONS = [
  {
    id: 'ct-hackathon',
    title: 'CT Group of Institutions – Hackathon',
    organization: 'CT Group of Institutions',
    location: 'Jalandhar',
    role: 'Hackathon Participant',
    team: 'DAXDAV',
    description:
      'Participating in the hackathon at CT Group of Institutions was a great experience for me and my team, DAXDAV. It provided an excellent opportunity to learn, collaborate, solve real-world problems, work under time constraints, and gain practical experience. It was a valuable learning experience that helped me improve my technical and teamwork skills.',
  },
];

// ---------------------------------------------------------------------------
// CERTIFICATIONS — add only real certificates.
// Fields: title*, issuer*, date, credentialUrl (verification link),
//         file ('/certificates/name.pdf'), image ('/certificates/name.jpg' preview), skills: []
// Put certificate files/images in public/certificates/.
//
// Example (copy, uncomment and fill in):
// {
//   id: 'mern-cert',
//   title: 'Certificate name exactly as printed',
//   issuer: 'Issuing organization',
//   date: 'Month Year',
//   file: '/certificates/mern-certificate.pdf',
//   image: '/certificates/mern-certificate.jpg',
//   skills: ['React.js', 'Node.js'],
// },
// ---------------------------------------------------------------------------
export const CERTIFICATIONS = [];

// Show the Certifications area with a short "coming soon" note while the list is empty.
// Set to false to hide the area completely until you add a certificate.
export const SHOW_EMPTY_CERTIFICATIONS = true;

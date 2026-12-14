export const defaultPersonalDetails = {
  _id: 'main',
  name: 'K Lohith',
  landingSubtitle: 'Full Stack Developer & CSE Student',
  landingUniversity: 'The Apollo University',
  landingDegree: 'B.Tech CSE — 3rd Year / 5th Sem',
  landingLocation: 'Andhra Pradesh, India',
  welcomeTag: 'Welcome to my space',
  subtitleRoles: [
    'Computer Science & Engineering Student',
    'Full Stack Developer'
  ],
  heroDesc:
    'A passionate Full Stack Developer and Computer Science & Engineering student at The Apollo University. Currently in my 5th semester, I specialize in building dynamic web applications, solving complex problems, and creating clean, scalable digital solutions.',
  linkedinUrl: 'https://www.linkedin.com/in/k-lohith-029353341/',
  githubUrl: 'https://github.com/Lohith1807',
  resumeUrl: '/data/Resume.pdf',
  education: {
    school: 'The Apollo University',
    degree: 'B.Tech in Computer Science & Engineering',
    semester: 'Currently Pursuing — 3rd Year / 5th Semester'
  },
  strengths: [
    'Fast learner and dedicated problem solver',
    'Strong foundation in key programming languages',
    'Enthusiastic about building small, scalable projects'
  ],
  aboutParagraphs: [
    'A passionate Full Stack Developer and Computer Science & Engineering student at The Apollo University. I specialize in building dynamic, scalable web applications from the ground up — handling everything from UI design to database architecture.',
    'Currently in my 5th Semester, I am sharpening my skills in modern web technologies like React, Node.js, MongoDB, and cloud deployment. I have hands-on experience from a 3-month internship at DB4 Cloud Technologies where I contributed to full stack development projects.',
    'Beyond coding, I love solving DSA problems, building automation tools, and exploring new technologies. I am always open to collaborations, internships, and exciting developer opportunities!'
  ],
  infoCards: [
    { label: 'Name', value: 'K Lohith', icon: 'fa-solid fa-user' },
    { label: 'Email', value: 'lohithreddy1819@gmail.com', icon: 'fa-solid fa-envelope' },
    { label: 'University', value: 'The Apollo University', icon: 'fa-solid fa-building-columns' },
    { label: 'Degree', value: 'B.Tech — CSE', icon: 'fa-solid fa-graduation-cap' },
    { label: 'Year / Sem', value: '3rd Year / 5th Semester', icon: 'fa-solid fa-calendar-days' },
    { label: 'Status', value: 'Currently Pursuing', icon: 'fa-solid fa-circle-dot' },
    { label: 'Location', value: 'Andhra Pradesh, India', icon: 'fa-solid fa-location-dot' }
  ],
  socials: [
    {
      name: 'Gmail',
      icon: 'fa-solid fa-envelope',
      link: 'mailto:lohithreddy1819@gmail.com',
      color: '#EA4335'
    },
    {
      name: 'Outlook',
      icon: 'fa-brands fa-microsoft',
      link: 'mailto:lohithreddy1819@outlook.com',
      color: '#0078D4'
    },
    {
      name: 'LinkedIn',
      icon: 'fa-brands fa-linkedin',
      link: 'https://www.linkedin.com/in/k-lohith-029353341/',
      color: '#0A66C2'
    },
    {
      name: 'Instagram',
      icon: 'fa-brands fa-instagram',
      link: 'https://instagram.com/lohith_.reddyy',
      color: '#E1306C'
    }
  ],
  footerEmail: 'lohithreddy1819@gmail.com',
  footerText: '© 2026 K Lohith. All Rights Reserved.'
};

export const defaultCertificates = [
  {
    name: 'Data Structures & Algorithms',
    issuer: 'Certification Program',
    year: '2025',
    logo: 'fa-solid fa-code-branch',
    color: '#F59E0B',
    pdf: '/data/DSA.pdf',
    tags: ['DSA', 'Problem Solving', 'Algorithms']
  },
  {
    name: 'JavaScript Programming',
    issuer: 'Certification Program',
    year: '2025',
    logo: 'fa-brands fa-js',
    color: '#F7DF1E',
    pdf: '/data/JS.pdf',
    tags: ['JavaScript', 'Web Dev', 'ES6+']
  },
  {
    name: 'Python Programming',
    issuer: 'Certification Program',
    year: '2025',
    logo: 'fa-brands fa-python',
    color: '#3B82F6',
    pdf: '/data/PY.pdf',
    tags: ['Python', 'OOP', 'Scripting']
  },
  {
    name: 'React Development',
    issuer: 'Certification Program',
    year: '2025',
    logo: 'fa-brands fa-react',
    color: '#61DAFB',
    pdf: '/data/REACT.pdf',
    tags: ['React', 'Frontend', 'Hooks']
  },
  {
    name: 'Data Analytics Job Simulation',
    issuer: 'Deloitte (Forage)',
    year: '2025',
    logo: 'fa-solid fa-chart-bar',
    color: '#86BC25',
    pdf: '/data/deloitte-analytics.pdf',
    tags: ['Data Analytics', 'Deloitte', 'Forage']
  },
  {
    name: 'Data Visualisation Job Simulation',
    issuer: 'Tata Group (Forage)',
    year: '2025',
    logo: 'fa-solid fa-chart-pie',
    color: '#0066CC',
    pdf: '/data/tata-visualization.pdf',
    tags: ['Data Visualization', 'Tata', 'Forage']
  }
];

export const defaultProjects = [
  {
    name: 'EMS DBMS',
    desc: 'An Employee Management System with database integration for managing staff, attendance, and organizational data securely.',
    icon: 'fa-solid fa-users-gear',
    tags: ['MERN', 'Database Management', 'Web App', 'DBMS'],
    link: 'https://github.com/Lohith1807',
    deployLink: 'https://ems-dbms.vercel.app/'
  },
  {
    name: 'Project Review DB',
    desc: 'A comprehensive platform for reviewing and managing projects, complete with user authentication and database storage.',
    icon: 'fa-solid fa-clipboard-check',
    tags: ['MERN', 'Authentication', 'Database', 'Review System'],
    link: 'https://github.com/Lohith1807',
    deployLink: 'https://project-reviewdb.vercel.app/login'
  },
  {
    name: 'Apollo College & Event Portals',
    desc: 'A dual-platform system featuring a comprehensive college EMS portal (student details, marks, exam scheduling, classroom notifications) paired with an integrated event registration application.',
    icon: 'fa-solid fa-building-columns',
    tags: ['Full Stack', 'Education', 'Event Management'],
    link: 'https://github.com/Lohith1807',
    deployLink: 'https://apollo-demopage.vercel.app/'
  },
  {
    name: 'Telegram Attendance Bot',
    desc: 'A custom Telegram bot designed to automatically track, manage, and retrieve student attendance records seamlessly through a chat interface.',
    icon: 'fa-brands fa-telegram',
    tags: ['Node.js', 'Telegram API', 'Automation', 'Bot'],
    link: 'https://github.com/Lohith1807',
    deployLink: null
  },
  {
    name: 'More on GitHub...',
    desc: 'There are still many more tools, scripts, and experimental applications available on my GitHub profile. Feel free to explore my repositories!',
    icon: 'fa-brands fa-github',
    tags: ['Open Source', 'Experiments', 'Mini Projects'],
    link: 'https://github.com/Lohith1807',
    deployLink: null
  }
];

export const defaultExperience = [
  {
    date: '06-05-2026 — 06-08-2026',
    title: 'Full Stack Developer Intern',
    institution: 'DB4 Cloud Technologies',
    desc: 'Completed a comprehensive 3-month internship focusing on full stack web development. Contributed to building and scaling web applications, managing database integrations, and refining modern UI/UX workflows.'
  }
];


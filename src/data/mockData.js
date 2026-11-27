// Temporary dummy data. Replace with real API calls once the
// Node/Express + MySQL backend is ready.

export const mockUser = {
  id: 1,
  name: 'Aditi Sharma',
  rollNumber: 'CS21B045',
  collegeEmail: 'aditi.sharma@college.edu',
  branch: 'Computer Science',
  semester: 5,
  aboutMe: 'Frontend enthusiast, learning backend development.',
  profilePicture: 'https://placehold.co/150x150?text=Profile',
  teachSkills: [
    { id: 1, name: 'React.js', level: 'Advanced' },
    { id: 2, name: 'UI Design', level: 'Intermediate' }
  ],
  learnSkills: [
    { id: 1, name: 'Node.js', level: 'Beginner' },
    { id: 2, name: 'MySQL', level: 'Beginner' }
  ],
  stats: {
    friends: 12,
    completedExchanges: 4,
    averageRating: 4.5
  },
  badges: [
    { id: 1, label: 'First Exchange Completed' },
    { id: 2, label: '5-Star Mentor' },
    { id: 3, label: 'Fast Responder' }
  ]
}

export const mockStudents = [
  {
    id: 2,
    name: 'Rohan Verma',
    branch: 'Information Technology',
    semester: 6,
    teaches: ['Node.js', 'Express.js'],
    rating: 4.7
  },
  {
    id: 3,
    name: 'Simran Kaur',
    branch: 'Computer Science',
    semester: 4,
    teaches: ['MySQL', 'Data Structures'],
    rating: 4.2
  },
  {
    id: 4,
    name: 'Karan Mehta',
    branch: 'Electronics',
    semester: 5,
    teaches: ['Python', 'Machine Learning'],
    rating: 4.9
  }
]

export const mockNotifications = [
  { id: 1, text: 'Rohan Verma sent you a friend request', read: false },
  { id: 2, text: 'Simran Kaur accepted your exchange request', read: false },
  { id: 3, text: 'You received a new review from Karan Mehta', read: true }
]

export const mockFriends = [
  { id: 2, name: 'Rohan Verma', branch: 'Information Technology' },
  { id: 3, name: 'Simran Kaur', branch: 'Computer Science' }
]

export const mockFriendRequests = [
  { id: 5, name: 'Priya Nair', branch: 'Computer Science', semester: 3 }
]

export const mockSuggestedStudents = [
  { id: 4, name: 'Karan Mehta', branch: 'Electronics', semester: 5 },
  { id: 6, name: 'Arjun Rao', branch: 'Mechanical', semester: 4 }
]

export const mockConversations = [
  {
    id: 1,
    name: 'Rohan Verma',
    lastMessage: 'Sure, let\u2019s do Saturday 5 PM',
    messages: [
      { id: 1, from: 'them', text: 'Hey! Free this weekend for the Node session?', time: '10:02 AM', seen: true },
      { id: 2, from: 'me', text: 'Yes, Saturday works for me', time: '10:05 AM', seen: true },
      { id: 3, from: 'them', text: 'Sure, let\u2019s do Saturday 5 PM', time: '10:06 AM', seen: false }
    ]
  },
  {
    id: 2,
    name: 'Simran Kaur',
    lastMessage: 'Thanks for the MySQL notes!',
    messages: [
      { id: 1, from: 'them', text: 'Thanks for the MySQL notes!', time: 'Yesterday', seen: true }
    ]
  }
]

export const mockExchanges = {
  incoming: [
    { id: 1, from: 'Priya Nair', skill: 'React.js', status: 'pending' }
  ],
  active: [
    { id: 2, with: 'Rohan Verma', skill: 'Node.js', role: 'Learning' }
  ],
  completed: [
    { id: 3, with: 'Karan Mehta', skill: 'Python', role: 'Learning', reviewed: false }
  ]
}

// Skills other students teach. `type` and `level` drive the Browse filters,
// `createdAt` drives the "Newest" sort. teacherId 1 = the logged-in mock user.
export const mockAllSkills = [
  { id: 1, name: 'React.js', category: 'Frontend', type: 'Technical', level: 'Advanced', teacherId: 1, teacher: 'Aditi Sharma', createdAt: '2026-10-20', description: 'Build component-based UIs with hooks and routing.' },
  { id: 2, name: 'Node.js', category: 'Backend', type: 'Technical', level: 'Intermediate', teacherId: 2, teacher: 'Rohan Verma', createdAt: '2026-10-18', description: 'Server-side JavaScript, REST APIs and npm.' },
  { id: 3, name: 'Express.js', category: 'Backend', type: 'Technical', level: 'Intermediate', teacherId: 2, teacher: 'Rohan Verma', createdAt: '2026-10-12', description: 'Routing, middleware and building APIs with Express.' },
  { id: 4, name: 'MySQL', category: 'Database', type: 'Technical', level: 'Beginner', teacherId: 3, teacher: 'Simran Kaur', createdAt: '2026-10-15', description: 'Tables, joins and writing your first queries.' },
  { id: 5, name: 'Data Structures', category: 'Programming', type: 'Academic', level: 'Advanced', teacherId: 3, teacher: 'Simran Kaur', createdAt: '2026-10-02', description: 'Trees, graphs and problem solving for placements.' },
  { id: 6, name: 'Python', category: 'Programming', type: 'Technical', level: 'Intermediate', teacherId: 4, teacher: 'Karan Mehta', createdAt: '2026-10-22', description: 'Python fundamentals, scripting and libraries.' },
  { id: 7, name: 'Machine Learning', category: 'AI / ML', type: 'Technical', level: 'Advanced', teacherId: 4, teacher: 'Karan Mehta', createdAt: '2026-09-28', description: 'Supervised learning and model evaluation basics.' },
  { id: 8, name: 'UI Design', category: 'Design', type: 'Creative', level: 'Intermediate', teacherId: 1, teacher: 'Aditi Sharma', createdAt: '2026-10-10', description: 'Layout, colour and typography for clean interfaces.' },
  { id: 9, name: 'Figma Prototyping', category: 'Design', type: 'Creative', level: 'Beginner', teacherId: 5, teacher: 'Priya Nair', createdAt: '2026-10-21', description: 'Wireframes and clickable prototypes in Figma.' },
  { id: 10, name: 'Public Speaking', category: 'Communication', type: 'Soft Skill', level: 'Intermediate', teacherId: 5, teacher: 'Priya Nair', createdAt: '2026-09-20', description: 'Confident presentations and handling Q&A.' },
  { id: 11, name: 'Video Editing', category: 'Media', type: 'Creative', level: 'Beginner', teacherId: 6, teacher: 'Arjun Rao', createdAt: '2026-10-05', description: 'Cutting, transitions and exporting for social media.' },
  { id: 12, name: 'AutoCAD Basics', category: 'Engineering', type: 'Academic', level: 'Beginner', teacherId: 6, teacher: 'Arjun Rao', createdAt: '2026-09-15', description: '2D drafting commands and drawing setup.' },
  { id: 13, name: 'Resume Writing', category: 'Career', type: 'Soft Skill', level: 'Beginner', teacherId: 5, teacher: 'Priya Nair', createdAt: '2026-10-08', description: 'ATS-friendly resumes and LinkedIn tips.' },
  { id: 14, name: 'Git & GitHub', category: 'Tools', type: 'Technical', level: 'Beginner', teacherId: 2, teacher: 'Rohan Verma', createdAt: '2026-10-24', description: 'Branches, pull requests and team workflows.' },
  { id: 15, name: 'Engineering Mathematics', category: 'Mathematics', type: 'Academic', level: 'Advanced', teacherId: 3, teacher: 'Simran Kaur', createdAt: '2026-09-10', description: 'Calculus and linear algebra exam prep.' }
]

export const SKILL_TYPES = ['Technical', 'Creative', 'Academic', 'Soft Skill']
export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced']

export const mockAdminUsers = [
  { id: 1, name: 'Aditi Sharma', email: 'aditi.sharma@college.edu', status: 'active' },
  { id: 2, name: 'Rohan Verma', email: 'rohan.verma@college.edu', status: 'active' },
  { id: 5, name: 'Priya Nair', email: 'priya.nair@college.edu', status: 'suspended' }
]

export const mockAdminStats = {
  totalUsers: 128,
  activeExchanges: 34,
  completedExchanges: 210,
  reportsOpen: 3
}

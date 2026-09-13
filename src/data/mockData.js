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

export const mockAllSkills = [
  { id: 1, name: 'React.js', category: 'Frontend', taughtBy: 3 },
  { id: 2, name: 'Node.js', category: 'Backend', taughtBy: 2 },
  { id: 3, name: 'MySQL', category: 'Database', taughtBy: 1 },
  { id: 4, name: 'Python', category: 'Programming', taughtBy: 4 },
  { id: 5, name: 'UI Design', category: 'Design', taughtBy: 2 }
]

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

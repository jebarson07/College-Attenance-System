// Mock data — replaces API calls during UI demo / development
// Replace each function with a real api.get/post call in production

export const MOCK_STUDENTS = [
  { id: 's1', name: 'Arjun Mehta', rollNumber: 'CSE2301', department: 'CSE', year: 2, email: 'arjun@college.edu', attendanceOverall: 82 },
  { id: 's2', name: 'Priya Sharma', rollNumber: 'CSE2302', department: 'CSE', year: 2, email: 'priya@college.edu', attendanceOverall: 68 },
  { id: 's3', name: 'Rohan Iyer', rollNumber: 'CSE2303', department: 'CSE', year: 2, email: 'rohan@college.edu', attendanceOverall: 91 },
  { id: 's4', name: 'Sneha Pillai', rollNumber: 'CSE2304', department: 'CSE', year: 2, email: 'sneha@college.edu', attendanceOverall: 73 },
  { id: 's5', name: 'Karthik Nair', rollNumber: 'CSE2305', department: 'CSE', year: 2, email: 'karthik@college.edu', attendanceOverall: 55 },
  { id: 's6', name: 'Divya Menon', rollNumber: 'CSE2306', department: 'CSE', year: 2, email: 'divya@college.edu', attendanceOverall: 88 },
  { id: 's7', name: 'Aditya Rao', rollNumber: 'CSE2307', department: 'CSE', year: 2, email: 'aditya@college.edu', attendanceOverall: 76 },
  { id: 's8', name: 'Meera Balachandran', rollNumber: 'CSE2308', department: 'CSE', year: 2, email: 'meera@college.edu', attendanceOverall: 62 },
]

export const MOCK_SUBJECTS = [
  { id: 'sub1', name: 'Data Structures & Algorithms', code: 'CS201', year: 2, department: 'CSE' },
  { id: 'sub2', name: 'Database Management Systems', code: 'CS202', year: 2, department: 'CSE' },
  { id: 'sub3', name: 'Operating Systems', code: 'CS203', year: 2, department: 'CSE' },
  { id: 'sub4', name: 'Computer Networks', code: 'CS204', year: 2, department: 'CSE' },
  { id: 'sub5', name: 'Software Engineering', code: 'CS205', year: 2, department: 'CSE' },
]

export const MOCK_SUBJECT_ATTENDANCE = [
  { subject: 'Data Structures & Algorithms', code: 'CS201', held: 48, present: 42, pct: 87.5 },
  { subject: 'Database Management Systems', code: 'CS202', held: 40, present: 27, pct: 67.5 },
  { subject: 'Operating Systems', code: 'CS203', held: 44, present: 38, pct: 86.4 },
  { subject: 'Computer Networks', code: 'CS204', held: 36, present: 22, pct: 61.1 },
  { subject: 'Software Engineering', code: 'CS205', held: 30, present: 28, pct: 93.3 },
]

export const MOCK_SESSIONS = [
  { id: 'sess1', subject: 'Data Structures & Algorithms', date: '2026-03-22', startedAt: '09:00', status: 'CLOSED', present: 32, absent: 6 },
  { id: 'sess2', subject: 'Database Management Systems', date: '2026-03-21', startedAt: '11:00', status: 'CLOSED', present: 29, absent: 9 },
  { id: 'sess3', subject: 'Operating Systems', date: '2026-03-20', startedAt: '14:00', status: 'CLOSED', present: 35, absent: 3 },
]

export const MOCK_WAITING_LIST = [
  { id: 'w1', student: { id: 's2', name: 'Priya Sharma', rollNumber: 'CSE2302' }, scannedAt: new Date(Date.now() - 8 * 60000), minutesLeft: 22 },
  { id: 'w2', student: { id: 's5', name: 'Karthik Nair', rollNumber: 'CSE2305' }, scannedAt: new Date(Date.now() - 12 * 60000), minutesLeft: 18 },
]

export const MOCK_NOTIFICATIONS = [
  { id: 'n1', type: 'LOW_ATTENDANCE', subject: 'Computer Networks', pct: 61.1, time: '2 hours ago', read: false },
  { id: 'n2', type: 'LOW_ATTENDANCE', subject: 'Database Management Systems', pct: 67.5, time: 'Yesterday', read: false },
  { id: 'n3', type: 'WAITING_LIST_EXPIRED', subject: 'Operating Systems', time: '2 days ago', read: true },
]

export const MOCK_CALENDAR = (() => {
  const days = []
  const today = new Date()
  for (let i = 0; i < 31; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), i + 1)
    const rand = Math.random()
    days.push({
      date: d,
      status: d > today ? null : rand > 0.8 ? 'absent' : rand > 0.65 ? 'late' : 'present'
    })
  }
  return days
})()

export const MOCK_TEACHERS = [
  { id: 't1', name: 'Dr. Rajesh Kumar', email: 'rajesh@college.edu', department: 'CSE', assignedClass: 'CSE 2nd Year' },
  { id: 't2', name: 'Prof. Anitha Suresh', email: 'anitha@college.edu', department: 'CSE', assignedClass: 'CSE 3rd Year' },
  { id: 't3', name: 'Dr. Vinod Krishnan', email: 'vinod@college.edu', department: 'IT', assignedClass: 'IT 1st Year' },
  { id: 't4', name: 'Prof. Lakshmi Devi', email: 'lakshmi@college.edu', department: 'IT', assignedClass: 'IT 4th Year' },
]

export const MOCK_CLASS_STATS = [
  { class: 'CSE 1st Year', students: 62, avgAttendance: 84, alerts: 3 },
  { class: 'CSE 2nd Year', students: 58, avgAttendance: 78, alerts: 8 },
  { class: 'CSE 3rd Year', students: 55, avgAttendance: 81, alerts: 5 },
  { class: 'CSE 4th Year', students: 52, avgAttendance: 77, alerts: 9 },
  { class: 'IT 1st Year', students: 60, avgAttendance: 86, alerts: 2 },
  { class: 'IT 2nd Year', students: 57, avgAttendance: 73, alerts: 11 },
  { class: 'IT 3rd Year', students: 54, avgAttendance: 80, alerts: 6 },
  { class: 'IT 4th Year', students: 50, avgAttendance: 75, alerts: 8 },
]

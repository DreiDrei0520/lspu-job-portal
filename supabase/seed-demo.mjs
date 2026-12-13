// Demo data seeder for the LSPU-LBC Online Job Portal.
// Usage:
//   SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<key> node supabase/seed-demo.mjs
// Safe to re-run: existing demo users are reused and kv records are upserted.

import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !serviceKey) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.')
  process.exit(1)
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } })

// All demo accounts share this password.
const DEMO_PASSWORD = 'Demo@12345'

const accounts = [
  { key: 'superadmin', email: 'superadmin@lspu.edu.ph', name: 'Dr. Ramon Villanueva', role: 'superadmin' },
  { key: 'admin', email: 'hr.admin@lspu.edu.ph', name: 'Maria Lourdes Bautista', role: 'admin' },
  { key: 'juan', email: 'juan.delacruz@demo.com', name: 'Juan Dela Cruz', role: 'applicant', firstName: 'Juan', middleName: 'Santos', lastName: 'Dela Cruz', phone: '09171234567', address: 'Brgy. Batong Malake, Los Baños, Laguna', birthdate: '1996-04-12' },
  { key: 'angela', email: 'angela.reyes@demo.com', name: 'Angela Reyes', role: 'applicant', firstName: 'Angela', middleName: 'Mercado', lastName: 'Reyes', phone: '09182345678', address: 'Brgy. Anos, Los Baños, Laguna', birthdate: '1994-09-03' },
  { key: 'mark', email: 'mark.garcia@demo.com', name: 'Mark Anthony Garcia', role: 'applicant', firstName: 'Mark Anthony', middleName: 'Lopez', lastName: 'Garcia', phone: '09193456789', address: 'Brgy. Real, Calamba City, Laguna', birthdate: '1998-01-25' },
  { key: 'kristine', email: 'kristine.mendoza@demo.com', name: 'Kristine Mendoza', role: 'applicant', firstName: 'Kristine', middleName: 'Aquino', lastName: 'Mendoza', phone: '09204567890', address: 'Brgy. Mayondon, Los Baños, Laguna', birthdate: '1992-11-08' },
  { key: 'paolo', email: 'paolo.ramos@demo.com', name: 'Paolo Ramos', role: 'applicant', firstName: 'Paolo', middleName: 'Cruz', lastName: 'Ramos', phone: '09215678901', address: 'Brgy. Bayog, Los Baños, Laguna', birthdate: '1997-06-30' },
]

const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString()
const daysAhead = (n) => new Date(Date.now() + n * 86400000).toISOString()
const dateOnly = (iso) => iso.slice(0, 10)

async function findUserByEmail(email) {
  for (let page = 1; page < 20; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 })
    if (error) throw error
    const hit = data.users.find((u) => u.email?.toLowerCase() === email)
    if (hit) return hit
    if (data.users.length < 200) return null
  }
  return null
}

async function ensureUser(acc) {
  const { data, error } = await supabase.auth.admin.createUser({
    email: acc.email,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { name: acc.name, role: acc.role },
  })
  if (!error) return data.user.id
  const existing = await findUserByEmail(acc.email)
  if (!existing) throw error
  return existing.id
}

const records = []
const put = (key, value) => records.push({ key, value })

// Users
const ids = {}
for (const acc of accounts) {
  ids[acc.key] = await ensureUser(acc)
  const { key, ...profile } = acc
  put(`user:${ids[key]}`, {
    id: ids[key],
    ...profile,
    status: 'active',
    createdAt: daysAgo(60),
  })
}
const adminId = ids.admin

// Jobs
const jobs = [
  { slug: 'instructor-it', title: 'Instructor I - Information Technology', category: 'teaching', type: 'full-time', department: 'CCS', placeOfAssignment: 'College of Computer Studies', salary: '₱38,413 (SG 12)', educationLevel: "Master's Degree", qualification: "Bachelor's degree in IT/CS with at least 18 units of MIT/MSCS", experience: 'At least 1 year of teaching or industry experience', training: 'Relevant training in programming or networking', eligibility: 'RA 1080 or CSC Professional (if applicable)', description: 'Handle undergraduate courses in programming, databases and web development. Advise capstone projects and take part in extension activities.', requirements: 'Letter of intent, PDS (CS Form 212), TOR, diploma, certificates of training and employment', deadline: 30 },
  { slug: 'instructor-educ', title: 'Instructor I - Teacher Education', category: 'teaching', type: 'full-time', department: 'CTE', placeOfAssignment: 'College of Teacher Education', salary: '₱38,413 (SG 12)', educationLevel: "Master's Degree", qualification: "Bachelor of Secondary Education with Master's units in Education", experience: 'At least 1 year teaching experience', training: '8 hours of relevant training', eligibility: 'LET Passer (RA 1080)', description: 'Teach professional education subjects and supervise practice teaching students.', requirements: 'Letter of intent, PDS, TOR, PRC license, certificates', deadline: 25 },
  { slug: 'admin-aide', title: 'Administrative Aide IV', category: 'non-teaching', type: 'full-time', department: 'Admin', placeOfAssignment: 'Office of the Campus Director', salary: '₱16,833 (SG 4)', educationLevel: 'Completion of two years in college', qualification: 'Completion of two years studies in college', experience: 'None required', training: 'None required', eligibility: 'CSC Sub-Professional', description: 'Handle records, encode documents and assist with day-to-day office operations.', requirements: 'Letter of intent, PDS, TOR, CSC eligibility', deadline: 20 },
  { slug: 'it-officer', title: 'Information Technology Officer I', category: 'non-teaching', type: 'full-time', department: 'ICT Office', placeOfAssignment: 'Management Information Systems Office', salary: '₱51,304 (SG 19)', educationLevel: "Bachelor's Degree", qualification: "Bachelor's degree in IT, CS or ECE", experience: '2 years of relevant experience', training: '8 hours of relevant training', eligibility: 'CSC Professional', description: 'Maintain campus systems and network infrastructure, and support the online job portal and enrollment system.', requirements: 'Letter of intent, PDS, TOR, certificates of employment', deadline: 35 },
  { slug: 'registrar-clerk', title: 'Registrar Clerk (Contract of Service)', category: 'non-teaching', type: 'contractual', department: 'Registrar', placeOfAssignment: 'Office of the Registrar', salary: '₱18,000/month', educationLevel: "Bachelor's Degree", qualification: 'Any 4-year course', experience: 'Office experience is an advantage', training: 'Not applicable', eligibility: 'Not applicable', description: 'Process student records, transcripts and certifications.', requirements: 'Resume, TOR, valid ID', deadline: 15 },
  { slug: 'part-time-math', title: 'Part-time Lecturer - Mathematics', category: 'teaching', type: 'part-time', department: 'CAS', placeOfAssignment: 'College of Arts and Sciences', salary: '₱250/hour', educationLevel: "Bachelor's Degree", qualification: 'BS Mathematics or BSEd Math', experience: 'Teaching experience preferred', training: 'Not applicable', eligibility: 'LET Passer preferred', description: 'Handle General Education mathematics courses (Mathematics in the Modern World).', requirements: 'Letter of intent, PDS, TOR', deadline: 10 },
]
const jobIds = {}
jobs.forEach((j, i) => {
  const { slug, deadline, ...fields } = j
  const id = `job:${1760000000000 + i}`
  jobIds[slug] = id
  put(id, {
    id,
    ...fields,
    location: 'Los Baños',
    deadline: dateOnly(daysAhead(deadline)),
    status: 'active',
    createdBy: adminId,
    createdAt: daysAgo(40 - i * 3),
  })
})
const jobById = Object.fromEntries(jobs.map((j) => [jobIds[j.slug], j]))

// Applications
const educationFor = (course, school, honors = '') => [
  { id: '1', level: 'College', course, school, from: '2014', to: '2018', units: 'Graduate', yearGraduated: '2018', honors },
]
const workFor = (position, company, from, to) => [
  { id: '1', position, company, from, to, salary: '22,000', grade: 'n/a', appointmentStatus: 'Contractual', governmentService: 'No' },
]

const apps = [
  { who: 'juan', job: 'instructor-it', status: 'pending', ago: 3, edu: educationFor('BS Computer Science', 'LSPU Los Baños', 'Cum Laude'), work: workFor('Junior Web Developer', 'Accenture Philippines', '2019-01-07', '2024-03-15') },
  { who: 'angela', job: 'instructor-educ', status: 'under review', ago: 8, edu: educationFor('Bachelor of Secondary Education - English', 'UPLB'), work: workFor('Teacher I', 'Los Baños National High School', '2018-06-01', '2025-05-31') },
  { who: 'mark', job: 'it-officer', status: 'interview scheduled', ago: 12, edu: educationFor('BS Information Technology', 'LSPU Santa Cruz'), work: workFor('Network Administrator', 'PLDT Enterprise', '2020-02-03', '2025-08-29'), interview: { interviewDate: daysAhead(4), interviewVenue: 'HR Conference Room, Admin Building', interviewNotes: 'Please bring original copies of your TOR and certificates.' } },
  { who: 'kristine', job: 'instructor-it', status: 'hired', ago: 30, edu: educationFor('BS Information Technology', 'Colegio de San Juan de Letran', 'Magna Cum Laude'), work: workFor('Instructor', 'STI College Calamba', '2017-06-01', '2025-05-31') },
  { who: 'paolo', job: 'admin-aide', status: 'rejected', ago: 20, edu: educationFor('BS Office Administration', 'Laguna College'), work: workFor('Office Clerk', 'Municipal Hall of Bay', '2021-03-01', '2024-12-31') },
  { who: 'juan', job: 'it-officer', status: 'under review', ago: 6, edu: educationFor('BS Computer Science', 'LSPU Los Baños', 'Cum Laude'), work: workFor('Junior Web Developer', 'Accenture Philippines', '2019-01-07', '2024-03-15') },
  { who: 'angela', job: 'part-time-math', status: 'pending', ago: 1, edu: educationFor('Bachelor of Secondary Education - English', 'UPLB'), work: workFor('Teacher I', 'Los Baños National High School', '2018-06-01', '2025-05-31') },
]
const accByKey = Object.fromEntries(accounts.map((a) => [a.key, a]))
const appIds = []
apps.forEach((a, i) => {
  const acc = accByKey[a.who]
  const job = jobById[jobIds[a.job]]
  const id = `application:${1760100000000 + i}`
  appIds.push(id)
  const createdAt = daysAgo(a.ago)
  put(id, {
    id,
    jobId: jobIds[a.job],
    jobTitle: job.title,
    jobCategory: job.category,
    applicantId: ids[a.who],
    applicantName: [acc.firstName, acc.middleName, acc.lastName].join(' '),
    applicantEmail: acc.email,
    email: acc.email,
    firstName: acc.firstName,
    middleName: acc.middleName,
    lastName: acc.lastName,
    phone: acc.phone,
    educations: a.edu,
    workExperiences: a.work,
    agreedToDeclaration: true,
    status: a.status,
    submittedAt: createdAt,
    createdAt,
    ...(a.status !== 'pending' ? { updatedAt: daysAgo(Math.max(a.ago - 2, 0)) } : {}),
    ...(a.interview || {}),
  })

  put(`notification:${1760200000000 + i}`, {
    id: `notification:${1760200000000 + i}`,
    type: 'new_application',
    applicationId: id,
    message: `New application received for job: ${job.title}`,
    createdAt,
    read: a.status !== 'pending',
  })
  if (a.status !== 'pending') {
    put(`notification:${1760300000000 + i}`, {
      id: `notification:${1760300000000 + i}`,
      type: 'status_update',
      userId: ids[a.who],
      applicationId: id,
      message: `Your application status has been updated to: ${a.status}`,
      createdAt: daysAgo(Math.max(a.ago - 2, 0)),
      read: false,
    })
  }
})

// Evaluations (teaching-style rubric, matching the admin evaluation form)
function evaluation(i, appIndex, s) {
  const a = apps[appIndex]
  const acc = accByKey[a.who]
  const job = jobById[jobIds[a.job]]
  const total = s.education + s.experience + s.training + s.eligibility + s.accomplishments + s.potential
  const id = `evaluation:${1760400000000 + i}`
  put(id, {
    id,
    applicationId: appIds[appIndex],
    applicantId: ids[a.who],
    applicantName: [acc.firstName, acc.middleName, acc.lastName].join(' '),
    position: job.title,
    jobCategory: job.category,
    evaluationType: job.category,
    evaluatedBy: adminId,
    evaluatorName: 'Maria Lourdes Bautista',
    education: { score: s.education, total: 40, relevance: s.education - 5, masteralUnits: 5, doctoralUnits: 0 },
    experience: { score: s.experience, total: 20, years: 5, additional: 0 },
    training: { score: s.training, total: 10, relevance: s.training, additional: 0 },
    eligibility: { score: s.eligibility, points: s.eligibility },
    accomplishments: { score: s.accomplishments, points: s.accomplishments },
    potential: { score: s.potential, interviewTotal: 60, communication: 8, analytical: 8, leadership: 7, personality: 9, relationship: 8, jobFit: 9, achievement: 7, aptitudeTest: 4 },
    summary: { ...s, total },
    educationScore: s.education, educationPoints: s.education,
    experienceScore: s.experience, experiencePoints: s.experience,
    trainingScore: s.training, trainingPoints: s.training,
    eligibilityScore: s.eligibility, eligibilityPoints: s.eligibility,
    accomplishmentsScore: s.accomplishments, accomplishmentsPoints: s.accomplishments,
    potentialScore: s.potential, potentialPoints: s.potential,
    totalScore: total,
    remarks: s.remarks,
    recommendation: s.recommendation,
    evaluatedAt: daysAgo(a.ago - 3),
    createdAt: daysAgo(a.ago - 3),
  })
}
evaluation(0, 3, { education: 38, experience: 18, training: 9, eligibility: 10, accomplishments: 4, potential: 13, remarks: 'Strong teaching background and excellent demo lesson.', recommendation: 'Recommended for appointment' })
evaluation(1, 2, { education: 30, experience: 15, training: 7, eligibility: 10, accomplishments: 3, potential: 11, remarks: 'Solid networking experience; for final interview.', recommendation: 'Proceed to panel interview' })
evaluation(2, 1, { education: 32, experience: 17, training: 8, eligibility: 10, accomplishments: 3, potential: 12, remarks: 'Licensed teacher with 7 years of experience.', recommendation: 'For further evaluation' })

const { error } = await supabase.from('kv_store_cc72773f').upsert(records)
if (error) throw error

const count = (p) => records.filter((r) => r.key.startsWith(p)).length
console.log(`Seeded: ${count('user:')} users, ${count('job:')} jobs, ${count('application:')} applications, ${count('evaluation:')} evaluations, ${count('notification:')} notifications`)
console.log(`Demo password for every account: ${DEMO_PASSWORD}`)
for (const a of accounts) console.log(`  ${a.role.padEnd(10)} ${a.email}`)

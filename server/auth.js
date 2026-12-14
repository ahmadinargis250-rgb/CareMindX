import express from 'express'
import { ObjectId } from 'mongodb'
import { connectAuthDb } from './auth-store.js'
import { createSessionToken, hashPassword, hashSessionToken, verifyPassword } from './auth-crypto.js'
import { isEmailConfigured, sendAccountEmail } from './email.js'

const PORT = Number(process.env.AUTH_PORT) || 4000
const configuredSessionTtl = Number(process.env.SESSION_TTL_HOURS)
const SESSION_TTL_HOURS = Number.isFinite(configuredSessionTtl) &&
  configuredSessionTtl >= 1 && configuredSessionTtl <= 720
  ? configuredSessionTtl
  : 8
const SESSION_TTL_MS = SESSION_TTL_HOURS * 60 * 60 * 1000
const ACCOUNT_TOKEN_TTL_MS = 60 * 60 * 1000
const COOKIE_NAME = 'cmx_session'
const app = express()
const loginAttempts = new Map()
const registrationAttempts = new Map()
const emailActionAttempts = new Map()

setInterval(() => {
  const now = Date.now()
  for (const [ip, times] of loginAttempts) {
    const recent = times.filter((time) => now - time < 15 * 60_000)
    if (recent.length) loginAttempts.set(ip, recent)
    else loginAttempts.delete(ip)
  }
  for (const [ip, times] of registrationAttempts) {
    const recent = times.filter((time) => now - time < 60 * 60_000)
    if (recent.length) registrationAttempts.set(ip, recent)
    else registrationAttempts.delete(ip)
  }
  for (const [ip, times] of emailActionAttempts) {
    const recent = times.filter((time) => now - time < 60 * 60_000)
    if (recent.length) emailActionAttempts.set(ip, recent)
    else emailActionAttempts.delete(ip)
  }
}, 15 * 60_000).unref()

app.disable('x-powered-by')
app.use(express.json({ limit: '5mb' }))

function getSessionToken(req) {
  const cookie = req.headers.cookie?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`))
  return cookie?.slice(COOKIE_NAME.length + 1) || ''
}

function setSessionCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_MS,
  })
}

function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    isEmailVerified: user.isEmailVerified,
    phone: user.phone || '',
    profilePicture: user.profilePicture || '',
    dateOfBirth: user.dateOfBirth || null,
    bio: user.bio || '',
    professionalProfile: user.professionalProfile || null,
    psychologistApprovalStatus: user.psychologistApprovalStatus || null,
    psychologistReviewNote: user.psychologistReviewNote || '',
    createdAt: user.createdAt || null,
    profileComplete: user.profileComplete === true,
    patientProfile: user.patientProfile || null,
    profileUpdatedAt: user.profileUpdatedAt || null,
    loginCount: user.loginCount || 0,
    lastLoginAt: user.lastLoginAt || null,
    consents: user.consents || {},
    consentUpdatedAt: user.consentUpdatedAt || null,
  }
}

function validEmail(value) {
  return typeof value === 'string' &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function writeAdminAuditLog(db, adminId, action, resourceType, resourceId, details = {}) {
  await db.collection('auditLogs').insertOne({
    adminId,
    action,
    resourceType,
    resourceId: resourceId?.toString() || null,
    details,
    createdAt: new Date(),
  })
}

async function auditSuccessfulAdminChange(req, res, action, resourceType, resourceId, details = {}) {
  try {
    await writeAdminAuditLog(req.db, req.user._id, action, resourceType, resourceId, details)
    return true
  } catch (error) {
    console.error('[auth] admin change succeeded but audit logging failed:', error?.name || 'Error', error?.code || '')
    res.status(503).json({ error: 'The change was saved, but its activity log could not be recorded. Do not retry; contact support.' })
    return false
  }
}

function allowLoginAttempt(ip) {
  const now = Date.now()
  const recent = (loginAttempts.get(ip) || []).filter((time) => now - time < 15 * 60_000)
  if (recent.length) loginAttempts.set(ip, recent)
  else loginAttempts.delete(ip)
  return recent.length < 10
}

function recordLoginFailure(ip) {
  const recent = loginAttempts.get(ip) || []
  recent.push(Date.now())
  loginAttempts.set(ip, recent)
}

function allowPsychologistRegistration(ip) {
  const now = Date.now()
  const recent = (registrationAttempts.get(ip) || []).filter((time) => now - time < 60 * 60_000)
  if (recent.length) registrationAttempts.set(ip, recent)
  else registrationAttempts.delete(ip)
  return recent.length < 5
}

function recordPsychologistRegistration(ip) {
  const recent = registrationAttempts.get(ip) || []
  recent.push(Date.now())
  registrationAttempts.set(ip, recent)
}

function allowEmailAction(ip) {
  const now = Date.now()
  const recent = (emailActionAttempts.get(ip) || []).filter((time) => now - time < 60 * 60_000)
  if (recent.length >= 5) {
    emailActionAttempts.set(ip, recent)
    return false
  }
  recent.push(now)
  emailActionAttempts.set(ip, recent)
  return true
}

async function issueAccountToken(db, user, purpose, actionPath, subject) {
  const tokens = db.collection('accountTokens')
  const token = createSessionToken()
  const tokenHash = hashSessionToken(token)
  const now = new Date()
  await tokens.deleteMany({ userId: user._id, purpose })
  await tokens.insertOne({
    userId: user._id,
    purpose,
    tokenHash,
    createdAt: now,
    expiresAt: new Date(now.getTime() + ACCOUNT_TOKEN_TTL_MS),
  })
  try {
    await sendAccountEmail({ to: user.email, subject, actionPath, token })
  } catch (error) {
    await tokens.deleteOne({ tokenHash })
    const deliveryError = new Error('Account email delivery failed.', { cause: error })
    deliveryError.code = 'EMAIL_DELIVERY_FAILED'
    throw deliveryError
  }
}

async function requireAuth(req, res, next) {
  try {
    const token = getSessionToken(req)
    if (!token) return res.status(401).json({ error: 'Please sign in to continue.' })

    const tokenHash = hashSessionToken(token)
    const session = await req.db.collection('sessions').findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
    })
    if (!session) {
      clearSessionCookie(res)
      return res.status(401).json({ error: 'Your session has expired. Please sign in again.' })
    }

    const user = await req.db.collection('users').findOne({
      _id: session.userId,
      isActive: true,
      $or: [
        { role: { $ne: 'psychologist' } },
        { role: 'psychologist', isEmailVerified: true, psychologistApprovalStatus: 'approved' },
      ],
    })
    if (!user) {
      await req.db.collection('sessions').deleteOne({ _id: session._id })
      clearSessionCookie(res)
      return res.status(401).json({ error: 'This account is unavailable.' })
    }

    req.user = user
    req.session = session
    return next()
  } catch (error) {
    return next(error)
  }
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator access is required.' })
  }
  return next()
}

function requirePatient(req, res, next) {
  if (req.user.role !== 'patient') {
    return res.status(403).json({ error: 'Patient access is required.' })
  }
  return next()
}

app.use((req, _res, next) => {
  req.db = app.locals.db
  next()
})

app.get('/api/auth/health', (_req, res) => {
  res.json({ ok: true })
})

app.post('/api/auth/register', async (req, res) => {
  const body = req.body || {}
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
  const password = body.password
  const dateOfBirth = typeof body.dateOfBirth === 'string' && body.dateOfBirth
    ? new Date(`${body.dateOfBirth}T00:00:00.000Z`)
    : null
  const gender = typeof body.gender === 'string' ? body.gender : ''

  if (fullName.length < 2 || fullName.length > 100 ||
    !validEmail(email) || phone.length > 40 ||
    typeof password !== 'string' || password.length < 12 || password.length > 72 ||
    body.acceptTerms !== true || body.acceptPrivacy !== true ||
    (dateOfBirth && (Number.isNaN(dateOfBirth.getTime()) || dateOfBirth > new Date())) ||
    (gender && !['female', 'male', 'non-binary', 'other', 'prefer-not-to-say'].includes(gender))) {
    return res.status(400).json({ error: 'Enter valid account details and accept the Terms and Privacy Policy.' })
  }
  if (!allowPsychologistRegistration(req.ip)) {
    return res.status(429).json({ error: 'Too many account attempts. Please wait and try again.' })
  }
  recordPsychologistRegistration(req.ip)

  try {
    await req.db.collection('users').insertOne({
      fullName,
      email,
      phone,
      passwordHash: await hashPassword(password),
      role: 'patient',
      isActive: true,
      isEmailVerified: true,
      dateOfBirth: dateOfBirth || null,
      gender: gender || '',
      createdAt: new Date(),
      updatedAt: new Date(),
      profileComplete: false,
      patientProfile: null,
    })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ error: 'An account with that email address already exists.' })
    }
    throw error
  }

  return res.status(201).json({ message: 'Account created. You can sign in now.' })
})

app.post('/api/auth/psychologists/register', async (req, res) => {
  const body = req.body || {}
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
  const password = body.password
  const qualification = typeof body.qualification === 'string' ? body.qualification.trim() : ''
  const specialization = typeof body.specialization === 'string' ? body.specialization.trim() : ''
  const licenseNumber = typeof body.licenseNumber === 'string' ? body.licenseNumber.trim() : ''
  const bio = typeof body.bio === 'string' ? body.bio.trim() : ''
  const experienceYears = body.experienceYears

  if (fullName.length < 2 || fullName.length > 100 ||
    !validEmail(email) || phone.length < 3 || phone.length > 40 ||
    typeof password !== 'string' || password.length < 12 || password.length > 72 ||
    qualification.length < 2 || qualification.length > 160 ||
    specialization.length < 2 || specialization.length > 160 ||
    licenseNumber.length < 2 || licenseNumber.length > 160 ||
    !Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 70 ||
    bio.length > 1000 || body.acceptTerms !== true) {
    return res.status(400).json({ error: 'Enter valid account details and accept the verification terms.' })
  }
  if (!isEmailConfigured()) {
    return res.status(503).json({ error: 'Email delivery is not configured. Set SMTP_URL and SMTP_FROM before submitting an application.' })
  }
  if (!allowPsychologistRegistration(req.ip)) {
    return res.status(429).json({ error: 'Too many application attempts. Please wait and try again later.' })
  }
  recordPsychologistRegistration(req.ip)

  const users = req.db.collection('users')
  const now = new Date()
  let insertedUser
  try {
    insertedUser = await users.insertOne({
      fullName,
      email,
      phone,
      passwordHash: await hashPassword(password),
      role: 'psychologist',
      isActive: false,
      isEmailVerified: false,
      psychologistApprovalStatus: 'pending',
      professionalProfile: { qualification, specialization, experienceYears, licenseNumber, bio },
      createdAt: now,
      updatedAt: now,
    })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ error: 'An account with that email address already exists.' })
    }
    throw error
  }

  try {
    await req.db.collection('psychologistApplications').insertOne({
      userId: insertedUser.insertedId,
      fullName,
      email,
      phone,
      professionalProfile: { qualification, specialization, experienceYears, licenseNumber, bio },
      status: 'pending',
      acceptedTermsAt: now,
      createdAt: now,
      updatedAt: now,
    })
  } catch (error) {
    await users.deleteOne({ _id: insertedUser.insertedId })
    throw error
  }

  try {
    await issueAccountToken(
      req.db,
      { _id: insertedUser.insertedId, email },
      'email-verification',
      '/verify-email',
      'Verify your CareMindX email',
    )
  } catch (error) {
    await req.db.collection('psychologistApplications').deleteOne({ userId: insertedUser.insertedId })
    await users.deleteOne({ _id: insertedUser.insertedId })
    if (error?.code === 'EMAIL_DELIVERY_FAILED') {
      console.error('[auth] psychologist verification email delivery failed:', error?.cause?.code || error?.name || 'Error')
      return res.status(503).json({ error: 'Could not send the verification email. Please try again later.' })
    }
    throw error
  }

  return res.status(201).json({ message: 'Your application was submitted for administrator review.' })
})

app.post('/api/auth/forgot-password', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' })
  if (!isEmailConfigured()) {
    return res.status(503).json({ error: 'Email delivery is not configured. Set SMTP_URL and SMTP_FROM to enable password recovery.' })
  }
  if (!allowEmailAction(req.ip)) {
    return res.status(429).json({ error: 'Too many email requests. Please wait and try again.' })
  }

  const user = await req.db.collection('users').findOne({ email, isActive: true })
  if (user) {
    try {
      await issueAccountToken(req.db, user, 'password-reset', '/reset-password', 'Reset your CareMindX password')
    } catch (error) {
      if (error?.code !== 'EMAIL_DELIVERY_FAILED') throw error
      console.error('[auth] password reset email delivery failed:', error?.cause?.code || error?.name || 'Error')
      return res.status(503).json({ error: 'Could not send the recovery email. Please try again later.' })
    }
  }
  return res.json({ message: 'If an active account exists for that address, a recovery link has been sent.' })
})

app.post('/api/auth/reset-password', async (req, res) => {
  const { token, password } = req.body || {}
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{40,50}$/.test(token) ||
    typeof password !== 'string' || password.length < 12 || password.length > 72) {
    return res.status(400).json({ error: 'The password reset link is invalid or expired, or the password is not valid.' })
  }

  const reset = await req.db.collection('accountTokens').findOneAndDelete({
    tokenHash: hashSessionToken(token),
    purpose: 'password-reset',
    expiresAt: { $gt: new Date() },
  })
  if (!reset) return res.status(400).json({ error: 'The password reset link is invalid or expired.' })

  const result = await req.db.collection('users').updateOne(
    { _id: reset.userId, isActive: true },
    { $set: { passwordHash: await hashPassword(password), updatedAt: new Date() } },
  )
  if (!result.matchedCount) return res.status(400).json({ error: 'The password reset link is invalid or expired.' })
  await Promise.all([
    req.db.collection('sessions').deleteMany({ userId: reset.userId }),
    req.db.collection('accountTokens').deleteMany({ userId: reset.userId }),
  ])
  return res.json({ message: 'Password updated. Sign in with your new password.' })
})

app.post('/api/auth/verify-email', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' })
  if (!isEmailConfigured()) {
    return res.status(503).json({ error: 'Email delivery is not configured. Set SMTP_URL and SMTP_FROM to enable verification emails.' })
  }
  if (!allowEmailAction(req.ip)) {
    return res.status(429).json({ error: 'Too many email requests. Please wait and try again.' })
  }

  const user = await req.db.collection('users').findOne({ email, isEmailVerified: { $ne: true } })
  if (user) {
    try {
      await issueAccountToken(req.db, user, 'email-verification', '/verify-email', 'Verify your CareMindX email')
    } catch (error) {
      if (error?.code !== 'EMAIL_DELIVERY_FAILED') throw error
      console.error('[auth] verification email delivery failed:', error?.cause?.code || error?.name || 'Error')
      return res.status(503).json({ error: 'Could not send the verification email. Please try again later.' })
    }
  }
  return res.json({ message: 'If the address needs verification, a verification link has been sent.' })
})

app.get('/api/auth/verify-email', async (req, res) => {
  const token = req.query.token
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{40,50}$/.test(token)) {
    return res.status(400).json({ error: 'The verification link is invalid or expired.' })
  }
  const verification = await req.db.collection('accountTokens').findOne({
    tokenHash: hashSessionToken(token),
    purpose: 'email-verification',
    expiresAt: { $gt: new Date() },
  })
  if (!verification) return res.status(400).json({ error: 'The verification link is invalid or expired.' })
  if (verification.usedAt) return res.json({ message: 'Your email address has been verified.' })

  const result = await req.db.collection('users').updateOne(
    { _id: verification.userId },
    [{
      $set: {
        isEmailVerified: true,
        isActive: {
          $cond: [
            { $and: [{ $eq: ['$role', 'psychologist'] }, { $eq: ['$psychologistApprovalStatus', 'approved'] }] },
            true,
            '$isActive',
          ],
        },
        updatedAt: new Date(),
      },
    }],
  )
  if (!result.matchedCount) return res.status(400).json({ error: 'The verification link is invalid or expired.' })
  await req.db.collection('accountTokens').updateOne(
    { _id: verification._id, usedAt: { $exists: false } },
    { $set: { usedAt: new Date() } },
  )
  return res.json({ message: 'Your email address has been verified.' })
})

app.post('/api/auth/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const password = req.body?.password
  if (!validEmail(email) || typeof password !== 'string' || password.length === 0) {
    return res.status(400).json({ error: 'Enter a valid email address and password.' })
  }

  if (!allowLoginAttempt(req.ip)) {
    return res.status(429).json({ error: 'Too many sign-in attempts. Please wait and try again.' })
  }

  const user = await req.db.collection('users').findOne({ email })
  const passwordMatches = await verifyPassword(password, user?.passwordHash)
  const requestedRole = req.body?.role
  if (!user || !user.isActive || !passwordMatches ||
    (user.role === 'psychologist' && (!user.isEmailVerified || user.psychologistApprovalStatus !== 'approved')) ||
    (requestedRole && requestedRole !== user.role)) {
    recordLoginFailure(req.ip)
    return res.status(401).json({ error: 'The email or password is incorrect.' })
  }
  loginAttempts.delete(req.ip)

  const now = new Date()
  const token = createSessionToken()
  const sessionResult = await req.db.collection('sessions').insertOne({
    tokenHash: hashSessionToken(token),
    userId: user._id,
    createdAt: now,
    expiresAt: new Date(now.getTime() + SESSION_TTL_MS),
  })
  if (user.role === 'patient') {
    try {
      await req.db.collection('users').updateOne(
        { _id: user._id },
        { $inc: { loginCount: 1 }, $set: { lastLoginAt: now } },
      )
      user.loginCount = (user.loginCount || 0) + 1
      user.lastLoginAt = now
    } catch (error) {
      await req.db.collection('sessions').deleteOne({ _id: sessionResult.insertedId })
      throw error
    }
  }
  if (user.role === 'admin') {
    try {
      await writeAdminAuditLog(req.db, user._id, 'admin.login', 'session', sessionResult.insertedId)
    } catch (error) {
      await req.db.collection('sessions').deleteOne({ _id: sessionResult.insertedId })
      throw error
    }
  }
  setSessionCookie(res, token)
  return res.json({ user: publicUser(user) })
})

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) })
})

app.post('/api/auth/refresh', requireAuth, async (req, res) => {
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)
  await req.db.collection('sessions').updateOne(
    { _id: req.session._id },
    { $set: { expiresAt } },
  )
  setSessionCookie(res, getSessionToken(req))
  res.json({ ok: true })
})

app.get('/api/patient/dashboard', requireAuth, requirePatient, async (req, res) => {
  const db = req.db
  const patientId = req.user._id
  const now = new Date()
  const [appointments, moodEntries, notifications, _records, aiUsage] = await Promise.all([
    db.collection('appointments').find({ patientId }).sort({ date: 1, time: 1 }).toArray(),
    db.collection('moodEntries').find({ patientId }).sort({ recordedAt: -1 }).limit(30).toArray(),
    db.collection('notifications').find({ patientId }).sort({ createdAt: -1 }).limit(20).toArray(),
    db.collection('healthRecords').find({ patientId }).sort({ uploadedAt: -1 }).limit(20).toArray(),
    db.collection('aiUsage').findOne({ patientId }),
  ])
  const upcoming = appointments.filter((item) => item.status !== 'Completed' && item.status !== 'Cancelled' && item.status !== 'Rejected' && new Date(`${item.date}T${item.time}:00`) >= now)
  const nextAppointment = upcoming[0] || null
  const requiredProfileFields = ['fullName', 'dateOfBirth', 'country', 'city', 'phone']
  const profile = req.user.patientProfile || {}
  const completedFields = requiredProfileFields.filter((field) => Boolean(field === 'fullName' ? req.user.fullName : profile[field])).length
  const profileCompletion = Math.round((completedFields / requiredProfileFields.length) * 100)

  res.json({
    profile: {
      fullName: req.user.fullName,
      email: req.user.email,
      phone: req.user.phone || '',
      profilePicture: req.user.profilePicture || '',
      profileComplete: req.user.profileComplete === true,
      profileCompletion,
      profileUpdatedAt: req.user.profileUpdatedAt || req.user.updatedAt || null,
      loginCount: req.user.loginCount || 0,
      lastLoginAt: req.user.lastLoginAt || null,
      ...profile,
      consents: req.user.consents || {},
    },
    nextAppointment,
    appointments: {
      total: appointments.length,
      completed: appointments.filter((item) => item.status === 'Completed').length,
      upcoming: upcoming.length,
    },
    recentActivities: notifications.slice(0, 6),
    moodEntries: moodEntries.map((item) => ({ id: item._id.toString(), mood: item.mood, notes: item.notes || '', recordedAt: item.recordedAt })),
    aiUsage: aiUsage ? { conversations: aiUsage.conversations || 0, messages: aiUsage.messages || 0 } : { conversations: 0, messages: 0 },
  })
})

app.patch('/api/patient/profile', requireAuth, requirePatient, async (req, res) => {
  const body = req.body || {}
  const profile = body.patientProfile && typeof body.patientProfile === 'object' ? body.patientProfile : body
  const fullName = typeof profile.fullName === 'string' ? profile.fullName.trim() : req.user.fullName
  if (fullName.length < 2 || fullName.length > 100) {
    return res.status(400).json({ error: 'Enter a valid full name.' })
  }
  const phone = typeof profile.phone === 'string' ? profile.phone.trim() : (req.user.phone || '')
  if (phone.length > 40) return res.status(400).json({ error: 'Enter a valid phone number.' })

  const dateOfBirth = typeof profile.dateOfBirth === 'string' && profile.dateOfBirth
    ? new Date(`${profile.dateOfBirth}T00:00:00.000Z`)
    : req.user.dateOfBirth || null
  if (dateOfBirth && (Number.isNaN(dateOfBirth.getTime()) || dateOfBirth > new Date())) {
    return res.status(400).json({ error: 'Enter a valid date of birth.' })
  }
  const allowedGenders = ['', 'female', 'male', 'non-binary', 'other', 'prefer-not-to-say']
  const gender = typeof profile.gender === 'string' ? profile.gender : (req.user.gender || '')
  if (!allowedGenders.includes(gender)) return res.status(400).json({ error: 'Invalid gender selection.' })

  const listFields = ['existingConditions', 'previousHistory', 'currentMedications', 'allergies', 'previousSurgeries', 'mentalSupportAreas', 'mentalGoals']
  const protectedFields = new Set([
    'bloodGroup', 'height', 'weight', 'existingConditions', 'previousHistory',
    'currentMedications', 'allergies', 'previousSurgeries', 'stressLevel',
    'sleepQuality', 'mood', 'emotionalConcerns', 'mentalSupportAreas',
    'mentalGoals', 'emergencyName', 'emergencyRelationship', 'emergencyPhone',
  ])
  const consentFields = ['privacy', 'terms', 'healthData', 'aiDisclaimer', 'storeHealthData']
  const consents = Object.fromEntries(consentFields.map((field) => [
    field,
    typeof body.consents?.[field] === 'boolean' ? body.consents[field] : req.user.consents?.[field] === true,
  ]))
  if (body.complete === true && (!consents.privacy || !consents.terms)) {
    return res.status(400).json({ error: 'Accept the Privacy Policy and Terms and Conditions before completing your profile.' })
  }
  const canStoreHealthInfo = consents.healthData && consents.storeHealthData
  const cleanProfile = {}
  for (const [key, value] of Object.entries(profile)) {
    if (key === 'fullName' || key === 'phone' || key === 'dateOfBirth' || key === 'gender') continue
    if (protectedFields.has(key) && !canStoreHealthInfo) continue
    if (typeof value === 'string') cleanProfile[key] = value.trim().slice(0, 4000)
    else if (listFields.includes(key) && Array.isArray(value)) cleanProfile[key] = value.map((item) => String(item).slice(0, 100)).slice(0, 30)
  }
  cleanProfile.fullName = fullName
  cleanProfile.phone = phone
  cleanProfile.dateOfBirth = profile.dateOfBirth || (req.user.dateOfBirth ? req.user.dateOfBirth.toISOString().slice(0, 10) : '')
  cleanProfile.gender = gender

  const requiredComplete = Boolean(cleanProfile.fullName && cleanProfile.dateOfBirth && cleanProfile.country && cleanProfile.city)
  const now = new Date()
  await req.db.collection('users').updateOne(
    { _id: req.user._id },
    {
      $set: {
        fullName,
        phone,
        dateOfBirth: dateOfBirth,
        gender,
        profilePicture: typeof profile.profilePicture === 'string' ? profile.profilePicture : (req.user.profilePicture || ''),
        patientProfile: cleanProfile,
        consents,
        profileComplete: body.complete === true ? requiredComplete : (req.user.profileComplete === true),
        profileUpdatedAt: now,
        consentUpdatedAt: now,
        updatedAt: now,
      },
    },
  )
  const updated = await req.db.collection('users').findOne({ _id: req.user._id })
  await req.db.collection('auditLogs').insertOne({
    adminId: req.user._id,
    action: 'patient.profile_updated',
    resourceType: 'patientProfile',
    resourceId: req.user._id.toString(),
    details: { profileComplete: updated.profileComplete === true },
    createdAt: now,
  }).catch(() => {})
  res.json({ user: publicUser(updated), profileComplete: updated.profileComplete === true })
})

app.get('/api/patient/psychologists', requireAuth, requirePatient, async (req, res) => {
  const psychologists = await req.db.collection('users').find({
    role: 'psychologist',
    isActive: true,
    psychologistApprovalStatus: 'approved',
  }, { projection: { passwordHash: 0, sessions: 0 } }).sort({ fullName: 1 }).toArray()
  res.json({
    psychologists: psychologists.map((person) => ({
      id: person._id.toString(),
      name: person.fullName,
      photo: person.profilePicture || '',
      phone: person.phone || '',
      ...person.professionalProfile,
    })),
  })
})

app.get('/api/patient/appointments', requireAuth, requirePatient, async (req, res) => {
  const appointments = await req.db.collection('appointments').find({ patientId: req.user._id }).sort({ date: 1, time: 1 }).toArray()
  res.json({ appointments })
})

app.post('/api/patient/appointments', requireAuth, requirePatient, async (req, res) => {
  const body = req.body || {}
  const psychologistId = typeof body.psychologistId === 'string' ? body.psychologistId : ''
  const date = typeof body.date === 'string' ? body.date : ''
  const time = typeof body.time === 'string' ? body.time : ''
  const consultationType = ['Online Consultation', 'In-Person Consultation'].includes(body.consultationType) ? body.consultationType : ''
  if (!ObjectId.isValid(psychologistId) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time) || !consultationType) {
    return res.status(400).json({ error: 'Select a verified psychologist, date, time, and consultation type.' })
  }
  const psychologist = await req.db.collection('users').findOne({
    _id: new ObjectId(psychologistId),
    role: 'psychologist',
    isActive: true,
    psychologistApprovalStatus: 'approved',
  })
  if (!psychologist) return res.status(404).json({ error: 'That psychologist is not currently available.' })
  const requestedAt = new Date(`${date}T${time}:00`)
  if (Number.isNaN(requestedAt.getTime()) || requestedAt <= new Date()) {
    return res.status(400).json({ error: 'Choose a future appointment date and time.' })
  }
  const conflict = await req.db.collection('appointments').findOne({
    psychologistId: psychologist._id,
    date,
    time,
    status: { $nin: ['Cancelled', 'Rejected'] },
  })
  if (conflict) return res.status(409).json({ error: 'That time slot is no longer available.' })
  const now = new Date()
  const result = await req.db.collection('appointments').insertOne({
    patientId: req.user._id,
    patientName: req.user.fullName,
    psychologistId: psychologist._id,
    psychologistName: psychologist.fullName,
    date,
    time,
    consultationType,
    message: typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '',
    status: 'Pending',
    createdAt: now,
    updatedAt: now,
  })
  await req.db.collection('notifications').insertOne({
    patientId: req.user._id,
    title: 'Appointment request sent',
    message: `Your request with ${psychologist.fullName} is pending review.`,
    type: 'appointment',
    read: false,
    createdAt: now,
  })
  res.status(201).json({
    appointment: {
      id: result.insertedId.toString(),
      patientId: req.user._id,
      patientName: req.user.fullName,
      psychologistId: psychologist._id,
      psychologistName: psychologist.fullName,
      date,
      time,
      consultationType,
      message: typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '',
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    },
  })
})

app.patch('/api/patient/appointments/:id', requireAuth, requirePatient, async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid appointment ID.' })
  const action = req.body?.action
  if (!['cancel', 'reschedule'].includes(action)) return res.status(400).json({ error: 'Invalid appointment action.' })
  const appointment = await req.db.collection('appointments').findOne({
    _id: new ObjectId(req.params.id),
    patientId: req.user._id,
  })
  if (!appointment) return res.status(404).json({ error: 'Appointment not found.' })
  if (['Completed', 'Cancelled', 'Rejected'].includes(appointment.status)) {
    return res.status(409).json({ error: 'This appointment can no longer be changed.' })
  }
  const now = new Date()
  if (action === 'cancel') {
    await req.db.collection('appointments').updateOne({ _id: appointment._id }, { $set: { status: 'Cancelled', updatedAt: now } })
  } else {
    const date = typeof req.body.date === 'string' ? req.body.date : ''
    const time = typeof req.body.time === 'string' ? req.body.time : ''
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
      return res.status(400).json({ error: 'Choose a valid new date and time.' })
    }
    await req.db.collection('appointments').updateOne(
      { _id: appointment._id },
      { $set: { date, time, status: 'Pending', rescheduleRequested: true, updatedAt: now } },
    )
  }
  await req.db.collection('notifications').insertOne({
    patientId: req.user._id,
    title: action === 'cancel' ? 'Appointment cancelled' : 'Reschedule requested',
    message: action === 'cancel' ? 'Your appointment has been cancelled.' : 'Your appointment is pending review with the new time.',
    type: 'appointment',
    read: false,
    createdAt: now,
  })
  res.json({ ok: true })
})

app.get('/api/patient/moods', requireAuth, requirePatient, async (req, res) => {
  const entries = await req.db.collection('moodEntries').find({ patientId: req.user._id }).sort({ recordedAt: -1 }).limit(100).toArray()
  res.json({ entries: entries.map((item) => ({ id: item._id.toString(), mood: item.mood, notes: item.notes || '', recordedAt: item.recordedAt })) })
})

app.post('/api/patient/moods', requireAuth, requirePatient, async (req, res) => {
  const allowed = ['Very Happy', 'Happy', 'Neutral', 'Sad', 'Stressed', 'Anxious']
  const mood = typeof req.body?.mood === 'string' ? req.body.mood : ''
  if (!allowed.includes(mood)) return res.status(400).json({ error: 'Choose a valid mood.' })
  const now = new Date()
  const result = await req.db.collection('moodEntries').insertOne({
    patientId: req.user._id,
    mood,
    notes: typeof req.body.notes === 'string' ? req.body.notes.trim().slice(0, 2000) : '',
    recordedAt: now,
  })
  res.status(201).json({ entry: { id: result.insertedId.toString(), mood, notes: req.body.notes || '', recordedAt: now } })
})

app.get('/api/patient/records', requireAuth, requirePatient, async (req, res) => {
  const records = await req.db.collection('healthRecords').find({ patientId: req.user._id }).sort({ uploadedAt: -1 }).toArray()
  res.json({
    records: records.map((item) => ({
      id: item._id.toString(),
      name: item.name,
      documentType: item.documentType,
      description: item.description || '',
      fileName: item.fileName,
      fileSize: item.fileSize,
      mimeType: item.mimeType,
      dataUrl: item.dataUrl,
      uploadedAt: item.uploadedAt,
    })),
  })
})

app.post('/api/patient/records', requireAuth, requirePatient, async (req, res) => {
  const body = req.body || {}
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const fileName = typeof body.fileName === 'string' ? body.fileName.trim() : ''
  const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : ''
  if (!name || name.length > 160 || !fileName || !dataUrl.startsWith('data:')) {
    return res.status(400).json({ error: 'Provide a document name and file.' })
  }
  if (dataUrl.length > 6_500_000) return res.status(413).json({ error: 'This document is too large.' })
  const now = new Date()
  const sizeMatch = dataUrl.match(/^data:[^;]+;base64,(.*)$/)
  const fileSize = sizeMatch ? Math.ceil(Buffer.from(sizeMatch[1], 'base64').length) : 0
  const result = await req.db.collection('healthRecords').insertOne({
    patientId: req.user._id,
    name,
    documentType: typeof body.documentType === 'string' ? body.documentType.slice(0, 80) : 'Medical document',
    description: typeof body.description === 'string' ? body.description.trim().slice(0, 1000) : '',
    fileName,
    fileSize,
    mimeType: dataUrl.slice(5, dataUrl.indexOf(';') > 5 ? dataUrl.indexOf(';') : 5),
    dataUrl,
    uploadedAt: now,
  })
  res.status(201).json({ record: { id: result.insertedId.toString(), name, fileName, fileSize, uploadedAt: now } })
})

app.delete('/api/patient/records/:id', requireAuth, requirePatient, async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid record ID.' })
  const result = await req.db.collection('healthRecords').deleteOne({ _id: new ObjectId(req.params.id), patientId: req.user._id })
  if (!result.deletedCount) return res.status(404).json({ error: 'Health record not found.' })
  res.json({ ok: true })
})

app.get('/api/patient/notifications', requireAuth, requirePatient, async (req, res) => {
  const notifications = await req.db.collection('notifications').find({ patientId: req.user._id }).sort({ createdAt: -1 }).limit(100).toArray()
  res.json({ notifications: notifications.map((item) => ({ id: item._id.toString(), title: item.title, message: item.message, type: item.type, read: item.read === true, createdAt: item.createdAt })) })
})

app.patch('/api/patient/notifications/:id', requireAuth, requirePatient, async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid notification ID.' })
  await req.db.collection('notifications').updateOne(
    { _id: new ObjectId(req.params.id), patientId: req.user._id },
    { $set: { read: req.body?.read !== false } },
  )
  res.json({ ok: true })
})

app.delete('/api/patient/notifications/:id', requireAuth, requirePatient, async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid notification ID.' })
  await req.db.collection('notifications').deleteOne({ _id: new ObjectId(req.params.id), patientId: req.user._id })
  res.json({ ok: true })
})

app.post('/api/patient/ai/usage', requireAuth, requirePatient, async (req, res) => {
  const increment = req.body?.increment
  if (!increment || !['conversation', 'message'].includes(increment)) return res.status(400).json({ error: 'Invalid AI usage increment.' })
  await req.db.collection('aiUsage').updateOne(
    { patientId: req.user._id },
    { $inc: increment === 'conversation' ? { conversations: 1, messages: 0 } : { messages: 1 }, $set: { updatedAt: new Date() } },
    { upsert: true },
  )
  res.json({ ok: true })
})

app.patch('/api/patient/settings', requireAuth, requirePatient, async (req, res) => {
  const body = req.body || {}
  const updates = { updatedAt: new Date() }
  if (typeof body.notificationsEnabled === 'boolean') updates.notificationPreferences = { enabled: body.notificationsEnabled }
  if (typeof body.profilePicture === 'string') updates.profilePicture = body.profilePicture.slice(0, 5_000_000)
  if (body.privacyPreferences && typeof body.privacyPreferences === 'object') updates.privacyPreferences = body.privacyPreferences
  if (body.consents && typeof body.consents === 'object') updates.consents = body.consents
  await req.db.collection('users').updateOne({ _id: req.user._id }, { $set: updates })
  res.json({ ok: true })
})

app.post('/api/patient/change-password', requireAuth, requirePatient, async (req, res) => {
  const currentPassword = req.body?.currentPassword
  const newPassword = req.body?.newPassword
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 12 || newPassword.length > 72) {
    return res.status(400).json({ error: 'Enter your current password and a new password of at least 12 characters.' })
  }
  if (!await verifyPassword(currentPassword, req.user.passwordHash)) return res.status(401).json({ error: 'Your current password is incorrect.' })
  await req.db.collection('users').updateOne({ _id: req.user._id }, { $set: { passwordHash: await hashPassword(newPassword), updatedAt: new Date() } })
  await req.db.collection('sessions').deleteMany({
    userId: req.user._id,
    _id: { $ne: req.session._id },
  })
  res.json({ ok: true })
})

app.post('/api/auth/logout', async (req, res) => {
  const token = getSessionToken(req)
  if (token) await req.db.collection('sessions').deleteOne({ tokenHash: hashSessionToken(token) })
  clearSessionCookie(res)
  res.json({ ok: true })
})

app.get('/api/admin/dashboard', requireAuth, requireAdmin, async (req, res) => {
  const users = req.db.collection('users')
  const applications = req.db.collection('psychologistApplications')
  const now = new Date()
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1))
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1))
  const [roleCounts, pendingPsychologists, recentUsers, pending, registrationCounts, signedIn] = await Promise.all([
    users.aggregate([
      { $group: { _id: '$role', total: { $sum: 1 }, active: { $sum: { $cond: ['$isActive', 1, 0] } }, profilesComplete: { $sum: { $cond: ['$profileComplete', 1, 0] } } } },
    ]).toArray(),
    applications.countDocuments({ status: 'pending' }),
    users.find({}, { projection: { fullName: 1, email: 1, role: 1, isActive: 1, profilePicture: 1, createdAt: 1 } })
      .sort({ createdAt: -1, _id: -1 })
      .limit(6)
      .toArray(),
    applications.find({ status: 'pending' }, {
      projection: { fullName: 1, email: 1, phone: 1, professionalProfile: 1, createdAt: 1 },
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray(),
    users.aggregate([
      { $match: { createdAt: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: 'UTC' } },
          count: { $sum: 1 },
        },
      },
    ]).toArray(),
    req.db.collection('sessions').aggregate([
      { $match: { expiresAt: { $gt: now } } },
      { $group: { _id: '$userId' } },
      { $count: 'total' },
    ]).toArray(),
  ])
  const countsByRole = Object.fromEntries(roleCounts.map(({ _id, total, active }) => [_id, { total, active }]))
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1))
    return {
      key: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`,
      label: date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
    }
  })
  const registrationsByMonth = new Map(registrationCounts.map(({ _id, count }) => [_id, count]))

  res.json({
    counts: {
      totalUsers: roleCounts.reduce((total, role) => total + role.total, 0),
      patients: countsByRole.patient?.total || 0,
      psychologists: countsByRole.psychologist?.total || 0,
      admins: countsByRole.admin?.total || 0,
      activeAccounts: roleCounts.reduce((total, role) => total + role.active, 0),
      completedPatientProfiles: countsByRole.patient?.profilesComplete || 0,
      pendingPsychologists,
      signedInNow: signedIn[0]?.total || 0,
    },
    registrationTrend: months.map(({ key, label }) => ({ label, count: registrationsByMonth.get(key) || 0 })),
    recentUsers: recentUsers.map(publicUser),
    pendingPsychologists: pending.map(({ _id, fullName, email, phone, professionalProfile, createdAt }) => ({
      id: _id.toString(),
      fullName: fullName || '',
      email: email || '',
      phone: phone || '',
      professionalProfile: professionalProfile || {},
      createdAt: createdAt || null,
    })),
  })
})

app.get('/api/admin/users', requireAuth, requireAdmin, async (req, res) => {
  const requestedPage = Number.parseInt(req.query.page, 10)
  const requestedLimit = Number.parseInt(req.query.limit, 10)
  const page = Number.isInteger(requestedPage) ? Math.max(requestedPage, 1) : 1
  const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 50) : 10
  const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : ''
  const role = typeof req.query.role === 'string' ? req.query.role : 'all'
  const status = typeof req.query.status === 'string' ? req.query.status : 'all'
  if (!['all', 'patient', 'psychologist', 'admin'].includes(role) ||
    !['all', 'active', 'inactive'].includes(status)) {
    return res.status(400).json({ error: 'Invalid user filter.' })
  }

  const filter = {}
  if (role !== 'all') filter.role = role
  if (status !== 'all') filter.isActive = status === 'active'
  if (query) {
    const expression = new RegExp(escapeRegex(query), 'i')
    filter.$or = [{ fullName: expression }, { email: expression }, { phone: expression }]
  }

  const collection = req.db.collection('users')
  const [total, accounts] = await Promise.all([
    collection.countDocuments(filter),
    collection.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
  ])
  res.json({ users: accounts.map(publicUser), total, page, limit, pages: Math.ceil(total / limit) })
})

app.get('/api/admin/users/:id', requireAuth, requireAdmin, async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid account ID.' })
  const account = await req.db.collection('users').findOne({ _id: new ObjectId(req.params.id) })
  if (!account) return res.status(404).json({ error: 'Account not found.' })
  res.json({ user: publicUser(account) })
})

app.post('/api/admin/users', requireAuth, requireAdmin, async (req, res) => {
  const body = req.body || {}
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
  const { password, role } = body
  if (fullName.length < 2 || fullName.length > 100 || !validEmail(email) ||
    phone.length > 40 || typeof password !== 'string' || password.length < 12 || password.length > 128 ||
    !['patient', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Enter valid user details. New accounts need a 12-character password.' })
  }

  let inserted
  try {
    inserted = await req.db.collection('users').insertOne({
      fullName,
      email,
      phone,
      passwordHash: await hashPassword(password),
      role,
      isActive: true,
      isEmailVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ error: 'An account with that email address already exists.' })
    throw error
  }
  if (!await auditSuccessfulAdminChange(req, res, 'user.created', 'user', inserted.insertedId, { role })) return
  const account = await req.db.collection('users').findOne({ _id: inserted.insertedId })
  res.status(201).json({ user: publicUser(account) })
})

app.patch('/api/admin/users/:id', requireAuth, requireAdmin, async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Invalid account ID.' })
  const updates = {}
  if (Object.hasOwn(req.body || {}, 'fullName')) {
    const fullName = typeof req.body.fullName === 'string' ? req.body.fullName.trim() : ''
    if (fullName.length < 2 || fullName.length > 100) return res.status(400).json({ error: 'Enter a valid full name.' })
    updates.fullName = fullName
  }
  if (Object.hasOwn(req.body || {}, 'phone')) {
    const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : ''
    if (phone.length > 40) return res.status(400).json({ error: 'Enter a valid phone number.' })
    updates.phone = phone
  }
  if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'No editable account fields were provided.' })

  const users = req.db.collection('users')
  const target = await users.findOne({ _id: new ObjectId(req.params.id) })
  if (!target) return res.status(404).json({ error: 'Account not found.' })
  updates.updatedAt = new Date()
  await users.updateOne({ _id: target._id }, { $set: updates })
  if (!await auditSuccessfulAdminChange(req, res, 'user.updated', 'user', target._id, {
    fields: Object.keys(updates).filter((field) => field !== 'updatedAt'),
  })) return
  const updated = await users.findOne({ _id: target._id })
  res.json({ user: publicUser(updated) })
})

app.patch('/api/admin/users/:id/status', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params
  if (!ObjectId.isValid(id) || typeof req.body?.isActive !== 'boolean') {
    return res.status(400).json({ error: 'Invalid account status update.' })
  }
  if (id === req.user._id.toString()) {
    return res.status(400).json({ error: 'You cannot deactivate your own account.' })
  }

  const users = req.db.collection('users')
  const target = await users.findOne({ _id: new ObjectId(id) })
  if (!target) return res.status(404).json({ error: 'Account not found.' })
  if (target.role === 'admin' && !req.body.isActive) {
    const activeAdmins = await users.countDocuments({ role: 'admin', isActive: true })
    if (activeAdmins <= 1) {
      return res.status(409).json({ error: 'The last active administrator cannot be deactivated.' })
    }
  }

  await users.updateOne({ _id: target._id }, { $set: { isActive: req.body.isActive, updatedAt: new Date() } })
  if (!await auditSuccessfulAdminChange(req, res, 'user.status_changed', 'user', target._id, { isActive: req.body.isActive })) return
  res.json({ ok: true })
})

app.patch('/api/admin/users/:id/role', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params
  const { role } = req.body || {}
  if (!ObjectId.isValid(id) || !['patient', 'psychologist', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Invalid account role update.' })
  }
  if (id === req.user._id.toString()) {
    return res.status(400).json({ error: 'You cannot change your own account role.' })
  }

  const users = req.db.collection('users')
  const target = await users.findOne({ _id: new ObjectId(id) })
  if (!target) return res.status(404).json({ error: 'Account not found.' })
  if (target.role === 'admin' && role !== 'admin') {
    const activeAdmins = await users.countDocuments({ role: 'admin', isActive: true })
    if (activeAdmins <= 1) {
      return res.status(409).json({ error: 'The last active administrator cannot be demoted.' })
    }
  }

  await users.updateOne({ _id: target._id }, { $set: { role, updatedAt: new Date() } })
  if (!await auditSuccessfulAdminChange(req, res, 'user.role_changed', 'user', target._id, { from: target.role, to: role })) return
  res.json({ ok: true })
})

app.patch('/api/admin/psychologists/:id/approval', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params
  const { status } = req.body || {}
  if (!ObjectId.isValid(id) || !['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid psychologist application update.' })
  }

  const applications = req.db.collection('psychologistApplications')
  const applicationId = new ObjectId(id)
  const application = await applications.findOne({ _id: applicationId, status: 'pending' })
  if (!application) return res.status(404).json({ error: 'Pending application not found.' })

  let linkedUser
  if (application.userId) {
    linkedUser = await req.db.collection('users').findOne({ _id: application.userId, role: 'psychologist' })
    if (!linkedUser) return res.status(409).json({ error: 'The application has no linked psychologist account.' })
  }

  const result = await applications.updateOne(
    { _id: applicationId, status: 'pending' },
    { $set: { status, reviewedAt: new Date(), reviewedBy: req.user._id, updatedAt: new Date() } },
  )
  if (!result.matchedCount) return res.status(409).json({ error: 'This application was already reviewed.' })
  if (linkedUser) {
    try {
      const userUpdate = await req.db.collection('users').updateOne(
        { _id: linkedUser._id, role: 'psychologist' },
        [{
          $set: {
            isActive: {
              $and: [
                { $eq: [status, 'approved'] },
                { $eq: ['$isEmailVerified', true] },
              ],
            },
            psychologistApprovalStatus: status,
            updatedAt: new Date(),
          },
        }],
      )
      if (!userUpdate.matchedCount) {
        await applications.updateOne(
          { _id: applicationId, status, reviewedBy: req.user._id },
          { $set: { status: 'pending', updatedAt: new Date() }, $unset: { reviewedAt: '', reviewedBy: '' } },
        )
        return res.status(409).json({ error: 'The linked psychologist account is no longer available.' })
      }
    } catch (error) {
      await applications.updateOne(
        { _id: applicationId, status, reviewedBy: req.user._id },
        { $set: { status: 'pending', updatedAt: new Date() }, $unset: { reviewedAt: '', reviewedBy: '' } },
      )
      throw error
    }
  }
  if (!await auditSuccessfulAdminChange(req, res, 'psychologist.application_reviewed', 'psychologistApplication', applicationId, { status })) return
  res.json({ ok: true })
})

app.get('/api/admin/activity', requireAuth, requireAdmin, async (req, res) => {
  const requestedLimit = Number.parseInt(req.query.limit, 10)
  const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 100) : 25
  const logs = await req.db.collection('auditLogs').find({})
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .toArray()
  const adminIds = [...new Set(logs.map((log) => log.adminId?.toString()).filter(Boolean))]
    .map((adminId) => new ObjectId(adminId))
  const admins = adminIds.length
    ? await req.db.collection('users').find({ _id: { $in: adminIds } }, { projection: { fullName: 1 } }).toArray()
    : []
  const adminNames = new Map(admins.map((admin) => [admin._id.toString(), admin.fullName || 'Administrator']))
  res.json({
    activities: logs.map((log) => ({
      id: log._id.toString(),
      adminName: adminNames.get(log.adminId?.toString()) || 'Administrator',
      action: log.action,
      resourceType: log.resourceType,
      resourceId: log.resourceId || '',
      details: log.details || {},
      createdAt: log.createdAt,
    })),
  })
})

app.use((error, _req, res, _next) => {
  console.error('[auth] request failed:', error?.name || 'Error', error?.code || '')
  if (res.headersSent) return
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body.' })
  }
  return res.status(500).json({ error: 'The authentication service could not complete the request.' })
})

try {
  const { client, db } = await connectAuthDb()
  app.locals.db = db
  app.listen(PORT, '127.0.0.1', () => {
    console.log(`CareMindX authentication API running on http://127.0.0.1:${PORT}`)
  })
  process.on('SIGINT', async () => {
    await client.close()
    process.exit(0)
  })
  process.on('SIGTERM', async () => {
    await client.close()
    process.exit(0)
  })
} catch (error) {
  console.error('[auth] could not connect to MongoDB:', error?.name || 'Error', error?.code || '')
  process.exitCode = 1
}

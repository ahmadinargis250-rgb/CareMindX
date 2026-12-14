import nodemailer from 'nodemailer'

const smtpUrl = process.env.SMTP_URL?.trim()
const from = process.env.SMTP_FROM?.trim()
const appUrl = new URL(process.env.APP_URL || 'http://localhost:5173')

if (!['http:', 'https:'].includes(appUrl.protocol)) {
  throw new Error('APP_URL must use HTTP or HTTPS.')
}

const transporter = smtpUrl && from
  ? nodemailer.createTransport(smtpUrl, {
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 30_000,
  })
  : null

export function isEmailConfigured() {
  return Boolean(transporter)
}

export async function sendAccountEmail({ to, subject, actionPath, token }) {
  if (!transporter) {
    const error = new Error('Email delivery is not configured.')
    error.code = 'EMAIL_NOT_CONFIGURED'
    throw error
  }

  const actionUrl = new URL(actionPath, appUrl)
  actionUrl.searchParams.set('token', token)
  await transporter.sendMail({
    from,
    to,
    subject,
    text: `Use this link within one hour:\n\n${actionUrl}\n\nIf you did not request this, you can ignore this email.`,
  })
}

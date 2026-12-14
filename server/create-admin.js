import { connectAuthDb } from './auth-store.js'
import { hashPassword } from './auth-crypto.js'

function readHidden(prompt) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    throw new Error('Run this command in an interactive terminal so the password can be entered privately.')
  }

  process.stdout.write(prompt)
  process.stdin.setRawMode(true)
  process.stdin.resume()
  process.stdin.setEncoding('utf8')

  return new Promise((resolve, reject) => {
    let value = ''
    const finish = (error) => {
      process.stdin.setRawMode(false)
      process.stdin.pause()
      process.stdin.removeListener('data', onData)
      process.stdout.write('\n')
      if (error) reject(error)
      else resolve(value)
    }
    const onData = (chunk) => {
      for (const character of chunk) {
        if (character === '\u0003') return finish(new Error('Admin setup cancelled.'))
        if (character === '\r' || character === '\n') return finish()
        if (character === '\u007f' || character === '\b') {
          if (value.length > 0) {
            value = Array.from(value).slice(0, -1).join('')
            process.stdout.write('\b \b')
          }
          continue
        }
        const codePoint = character.codePointAt(0)
        if (codePoint > 0x1f && (codePoint < 0x7f || codePoint > 0x9f)) {
          value += character
          process.stdout.write('*')
        }
      }
    }
    process.stdin.on('data', onData)
  })
}

const email = process.argv[2]?.trim().toLowerCase()
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Usage: npm run auth:create-admin -- admin@example.com')
  process.exitCode = 1
} else {
  let connection
  try {
    const password = await readHidden('New admin password (12+ characters; masked): ')
    const confirmation = await readHidden('Confirm password (masked): ')
    if (password.length < 12) throw new Error('Password must be at least 12 characters.')
    if (password !== confirmation) throw new Error('Passwords do not match.')

    connection = await connectAuthDb()
    const users = connection.db.collection('users')
    if (await users.findOne({ email })) {
      throw new Error('An account with that email already exists.')
    }
    await users.insertOne({
      fullName: 'CareMindX Administrator',
      email,
      passwordHash: await hashPassword(password),
      role: 'admin',
      isActive: true,
      isEmailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    console.log(`Administrator account created for ${email}.`)
  } catch (error) {
    console.error('Admin setup failed:', error.message)
    process.exitCode = 1
  } finally {
    await connection?.client.close()
  }
}

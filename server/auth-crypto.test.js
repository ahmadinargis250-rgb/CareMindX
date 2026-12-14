import test from 'node:test'
import assert from 'node:assert/strict'
import { hashPassword, verifyPassword } from './auth-crypto.js'

test('password hashes verify only the original password', async () => {
  const hash = await hashPassword('a-long-test-password')
  assert.notEqual(hash, 'a-long-test-password')
  assert.equal(await verifyPassword('a-long-test-password', hash), true)
  assert.equal(await verifyPassword('a-different-password', hash), false)
})

test('password verification rejects malformed stored hashes', async () => {
  assert.equal(await verifyPassword('any-password', 'not-a-hash'), false)
})

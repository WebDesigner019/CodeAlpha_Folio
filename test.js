import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from './server.js'

test('store integration', async (t) => {
  const server = createStore(':memory:').listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port
  const health = await fetch(base + '/healthz')
  assert.deepEqual(await health.json(), { ok: true })
  assert.equal(health.headers.get('x-frame-options'), 'DENY')
  const foreign = await fetch(base + '/api/register', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-requested-with': 'folio',
      origin: 'https://foreign.invalid',
    },
    body: '{}',
  })
  assert.equal(foreign.status, 403)
  assert.equal((await fetch(base + '/core.js')).status, 404)
  let cookie = ''
  const request = async (path, data, status = 200) => {
    const res = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, {
      method: data ? 'POST' : 'GET',
      headers: { cookie, 'content-type': 'application/json', 'x-requested-with': 'folio' },
      body: JSON.stringify(data),
    })
    const result = await res.json()
    assert.equal(res.status, status, JSON.stringify(result))
    if (res.headers.has('set-cookie')) cookie = res.headers.get('set-cookie').split(';')[0]
    return result
  }
  assert.equal((await request('products')).length, 20)
  await request('orders', undefined, 401)
  const me = { name: 'A', email: 'a@example.com', password: 'sample123' }
  await request('register', me)
  await request('register', me, 409)
  const data = {
    recipient: 'A',
    address: '12 Olive Street',
    city: 'Austin',
    region: 'Texas',
    country: 'United States',
    postal: '78701',
    requestId: crypto.randomUUID(),
    items: [{ id: 1, size: 'A3', price: 0, qty: 2 }],
  }
  await request('orders', { ...data, items: [{ id: 1, size: 'A3', qty: -1 }] }, 400)
  await request('orders', { ...data, items: [...data.items, ...data.items] }, 400)
  await request('orders', { ...data, items: [...data.items, { id: 999, size: 'A3', qty: 1 }] }, 400)
  assert.deepEqual(await request('orders'), [])
  await request('orders', { ...data, city: '' }, 400)
  const first = await request('orders', data, 201)
  assert.equal(first.total, 104)
  assert.deepEqual(await request('orders', data, 201), first)
  assert.equal((await request('orders')).length, 1)
  await request('logout', {})
  await request('login', { ...me, password: 'wrongpass' }, 401)
  await request('register', { ...me, email: 'b@example.com' })
  assert.deepEqual(await request('orders'), [])
  await request('orders/' + first.id + '/cancel', {}, 409)
  await request('login', me)
  assert.equal((await request('orders'))[0].status, 'Received')
  await request('orders/' + first.id + '/cancel', {})
  await request('orders/' + first.id + '/cancel', {}, 409)
  assert.equal((await request('orders'))[0].status, 'Cancelled')
  assert.equal((await request('orders'))[0].items[0].qty, 2)
})

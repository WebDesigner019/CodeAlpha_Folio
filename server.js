import { setup, check, field } from './core.js'
import { pathToFileURL } from 'node:url'

const catalog = [
  [
    'Riviera',
    'Travel',
    38,
    'Sunlit terraces, striped parasols and a sailboat crossing a cobalt bay.',
  ],
  ['Afterglow', 'Abstract', 32, 'A vermilion sun slips behind a field of inky, rippling lines.'],
  ['Wild Olive', 'Botanical', 34, 'An olive branch in a hand-painted striped vessel.'],
  ['Night Swim', 'Abstract', 36, 'A study of movement in rich ultramarine and warm white.'],
  [
    'Citrus Club',
    'Botanical',
    32,
    'A pair of bright lemons suspended against a pink afternoon sky.',
  ],
  [
    'Summit',
    'Travel',
    40,
    'Layered ridgelines in pine, sage and fog surround a high mountain lake.',
  ],
  ['Cadence', 'Abstract', 30, 'Sculptural arches in terracotta, peach and ochre.'],
  ['Sorrento', 'Travel', 38, 'An orange sun warms the still water of a Mediterranean cove.'],
  ['Atlas', 'Travel', 42, 'An arched window frames red hills, cypress trees and a saffron sun.'],
  [
    'Tulip Hour',
    'Botanical',
    36,
    'Coral tulips lean out of a striped cobalt vase against powder pink.',
  ],
  ['Pinwheel', 'Abstract', 34, 'Cream and coral blades twist into a dark, circular rhythm.'],
  ['Moon Lake', 'Travel', 40, 'A crescent moon glows over the pines and a high mountain lake.'],
  ['Daisy Chain', 'Botanical', 30, 'Cream and scarlet daisies tumble across a field of pink.'],
  [
    'Counterpoint',
    'Abstract',
    32,
    'Playful blocks of color turn a quarter circle into a repeating motif.',
  ],
  ['Regatta', 'Travel', 38, 'Three bright sails race across the open water beneath a pale sky.'],
  [
    'Meadow',
    'Botanical',
    34,
    'Wildflowers in butter yellow and ivory rise through a deep green field.',
  ],
  [
    'Undertow',
    'Abstract',
    36,
    'Lines of cobalt, rust and ink follow the curve of a breaking wave.',
  ],
  ['Val d’Orcia', 'Travel', 42, 'A sunlit path winds past cypress trees to a hilltop farmhouse.'],
  [
    'Lemon Table',
    'Botanical',
    36,
    'Fresh lemons, green leaves and a white plate on a warm kitchen table.',
  ],
  ['Rosette', 'Abstract', 32, 'A nine-pointed rosette floats above a rose checkerboard.'],
]
export function createStore(file = 'folio.sqlite') {
  const { app, db, one, all, run, protect, finish, transaction } = setup(file, 'folio', [
    'dm-sans',
    'fraunces',
  ])
  db.exec(`CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY,name TEXT,category TEXT,price INTEGER,description TEXT);
    CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, user_id INTEGER REFERENCES users,
      placed INTEGER, recipient TEXT, address TEXT, total INTEGER, request_id TEXT, UNIQUE(user_id,request_id));
    CREATE TABLE IF NOT EXISTS lines(order_id INTEGER REFERENCES orders, product_id INTEGER REFERENCES products,
      name TEXT,size TEXT,price INTEGER,qty INTEGER);`)
  // Keep orders from the previous checkout separate from fulfillable orders.
  if (!all('PRAGMA table_info(orders)').some((column) => column.name === 'status')) {
    db.exec("ALTER TABLE orders ADD COLUMN status TEXT NOT NULL DEFAULT 'Archived'")
  }
  catalog.forEach((row, i) =>
    run('INSERT OR IGNORE INTO products VALUES(?,?,?,?,?)', i + 1, ...row),
  )
  app.get('/api/products', (req, res) => res.json(all('SELECT * FROM products ORDER BY id')))
  protect()
  app.get('/api/orders', (req, res) => {
    res.json(
      all('SELECT * FROM orders WHERE user_id=? ORDER BY id DESC', req.user.id).map((order) => ({
        ...order,
        items: all('SELECT * FROM lines WHERE order_id=?', order.id),
      })),
    )
  })
  app.post('/api/orders/:id/cancel', (req, res) => {
    const id = Number(req.params.id)
    check(Number.isSafeInteger(id))
    const result = db
      .prepare(
        "UPDATE orders SET status='Cancelled' WHERE id=? AND user_id=? AND status='Received'",
      )
      .run(id, req.user.id)
    check(result.changes === 1, 'This order cannot be cancelled. Refresh your orders.', 409)
    res.json({ id, status: 'Cancelled' })
  })
  app.post('/api/orders', (req, res) => {
    const { items, requestId } = req.body
    const recipient = field(req.body.recipient, 'Recipient', 70)
    const street = field(req.body.address, 'Street address', 140, 5)
    const city = field(req.body.city, 'Town or city', 70, 2)
    const region = field(req.body.region, 'State or region', 70, 2)
    const country = field(req.body.country, 'Country', 70, 2)
    const postal = field(req.body.postal ?? '', 'Postal code', 20, 0)
    const address = [street, city, region, postal, country].filter(Boolean).join(', ')
    check(typeof requestId === 'string' && /^[\da-f-]{36}$/i.test(requestId))
    check(
      Array.isArray(items) && items.length && items.length <= catalog.length * 3,
      'Check your bag.',
    )
    const order = transaction(() => {
      const existing = one(
        'SELECT id,total FROM orders WHERE user_id=? AND request_id=?',
        req.user.id,
        requestId,
      )
      if (existing) return existing
      const variants = new Set()
      const lines = items.map((item) => {
        check(item && Number.isInteger(item.id) && ['A4', 'A3', 'A2'].includes(item.size))
        const key = item.id + '-' + item.size
        check(!variants.has(key), 'Combine duplicate sizes in your bag.')
        variants.add(key)
        check(
          Number.isInteger(item.qty) && item.qty >= 1 && item.qty <= 10,
          'Choose 1–10 copies per print.',
        )
        const p = one('SELECT * FROM products WHERE id=?', item.id)
        check(p, 'A print is unavailable.')
        return [p.id, p.name, item.size, p.price + { A4: 0, A3: 14, A2: 32 }[item.size], item.qty]
      })
      const total = lines.reduce((sum, line) => sum + line[3] * line[4], 0)
      const id = run(
        "INSERT INTO orders(user_id,placed,recipient,address,total,request_id,status) VALUES(?,?,?,?,?,?,'Received')",
        req.user.id,
        Date.now(),
        recipient,
        address,
        total,
        requestId,
      )
      for (const line of lines) run('INSERT INTO lines VALUES(?,?,?,?,?,?)', id, ...line)
      return { id, total }
    })
    res.status(201).json(order)
  })
  return finish()
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 4311)
  const host = process.env.HOST || '127.0.0.1'
  const file = process.env.DB_PATH || 'folio.sqlite'
  createStore(file).listen(port, host, () => console.log('Folio listening on ' + host + ':' + port))
}

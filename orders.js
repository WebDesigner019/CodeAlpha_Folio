// Operator-only workflow. Run on the computer holding the shop database.
import { DatabaseSync } from 'node:sqlite'
import { existsSync } from 'node:fs'
const filename = process.env.DB_PATH || 'folio.sqlite'
if (!existsSync(filename)) throw Error('Start Folio first to initialize the store.')
const db = new DatabaseSync(filename)
const [command = 'list', number, status] = process.argv.slice(2)
const id = Number(number)
const flow = {
  Received: ['Preparing', 'Cancelled'],
  Preparing: ['Dispatched', 'Cancelled'],
  Dispatched: ['Delivered', 'Returned'],
}
if (command === 'list') {
  console.table(
    db
      .prepare(
        "SELECT id,datetime(placed/1000,'unixepoch') AS placed_utc,total AS usd,status FROM orders WHERE status!='Archived' ORDER BY id DESC LIMIT 100",
      )
      .all(),
  )
} else if (command === 'show' && Number.isSafeInteger(id)) {
  const order = db
    .prepare(
      "SELECT orders.id,recipient,address,email,total,status FROM orders JOIN users ON user_id=users.id WHERE orders.id=? AND status!='Archived'",
    )
    .get(id)
  if (!order) throw Error('No active order with this number.')
  console.log(order)
  console.table(
    db.prepare('SELECT name,size,qty,price AS unit_usd FROM lines WHERE order_id=?').all(id),
  )
} else if (command === 'set' && Number.isSafeInteger(id)) {
  const previous = db.prepare('SELECT status FROM orders WHERE id=?').get(id)?.status
  if (!flow[previous]?.includes(status))
    throw Error('Invalid transition. Check the current order status first.')
  const result = db
    .prepare('UPDATE orders SET status=? WHERE id=? AND status=?')
    .run(status, id, previous)
  if (!result.changes) throw Error('Order changed. Check the order before retrying.')
  console.log('Order', id, status)
} else {
  throw Error('Use node orders.js list, show <id> or set <id> <status>.')
}
db.close()

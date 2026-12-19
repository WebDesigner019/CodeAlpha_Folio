import { $, esc, icon, icons, dialog, modal, message, fail, client, authForm, bind } from './ui.js'
const api = client('folio')
let products = [],
  user,
  slide = 0,
  category = 'All prints',
  pending = false
function readList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}
const saved = readList('folio.saved').filter(Number.isSafeInteger)
const bag = []
const product = (id) => products.find((p) => p.id == id)
const sizes = { A4: 0, A3: 14, A2: 32 }
const price = (line) => (product(line.id).price + sizes[line.size]) * line.qty
const total = () => bag.reduce((sum, l) => sum + price(l), 0)
const button = (action, label, id = '', style = '', aria = '') =>
  `<button type="button" class="${style}" data-do="${action}" data-id="${id}" ${aria ? 'aria-label="' + aria + '"' : ''}>${label}</button>`
const heart = (id) =>
  button(
    'heart',
    icon('heart'),
    id,
    saved.includes(id) ? 'fav on' : 'fav',
    saved.includes(id) ? 'Remove saved print' : 'Save print',
  )
function hero() {
  const features = [
    [1, 'Riviera', '#f3e8d4'],
    [10, 'Tulip Hour', '#f5deda'],
    [12, 'Moon Lake', '#dfe6f4'],
    [3, 'Wild Olive', '#e7ebdb'],
    [2, 'Afterglow', '#f6dfcf'],
  ]
  const [id, title, color] = features[slide % features.length]
  $('#hero').style.backgroundColor = color
  $('#hero').innerHTML =
    `<div class="copy"><small>Studio spotlight <span>0${slide + 1} / 05</span></small>
  <h1>${title}</h1><p>${product(id).description}</p>
  <a class="primary" href="#print/${id}">Shop this print ${icon('arrow-up-right')}</a></div>
  <a href="#print/${id}" class="feature"><img src="/${id}.svg" alt="${title} illustration"></a>
  <div class="row slides">${button('prev', icon('arrow-left'), '', '', 'Previous print')}${button('next', icon('arrow-right'), '', '', 'Next print')}</div>`
  icons()
}
function grid() {
  const q = $('[type=search]').value.toLowerCase().trim()
  const matches = products
    .filter(
      (p) =>
        (category === 'All prints' ||
          p.category === category ||
          (category === 'Saved' && saved.includes(p.id))) &&
        (p.name + ' ' + p.category + ' ' + p.description).toLowerCase().includes(q),
    )
    .sort((a, b) => Number($('select').value) * (a.price - b.price))
  $('#filters').innerHTML =
    ['All prints', 'Travel', 'Abstract', 'Botanical', 'Saved']
      .map((c) => button('filter', c, c, c === category ? 'active' : ''))
      .join('') + `<span>${matches.length} print${matches.length === 1 ? '' : 's'}</span>`
  $('#grid').innerHTML =
    matches
      .map(
        (
          p,
        ) => `<article><a href="#print/${p.id}"><div class="paper"><img src="/${p.id}.svg" width="600" height="800" loading="lazy" decoding="async" alt="${p.description}"></div>
  <div class="row info"><strong>${p.name}</strong><span>From $${p.price}</span></div><div class="type">${p.category}</div></a>${heart(p.id)}</article>`,
      )
      .join('') ||
    `<div class="empty">${category === 'Saved' && !saved.length ? 'Tap a heart to save a print.' : 'No prints found.'} ${button('reset', 'View all', '', 'link')}</div>`
  icons()
}
function refresh() {
  $('#account').textContent = user?.name.split(' ')[0] || ''
  $('#count').textContent = bag.reduce((sum, l) => sum + l.qty, 0)
  localStorage.setItem('folio.bag', JSON.stringify(bag))
}
const measurements = { A4: '21 × 29.7 cm', A3: '29.7 × 42 cm', A2: '42 × 59.4 cm' }
function route() {
  if (!products.length) return
  const p = product(location.hash.match(/^#print\/(\d+)$/)?.[1])
  if (!p) {
    if (dialog.open) dialog.close()
    return
  }
  modal(
    `<button type="button" class="paper zoom" data-do="zoom" aria-label="Enlarge artwork" aria-pressed="false"><img src="/${p.id}.svg" alt="${p.description}"><span>${icon('zoom-in')}</span></button>
  <div class="detail"><small>${p.category} / Fine art print</small><h2 id="title">${p.name}</h2>
  <p>${p.description}</p>
  <form id="add">
   <input type="hidden" name="id" value="${p.id}">
   <fieldset><legend>Print size</legend><div class="variants">
   ${Object.entries(sizes)
     .map(
       ([s, extra], i) =>
         `<label><input type="radio" name="size" value="${s}" ${i === 0 ? 'checked' : ''}><b>${s}</b><span>${measurements[s]}</span><strong>$${p.price + extra}</strong></label>`,
     )
     .join('')}
   </div></fieldset>
   <button class="primary">Add to bag ${icon('plus')}</button>
  </form>
  <div class="spec"><span>${icon('ruler')} Unframed on matte paper</span><span>${icon('truck')} Free shipping, pay on delivery</span></div>
  </div>`,
    'product',
  )
}
function showBag() {
  refresh()
  modal(
    `<h2 id="title">Your bag</h2>` +
      (bag.length
        ? bag
            .map(
              (l, i) => `<div class="row line">
  <img src="/${l.id}.svg" alt=""><div class="item"><strong>${product(l.id).name}</strong>
  <span>${l.size} · ${measurements[l.size]}</span>
  <div class="row step">${button('minus', icon('minus'), i, '', 'Decrease quantity')}${l.qty}${button('plus', icon('plus'), i, '', 'Increase quantity')}</div></div>
  <div class="end"><b>$${price(l)}</b>${button('remove', icon('trash-2'), i, '', 'Remove print')}</div></div>`,
            )
            .join('') +
          `<div class="bag-summary"><div class="row between">Shipping <b>Free</b></div>
    <div class="row between"><b>Subtotal</b><b>$${total()}</b></div>
    ${button('checkout', 'Checkout ' + icon('arrow-right'), '', 'primary')}
    ${button('close', 'Continue shopping', '', 'link')}</div>`
        : `<p>Your bag is empty.</p>${button('browse', 'Explore prints', '', 'primary')}`),
    'drawer',
  )
}
function checkout() {
  if (!user) {
    pending = true
    return auth(false)
  }
  const field = (label, name, token, max, min = 2, value = '') =>
    `<label>${label}<input name="${name}" ${min ? 'required' : ''} minlength="${min}" maxlength="${max}" autocomplete="shipping ${token}" value="${esc(value)}"></label>`
  modal(
    `<h2 id="title">Checkout</h2>
    <form id="order">
      <input type="hidden" name="requestId" value="${crypto.randomUUID()}">
      <section class="shipping"><h3>Delivery details</h3>
      ${field('Recipient', 'recipient', 'name', 70, 1, user.name)}
      ${field('Street address', 'address', 'address-line1', 140, 5)}
      <div class="fields">${field('Town or city', 'city', 'address-level2', 70)}${field('State or region', 'region', 'address-level1', 70)}</div>
      <div class="fields">${field('Country', 'country', 'country-name', 70)}${field('Postal code (optional)', 'postal', 'postal-code', 20, 0)}</div>
      </section>
      <section class="summary">
        <div class="row"><h3>Order summary</h3>${button('bag', 'Edit bag', '', 'text-button')}</div>
        ${bag.map((l) => `<div class="row receipt"><img src="/${l.id}.svg" alt=""><span>${product(l.id).name}<br><small>${l.size} · Qty ${l.qty}</small></span><b>$${price(l)}</b></div>`).join('')}
        <div class="between row">Shipping <b>Free</b></div>
        <div class="between row grand"><b>Total (USD)</b><b>$${total()}</b></div>
        <p>Pay on delivery. Orders are subject to delivery approval by the studio.</p>
        <button class="primary">Place order · $${total()}</button>
      </section>
    </form>`,
    'checkout',
  )
}
const auth = (register) =>
  modal(
    authForm(
      register,
      pending ? 'Sign in or create an account to finish checkout.' : 'View your print orders.',
    ),
  )
async function account() {
  if (!user) return auth(false)
  const orders = await api('orders')
  modal(
    `<h2 id="title">My orders</h2><p>${esc(user.name)} · ${esc(user.email)}</p>` +
      (orders
        .map(
          (o) => `<section class="order">
  <div class="row between"><b>Order #${o.id}</b><span class="state">${esc(o.status)}</span></div>
  <p>${new Date(o.placed).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · $${o.total}</p>
  ${o.items.map((l) => `<div class="row receipt"><img src="/${l.product_id}.svg" alt=""><span>${esc(l.name)} · ${l.size} × ${l.qty}</span><b>$${l.price * l.qty}</b></div>`).join('')}
  <p>${esc(o.recipient)}<br>${esc(o.address)}</p>
  ${o.status === 'Received' ? button('cancel', 'Cancel order', o.id, 'text-button') : ''}</section>`,
        )
        .join('') || `<p>No orders yet.</p>${button('browse', 'Explore prints', '', 'primary')}`) +
      button('logout', 'Sign out', '', 'link'),
    'drawer',
  )
}
async function signin(data, form) {
  user = await api(form.id, data)
  refresh()
  if (pending) {
    pending = false
    checkout()
  } else await account()
}
function reset() {
  category = 'All prints'
  $('[type=search]').value = ''
  grid()
}
bind(
  {
    prev() {
      slide = (slide + 4) % 5
      hero()
    },
    next() {
      slide = (slide + 1) % 5
      hero()
    },
    reset,
    filter(c) {
      category = c
      grid()
      document
        .querySelector('[data-do=filter][data-id="' + c + '"]')
        ?.focus({ preventScroll: true })
    },
    saved() {
      reset()
      category = 'Saved'
      grid()
      location.hash = 'shop'
      $('#shop').scrollIntoView()
    },
    heart(id) {
      id = +id
      saved.includes(id) ? saved.splice(saved.indexOf(id), 1) : saved.push(id)
      localStorage.setItem('folio.saved', JSON.stringify(saved))
      grid()
      document.querySelector('button.fav[data-id="' + id + '"]')?.focus({ preventScroll: true })
    },
    bag: showBag,
    account,
    checkout,
    register: () => auth(true),
    login: () => auth(false),
    async logout() {
      await api('logout', {})
      user = null
      refresh()
      dialog.close()
      message('Signed out')
    },
    plus(i) {
      if (bag[i].qty >= 10) throw Error('Maximum 10 per size.')
      bag[i].qty++
      showBag()
    },
    minus(i) {
      if (--bag[i].qty === 0) bag.splice(i, 1)
      showBag()
    },
    remove(i) {
      bag.splice(i, 1)
      showBag()
    },
    browse() {
      dialog.close()
      reset()
      location.hash = 'shop'
    },
    zoom(id, b) {
      const enlarged = b.classList.toggle('enlarged')
      b.setAttribute('aria-pressed', String(enlarged))
      b.setAttribute('aria-label', enlarged ? 'Show full artwork' : 'Enlarge artwork')
      b.querySelector('span').innerHTML = icon(enlarged ? 'zoom-out' : 'zoom-in')
    },
    cancel(id) {
      modal(`<h2 id="title">Cancel order #${id}?</h2><p>This will remove the order from the studio’s preparation queue.</p>
    ${button('cancelOrder', 'Yes, cancel order', id, 'primary')}${button('account', 'Keep my order', '', 'link')}`)
    },
    async cancelOrder(id) {
      await api('orders/' + id + '/cancel', {})
      await account()
    },
    about() {
      modal(`<small>Independent print studio</small><h2 id="title">Our studio</h2>
      <div class="triptych"><img src="/13.svg" alt="Daisy Chain"><img src="/15.svg" alt="Regatta"><img src="/11.svg" alt="Pinwheel"></div>
      <p>Folio began with a bright parasol, a little white sail and a bay of cobalt blue. That first scene became Riviera. The collection now moves from Mediterranean harbors to alpine lakes and from loose petals to precise geometric patterns.</p>
      <p>We build each print from layers of simple shapes, then add a fine grain for a softer finish.</p>${button('browse', 'Shop prints', '', 'primary')}`)
    },
    guide() {
      modal(`<h2 id="title">Size guide</h2><p>All sizes refer to the paper itself. Prints arrive unframed.</p>
      ${Object.entries(measurements)
        .map(
          ([size, dims], i) =>
            `<div class="row guide"><div class="sheet s${i}"></div><b>${size}</b><span>${dims}</span></div>`,
        )
        .join('')}
      <p>For a gallery wall, arrange paper templates at these dimensions before choosing your prints.</p>`)
    },
    delivery() {
      modal(`<h2 id="title">Delivery &amp; payment</h2>
    <p>Prints ship unframed. Prices are in US dollars and include shipping. The studio reviews each address before preparing the order.</p>
    <p>Payment is due at delivery. You can check progress under My orders and cancel while the status is Received.</p>${button('account', 'My orders', '', 'primary')}`)
    },
  },
  {
    login: signin,
    register: signin,
    add({ id, size }) {
      const line = bag.find((l) => l.id == id && l.size === size)
      if (line?.qty === 10) throw Error('Maximum 10 per size.')
      if (line) line.qty++
      else bag.push({ id: +id, size, qty: 1 })
      history.replaceState(null, '', '#shop')
      showBag()
    },
    async order(data) {
      const o = await api('orders', { ...data, items: bag })
      bag.length = 0
      refresh()
      modal(
        `<small>Thank you</small><h2 id="title">Order #${o.id} received</h2><p>Your order is awaiting studio review. The total of $${o.total} is due on delivery. Follow its progress in My orders.</p>${button('account', 'View my orders', '', 'primary')}`,
      )
    },
  },
)
dialog.addEventListener('close', () => {
  pending = false
  if (location.hash.startsWith('#print/')) history.replaceState(null, '', '#shop')
})
window.addEventListener('hashchange', route)
$('[type=search]').oninput = grid
$('select').onchange = grid
try {
  ;[products, user] = await Promise.all([api('products'), api('me')])
  for (const line of readList('folio.bag')) {
    if (
      Number.isSafeInteger(line?.id) &&
      product(line.id) &&
      typeof line.size === 'string' &&
      Object.hasOwn(sizes, line.size) &&
      Number.isInteger(line.qty) &&
      line.qty >= 1 &&
      line.qty <= 10 &&
      !bag.some((item) => item.id === line.id && item.size === line.size)
    ) {
      bag.push({ id: line.id, size: line.size, qty: line.qty })
    }
  }
  refresh()
  hero()
  grid()
  route()
  if (location.hash === '#shop') $('#shop').scrollIntoView()
} catch (e) {
  fail(e)
  $('#grid').textContent = 'Unable to load the shop. Refresh to retry.'
}

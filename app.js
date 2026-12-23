const CANTEENS = [
  { id: 'all', name: 'All Canteens', walk: 'Campus-wide', rating: '4.8', queue: 'Low', wait: '5–10m', qClass: 'q-low' },
  { id: 'tult', name: 'TULT Canteen', walk: '2 min walk', rating: '4.9', queue: 'Low', wait: '4m', qClass: 'q-low' },
  { id: 'gku', name: 'GKU Food Court', walk: '4 min walk', rating: '4.7', queue: 'Moderate', wait: '9m', qClass: 'q-mid' },
  { id: 'syamsul', name: 'Syamsul Corner', walk: '6 min walk', rating: '4.8', queue: 'Busy', wait: '14m', qClass: 'q-high' },
];

const MENU = [
  { id: 'm1', canteen: 'tult', name: 'Nasi Goreng Kampus', cat: 'Rice & Noodles', price: 18000, kcal: 540, rating: 4.9, tags: ['Best Seller', 'Spicy'], desc: 'Smoky wok-fried rice with chicken, sunny-side egg, and kerupuk.', bg: 'linear-gradient(135deg,#451a03,#b45309)', emoji: '&#127834;' },
  { id: 'm2', canteen: 'tult', name: 'Ayam Geprek Sambal Matah', cat: 'Rice & Noodles', price: 22000, kcal: 610, rating: 4.9, tags: ['Best Seller', 'Spicy'], desc: 'Crispy smashed fried chicken topped with fresh Balinese sambal matah.', bg: 'linear-gradient(135deg,#7f1d1d,#dc2626)', emoji: '&#127831;' },
  { id: 'm3', canteen: 'gku', name: 'Mie Goreng Tek-Tek', cat: 'Rice & Noodles', price: 16000, kcal: 490, rating: 4.7, tags: ['Spicy'], desc: 'Street-style stir-fried noodles with greens, sweet soy, and chili.', bg: 'linear-gradient(135deg,#3f2e17,#ca8a04)', emoji: '&#127836;' },
  { id: 'm4', canteen: 'gku', name: 'Soto Ayam Bandung', cat: 'Rice & Noodles', price: 19000, kcal: 380, rating: 4.8, tags: ['Best Seller'], desc: 'Aromatic turmeric chicken soup with white radish and fried soybeans.', bg: 'linear-gradient(135deg,#1e3a2f,#059669)', emoji: '&#127858;' },
  { id: 'm5', canteen: 'syamsul', name: 'Kopi Susu Gula Aren', cat: 'Drinks', price: 15000, kcal: 160, rating: 4.9, tags: ['Best Seller'], desc: 'Double espresso shaken with creamy milk and palm sugar syrup.', bg: 'linear-gradient(135deg,#2e1b12,#78350f)', emoji: '&#9749;' },
  { id: 'm6', canteen: 'tult', name: 'Matcha Iced Latte', cat: 'Drinks', price: 18000, kcal: 145, rating: 4.8, tags: [], desc: 'Ceremonial green tea whisked over cold oat or dairy milk.', bg: 'linear-gradient(135deg,#064e3b,#10b981)', emoji: '&#127861;' },
  { id: 'm7', canteen: 'gku', name: 'Es Teh Manis Jumbo', cat: 'Drinks', price: 6000, kcal: 95, rating: 4.7, tags: [], desc: 'Chilled jasmine sweet iced tea — a Bandung campus classic.', bg: 'linear-gradient(135deg,#78350f,#f59e0b)', emoji: '&#129380;' },
  { id: 'm8', canteen: 'syamsul', name: 'Pisang Goreng Keju', cat: 'Snacks', price: 12000, kcal: 310, rating: 4.8, tags: ['Best Seller'], desc: 'Crispy golden banana fritters dusted with cheddar and chocolate.', bg: 'linear-gradient(135deg,#422006,#eab308)', emoji: '&#127820;' },
  { id: 'm9', canteen: 'syamsul', name: 'Tahu Cabe Garam', cat: 'Snacks', price: 13000, kcal: 270, rating: 4.6, tags: ['Spicy'], desc: 'Salt-and-chili crispy tofu tossed with garlic and scallions.', bg: 'linear-gradient(135deg,#4c0519,#be123c)', emoji: '&#127798;' },
];

const ADDONS = [
  { name: 'Extra Fried Egg', price: 4000 },
  { name: 'Extra Sambal', price: 2000 },
  { name: 'Melted Cheddar', price: 5000 },
];

const PICKUP_SLOTS = ['ASAP (6–10m)', '12:15 PM', '12:30 PM', '01:00 PM'];

let state = {
  canteen: 'all',
  filter: 'All',
  search: '',
  cart: JSON.parse(localStorage.getItem('telu_cart') || '[]'),
  promo: '',
  slot: PICKUP_SLOTS[0],
  activeOrder: JSON.parse(localStorage.getItem('telu_active_order') || 'null'),
  history: JSON.parse(localStorage.getItem('telu_history') || JSON.stringify([
    { id: 'TU-391', date: 'Dec 21, 2026', items: '1× Nasi Goreng Kampus, 1× Es Teh Manis Jumbo', total: 24000, status: 'Completed', canteen: 'TULT Canteen' },
  ])),
};

const rp = (n) => `Rp ${n.toLocaleString('id-ID')}`;
function save() {
  localStorage.setItem('telu_cart', JSON.stringify(state.cart));
  localStorage.setItem('telu_active_order', JSON.stringify(state.activeOrder));
  localStorage.setItem('telu_history', JSON.stringify(state.history));
}
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2300);
}

function switchView(name) {
  document.querySelectorAll('.nav-tab').forEach((t) => t.classList.toggle('active', t.dataset.nav === name));
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${name}`));
  if (name === 'tracker') renderTracker();
  if (name === 'history') renderHistory();
}

function renderCanteens() {
  document.getElementById('canteen-grid').innerHTML = CANTEENS.map((c) => `
    <div class="canteen-card ${state.canteen === c.id ? 'active' : ''}" data-canteen="${c.id}">
      <div class="canteen-top">
        <strong>${c.name}</strong>
        <span class="queue-pill ${c.qClass}">${c.queue} &bull; ${c.wait}</span>
      </div>
      <div class="muted">&#9733; ${c.rating} &bull; ${c.walk}</div>
    </div>
  `).join('');
}

function renderMenu() {
  const q = state.search.toLowerCase();
  const list = MENU.filter((item) => {
    const okC = state.canteen === 'all' || item.canteen === state.canteen;
    const okF = state.filter === 'All' || item.cat === state.filter || item.tags.includes(state.filter);
    const okQ = !q || item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q);
    return okC && okF && okQ;
  });

  document.getElementById('menu-grid').innerHTML = list.map((item) => `
    <article class="food-card" data-item="${item.id}">
      <div class="food-art" style="background:${item.bg}">
        <span class="food-badge-emoji">${item.emoji}</span>
        <div class="food-tags-abs">
          ${item.tags.map((t) => `<span class="mini-tag">${t}</span>`).join('')}
        </div>
      </div>
      <div class="food-body">
        <div class="food-title">${item.name}</div>
        <div class="food-desc">${item.desc}</div>
        <div class="muted">&#9733; ${item.rating} &bull; ${item.kcal} kcal</div>
        <div class="food-foot">
          <span class="food-price">${rp(item.price)}</span>
          <button type="button" class="btn-add-sm">+ Customize</button>
        </div>
      </div>
    </article>
  `).join('');
}

function openItemModal(itemId) {
  const item = MENU.find((m) => m.id === itemId);
  if (!item) return;
  let size = 'Regular';
  let spice = 'Mild';
  let qty = 1;
  const chosenAddons = new Set();

  function draw() {
    const extra = (size === 'Large' ? 5000 : 0) + [...chosenAddons].reduce((a, n) => a + (ADDONS.find((x) => x.name === n)?.price || 0), 0);
    const unitPrice = item.price + extra;
    document.getElementById('item-modal-body').innerHTML = `
      <div class="food-art" style="background:${item.bg};border-radius:12px;margin-bottom:14px;">
        <span class="food-badge-emoji">${item.emoji}</span>
      </div>
      <h2>${item.name}</h2>
      <p class="muted" style="margin:6px 0 12px;">${item.desc}</p>
      <div class="opt-group">
        <span class="opt-label">Portion Size</span>
        <div class="opt-row">
          <button class="opt-pill ${size === 'Regular' ? 'active' : ''}" data-size="Regular">Regular</button>
          <button class="opt-pill ${size === 'Large' ? 'active' : ''}" data-size="Large">Large (+Rp 5.000)</button>
        </div>
      </div>
      <div class="opt-group">
        <span class="opt-label">Spice Level</span>
        <div class="opt-row">
          ${['Mild', 'Medium', 'Extra Spicy'].map((s) => `<button class="opt-pill ${spice === s ? 'active' : ''}" data-spice="${s}">${s}</button>`).join('')}
        </div>
      </div>
      <div class="opt-group">
        <span class="opt-label">Add-Ons</span>
        <div class="opt-row">
          ${ADDONS.map((a) => `<button class="opt-pill ${chosenAddons.has(a.name) ? 'active' : ''}" data-addon="${a.name}">${a.name} (+${rp(a.price)})</button>`).join('')}
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:18px;">
        <div class="qty-ctrl">
          <button id="m-minus">&minus;</button>
          <strong>${qty}</strong>
          <button id="m-plus">+</button>
        </div>
        <button class="btn-primary" id="m-add-cart" style="flex:1;">Add to Cart &bull; ${rp(unitPrice * qty)}</button>
      </div>
    `;

    document.querySelectorAll('[data-size]').forEach((b) => b.onclick = () => { size = b.dataset.size; draw(); });
    document.querySelectorAll('[data-spice]').forEach((b) => b.onclick = () => { spice = b.dataset.spice; draw(); });
    document.querySelectorAll('[data-addon]').forEach((b) => b.onclick = () => {
      if (chosenAddons.has(b.dataset.addon)) chosenAddons.delete(b.dataset.addon); else chosenAddons.add(b.dataset.addon);
      draw();
    });
    document.getElementById('m-minus').onclick = () => { qty = Math.max(1, qty - 1); draw(); };
    document.getElementById('m-plus').onclick = () => { qty += 1; draw(); };
    document.getElementById('m-add-cart').onclick = () => {
      state.cart.push({
        cid: `c-${Date.now()}`,
        id: item.id,
        name: item.name,
        size,
        spice,
        addons: [...chosenAddons],
        unitPrice,
        qty,
      });
      save();
      renderCartBadge();
      document.getElementById('item-modal').classList.remove('open');
      toast(`Added ${qty}× ${item.name}`);
    };
  }

  draw();
  document.getElementById('item-modal').classList.add('open');
}

function getTotals() {
  const subtotal = state.cart.reduce((a, b) => a + b.unitPrice * b.qty, 0);
  const fee = state.cart.length ? 2000 : 0;
  const discount = state.promo === 'TELU10' && subtotal >= 25000 ? Math.round(subtotal * 0.1) : 0;
  return { subtotal, fee, discount, total: Math.max(0, subtotal + fee - discount) };
}

function renderCartBadge() {
  const count = state.cart.reduce((a, b) => a + b.qty, 0);
  const { total } = getTotals();
  document.getElementById('cart-count').textContent = count;
  document.getElementById('cart-btn-total').textContent = rp(total);
  document.getElementById('active-order-dot').style.display = state.activeOrder ? 'inline-block' : 'none';
}

function renderCartDrawer() {
  const body = document.getElementById('cart-items-body');
  const foot = document.getElementById('cart-footer');
  if (!state.cart.length) {
    body.innerHTML = '<p class="muted" style="text-align:center;margin-top:40px;">Your cart is empty. Pick a dish to start ordering!</p>';
    foot.innerHTML = '';
    return;
  }

  body.innerHTML = state.cart.map((c) => `
    <div class="cart-item">
      <div>
        <strong>${c.name}</strong>
        <div class="muted" style="font-size:0.78rem;">${c.size} &bull; ${c.spice}${c.addons.length ? ` &bull; ${c.addons.join(', ')}` : ''}</div>
        <div style="color:var(--accent);font-weight:700;font-size:0.86rem;margin-top:4px;">${rp(c.unitPrice * c.qty)}</div>
      </div>
      <div class="qty-ctrl" style="align-self:center;">
        <button data-qdec="${c.cid}">&minus;</button>
        <strong>${c.qty}</strong>
        <button data-qinc="${c.cid}">+</button>
      </div>
    </div>
  `).join('');

  const { subtotal, fee, discount, total } = getTotals();
  foot.innerHTML = `
    <div class="opt-group" style="margin:0;">
      <span class="opt-label">Pickup Window</span>
      <select id="slot-select" style="width:100%;padding:8px;border-radius:10px;background:var(--surface-2);color:var(--text);border:1px solid var(--border);">
        ${PICKUP_SLOTS.map((s) => `<option value="${s}" ${state.slot === s ? 'selected' : ''}>${s}</option>`).join('')}
      </select>
    </div>
    <div style="display:flex;gap:8px;">
      <input id="promo-input" placeholder="Promo (try TELU10)" value="${state.promo}" style="flex:1;padding:8px 10px;border-radius:10px;background:var(--surface-2);color:var(--text);border:1px solid var(--border);" />
      <button class="btn-outline" id="apply-promo">Apply</button>
    </div>
    <div class="summary-row"><span>Subtotal</span><span>${rp(subtotal)}</span></div>
    <div class="summary-row"><span>Campus Service Fee</span><span>${rp(fee)}</span></div>
    ${discount ? `<div class="summary-row" style="color:var(--green);"><span>Promo (TELU10)</span><span>-${rp(discount)}</span></div>` : ''}
    <div class="summary-total"><span>Total</span><span>${rp(total)}</span></div>
    <button class="btn-primary" id="checkout-btn">Place Pickup Order</button>
  `;

  document.getElementById('slot-select').onchange = (e) => { state.slot = e.target.value; };
  document.getElementById('apply-promo').onclick = () => {
    const code = document.getElementById('promo-input').value.trim().toUpperCase();
    state.promo = code;
    renderCartDrawer();
    toast(code === 'TELU10' ? 'Promo TELU10 applied!' : 'Invalid code (try TELU10)');
  };
  document.getElementById('checkout-btn').onclick = () => {
    const summary = state.cart.map((c) => `${c.qty}× ${c.name}`).join(', ');
    const firstItem = MENU.find((m) => m.id === state.cart[0]?.id);
    const canteenObj = CANTEENS.find((c) => c.id === firstItem?.canteen) || CANTEENS[1];
    const orderId = `TU-${Math.floor(400 + Math.random() * 599)}`;
    const pin = String(Math.floor(1000 + Math.random() * 8999));
    state.activeOrder = {
      id: orderId,
      pin,
      slot: state.slot,
      items: summary,
      total,
      step: 1,
      counter: canteenObj.id === 'gku' ? 'Counter G1' : canteenObj.id === 'syamsul' ? 'Counter S3' : 'Counter B2',
    };
    state.history.unshift({
      id: orderId,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      items: summary,
      rawItems: state.cart.map((c) => ({ ...c })),
      total,
      status: 'Preparing',
      canteen: canteenObj.name,
    });
    state.cart = [];
    state.promo = '';
    save();
    renderCartBadge();
    document.getElementById('cart-backdrop').classList.remove('open');
    switchView('tracker');
    toast(`Order ${orderId} confirmed at ${canteenObj.name}! PIN: ${pin}`);
  };
}

let trackerTimer = null;
function renderTracker() {
  const el = document.getElementById('tracker-container');
  const o = state.activeOrder;
  if (!o) {
    el.innerHTML = `<div class="tracker-card" style="text-align:center;"><h2>No Active Order</h2><p class="muted" style="margin:8px 0 18px;">Place an order from the menu to watch live kitchen progress.</p><button class="btn-primary" onclick="document.querySelector('[data-nav=order]').click()">Browse Canteens</button></div>`;
    return;
  }

  const steps = ['Confirmed', 'Preparing', 'Quality Check', 'Ready at Counter'];
  el.innerHTML = `
    <div class="tracker-card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>
          <span class="eyebrow">LIVE KITCHEN TRACKING</span>
          <h2>Order #${o.id}</h2>
          <p class="muted">${o.items}</p>
        </div>
        <strong style="color:var(--accent);font-size:1.2rem;">${rp(o.total)}</strong>
      </div>

      <div class="timeline">
        ${steps.map((s, i) => `<div class="t-step ${i < o.step ? 'done' : i === o.step ? 'active' : ''}">${i + 1}. ${s}</div>`).join('')}
      </div>

      <div class="pin-box">
        <div>
          <div class="muted">Show this PIN at <strong>${o.counter}</strong> (${o.slot})</div>
          <strong>${o.step >= 3 ? 'Ready for pickup now!' : 'Estimated ready in ~6 mins'}</strong>
        </div>
        <div class="pin-code">${o.pin}</div>
      </div>

      <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap;">
        <button class="btn-outline" id="advance-step">${o.step < 3 ? 'Simulate Next Stage &rarr;' : 'Mark Picked Up'}</button>
      </div>
    </div>
  `;

  document.getElementById('advance-step').onclick = () => {
    if (o.step < 3) {
      o.step += 1;
      save();
      renderTracker();
    } else {
      state.activeOrder = null;
      if (state.history[0]) state.history[0].status = 'Completed';
      save();
      renderCartBadge();
      renderTracker();
      toast('Order picked up. Enjoy your meal!');
    }
  };
}

function renderHistory() {
  const el = document.getElementById('history-container');
  el.innerHTML = state.history.map((h, idx) => `
    <div class="hist-card">
      <div>
        <strong>#${h.id} &bull; ${h.canteen}</strong>
        <div class="muted">${h.date} &bull; ${h.items}</div>
      </div>
      <div style="display:flex;align-items:center;gap:12px;">
        <span class="queue-pill ${h.status === 'Completed' ? 'q-low' : 'q-mid'}">${h.status}</span>
        <strong>${rp(h.total)}</strong>
        <button class="btn-outline" data-reorder="${idx}" style="padding:5px 10px;font-size:0.78rem;">Reorder</button>
      </div>
    </div>
  `).join('');

  el.querySelectorAll('[data-reorder]').forEach((btn) => {
    btn.onclick = () => {
      const h = state.history[+btn.dataset.reorder];
      if (h?.rawItems?.length) {
        state.cart = h.rawItems.map((c) => ({ ...c, cid: `c-${Date.now()}-${Math.random()}` }));
      } else {
        const m = MENU[0];
        state.cart = [{ cid: `c-${Date.now()}`, id: m.id, name: m.name, size: 'Regular', spice: 'Mild', addons: [], unitPrice: m.price, qty: 1 }];
      }
      save();
      renderCartBadge();
      renderCartDrawer();
      document.getElementById('cart-backdrop').classList.add('open');
      toast('Items restored to cart!');
    };
  });
}

// Wire global listeners
document.querySelectorAll('[data-nav]').forEach((el) => el.addEventListener('click', () => switchView(el.dataset.nav)));
document.getElementById('canteen-grid').addEventListener('click', (e) => {
  const c = e.target.closest('[data-canteen]');
  if (!c) return;
  state.canteen = c.dataset.canteen;
  renderCanteens();
  renderMenu();
});
document.getElementById('menu-filters').addEventListener('click', (e) => {
  if (!e.target.dataset.filter) return;
  state.filter = e.target.dataset.filter;
  document.querySelectorAll('#menu-filters .chip').forEach((ch) => ch.classList.toggle('active', ch === e.target));
  renderMenu();
});
document.getElementById('menu-search').addEventListener('input', (e) => { state.search = e.target.value; renderMenu(); });
document.getElementById('menu-grid').addEventListener('click', (e) => {
  const card = e.target.closest('[data-item]');
  if (card) openItemModal(card.dataset.item);
});
document.getElementById('close-item-modal').onclick = () => document.getElementById('item-modal').classList.remove('open');
document.getElementById('open-cart-btn').onclick = () => { renderCartDrawer(); document.getElementById('cart-backdrop').classList.add('open'); };
document.getElementById('close-cart-btn').onclick = () => document.getElementById('cart-backdrop').classList.remove('open');
document.getElementById('cart-items-body').addEventListener('click', (e) => {
  const inc = e.target.dataset.qinc;
  const dec = e.target.dataset.qdec;
  if (inc) {
    const it = state.cart.find((c) => c.cid === inc);
    if (it) it.qty += 1;
  } else if (dec) {
    const it = state.cart.find((c) => c.cid === dec);
    if (it) {
      it.qty -= 1;
      if (it.qty <= 0) state.cart = state.cart.filter((c) => c.cid !== dec);
    }
  } else return;
  save();
  renderCartBadge();
  renderCartDrawer();
});

renderCanteens();
renderMenu();
renderCartBadge();

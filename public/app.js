const $ = (id) => document.getElementById(id);
const fmt = (n, c) => new Intl.NumberFormat('tr-TR').format(n) + ' ' + c;

async function loadProduct() {
  const r = await fetch('/api/product');
  const p = await r.json();
  $('price').textContent = fmt(p.price, p.currency);
  const ul = $('includes');
  ul.innerHTML = '';
  for (const item of p.includes) {
    const li = document.createElement('li');
    li.textContent = item;
    ul.appendChild(li);
  }
}

$('orderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = $('formMsg');
  msg.className = 'form-msg';
  msg.textContent = 'Gönderiliyor...';
  const form = e.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const r = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const out = await r.json();
    if (!r.ok) throw new Error(out.error || 'Hata oluştu.');
    msg.className = 'form-msg ok';
    msg.textContent = `Sipariş alındı (${out.order.id}). Ödeme bağlantısı için e-posta ile dönüş yapılacak.`;
    form.reset();
  } catch (err) {
    msg.className = 'form-msg err';
    msg.textContent = err.message || 'Bir sorun oluştu.';
  }
});

$('y').textContent = new Date().getFullYear();
loadProduct().catch(() => { $('price').textContent = '50 TRY'; });

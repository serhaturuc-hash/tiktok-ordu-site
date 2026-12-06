const PAYMENT_LINK = 'https://www.shopier.com/SHOPIER_LINKINI_BURAYA_KOY'; // Shopier aktif olunca buraya ürün linkini yapıştır
const $ = (id) => document.getElementById(id);
const fmt = (n, c) => new Intl.NumberFormat('tr-TR').format(n) + ' ' + c;

const PRODUCT = {
  name: 'TikTok Osmanlı Ordu',
  price: 50,
  currency: 'TRY',
  includes: [
    'TikTokOrdu uygulama dosyaları',
    'Mac ve Windows çalıştırma rehberi',
    'Test modu ve canlı yayın modu',
    'Temel kurulum desteği'
  ]
};

function setLinks() {
  const href = PAYMENT_LINK;
  document.querySelectorAll('[data-buy]').forEach((el) => {
    el.href = href;
    el.addEventListener('click', (e) => {
      if (href.includes('SHOPIER_LINKINI_BURAYA_KOY')) {
        e.preventDefault();
        const msg = $('buyMsg');
        msg.textContent = 'Ödeme linki yakında eklenecek. Shopier hesabı aktif olunca bu buton doğrudan ödeme sayfasına gidecek.';
        msg.className = 'form-msg err';
      }
    });
  });
}

function loadProduct() {
  $('price').textContent = fmt(PRODUCT.price, PRODUCT.currency);
  const ul = $('includes');
  ul.innerHTML = '';
  for (const item of PRODUCT.includes) {
    const li = document.createElement('li');
    li.textContent = item;
    ul.appendChild(li);
  }
}

$('y').textContent = new Date().getFullYear();
loadProduct();
setLinks();

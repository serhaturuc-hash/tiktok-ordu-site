const PAYMENT_LINK = 'https://www.shopier.com/ordu23/53913837';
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
    el.target = '_blank';
    el.rel = 'noopener noreferrer';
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

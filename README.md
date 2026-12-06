# TikTokOrdu Satış Sitesi

TikTokOrdu ürünü için basit satış/sipariş sitesi.

## Çalıştırma

```bash
cd /Users/macbook/Desktop/TikTokOrdu-Site
npm start
```

Site: http://localhost:8787

## Yönetici (siparişleri görme)

Varsayılan admin token: `degistir-bunu`

```bash
ADMIN_TOKEN="guclu-bir-sifre" npm start
```

Sipariş listesi:
`http://localhost:8787/api/orders?token=guclu-bir-sifre`

## Ödeme entegrasyonu (sonraki adım)

Şu an sipariş kaydı alınır (`data/orders.json`) ve durum `pending_payment` olur.
Gerçek ödeme için:
- iyzico / Shopier / PayTR checkout linki veya API entegrasyonu
- `/api/payment/webhook` içinde imza doğrulama
- başarılı ödemede siparişi `paid` yapıp teslimat e-postası/lisans gönderme

## Dosyalar

- `server.js` — statik site + sipariş API
- `public/` — landing page
- `data/orders.json` — siparişler (çalışınca oluşur)

<div align="center">
  <h1>🔐 SuiWhisper</h1>
  <h3>Sui Blockchain Üzerinde Güvenli, Tek Seferlik Görüntülenebilir Mesajlar</h3>
  
  [![Lisans: MIT](https://img.shields.io/badge/Lisans-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![Sui ile Geliştirildi](https://img.shields.io/badge/Sui%20ile%20Geliştirildi-6F48F4)](https://sui.io/)
  [![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react)](https://reactjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-4.9.5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
  
  Sui blockchain üzerine inşa edilmiş, merkeziyetsiz bir kendini imha eden mesajlaşma uygulaması. Mesajlar yalnızca bir kez görüntülenebilir ve daha sonra kalıcı olarak silinir, böylece maksimum gizlilik ve güvenlik sağlanır.
</div>

## 🌟 Özellikler

- **Tek Seferlik Görüntüleme**: Notlar yalnızca bir kez görüntülenebilir
- **Uçtan Uca Şifreleme**: İçerik istemci tarafında AES-256-GCM ile şifrelenir
- **Blockchain Depolama**: Notlar Sui blockchain'inde saklanır (değiştirilemez ve merkeziyetsiz)
- **Cüzdan Entegrasyonu**: Kimlik doğrulama için Slush cüzdan desteği
- **Sona Erme**: Notlar için özel son kullanma süresi belirleyin
- **Gizlilik Öncelikli**: Düz metin hiçbir zaman blockchain'e dokunmaz

## 🏗️ Mimarı

- **Ön Yüz**: React + TypeScript + Vite + TailwindCSS
- **Blockchain**: Sui Ağı
- **Akıllı Sözleşme**: Sui Move
- **Cüzdan**: Slush Cüzdan (@mysten/dapp-kit üzerinden)
- **Şifreleme**: Web Crypto API (AES-256-GCM)

## 🚀 Hızlı Başlangıç

### Ön Gereksinimler
1. **Node.js** (v18 veya üstü)
2. **Sui CLI** - [Sui Dokümantasyonu](https://docs.sui.io/build/install) adresinden yükleyin
3. **Slush Cüzdan** - Tarayıcı eklentisi

### 1. Bağımlılıkları Yükleyin
```bash
npm install
```

### 2. Akıllı Sözleşmeyi Dağıtın
```bash
cd sui-contracts
sui move build
sui client publish --gas-budget 100000000
# Çıktıdaki Paket ID'sini kaydedin
```

### 3. Ortam Değişkenlerini Yapılandırın
```bash
cp .env.example .env
# .env dosyasını düzenleyin ve Paket ID'nizi ekleyin
# VITE_SUI_PACKAGE_ID=0xSIZIN_PAKET_ID_NIZ
```

### 4. Geliştirme Sunucusunu Başlatın
```bash
npm run dev
```
`http://localhost:5173` adresini ziyaret edin

## 🧩 Proje Yapısı

```
project/
├── sui-contracts/          # Sui Move akıllı sözleşmeleri
│   ├── sources/
│   │   └── secret_note.move
│   ├── tests/
│   │   └── secret_note_tests.move
│   └── Move.toml
├── src/                    # Ön yüz kaynak kodu
│   ├── components/         # React bileşenleri
│   ├── hooks/              # Özel hook'lar
│   ├── lib/                # Yardımcı fonksiyonlar
│   ├── pages/              # Sayfa bileşenleri
│   └── main.tsx            # Uygulama giriş noktası
└── package.json
```

## 🔧 Akıllı Sözleşme

### Fonksiyonlar
- `create_secret_note(encrypted_content, expires_at)` - Yeni not oluştur
- `reveal_note(note)` - Notu görüntüle (tek seferlik)
- `delete_note(note)` - Notu sil (sadece sahip silebilir)

## 🔐 Güvenlik
- İstemci tarafında şifreleme (AES-256-GCM)
- Tek seferlik görüntüleme zorunluluğu
- Zamana dayalı son kullanma
- Cüzdan kimlik doğrulama

## 🚀 Yayına Alma

### Akıllı Sözleşme
```bash
sui client switch --env mainnet
sui client publish --gas-budget 100000000
```

### Ön Yüz
```bash
npm run build
# Vercel/Netlify'a yükleyin
```

## 🤝 Katkıda Bulunma
1. Depoyu çatallayın (fork)
2. Özellik dalınızı oluşturun (`git checkout -b ozellik/harika-ozellik`)
3. Değişikliklerinizi kaydedin (`git commit -m 'Harika bir özellik ekle'`)
4. Dalınıza gönderin (`git push origin ozellik/harika-ozellik`)
5. Bir Çekme İsteği (Pull Request) açın

## 📄 Lisans
Bu proje MIT Lisansı altında lisanslanmıştır - detaylar için [LİSANS](LICENSE) dosyasına bakınız.

## 🔗 Faydalı Bağlantılar
- [Sui Dokümantasyonu](https://docs.sui.io/)
- [Sui Explorer](https://suiexplorer.com/)
- [Slush Cüzdan](https://docs.slushwallet.com/)

## 🙏 Teşekkürler

- [Sui](https://sui.io/) ile geliştirilmiştir
- Kendi kendini imha eden mesaj servislerinden ilham alınmıştır
- Topluluk modülleri için [sui-move-community-modules](https://github.com/sui-foundation/sui-move-community-modules)

---

<div align="center">
  <p>Bu proje açık kaynaklıdır. Katkılarınızı bekliyoruz! ❤️</p>
</div>

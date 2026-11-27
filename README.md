# Silence Skipper ⏩

YouTube videolarındaki sessiz boşlukları gerçek zamanlı ses analizi (Web Audio API) ile tespit edip otomatik hızlandıran, konuşma anlarında ise belirlenen hıza geri döndüren Chrome eklentisi.

## Özellikler
- **Gerçek Zamanlı Ses Analizi:** Web Audio API `AnalyserNode` üzerinden anlık RMS ses şiddeti ölçümü.
- **Çift Hız Kontrolü:** Konuşma anları ve sessizlik boşlukları için ayrı oynatma hızı ayarları.
- **Canlı Ses Göstergesi:** Eklenti panelinde anlık ses seviyesi ve ayarlanabilir sessizlik eşiği çizgisi.
- **Zaman Tasarrufu Sayacı:** Hızlandırma sayesinde kazanılan toplam süreyi canlı hesaplama.

## Kurulum (Geliştirici Modu)
1. Bu repoyu bilgisayarınıza indirin (`git clone` veya ZIP olarak).
2. Chrome adres çubuğuna `chrome://extensions` yazın.
3. Sağ üstten **Geliştirici modu**nu aktif edin.
4. **Paketlenmemiş öğe yükle** butonuna tıklayıp proje klasörünü seçin.
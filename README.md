🔐 S-DES Analiz ve Saldırı Aracı
Bu proje, Basitleştirilmiş Veri Şifreleme Standardı (S-DES) algoritmasını adım adım görselleştiren ve üzerinde kaba kuvvet (brute-force) saldırıları yapılmasına olanak tanıyan bir web uygulamasıdır.

🚀 Özellikler
Adım Adım Analiz: IP, Round 1, SW, Round 2 ve IP⁻¹ aşamalarını görsel kartlarla takip eder.

Çoklu Veri Girişi: Plaintext için İkilik, Onluk veya ASCII; Secret Key için İkilik ve Onluk giriş desteği sunar.

Şifreleme Modları: ECB, CBC ve OFB modlarını destekler.

Saldırı Modu: Verilen plaintext-ciphertext çifti üzerinden 1024 anahtarı saniyeler içinde tarayan Brute-Force paneli sağlar.


🛠️ Kurulum
Bu projeyi bilgisayarınıza indirin.

Klasör içindeki index.html script.js ve style.css dosyalarını herhangi bir tarayıcıda açın.


📖 Kullanım
Analiz Modu: Sol panelden giriş tipini seçin, anahtarınızı ve verinizi girin. "ŞİFRELE" veya "ŞİFRE ÇÖZ" butonuna basarak işlemleri başlatın.

Navigasyon: Alt kısımdaki "İLERİ" ve "GERİ" butonlarını kullanarak algoritmanın iç matematiğini inceleyin.

Saldırı Paneli: Üst menüden "SALDIRI MODU"na geçerek hedef verileri girin ve doğru anahtarı saniyeler içinde bulun.

3. README İçinde Görselleştirme

Diyagramlar: Algoritma akışı diagram-flow ile görsel olarak sunulmaktadır.

Etkileşim: Her anahtar üretim adımı (P10, Shift, P8) animasyonlu adım kartları ile sunulur.
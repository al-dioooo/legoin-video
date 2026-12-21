# Rekaman VO: video demo Legoin

> **English note:** This is the brief for the person recording the Bahasa Indonesia voiceover. It covers the script per scene with its time budget, tone and pace, the file format (48 kHz, 24-bit, mono WAV, one `NN.wav` per scene with about 0.3 s of room tone at each end), and how to hand the files over. Until the recording arrives, the draft uses Edge neural TTS (`tts-ardi`). To use the recording, put the files in `public/vo/recorded/` and render with `VO_SOURCE=recorded`.

> **Received 2026-12-22.** The recording arrived as 11 AAC `.m4a` files, 48 kHz stereo (the channels nearly identical), not the WAVs asked for below.
> - **Levels:** peak-normalised to about 0 dBFS, around −14.6 LUFS, with a noise floor of about −43 dBFS (rumble and a start click).
> - **Timing:** 1.1–3.0 s of silence before the first word, and in 03 and 05 the speech runs to within 10–60 ms of the file's end.
>
> `pnpm vo:prepare` turns them into the clips the video plays, without touching the originals:
> - downmix to mono, drop the click, high-pass at 80 Hz, and denoise (DeepFilterNet3 at 12 dB, plus a −12 dB expander on the pauses);
> - trim to 0.3 s of room tone, cap pauses at 0.4 s, and normalise to −16 LUFS with true peak ≤ −1.5 dBTP.
>
> `pnpm vo:align` times every word, and scenes that needed it grew. The video now runs 1:55.5, so the time limits below are the old ones. The brief itself is unchanged.

Terima kasih sudah mau mengisi suara! Video ini berdurasi **1:48,5** dan terdiri dari 11 adegan. Setiap adegan punya satu kalimat VO, direkam sebagai satu file.

## Naskah per adegan

**Batas waktu** adalah lama ucapan paling panjang yang masih muat di adegan itu, dari kata pertama sampai kata terakhir, tanpa jeda hening di awal dan akhir file. Bacalah dengan santai: batas ini sudah memberi ruang untuk tempo yang tidak terburu-buru.

| File | Adegan | Batas waktu | Kata | Naskah |
| --- | --- | --- | --- | --- |
| `01.wav` | Pembuka: tumpukan kepingan | 7,9 detik | 16 | Kepingan LEGO dari banyak set, campur jadi satu. Mau merakit apa, ya? Bingung mulainya dari mana. |
| `02.wav` | Logo dan beranda Legoin | 7,4 detik | 13 | Kenalin, Legoin. Cukup satu foto, Legoin mengenali kepinganmu, lalu memberi tiga ide rakitan. |
| `03.wav` | Masuk dan langkah foto | 6,9 detik | 16 | Masuk dulu ke akunmu. Lalu sebar kepingan di meja polos, saling berjauhan, dan foto dari atas. |
| `04.wav` | Memindai | 7,9 detik | 14 | Unggah fotonya, tekan Pindai kepingan. Legoin mencari kepingan, mengenali jenis part, lalu membaca warnanya. |
| `05.wav` | Tiga tahap deteksi | 13,4 detik | 27 | Di balik layar ada tiga tahap. YOLO11n menemukan tiap kepingan, MobileNetV3 mengenali jenis part-nya, dan K-Means membaca warnanya. Di foto ini, Legoin menemukan dua puluh sembilan kepingan. |
| `06.wav` | Kepingan yang perlu dicek | 8,4 detik | 17 | Kepingan yang belum meyakinkan ditandai perlu dicek. Tinggal pilih, perbaiki jenis atau warnanya, dan inventorimu ikut diperbarui. |
| `07.wav` | Memilih tema | 8,9 detik | 15 | Mau merakit apa? Pilih temanya: kendaraan, hewan, bangunan, atau kejutan, satu ide dari tiap tema. |
| `08.wav` | Ide dirakit Claude | 10,9 detik | 27 | Claude lalu merakit tiga ide, langsung dari foto dan kepinganmu sendiri. Kartunya muncul satu per satu, dan tiap rakitan dicek BrickLayer: tak ada yang melayang atau bertabrakan. |
| `09.wav` | Detail ide: truk | 9,9 detik | 21 | Kita pilih truk ini. Ada gambar 3D dan enam langkah merakit. Enam belas kepingannya sudah lengkap. Modelnya juga bisa kamu unduh. |
| `10.wav` | Riwayat pindai | 4,9 detik | 14 | Semua hasil pindai dan idemu tersimpan di akunmu, bisa dibuka dari perangkat mana pun. |
| `11.wav` | Penutup | 9,9 detik | 18 | Legoin. Rakit dari kepingan yang kamu punya. Dibuat oleh Kelompok Lima, Visual Komputer Cerdas, Sekolah Vokasi IPB University. |

Total 198 kata. Bacalah naskah persis seperti tertulis.

### Cara mengucapkan

- **YOLO11n**: *yolo sebelas en*
- **MobileNetV3**: *mobile-net vi tiga*
- **K-Means**: *kei-mins*
- **3D**: *tri-di*
- **BrickLayer**: *brik-leyer*
- **Claude**: *klod*

## Gaya dan tempo

- **Nada:** ramah, santai dan jelas, seperti menjelaskan aplikasi ke teman sekelas. Bukan nada iklan yang menggebu-gebu.
- **Tempo:** sekitar 1,8 kata per detik. Beri jeda pendek di titik dan koma, jangan terburu-buru.
- **Adegan 1** sedikit bingung dan penasaran. **Adegan 11** mantap dan hangat, sebagai penutup.
- Angka dibaca seperti tertulis: "dua puluh sembilan", "enam belas".

**Kalau bacaanmu lebih panjang dari batas waktu, tetap kirim saja.** Jangan mempercepat bacaan sampai terdengar terburu-buru. Nanti kami yang menyesuaikan waktunya di video.

## Format file

- **WAV, 48 kHz, 24-bit, mono.**
- **Satu file per adegan**, dinamai sesuai nomornya: `01.wav` sampai `11.wav`.
- **Sekitar 0,3 detik suasana ruangan yang hening** (*room tone*) sebelum kata pertama dan sesudah kata terakhir. Jangan dipotong mepet ke suara.
- Tanpa musik, efek, kompresi berat atau *noise reduction* yang agresif. Puncak suara sekitar −6 dBFS, jangan sampai *clipping*.
- Rekam di ruangan yang sunyi dan tidak bergema, dengan mikrofon sekitar 15–20 cm dari mulut.
- Kalau ada lebih dari satu versi yang bagus, kirim versi cadangannya sebagai `NN-b.wav`, misalnya `05-b.wav`.

## Cara menyerahkan

1. Taruh ke-11 file di satu folder bernama `vo-legoin`, lalu jadikan ZIP.
2. Unggah ZIP itu ke Google Drive dan bagikan tautannya ke tim. Kalau lewat WhatsApp, kirim sebagai **dokumen**, bukan pesan suara, supaya tidak dikompresi.
3. Kabari kami kalau ada adegan yang melewati batas waktu, atau kata yang kurang yakin cara mengucapkannya.

Tim akan menaruh file-file itu di `public/vo/recorded/` dan merender video dengan `VO_SOURCE=recorded`. Kalau ada file yang belum ada, adegan itu memakai suara TTS sementara dan render log menampilkan error yang menyebut nama filenya.

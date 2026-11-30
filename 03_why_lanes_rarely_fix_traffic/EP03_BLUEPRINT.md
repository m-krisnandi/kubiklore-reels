# KubikLore Ep 03 — Blueprint & Naskah (16:9, ±5:30)

**Folder:** `03_why_lanes_rarely_fix_traffic/`
**Format:** 1920×1080 (`16:9`), 30 fps, Hybrid 3D Diorama + Diagram HUD
**Aset dipakai ulang dari Ep 02:** `avenue_world.js`, `traffic_sim.js` (perluas ke `16:9`)
**Naskah:** ±800 kata. Durasi perkiraan ±5:10 narasi + jeda ≈ 5:30 (dihitung ulang persis setelah TTS selesai dirender).

---

## 1. Judul (Dipilih)

1. **Why Adding Lanes Rarely Fixes Traffic** *(dipilih — hedge sudah ada di kata `"rarely"`)*
2. ~~Why Wider Highways Fill Right Back Up~~
3. ~~The Highway Fix That Rarely Works~~

## 2. Konsep Thumbnail

- **A (Utama):** Diorama 3D terbelah dua. Kiri jalan 2 lajur padat, kanan 4 lajur juga padat. Teks besar: `2 → 4 LANES` dan `SAME JAM`.
- **B (Cadangan):** Dua rute di jaringan sederhana, angka `83` lalu panah ke `92` dengan satu mobil blocky yang tampak bingung.
- ~~C (Ditunda): Sebelum/sesudah Seoul.~~

> **Catatan:** Thumbnail A dan B menampilkan ilustrasi mekanisme, bukan klaim statistik tertentu.

---

## 3. Naskah dan Rencana Adegan

### Babak 0 — Hook (0:00–0:22)

**Adegan 1 (0:00–0:22)** — Diorama 3D: jalan raya 2 lajur macet, lajur bertambah jadi 4, mobil mengisi lagi dalam time-lapse. Label kecil: `ILLUSTRATION`.

> A city spends billions widening its highway. The lanes double. Everyone expects the jams to vanish. A few years later, the traffic is right back. Why does adding road so often fail to fix traffic? Researchers have two separate answers, and one of them involves a shortcut that can slow everyone down.

### Babak 1 — Induced demand: Duranton & Turner (0:22–1:58)

**Adegan 2 (0:22–0:45)** — HUD card: peta AS, teks `228 METRO AREAS · 1983–2003`, sitasi kecil `Duranton & Turner, AER 2011`.

> Start with the bigger pattern. Two economists, Gilles Duranton and Matthew Turner, studied two hundred twenty-eight US metropolitan areas between 1983 and 2003. They compared how many lane-kilometers of interstate each area had with how much driving happened on them.

**Adegan 3 (0:45–1:10)** — Diagram: batang `+10% LANES` dan batang `≈ +10% DRIVING`. Di 3D, lajur bertambah dan mobil mengisi. Label: `IV ESTIMATE ≈ 1.03` (tanpa nomor tabel).

> Their best estimate was about one point oh three. In plain terms: add ten percent more interstate lanes, and driving on them rises by about ten percent. The new space fills up.

**Adegan 4 (1:10–1:40)** — Diagram: tiga panah menuju jalan: `PEOPLE DRIVE MORE`, `MORE TRUCKS`, `PEOPLE MOVE IN`, plus panah tipis `OTHER ROADS EMPTYING` berlabel `SMALL`. Kartu rentang `ESTIMATED SHARE OF EXTRA TRAFFIC` (dari bagian accounting makalah AER 2011, Section IV.E): `TRUCKS 19–29%`, `HOUSEHOLD DRIVING 9–39%`, `MIGRATION 5–21%`, `OTHER ROADS 0–10%`.

> Where does the extra traffic come from? Mostly three places. People already living there drive more. Trucks and commercial traffic grow. And over time, people and businesses move to cities with better roads. Very little of it came from other roads emptying out.

**Adegan 5 (1:40–1:58)** — Diorama: bus ditambah, jalan tetap penuh. Lalu kartu `STRONGEST EVIDENCE: INTERSTATES`.

> The researchers also looked at bus service, and found no evidence that more buses reduced total driving. That fits the idea that road space freed by some drivers gets taken by others. One caution: the strongest evidence is for interstate highways. For other major roads the pattern looks similar, but the authors call that evidence suggestive.

### Babak 2 — Braess's paradox, mekanisme terpisah (1:58–3:12)

**Adegan 6 (1:58–2:20)** — Diagram jaringan: A → B dengan dua rute sejajar (`p1` dan `p2`). Teks: `BRAESS, 1968`.

> Now a different idea, and it has nothing to do with extra demand. In 1968, the German mathematician Dietrich Braess showed something strange about road networks. Imagine drivers who each pick the fastest route for themselves, with nobody coordinating.

**Adegan 7 (2:20–2:50)** — Animasi: total arus tetap (`6` unit di contoh buku teks), waktu tempuh `83` stabil di kedua rute (`3` + `3`). Jalan pintas tengah (`70` saat kosong) terbuka menyala, mobil berpindah ke rute pintas hingga ketiganya seimbang (`2` + `2` + `2`), angka waktu tempuh naik ke `92`. Label: `CLASSIC TEXTBOOK EXAMPLE`.

> In the classic example, the travel time is eighty-three. Now open a new shortcut. It looks fast, so everyone switches to it. But the shortcut becomes a bottleneck, and the travel time for every driver rises to ninety-two. Everyone is worse off, and no one has a reason to switch back.

**Adegan 8 (2:50–3:12)** — Kartu syarat: `SELFISH ROUTE CHOICE`, `CERTAIN NETWORKS`, `CERTAIN TRAFFIC LEVELS`. Lalu teks `SEPARATE FROM INDUCED DEMAND`.

> This is Braess's paradox. It does not happen on every road. It needs drivers who choose routes selfishly, and a network and traffic level that fit the pattern. It shows that adding a road can backfire in some networks, not that it always does. And Duranton and Turner set it aside as an unusual case. The two ideas are separate.

### Babak 3 — Seoul, Cheonggyecheon (3:12–4:28)

**Adegan 9 (3:12–4:00)** — Diorama: jalan layang + jalan di bawahnya dibongkar, lajur 4 → 2 per arah, lalu aliran sungai terbuka. Kartu: `≈168,000 VEHICLES / DAY` dan `2003–2005`. Grafik dua tahap: `RIGHT AFTER: SPEEDS FELL, VOLUME ROSE` lalu `LATER: SUBWAY RIDERS UP, ROAD TRIPS DOWN`.

> So what happens when a city does the opposite? In Seoul, an elevated expressway and the road beneath it carried about one hundred sixty-eight thousand vehicles a day. Between 2003 and 2005, the city tore it down to restore the Cheonggyecheon stream, and the road shrank from four lanes each way to two. A study by Chung, Hwang, and Bae found that right after construction, travel speeds fell and traffic volume rose. Then things shifted. Subway ridership increased, and road trips decreased. The authors concluded that travelers changed their behavior even after a major disruption.

**Adegan 10 (4:00–4:28)** — Kartu konteks: `CITYWIDE 2003–2008: BUS ≈ +15% · SUBWAY ≈ +3%`. Di bawahnya: `ALSO: BUS REFORM · CAR RESTRAINT DOWNTOWN`. Label tegas: `CONTEXT, NOT PROOF`.

> Seoul did more than remove a road. It reorganized its buses, and discouraged driving in the center. Across the city, bus ridership rose about fifteen percent and subway ridership about three percent between 2003 and 2008. That is context, not proof that tearing down a road caused it.

### Babak 4 — Penutup (4:28–5:10)

**Adegan 11 (4:28–5:10)** — Diorama kembali ke jalan 4 lajur, kini mobil berjarak. Kartu: `AUTHORS' CONCLUSION: CONGESTION PRICING`. Lalu kartu `TRADEOFFS: FAIRNESS · ACCEPTANCE · WHO PAYS`. Akhiri dengan end card dan Related Video ke Ep 02.

> If widening roads fills them up, and transit alone does not empty them, what does work? Duranton and Turner's conclusion points to one tool: charging for road space at busy times, known as congestion pricing. That is their policy conclusion, not something their data tested directly, and it brings its own tradeoffs: fairness, public acceptance, and who pays. But the core finding stands. More asphalt, by itself, rarely gives drivers their time back.

---

## 4. Daftar Cek Fakta

| Item | Status | Catatan Sumber |
|---|---|---|
| Elastisitas ≈ 1,03, 228 area, 1983–2003 | Terverifikasi di teks makalah *AER* (estimasi IV) | Tulis `"IV estimate ≈ 1.03"` tanpa nomor tabel (nomor beda antar versi) |
| 10% lajur → 10,3% jarak tempuh | Terverifikasi di bagian *accounting exercise* (Section IV.E) | Aman |
| Rentang sumber lalu lintas tambahan (Adegan 4) | Terverifikasi di bagian *accounting exercise* (Section IV.E) | Truk `19–29%`, rumah tangga `9–39%`, migrasi `5–21%`, pengalihan jalan lain `0–10%` — tampilkan dengan label `ESTIMATED SHARE OF EXTRA TRAFFIC` |
| Bus tidak menurunkan total mengemudi | Terverifikasi (variabel: layanan bus besar) | Jangan generalisasi ke kereta di klaim D&T |
| Braess `83 → 92`, arus `6`, pintas awal `70` | `83 → 92` di UMass; rincian `6`, `3+3`, `70`, `2+2+2` dibaca dari terjemahan *Transportation Science* (2005) | Aman untuk angka animasi contoh klasik |
| Syarat Braess (rute egois, rentang volume) | Syarat rute egois terkonfirmasi; contoh volume rendah/tinggi dibaca dari terjemahan 2005 | Aman |
| Chung et al.: kecepatan turun, volume naik, lalu subway naik, perjalanan jalan turun | Dari abstrak *Transport Policy* 21 (2012) | Aman. Jangan pakai angka persentase `3,2%` / `3,6%` |
| Jalan layang ~168 ribu/hari, 4 → 2 lajur | Sekitar 168 ribu (ADB) & abstrak Chung | Tulis `"about 168,000"` |
| Bus +15,1%, subway +3,3% (2003–2008) | Landscape Performance Series | Tampilkan hanya sebagai konteks kota (`BUS ≈ +15% · SUBWAY ≈ +3%`), bukan bukti kausal |
| Congestion pricing | Kesimpulan kebijakan penulis *AER* 2011 | Dinarasikan sebagai kesimpulan kebijakan penulis disertai *tradeoffs* |

## 5. Draf Teks Deskripsi YouTube

> Why does adding lanes so often fail to fix traffic? We look at an economics study of 228 US metro areas, a classic network paradox from 1968, and what happened when Seoul removed an expressway.
>
> This video is a simplified explainer. Figures are from the sources below; the Seoul ridership numbers are citywide context, not proof of a single cause.

Sumber:
- Duranton & Turner (2011), *The Fundamental Law of Road Congestion: Evidence from US Cities*, American Economic Review 101(6), 2616–2652.
- Braess (1968), *Über ein Paradoxon aus der Verkehrsplanung*, Unternehmensforschung 12, 258–268; English translation by Braess, Nagurney & Wakolbinger, *Transportation Science* 39(4), 2005, 446–450.
- Chung, Hwang & Bae (2012), *The loss of road capacity and self-compliance: Lessons from the Cheonggyecheon stream restoration*, Transport Policy 21, 165–178.
- Landscape Performance Series, *Cheonggyecheon Stream Restoration Project*.

Hashtag: `#traffic #urbanplanning #economics #explainer`

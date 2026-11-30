/* ==========================================================================
   NetMedia Lab - Data Kurikulum & Analisis Live untuk 8 Bab Interaktif
   ========================================================================== */

window.NetMedia = window.NetMedia || {};

window.NetMedia.RESOLUTIONS = [
    { label: '144p', bitrate: 0.3, scale: 0.14, blur: 4.2, desc: 'Sangat rendah (hemat kuota)' },
    { label: '360p', bitrate: 1.0, scale: 0.28, blur: 2.2, desc: 'Standar seluler' },
    { label: '480p', bitrate: 2.0, scale: 0.44, blur: 1.1, desc: 'SD (Standard Definition)' },
    { label: '720p', bitrate: 4.0, scale: 0.68, blur: 0.4, desc: 'HD (High Definition)' },
    { label: '1080p', bitrate: 8.0, scale: 0.92, blur: 0.0, desc: 'Full HD Tajam' },
    { label: '4K', bitrate: 20.0, scale: 1.0, blur: 0.0, desc: 'Ultra HD 2160p' }
];

window.NetMedia.CODECS = {
    raw: { label: 'RAW (Tanpa Kompresi)', factor: 8.0, desc: 'Ukuran sangat besar, tidak praktis untuk streaming.' },
    h264: { label: 'H.264 / AVC', factor: 1.0, desc: 'Standar umum, kompatibel luas di hampir semua perangkat.' },
    av1: { label: 'AV1 / H.265', factor: 0.65, desc: 'Kompresi modern: hemat ~35% bandwidth pada kualitas setara.' }
};

window.NetMedia.Chapters = [
    {
        id: 1,
        code: 'BAB 01',
        key: 'packetization',
        title: 'Paketisasi Data: Bagaimana Multimedia Dikirim?',
        subtitle: 'Packet Switching • Pemecahan & Perakitan Ulang Media di Jaringan',
        tag: 'Dasar Transmisi Paket',
        stageModeLabel: 'Alur Packet Switching 2D',
        bgColor: '#EBF3FA',
        accent: '#0284C7',
        glowColor: 'bg-sky-400',
        concept: 'Jaringan komputer tidak mengirim file utuh sekaligus. Setiap media dipecah menjadi potongan kecil bernama paket data (Packet Switching) berisi header alamat dan payload, lalu dikirim melewati router.',
        impact: 'Semakin kompleks jenis multimedia (dari teks ke video HD), semakin banyak paket yang harus dikirim secara kontinu dan dirakit ulang dalam urutan yang tepat di perangkat penerima.',
        defaults: {
            mediaType: 'video',
            speed: 55
        },
        analyze(state, m) {
            const labels = {
                text: 'Teks (2 KB)',
                image: 'Gambar (500 KB)',
                audio: 'Audio (4 MB)',
                video: 'Video HD (50 MB)'
            };
            if (state.mediaType === 'text') {
                return {
                    level: 'good',
                    text: `${labels.text} hanya butuh ${m.totalPackets} paket kecil. Media ringan seperti chat dapat sampai hampir instan meski kecepatan jaringan rendah.`
                };
            }
            if (state.mediaType === 'video' && state.speed < 40) {
                return {
                    level: 'warn',
                    text: `${labels.video} dipecah menjadi ${m.totalPackets} paket besar. Dengan kecepatan transmisi rendah (${state.speed}%), antrean router menumpuk dan perakitan video melambat.`
                };
            }
            return {
                level: 'good',
                text: `${labels[state.mediaType]} sedang dipecah menjadi ${m.totalPackets} paket dan dirakit ulang di penerima (${m.progress}%). Perhatikan bagaimana video membutuhkan aliran paket jauh lebih padat dibanding teks.`
            };
        }
    },
    {
        id: 2,
        code: 'BAB 02',
        key: 'compression',
        title: 'Kompresi Multimedia & Pengiriman Jaringan',
        subtitle: 'Codec (JPEG/WebP, MP3/Opus, H.264/AV1) vs File Mentah (RAW)',
        tag: 'Simulasi Kompresi & Transfer',
        stageModeLabel: 'Perbandingan RAW vs Codec',
        bgColor: '#F3EBF7',
        accent: '#7C3AED',
        glowColor: 'bg-violet-400',
        concept: 'Kompresi multimedia (Lossless & Lossy) membuang redundansi data yang kurang disadari indra manusia. Tanpa codec, file gambar/audio/video mentah (RAW) terlalu besar untuk pipa internet biasa.',
        impact: 'Kompresi optimal memangkas ukuran file 10x–40x sehingga transfer jaringan melesat cepat. Namun kompresi terlalu ekstrem menimbulkan artefak blok (pikselasi) atau suara teredam.',
        defaults: {
            mediaType: 'video',
            compressionLevel: 2, // 0=Lossless Ringan, 1=Sedang, 2=Optimal, 3=Ekstrem
            bandwidth: 15
        },
        analyze(state, m) {
            if (state.compressionLevel === 3) {
                return {
                    level: 'warn',
                    text: `Kompresi ekstrem mengecilkan ukuran hingga ${m.compressedSizeText} (rasio 1:${m.ratio}) sehingga kirim hanya ${m.compressedTime} detik, namun kualitas visual turun menjadi ${m.visualQuality}% (artefak blok terlihat jelas).`
                };
            }
            if (state.compressionLevel === 0) {
                return {
                    level: 'warn',
                    text: `Mode Lossless menjaga kualitas ${m.visualQuality}%, tetapi ukuran masih cukup besar (${m.compressedSizeText}) sehingga butuh ${m.compressedTime} detik pada ${state.bandwidth} Mbps.`
                };
            }
            return {
                level: 'good',
                text: `Titik ideal! Codec menghemat ${m.savedPct}% data dibanding RAW (${m.rawSizeText} → ${m.compressedSizeText}). Waktu kirim turun drastis dari ${m.rawTime} dtk menjadi ${m.compressedTime} dtk dengan kualitas ${m.visualQuality}%.`
            };
        }
    },
    {
        id: 3,
        code: 'BAB 03',
        key: 'bandwidth',
        title: 'Bandwidth & Resolusi Video (Bitrate)',
        subtitle: 'Lebar Pipa Jaringan (Mbps) vs Kebutuhan Data Video (144p – 4K)',
        tag: 'Pipa Data vs Bitrate',
        stageModeLabel: 'Pipa Bandwidth & Layar Player',
        bgColor: '#E6F4EA',
        accent: '#059669',
        glowColor: 'bg-emerald-400',
        concept: 'Bandwidth adalah kapasitas maksimum pengiriman data per detik (Mbps). Bitrate adalah jumlah data per detik yang dibutuhkan video untuk menampilkan detail piksel dan frame rate tertentu.',
        impact: 'Jika Bandwidth >= Bitrate video, pemutaran tajam dan mulus. Jika Bandwidth lebih kecil dari Bitrate target, pipa data tersumbat (bottleneck) sehingga FPS turun atau video berhenti memuat.',
        defaults: {
            bandwidth: 8.5,
            targetResIndex: 4 // 1080p (8 Mbps)
        },
        analyze(state, m) {
            if (m.ratio >= 1.15) {
                return {
                    level: 'good',
                    text: `Bandwidth ${state.bandwidth.toFixed(1)} Mbps sangat mencukupi untuk ${m.resLabel} (butuh ${m.requiredBitrate} Mbps). Video tampil tajam di ${m.fps} FPS dengan ruang cadangan jaringan yang lega.`
                };
            }
            if (m.ratio >= 0.85) {
                return {
                    level: 'warn',
                    text: `Bandwidth (${state.bandwidth.toFixed(1)} Mbps) nyaris pas dengan kebutuhan ${m.resLabel} (${m.requiredBitrate} Mbps). Sedikit gangguan jaringan akan langsung memicu penurunan kelancaran.`
                };
            }
            return {
                level: 'bad',
                text: `Bottleneck! Target ${m.resLabel} membutuhkan ${m.requiredBitrate} Mbps, tetapi pipa jaringan hanya ${state.bandwidth.toFixed(1)} Mbps. Turunkan resolusi atau naikkan bandwidth agar video tidak tersendat.`
            };
        }
    },
    {
        id: 4,
        code: 'BAB 04',
        key: 'latency',
        title: 'Latency, Jitter & Packet Loss',
        subtitle: 'Tiga Gangguan Utama yang Merusak Pengalaman Multimedia Real-Time',
        tag: 'Kualitas Jalur Transmisi',
        stageModeLabel: 'Multi-Hop Router & Sinyal',
        bgColor: '#FDF3E7',
        accent: '#D97706',
        glowColor: 'bg-amber-400',
        concept: 'Latency adalah waktu tempuh paket (ms), Jitter adalah fluktuasi selisih kedatangan antar paket, dan Packet Loss adalah persentase paket yang hilang sebelum mencapai tujuan.',
        impact: 'Latency tinggi menimbulkan jeda respon, Jitter tinggi membuat video/suara patah-patah tidak beraturan, dan Packet Loss menyebabkan gambar glitch, pecah, atau terputus.',
        defaults: {
            latency: 45,
            jitter: 10,
            packetLoss: 0
        },
        analyze(state) {
            const issues = [];
            if (state.latency > 160) issues.push(`Latency tinggi (${state.latency} ms) membuat paket datang terlambat`);
            if (state.jitter > 45) issues.push(`Jitter besar (${state.jitter} ms) mengacaukan ritme frame & audio`);
            if (state.packetLoss > 3) issues.push(`Packet Loss ${state.packetLoss}% menghilangkan bagian gambar/suara`);

            if (issues.length === 0) {
                return {
                    level: 'good',
                    text: `Jalur sangat sehat (Ping ${state.latency} ms, Jitter ${state.jitter} ms, Loss ${state.packetLoss}%). Paket tiba tepat waktu secara teratur sehingga visual dan audio mulus.`
                };
            }
            return {
                level: issues.length >= 2 || state.packetLoss >= 10 ? 'bad' : 'warn',
                text: `Gangguan terdeteksi: ${issues.join('; ')}. Perhatikan paket merah yang gugur di router dan gelombang sinyal yang tidak stabil.`
            };
        }
    },
    {
        id: 5,
        code: 'BAB 05',
        key: 'buffering',
        title: 'Buffering & Adaptive Bitrate (ABR)',
        subtitle: 'Cara YouTube & Netflix Menjaga Video Tetap Jalan Saat Sinyal Naik-Turun',
        tag: 'Manajemen Buffer & ABR',
        stageModeLabel: 'Tangki Buffer & Mesin ABR',
        bgColor: '#E8F0FE',
        accent: '#2563EB',
        glowColor: 'bg-blue-400',
        concept: 'Buffer menyimpan cadangan potongan video beberapa detik di memori. Adaptive Bitrate (ABR) memantau kesehatan buffer & bandwidth secara berkala lalu otomatis mengubah resolusi (HLS/DASH).',
        impact: 'Tanpa ABR, penurunan sinyal menguras buffer hingga 0% dan memicu layar Buffering (berhenti). Dengan ABR aktif, resolusi turun sementara agar video tetap berjalan mulus tanpa jeda.',
        defaults: {
            bandwidth: 9.0,
            abrEnabled: true,
            lockedResIndex: 4 // 1080p
        },
        analyze(state, m) {
            if (m.isBuffering) {
                return {
                    level: 'bad',
                    text: `BUFFER KOSONG (0%)! Video terpaksa berhenti memutar karena ABR dimatikan pada resolusi tetap ${m.activeRes}. Coba nyalakan ABR ON atau naikkan bandwidth.`
                };
            }
            if (state.abrEnabled && m.activeResIndex < 4) {
                return {
                    level: 'warn',
                    text: `ABR bekerja otomatis! Karena bandwidth hanya ${m.effectiveBw.toFixed(1)} Mbps, sistem menurunkan kualitas ke ${m.activeRes} agar tangki buffer (${Math.round(m.buffer)}%) tetap terisi dan video tidak macet.`
                };
            }
            return {
                level: 'good',
                text: `Buffer sehat di ${Math.round(m.buffer)}% pada resolusi ${m.activeRes}. Tekan tombol "Picu Drop Sinyal" lalu bandingkan perilaku saat ABR ON vs ABR OFF!`
            };
        }
    },
    {
        id: 6,
        code: 'BAB 06',
        key: 'protocols',
        title: 'Protokol Transmisi: TCP vs UDP',
        subtitle: 'Keutuhan Data (HLS/DASH via TCP) vs Kecepatan Real-Time (WebRTC via UDP)',
        tag: 'Perbandingan Protokol Paralel',
        stageModeLabel: 'Komparasi Jalur TCP vs UDP',
        bgColor: '#FBE9E7',
        accent: '#E11D48',
        glowColor: 'bg-rose-400',
        concept: 'TCP menjamin semua paket sampai utuh melalui mekanisme ACK & Retransmit. UDP mengirim paket terus-menerus tanpa pengiriman ulang demi meminimalkan jeda waktu.',
        impact: 'Saat terjadi Packet Loss, streaming berbasis TCP memilih berhenti sebentar (buffering) agar gambar tetap utuh, sedangkan UDP tetap melaju real-time namun muncul glitch atau frame hilang.',
        defaults: {
            packetLoss: 6,
            latency: 60
        },
        analyze(state, m) {
            if (state.packetLoss === 0) {
                return {
                    level: 'good',
                    text: `Pada 0% Packet Loss, baik TCP maupun UDP berjalan mulus. Naikkan slider Packet Loss ke 5%–15% untuk melihat perbedaan drastis antara mekanisme Retransmit TCP dan kecepatan UDP.`
                };
            }
            return {
                level: state.packetLoss >= 12 ? 'bad' : 'warn',
                text: `Dengan ${state.packetLoss}% Packet Loss: jalur TCP melakukan ${m.tcpRetransmits}x kirim ulang (memicu buffering namun gambar utuh), sedangkan jalur UDP melewatkan ${m.udpDropped} frame (tanpa jeda tapi muncul glitch).`
            };
        }
    },
    {
        id: 7,
        code: 'BAB 07',
        key: 'multiplatform',
        title: 'Multi-Platform & Multi-Aplikasi Multimedia',
        subtitle: 'Sensitivitas Berbeda: Video Streaming vs Video Call vs Cloud Gaming',
        tag: '3 Aplikasi, 1 Kondisi Jaringan',
        stageModeLabel: 'Simulator Multi-Aplikasi',
        bgColor: '#E4F2F1',
        accent: '#0D9488',
        glowColor: 'bg-teal-400',
        concept: 'Tidak semua aplikasi multimedia membutuhkan metrik jaringan yang sama. Streaming VOD mengandalkan buffer, Video Call butuh kestabilan 2 arah, dan Cloud Gaming menuntut latency ultra-rendah.',
        impact: 'Kondisi jaringan yang sama (misal 15 Mbps tapi Latency 220 ms) terasa mulus di YouTube, mulai mengganggu di Zoom/Meet, namun hampir tidak dapat dimainkan di Cloud Gaming akibat input lag.',
        defaults: {
            platform: 'streaming', // 'streaming' | 'videocall' | 'cloudgaming'
            bandwidth: 14,
            latency: 180,
            jitter: 20
        },
        analyze(state, m) {
            if (state.platform === 'streaming') {
                return {
                    level: m.qoe >= 75 ? 'good' : m.qoe >= 45 ? 'warn' : 'bad',
                    text: `Mode Video Streaming (QoE ${m.qoe}%): Meski latency ${state.latency} ms cukup tinggi, buffer dapat meredam delay sehingga tontonan tetap ${m.qoe >= 75 ? 'nyaman' : 'cukup terjaga'} selama bandwidth (${state.bandwidth} Mbps) memadai.`
                };
            }
            if (state.platform === 'videocall') {
                return {
                    level: m.qoe >= 75 ? 'good' : m.qoe >= 45 ? 'warn' : 'bad',
                    text: `Mode Video Call (QoE ${m.qoe}%): Komunikasi 2 arah sangat peka terhadap latency (${state.latency} ms) & jitter (${state.jitter} ms). Di atas 150 ms, percakapan mulai terasa saling bertabrakan (delay audio-visual).`
                };
            }
            return {
                level: m.qoe >= 75 ? 'good' : m.qoe >= 45 ? 'warn' : 'bad',
                text: `Mode Cloud Gaming (QoE ${m.qoe}%): Coba tekan tombol gerak ← / →! Setiap perintah harus pulang-pergi ke server dengan jeda ~${state.latency} ms. ${state.latency > 100 ? 'Input lag terasa jelas!' : 'Respon sangat cepat dan kompetitif!'}`
            };
        }
    },
    {
        id: 8,
        code: 'BAB 08',
        key: 'sandbox',
        title: 'Sandbox Lab: Simulator Streaming Penuh',
        subtitle: 'Eksperimen Bebas Gabungan Protokol, Codec, ABR, Bandwidth, Latency & Grafik Live',
        tag: 'Laboratorium Bebas & Telemetri',
        stageModeLabel: 'Full Streaming Lab + Grafik Live',
        bgColor: '#EEF2F6',
        accent: '#0F172A',
        glowColor: 'bg-slate-400',
        concept: 'Kualitas akhir yang dirasakan pengguna (QoE — Quality of Experience) adalah hasil interaksi simultan antara perangkat, kompresi codec, protokol TCP/UDP, mekanisme ABR, serta kondisi fisik jaringan.',
        impact: 'Di laboratorium ini, kamu bisa menyimulasikan berbagai skenario dunia nyata — mulai dari Fiber 5G ideal hingga nonton di kereta atau gaming di jaringan 3G — dan mengamati grafik telemetrinya.',
        defaults: {
            appMode: 'streaming',
            protocol: 'tcp',
            codec: 'h264',
            abrEnabled: true,
            bandwidth: 12,
            latency: 45,
            jitter: 12,
            packetLoss: 1,
            fluctuate: false
        },
        analyze(state, m) {
            const appName = state.appMode === 'streaming' ? 'Video Streaming' : state.appMode === 'videocall' ? 'Video Call' : 'Cloud Gaming';
            const codecInfo = window.NetMedia.CODECS[state.codec].label;
            if (m.isBuffering) {
                return {
                    level: 'bad',
                    text: `[${appName} • ${state.protocol.toUpperCase()} • ${codecInfo}] Sedang BUFFERING! Bitrate aktif (${m.activeBitrate.toFixed(1)} Mbps) melebihi kapasitas efektif jaringan (${m.effectiveBw.toFixed(1)} Mbps). Aktifkan ABR atau pilih codec AV1.`
                };
            }
            if (m.qoe >= 80) {
                return {
                    level: 'good',
                    text: `[${appName} • ${state.protocol.toUpperCase()} • ${codecInfo}] Performa prima (QoE ${m.qoe}%): resolusi ${m.activeRes} di ${m.fps} FPS dengan buffer ${Math.round(m.buffer)}%. Kombinasi jaringan & codec optimal.`
                };
            }
            return {
                level: m.qoe >= 50 ? 'warn' : 'bad',
                text: `[${appName} • ${state.protocol.toUpperCase()} • ${codecInfo}] QoE turun ke ${m.qoe}% (${m.activeRes}, ${m.fps} FPS). Periksa keseimbangan antara Bandwidth (${state.bandwidth} Mbps), Latency (${state.latency} ms), dan Packet Loss (${state.packetLoss}%).`
            };
        }
    }
];

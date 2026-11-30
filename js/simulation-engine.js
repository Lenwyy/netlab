/* ==========================================================================
   NetMedia Lab - Interactive 2D Vector & Canvas Simulation Engine
   Menangani seluruh logika simulasi, animasi Canvas 60FPS, grafik telemetri,
   dan kontrol interaktif untuk Bab 01 sampai Bab 08.
   ========================================================================== */

window.NetMedia = window.NetMedia || {};

(function () {
    const RESOLUTIONS = window.NetMedia.RESOLUTIONS;
    const CODECS = window.NetMedia.CODECS;
    const Vectors = window.NetMedia.Vectors;
    const AudioFX = window.NetMedia.Audio;

    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    function fitCanvas(canvas) {
        if (!canvas || !canvas.parentElement) return { w: 300, h: 150, dpr: 1 };
        const parent = canvas.parentElement;
        const w = Math.max(120, Math.floor(parent.clientWidth));
        const h = Math.max(70, Math.floor(parent.clientHeight));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.floor(w * dpr);
        const targetH = Math.floor(h * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
        }
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { w, h, dpr, ctx };
    }

    /**
     * Menggambar adegan video 2D vektor animasi (langit, awan, pegunungan, roket)
     * dengan dukungan simulasi resolusi (pikselasi nyata), buffering, dan glitch UDP.
     */
    function drawSimulatedVideoFrame(ctx, w, h, animTime, opts = {}) {
        const {
            pixelScale = 1.0,
            isBuffering = false,
            glitchLevel = 0,
            blockArtifact = 0,
            resLabel = '1080p',
            fps = 60,
            subtitle = ''
        } = opts;

        // Offscreen buffer untuk mensimulasikan pikselasi resolusi rendah secara autentik
        const scale = clamp(pixelScale, 0.14, 1.0);
        const offW = Math.max(28, Math.floor(w * scale));
        const offH = Math.max(18, Math.floor(h * scale));

        if (!drawSimulatedVideoFrame._off) {
            drawSimulatedVideoFrame._off = document.createElement('canvas');
        }
        const off = drawSimulatedVideoFrame._off;
        if (off.width !== offW || off.height !== offH) {
            off.width = offW;
            off.height = offH;
        }
        const octx = off.getContext('2d');

        // 1. Sky gradient
        const sky = octx.createLinearGradient(0, 0, 0, offH);
        sky.addColorStop(0, '#0F172A');
        sky.addColorStop(0.55, '#1D4ED8');
        sky.addColorStop(1, '#38BDF8');
        octx.fillStyle = sky;
        octx.fillRect(0, 0, offW, offH);

        // 2. Glowing Sun / Moon
        const sunX = offW * 0.78;
        const sunY = offH * 0.28;
        const sunR = Math.max(4, offH * 0.12);
        octx.fillStyle = 'rgba(253, 224, 71, 0.25)';
        octx.beginPath();
        octx.arc(sunX, sunY, sunR * 1.6, 0, Math.PI * 2);
        octx.fill();
        octx.fillStyle = '#FDE047';
        octx.beginPath();
        octx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
        octx.fill();

        // 3. Moving Vector Clouds
        octx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        for (let i = 0; i < 3; i++) {
            const cx = ((animTime * (18 + i * 7) + i * offW * 0.42) % (offW + 40)) - 20;
            const cy = offH * (0.2 + i * 0.11);
            const cr = Math.max(3, offH * 0.065);
            octx.beginPath();
            octx.arc(cx, cy, cr, 0, Math.PI * 2);
            octx.arc(cx + cr * 0.9, cy - cr * 0.25, cr * 1.15, 0, Math.PI * 2);
            octx.arc(cx + cr * 1.9, cy, cr * 0.9, 0, Math.PI * 2);
            octx.fill();
        }

        // 4. Parallax Vector Mountains
        octx.fillStyle = '#1E3A8A';
        octx.beginPath();
        octx.moveTo(0, offH);
        octx.lineTo(offW * 0.22, offH * 0.56);
        octx.lineTo(offW * 0.48, offH * 0.76);
        octx.lineTo(offW * 0.74, offH * 0.50);
        octx.lineTo(offW, offH * 0.72);
        octx.lineTo(offW, offH);
        octx.closePath();
        octx.fill();

        octx.fillStyle = '#0F766E';
        octx.beginPath();
        octx.moveTo(0, offH);
        octx.quadraticCurveTo(offW * 0.28, offH * 0.68, offW * 0.56, offH * 0.84);
        octx.quadraticCurveTo(offW * 0.82, offH * 0.72, offW, offH * 0.86);
        octx.lineTo(offW, offH);
        octx.closePath();
        octx.fill();

        // 5. Flying 2D Vector Rocket / Drone
        const rx = ((animTime * 45) % (offW + 40)) - 20;
        const ry = offH * 0.46 + Math.sin(animTime * 3.2) * (offH * 0.08);
        const rSize = Math.max(5, offH * 0.11);

        // Exhaust trail
        octx.fillStyle = '#FB923C';
        octx.beginPath();
        octx.moveTo(rx - rSize * 0.7, ry);
        octx.lineTo(rx - rSize * 1.7 - Math.sin(animTime * 25) * 3, ry - rSize * 0.25);
        octx.lineTo(rx - rSize * 1.7, ry + rSize * 0.25);
        octx.closePath();
        octx.fill();

        // Body
        octx.fillStyle = '#F8FAFC';
        octx.beginPath();
        octx.ellipse(rx, ry, rSize, rSize * 0.46, 0, 0, Math.PI * 2);
        octx.fill();
        // Nose cone
        octx.fillStyle = '#EF4444';
        octx.beginPath();
        octx.moveTo(rx + rSize * 0.7, ry - rSize * 0.36);
        octx.lineTo(rx + rSize * 1.35, ry);
        octx.lineTo(rx + rSize * 0.7, ry + rSize * 0.36);
        octx.closePath();
        octx.fill();
        // Window
        octx.fillStyle = '#38BDF8';
        octx.beginPath();
        octx.arc(rx + rSize * 0.2, ry, rSize * 0.22, 0, Math.PI * 2);
        octx.fill();

        // Blit to main canvas with crisp pixelation when scale < 0.65
        ctx.save();
        ctx.imageSmoothingEnabled = scale >= 0.7;
        ctx.drawImage(off, 0, 0, offW, offH, 0, 0, w, h);

        // Optional extreme compression macroblocks
        if (blockArtifact > 0) {
            const cell = Math.max(8, Math.floor(14 * blockArtifact));
            ctx.strokeStyle = `rgba(15, 23, 42, ${0.14 * blockArtifact})`;
            ctx.lineWidth = 1;
            for (let x = 0; x < w; x += cell) {
                for (let y = 0; y < h; y += cell) {
                    if ((x * 7 + y * 13) % 5 === 0) {
                        ctx.fillStyle = `rgba(255,255,255,${0.08 * blockArtifact})`;
                        ctx.fillRect(x, y, cell, cell);
                    }
                }
            }
        }

        // Optional UDP Packet Loss RGB Glitch slices
        if (glitchLevel > 0.05) {
            const slices = Math.ceil(glitchLevel * 6);
            for (let i = 0; i < slices; i++) {
                const sy = Math.random() * h;
                const sh = 4 + Math.random() * 14;
                const shift = (Math.random() - 0.5) * 28 * glitchLevel;
                ctx.fillStyle = i % 2 === 0 ? 'rgba(244, 63, 94, 0.38)' : 'rgba(34, 211, 238, 0.38)';
                ctx.fillRect(shift, sy, w, sh);
            }
        }

        // Buffering Overlay
        if (isBuffering) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2;
            const rad = Math.min(w, h) * 0.14;
            const spin = (performance.now() / 160) % (Math.PI * 2);

            ctx.strokeStyle = 'rgba(255,255,255,0.22)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(cx, cy, rad, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = '#F59E0B';
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(cx, cy, rad, spin, spin + Math.PI * 1.35);
            ctx.stroke();

            ctx.fillStyle = '#FFFFFF';
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('BUFFERING...', cx, cy + rad + 16);
        }

        // Top-left overlay badge inside player
        const badgeText = `${resLabel} • ${Math.round(fps)} FPS`;
        ctx.font = '700 10px "JetBrains Mono", monospace';
        const tw = ctx.measureText(badgeText).width + 14;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.beginPath();
        ctx.roundRect(8, 8, tw, 20, 6);
        ctx.fill();
        ctx.fillStyle = isBuffering ? '#FBBF24' : '#34D399';
        ctx.textAlign = 'left';
        ctx.fillText(badgeText, 15, 21);

        if (subtitle) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
            ctx.fillRect(0, h - 22, w, 22);
            ctx.fillStyle = '#E2E8F0';
            ctx.font = '600 10px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(subtitle, w / 2, h - 8);
        }

        ctx.restore();
    }

    /**
     * Hitung QoE (0-100%) berdasarkan jenis aplikasi dan kondisi jaringan
     */
    function computeAppQoE(appType, bandwidth, latency, jitter, packetLoss = 0, isBuffering = false) {
        let score = 100;
        if (appType === 'streaming') {
            if (bandwidth < 1.5) score -= 50;
            else if (bandwidth < 4) score -= 24;
            else if (bandwidth < 8) score -= 10;
            score -= Math.max(0, (latency - 200) * 0.06);
            score -= packetLoss * 2.2;
            if (isBuffering) score -= 35;
        } else if (appType === 'videocall') {
            if (bandwidth < 2) score -= 35;
            else if (bandwidth < 4) score -= 14;
            if (latency > 100) score -= (latency - 100) * 0.25;
            if (jitter > 20) score -= (jitter - 20) * 0.45;
            score -= packetLoss * 3.8;
        } else {
            // cloudgaming
            if (bandwidth < 6) score -= 32;
            else if (bandwidth < 12) score -= 14;
            if (latency > 40) score -= (latency - 40) * 0.42;
            if (jitter > 15) score -= (jitter - 15) * 0.4;
            score -= packetLoss * 4.2;
        }
        return Math.round(clamp(score, 5, 100));
    }

    class SimulationEngine {
        constructor({ stageEl, controlsEl, metricsEl }) {
            this.stageEl = stageEl;
            this.controlsEl = controlsEl;
            this.metricsEl = metricsEl;
            this.chapter = null;
            this.state = {};
            this.runtime = {};
            this.rafId = null;
            this.timers = [];
            this.lastFrameTime = 0;
            this.lastTelemetryPush = 0;
            this.lastAudioBeat = 0;
            this.onTelemetry = null;
            this.keyHandler = null;
        }

        addTimer(id) {
            this.timers.push(id);
            return id;
        }

        unmount() {
            if (this.rafId) {
                cancelAnimationFrame(this.rafId);
                this.rafId = null;
            }
            this.timers.forEach(t => clearTimeout(t));
            this.timers = [];
            if (this.keyHandler) {
                window.removeEventListener('keydown', this.keyHandler);
                this.keyHandler = null;
            }
            AudioFX.streamMonitorActive = false;
        }

        mountChapter(chapter, onTelemetry) {
            this.unmount();
            this.chapter = chapter;
            this.onTelemetry = onTelemetry;
            this.state = JSON.parse(JSON.stringify(chapter.defaults));
            this.runtime = {};
            this.lastFrameTime = performance.now();
            this.lastTelemetryPush = 0;
            this.lastAudioBeat = 0;

            const builder = this[`build_${chapter.key}`];
            if (typeof builder === 'function') {
                builder.call(this);
            }

            if (window.lucide) {
                window.lucide.createIcons();
            }

            // Mulai loop animasi 60fps
            const step = (now) => {
                const dt = clamp((now - this.lastFrameTime) / 1000, 0.001, 0.05);
                this.lastFrameTime = now;

                const updater = this[`tick_${chapter.key}`];
                if (typeof updater === 'function') {
                    updater.call(this, dt, now);
                }

                this.rafId = requestAnimationFrame(step);
            };
            this.rafId = requestAnimationFrame(step);
        }

        resetCurrent() {
            if (!this.chapter) return;
            AudioFX.playClick(520);
            this.mountChapter(this.chapter, this.onTelemetry);
        }

        pushTelemetry(now, payload) {
            if (now - this.lastTelemetryPush < 110 && !payload.force) return;
            this.lastTelemetryPush = now;
            if (this.onTelemetry) {
                this.onTelemetry(payload);
            }
        }

        renderMetrics(items) {
            this.metricsEl.innerHTML = items.map(item => `
                <div class="metric-tile">
                    <div class="flex items-center justify-between gap-1 mb-0.5">
                        <span class="text-[10px] font-semibold uppercase tracking-wide text-slate-500 truncate">${item.label}</span>
                        ${item.badge ? `<span class="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${item.badgeClass || 'bg-slate-100 text-slate-600'}">${item.badge}</span>` : ''}
                    </div>
                    <div class="font-mono font-bold text-sm sm:text-base ${item.valueClass || 'text-slate-900'} leading-tight">${item.value}</div>
                    ${typeof item.barPct === 'number' ? `
                        <div class="w-full h-1.5 bg-slate-200/80 rounded-full mt-1.5 overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-200 ${item.barColor || 'bg-sky-500'}" style="width:${clamp(item.barPct, 0, 100)}%"></div>
                        </div>
                    ` : ''}
                </div>
            `).join('');
        }

        /* ======================================================================
           BAB 01: PAKETISASI DATA (PACKET SWITCHING)
           ====================================================================== */
        build_packetization() {
            const mediaSpecs = {
                text: { label: 'Teks', size: '2 KB', packets: 6, color: '#0284C7', tileColor: '#38BDF8' },
                image: { label: 'Gambar', size: '500 KB', packets: 16, color: '#7C3AED', tileColor: '#A78BFA' },
                audio: { label: 'Audio', size: '4 MB', packets: 28, color: '#059669', tileColor: '#34D399' },
                video: { label: 'Video HD', size: '50 MB', packets: 48, color: '#D97706', tileColor: '#FBBF24' }
            };

            this.runtime = {
                specs: mediaSpecs,
                packets: [],
                spawned: 0,
                arrived: 0,
                spawnTimer: 0,
                pulse: 0
            };

            this.stageEl.innerHTML = `
                <div class="flex-1 grid grid-cols-12 items-center p-2.5 sm:p-4 gap-2 stage-grid-bg relative">
                    <!-- Source Media -->
                    <div class="col-span-3 flex flex-col items-center justify-center bg-white/80 rounded-2xl p-2.5 border border-slate-200/80 shadow-xs h-full">
                        <span class="text-[10px] font-mono font-bold text-slate-400 uppercase mb-1">Pengirim</span>
                        <div id="p1SourceIcon" class="w-14 h-14 sm:w-20 sm:h-20 animate-float">${Vectors.mediaIcon(this.state.mediaType)}</div>
                        <div id="p1SourceLabel" class="mt-2 font-bold text-xs sm:text-sm text-slate-900 text-center">Video HD</div>
                        <div id="p1SourceSize" class="font-mono text-[11px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full mt-1">50 MB</div>
                    </div>

                    <!-- Center Packet Switching Canvas -->
                    <div class="col-span-6 h-full min-h-[210px] relative flex flex-col justify-between">
                        <div class="flex items-center justify-between px-2 pt-1 text-[10px] font-mono font-semibold text-slate-500">
                            <span>PECAH PAKET</span>
                            <span>ROUTER</span>
                            <span>RAKIT ULANG</span>
                        </div>
                        <div class="relative flex-1 w-full">
                            <canvas id="p1Canvas" class="absolute inset-0 w-full h-full block"></canvas>
                        </div>
                        <div class="text-center text-[10px] text-slate-500 font-medium pb-1">
                            Setiap kotak = 1 Paket Data (Header + Payload)
                        </div>
                    </div>

                    <!-- Receiver Reconstruction -->
                    <div class="col-span-3 flex flex-col items-center justify-center bg-white/80 rounded-2xl p-2.5 border border-slate-200/80 shadow-xs h-full">
                        <span class="text-[10px] font-mono font-bold text-slate-400 uppercase mb-1">Penerima</span>
                        <div id="p1ReassemblyBox" class="w-[88px] h-[88px] sm:w-[112px] sm:h-[112px] rounded-xl bg-slate-100 border-2 border-dashed border-slate-300 p-1.5 grid gap-1 overflow-hidden">
                            <!-- Reassembled blocks -->
                        </div>
                        <div id="p1RecvStatus" class="mt-2 font-mono text-[11px] font-bold text-slate-700">0% Terakit</div>
                    </div>
                </div>
            `;

            const resetFlow = () => {
                const spec = mediaSpecs[this.state.mediaType];
                this.runtime.packets = [];
                this.runtime.spawned = 0;
                this.runtime.arrived = 0;
                this.runtime.spawnTimer = 0;

                const iconEl = document.getElementById('p1SourceIcon');
                const lblEl = document.getElementById('p1SourceLabel');
                const sizeEl = document.getElementById('p1SourceSize');
                const boxEl = document.getElementById('p1ReassemblyBox');

                if (iconEl) iconEl.innerHTML = Vectors.mediaIcon(this.state.mediaType);
                if (lblEl) lblEl.textContent = spec.label;
                if (sizeEl) sizeEl.textContent = spec.size;

                if (boxEl) {
                    const cols = spec.packets <= 6 ? 3 : spec.packets <= 16 ? 4 : spec.packets <= 28 ? 6 : 8;
                    boxEl.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
                    boxEl.innerHTML = Array.from({ length: spec.packets }, (_, idx) =>
                        `<div id="p1Tile_${idx}" class="rounded-[3px] bg-slate-200/80 transition-all duration-200"></div>`
                    ).join('');
                }
                AudioFX.playPacketBurst();
            };

            this.controlsEl.innerHTML = `
                <div>
                    <label class="block text-[11px] font-bold text-slate-600 mb-1.5">Pilih Jenis Multimedia</label>
                    <div class="grid grid-cols-2 gap-1.5" id="p1MediaBtns">
                        ${Object.entries(mediaSpecs).map(([key, s]) => `
                            <button type="button" data-media="${key}" class="seg-btn ${this.state.mediaType === key ? 'active' : 'bg-white/80 text-slate-700'} border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold flex items-center justify-between">
                                <span>${s.label}</span>
                                <span class="font-mono text-[10px] opacity-75">${s.size}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-600">Kecepatan Pengiriman</span>
                        <span id="p1SpeedVal" class="font-mono text-slate-900">${this.state.speed}%</span>
                    </div>
                    <input id="p1SpeedSlider" type="range" min="15" max="100" value="${this.state.speed}" class="sim-slider">
                </div>

                <button id="p1ResendBtn" type="button" class="mt-auto w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95">
                    <i data-lucide="send" class="w-4 h-4"></i>
                    <span>Kirim Ulang Semua Paket</span>
                </button>
            `;

            this.controlsEl.querySelectorAll('[data-media]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.state.mediaType = btn.dataset.media;
                    this.controlsEl.querySelectorAll('[data-media]').forEach(b => {
                        b.classList.toggle('active', b.dataset.media === this.state.mediaType);
                        b.classList.toggle('bg-white/80', b.dataset.media !== this.state.mediaType);
                        b.classList.toggle('text-slate-700', b.dataset.media !== this.state.mediaType);
                    });
                    resetFlow();
                });
            });

            document.getElementById('p1SpeedSlider').addEventListener('input', (e) => {
                this.state.speed = Number(e.target.value);
                document.getElementById('p1SpeedVal').textContent = `${this.state.speed}%`;
            });

            document.getElementById('p1ResendBtn').addEventListener('click', () => {
                resetFlow();
            });

            resetFlow();
        }

        tick_packetization(dt, now) {
            const canvas = document.getElementById('p1Canvas');
            if (!canvas) return;
            const { w, h, ctx } = fitCanvas(canvas);
            const spec = this.runtime.specs[this.state.mediaType];
            const rt = this.runtime;

            ctx.clearRect(0, 0, w, h);

            // Spawn packets sequentially
            const spawnInterval = Math.max(0.05, 0.34 - (this.state.speed / 100) * 0.28);
            rt.spawnTimer += dt;
            if (rt.spawned < spec.packets && rt.spawnTimer >= spawnInterval) {
                rt.spawnTimer = 0;
                const lane = (rt.spawned % 3) - 1; // -1, 0, 1
                rt.packets.push({
                    id: rt.spawned,
                    t: 0,
                    lane,
                    speed: 0.35 + (this.state.speed / 100) * 0.85
                });
                rt.spawned++;
            }

            // Draw 3 curved network paths through central router
            const midX = w / 2;
            const midY = h / 2;
            [-1, 0, 1].forEach(lane => {
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
                ctx.beginPath();
                ctx.moveTo(8, midY + lane * 24);
                ctx.quadraticCurveTo(midX, midY + lane * 42, w - 8, midY + lane * 24);
                ctx.stroke();
            });
            ctx.setLineDash([]);

            // Central Router Node
            ctx.fillStyle = '#0F172A';
            ctx.beginPath();
            ctx.roundRect(midX - 24, midY - 22, 48, 44, 12);
            ctx.fill();
            ctx.strokeStyle = spec.color;
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '700 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('RTR', midX, midY + 3);

            // Update & render moving packets
            const activePackets = [];
            for (const p of rt.packets) {
                p.t += dt * p.speed;
                if (p.t >= 1) {
                    const tile = document.getElementById(`p1Tile_${p.id}`);
                    if (tile) {
                        tile.style.backgroundColor = spec.tileColor;
                        tile.style.transform = 'scale(1.05)';
                    }
                    rt.arrived++;
                    continue;
                }
                activePackets.push(p);

                // Quadratic bezier interpolation
                const t = p.t;
                const x0 = 8, y0 = midY + p.lane * 24;
                const x1 = midX, y1 = midY + p.lane * 42;
                const x2 = w - 8, y2 = midY + p.lane * 24;
                const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * x1 + t * t * x2;
                const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y2;

                ctx.fillStyle = spec.color;
                ctx.beginPath();
                ctx.roundRect(px - 11, py - 8, 22, 16, 4);
                ctx.fill();
                ctx.fillStyle = '#FFFFFF';
                ctx.font = '700 8px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(`#${p.id + 1}`, px, py + 3);
            }
            rt.packets = activePackets;

            const progress = Math.round((rt.arrived / spec.packets) * 100);
            const statusEl = document.getElementById('p1RecvStatus');
            if (statusEl) {
                statusEl.textContent = progress >= 100 ? '100% Selesai Dirakit' : `${progress}% Terakit`;
                statusEl.className = `mt-2 font-mono text-[11px] font-bold ${progress >= 100 ? 'text-emerald-700' : 'text-slate-700'}`;
            }

            const estSec = ((spec.packets * spawnInterval) + (1 / (0.35 + (this.state.speed / 100) * 0.85))).toFixed(1);
            const metrics = { totalPackets: spec.packets, arrived: rt.arrived, progress };
            const analysis = this.chapter.analyze(this.state, metrics);

            this.pushTelemetry(now, {
                qoe: this.state.speed >= 40 ? 96 : 74,
                liveBadge: progress >= 100 ? { text: 'SELESAI', tone: 'good' } : { text: `MENGIRIM ${progress}%`, tone: 'info' },
                topStats: [`${spec.label} (${spec.size})`, `${rt.arrived}/${spec.packets} Paket`],
                analysis,
                metricsUI: [
                    { label: 'Total Paket', value: `${spec.packets} pkt`, badge: spec.size },
                    { label: 'Paket Tiba', value: `${rt.arrived} / ${spec.packets}`, barPct: progress, barColor: 'bg-sky-500' },
                    { label: 'Kecepatan', value: `${this.state.speed}%`, barPct: this.state.speed, barColor: 'bg-emerald-500' },
                    { label: 'Est. Kirim', value: `${estSec} dtk`, valueClass: 'text-sky-700' }
                ]
            });
        }

        /* ======================================================================
           BAB 02: KOMPRESI MULTIMEDIA & PENGIRIMAN JARINGAN
           ====================================================================== */
        build_compression() {
            const mediaRaw = {
                image: { label: 'Gambar (4K)', rawMB: 24.0, codecName: 'JPEG / WebP', ratios: [2.2, 8, 18, 48] },
                audio: { label: 'Audio (3 Mnt)', rawMB: 31.8, codecName: 'MP3 / Opus', ratios: [1.9, 6, 12, 28] },
                video: { label: 'Video (10 Dtk)', rawMB: 180.0, codecName: 'H.264 / AV1', ratios: [2.8, 14, 32, 85] }
            };
            const levelNames = ['Lossless', 'Sedang', 'Optimal', 'Ekstrem'];
            const visualQualities = [100, 96, 91, 52];

            this.runtime = {
                mediaRaw,
                levelNames,
                visualQualities,
                rawProgress: 0,
                compProgress: 0,
                animTime: 0,
                racing: true
            };

            this.stageEl.innerHTML = `
                <div class="flex-1 flex flex-col justify-between p-3 gap-2.5 stage-grid-bg">
                    <!-- Side-by-side Visual/Audio Quality Comparison -->
                    <div class="grid grid-cols-2 gap-2.5 flex-1 min-h-[165px]">
                        <div class="flex flex-col bg-white/85 rounded-xl p-2 border border-slate-200 shadow-xs">
                            <div class="flex items-center justify-between mb-1.5">
                                <span class="text-[10px] sm:text-xs font-bold text-slate-800">Tanpa Kompresi (RAW)</span>
                                <span id="p2RawBadge" class="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">180 MB</span>
                            </div>
                            <div class="relative flex-1 rounded-lg overflow-hidden bg-slate-900 min-h-[115px]">
                                <canvas id="p2RawCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                            </div>
                        </div>

                        <div class="flex flex-col bg-white/85 rounded-xl p-2 border border-violet-300 shadow-xs">
                            <div class="flex items-center justify-between mb-1.5">
                                <span id="p2CompTitle" class="text-[10px] sm:text-xs font-bold text-violet-900">Terkompresi (H.264 / AV1)</span>
                                <span id="p2CompBadge" class="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">5.6 MB</span>
                            </div>
                            <div class="relative flex-1 rounded-lg overflow-hidden bg-slate-900 min-h-[115px]">
                                <canvas id="p2CompCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                            </div>
                        </div>
                    </div>

                    <!-- Racing Transfer Bars over Network -->
                    <div class="bg-white/85 rounded-xl p-2.5 border border-slate-200 shadow-xs space-y-2">
                        <div class="flex items-center justify-between text-[11px] font-bold text-slate-700">
                            <span>Simulasi Pengiriman Melalui Jaringan (<span id="p2NetLabel">${this.state.bandwidth} Mbps</span>)</span>
                            <span class="font-mono text-[10px] text-slate-500">Simulasi dipercepat 4x</span>
                        </div>
                        <!-- RAW progress -->
                        <div>
                            <div class="flex justify-between text-[10px] font-mono font-semibold mb-0.5">
                                <span class="text-rose-700">File Mentah (RAW)</span>
                                <span id="p2RawTimeText" class="text-slate-600">0%</span>
                            </div>
                            <div class="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                                <div id="p2RawBar" class="h-full bg-rose-500 rounded-full transition-none" style="width:0%"></div>
                            </div>
                        </div>
                        <!-- Compressed progress -->
                        <div>
                            <div class="flex justify-between text-[10px] font-mono font-semibold mb-0.5">
                                <span class="text-emerald-700">File Terkompresi (Codec)</span>
                                <span id="p2CompTimeText" class="text-slate-600">0%</span>
                            </div>
                            <div class="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                                <div id="p2CompBar" class="h-full bg-emerald-500 rounded-full transition-none" style="width:0%"></div>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            const restartRace = () => {
                this.runtime.rawProgress = 0;
                this.runtime.compProgress = 0;
                this.runtime.racing = true;
                AudioFX.playPacketBurst();
            };

            this.controlsEl.innerHTML = `
                <div>
                    <label class="block text-[11px] font-bold text-slate-600 mb-1.5">Tipe Multimedia</label>
                    <div class="grid grid-cols-3 gap-1.5">
                        ${Object.entries(mediaRaw).map(([k, v]) => `
                            <button type="button" data-cmedia="${k}" class="seg-btn ${this.state.mediaType === k ? 'active' : 'bg-white/80 text-slate-700'} border border-slate-200 rounded-xl py-1.5 px-2 text-xs font-semibold">
                                ${k === 'image' ? 'Gambar' : k === 'audio' ? 'Audio' : 'Video'}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div>
                    <label class="block text-[11px] font-bold text-slate-600 mb-1.5">Tingkat Kompresi Codec</label>
                    <div class="grid grid-cols-2 gap-1.5">
                        ${levelNames.map((name, idx) => `
                            <button type="button" data-clevel="${idx}" class="seg-btn ${this.state.compressionLevel === idx ? 'active' : 'bg-white/80 text-slate-700'} border border-slate-200 rounded-xl py-1.5 px-2 text-xs font-semibold">
                                ${name}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-600">Kecepatan Jaringan</span>
                        <span id="p2BwVal" class="font-mono text-slate-900">${this.state.bandwidth} Mbps</span>
                    </div>
                    <input id="p2BwSlider" type="range" min="2" max="100" step="1" value="${this.state.bandwidth}" class="sim-slider">
                </div>

                <div class="flex items-center justify-between bg-white/70 rounded-xl px-3 py-2 border border-slate-200/80">
                    <span class="text-xs font-semibold text-slate-700">Pantau Kualitas Audio</span>
                    <div id="p2AudioToggle" class="toggle-track" role="switch" aria-checked="false">
                        <div class="toggle-thumb"></div>
                    </div>
                </div>

                <button id="p2RaceBtn" type="button" class="mt-auto w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95">
                    <i data-lucide="zap" class="w-4 h-4"></i>
                    <span>Uji Kirim Bersamaan</span>
                </button>
            `;

            this.controlsEl.querySelectorAll('[data-cmedia]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.state.mediaType = btn.dataset.cmedia;
                    this.controlsEl.querySelectorAll('[data-cmedia]').forEach(b => {
                        const isAct = b.dataset.cmedia === this.state.mediaType;
                        b.classList.toggle('active', isAct);
                        b.classList.toggle('bg-white/80', !isAct);
                        b.classList.toggle('text-slate-700', !isAct);
                    });
                    restartRace();
                });
            });

            this.controlsEl.querySelectorAll('[data-clevel]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.state.compressionLevel = Number(btn.dataset.clevel);
                    this.controlsEl.querySelectorAll('[data-clevel]').forEach(b => {
                        const isAct = Number(b.dataset.clevel) === this.state.compressionLevel;
                        b.classList.toggle('active', isAct);
                        b.classList.toggle('bg-white/80', !isAct);
                        b.classList.toggle('text-slate-700', !isAct);
                    });
                    restartRace();
                });
            });

            document.getElementById('p2BwSlider').addEventListener('input', (e) => {
                this.state.bandwidth = Number(e.target.value);
                document.getElementById('p2BwVal').textContent = `${this.state.bandwidth} Mbps`;
                document.getElementById('p2NetLabel').textContent = `${this.state.bandwidth} Mbps`;
            });

            const audioTog = document.getElementById('p2AudioToggle');
            audioTog.addEventListener('click', () => {
                AudioFX.streamMonitorActive = !AudioFX.streamMonitorActive;
                audioTog.classList.toggle('active', AudioFX.streamMonitorActive);
                AudioFX.playClick(680);
            });

            document.getElementById('p2RaceBtn').addEventListener('click', restartRace);
        }

        tick_compression(dt, now) {
            const rawCanvas = document.getElementById('p2RawCanvas');
            const compCanvas = document.getElementById('p2CompCanvas');
            if (!rawCanvas || !compCanvas) return;

            const rt = this.runtime;
            rt.animTime += dt;

            const spec = rt.mediaRaw[this.state.mediaType];
            const ratio = spec.ratios[this.state.compressionLevel];
            const compMB = spec.rawMB / ratio;
            const visualQuality = rt.visualQualities[this.state.compressionLevel];

            // Real transfer time in seconds (MB * 8 / Mbps)
            const rawTimeSec = (spec.rawMB * 8) / this.state.bandwidth;
            const compTimeSec = (compMB * 8) / this.state.bandwidth;

            // Visual race accelerated 4x so user sees progress smoothly
            if (rt.racing) {
                rt.rawProgress = clamp(rt.rawProgress + (dt * 4 / rawTimeSec) * 100, 0, 100);
                rt.compProgress = clamp(rt.compProgress + (dt * 4 / compTimeSec) * 100, 0, 100);
            }

            // Draw previews
            const rCtxInfo = fitCanvas(rawCanvas);
            const cCtxInfo = fitCanvas(compCanvas);

            if (this.state.mediaType === 'audio') {
                // Draw animated audio spectrum comparison
                const drawSpectrum = (ctx, w, h, cutHigh, color) => {
                    ctx.fillStyle = '#0F172A';
                    ctx.fillRect(0, 0, w, h);
                    const bars = 26;
                    const bw = (w - 24) / bars;
                    for (let i = 0; i < bars; i++) {
                        const freqFactor = i / bars;
                        let amp = (Math.sin(rt.animTime * 4 + i * 0.6) * 0.35 + 0.52) * (1 - freqFactor * 0.25);
                        if (cutHigh > 0 && freqFactor > (1 - cutHigh)) {
                            amp *= 0.14; // High-frequency roll-off on heavy audio compression
                        }
                        const bh = Math.max(4, amp * (h - 32));
                        ctx.fillStyle = color;
                        ctx.beginPath();
                        ctx.roundRect(12 + i * bw + 1.5, h - 14 - bh, Math.max(2, bw - 3), bh, 3);
                        ctx.fill();
                    }
                    ctx.fillStyle = '#94A3B8';
                    ctx.font = '600 9px "JetBrains Mono", monospace';
                    ctx.fillText(cutHigh > 0.4 ? 'Frekuensi tinggi terpotong (64 kbps)' : 'Spektrum penuh (Jernih)', 10, 16);
                };
                drawSpectrum(rCtxInfo.ctx, rCtxInfo.w, rCtxInfo.h, 0, '#38BDF8');
                const cutMap = [0, 0.1, 0.22, 0.58];
                drawSpectrum(cCtxInfo.ctx, cCtxInfo.w, cCtxInfo.h, cutMap[this.state.compressionLevel], '#A78BFA');
            } else {
                const isVideo = this.state.mediaType === 'video';
                const t = isVideo ? rt.animTime : 1.8; // static frame for Image, animated for Video
                drawSimulatedVideoFrame(rCtxInfo.ctx, rCtxInfo.w, rCtxInfo.h, t, {
                    pixelScale: 1.0,
                    resLabel: 'RAW 100%',
                    fps: isVideo ? 60 : 1
                });
                const scaleMap = [1.0, 0.85, 0.68, 0.18];
                const blockMap = [0, 0, 0.15, 0.9];
                drawSimulatedVideoFrame(cCtxInfo.ctx, cCtxInfo.w, cCtxInfo.h, t, {
                    pixelScale: scaleMap[this.state.compressionLevel],
                    blockArtifact: blockMap[this.state.compressionLevel],
                    resLabel: `${rt.levelNames[this.state.compressionLevel]}`,
                    fps: isVideo ? 60 : 1
                });
            }

            // Optional audio beat
            if (AudioFX.streamMonitorActive && now - this.lastAudioBeat > 320) {
                this.lastAudioBeat = now;
                AudioFX.playStreamBeat({ compressionLevel: this.state.compressionLevel });
            }

            // Update DOM bars
            const rawBar = document.getElementById('p2RawBar');
            const compBar = document.getElementById('p2CompBar');
            if (rawBar) rawBar.style.width = `${rt.rawProgress}%`;
            if (compBar) compBar.style.width = `${rt.compProgress}%`;

            const rawTxt = document.getElementById('p2RawTimeText');
            const compTxt = document.getElementById('p2CompTimeText');
            if (rawTxt) rawTxt.textContent = `${Math.round(rt.rawProgress)}% (${rawTimeSec.toFixed(1)} dtk asli)`;
            if (compTxt) compTxt.textContent = `${Math.round(rt.compProgress)}% (${compTimeSec.toFixed(1)} dtk asli)`;

            const rawBadge = document.getElementById('p2RawBadge');
            const compBadge = document.getElementById('p2CompBadge');
            const compTitle = document.getElementById('p2CompTitle');
            if (rawBadge) rawBadge.textContent = `${spec.rawMB.toFixed(1)} MB`;
            if (compBadge) compBadge.textContent = `${compMB.toFixed(2)} MB`;
            if (compTitle) compTitle.textContent = `Codec (${spec.codecName})`;

            const savedPct = Math.round((1 - 1 / ratio) * 100);
            const m = {
                rawSizeText: `${spec.rawMB.toFixed(1)} MB`,
                compressedSizeText: `${compMB.toFixed(2)} MB`,
                ratio: ratio.toFixed(1),
                savedPct,
                rawTime: rawTimeSec.toFixed(1),
                compressedTime: compTimeSec.toFixed(1),
                visualQuality
            };
            const analysis = this.chapter.analyze(this.state, m);

            this.pushTelemetry(now, {
                qoe: this.state.compressionLevel === 3 ? 62 : this.state.compressionLevel === 0 ? 78 : 95,
                liveBadge: rt.compProgress >= 100 ? { text: 'CODEC TIBA DULUAN', tone: 'good' } : { text: 'MEMBANDINGKAN...', tone: 'info' },
                topStats: [`Hemat ${savedPct}%`, `Rasio 1:${ratio.toFixed(1)}`],
                analysis,
                metricsUI: [
                    { label: 'Ukuran RAW', value: `${spec.rawMB.toFixed(1)} MB`, valueClass: 'text-rose-700' },
                    { label: 'Ukuran Codec', value: `${compMB.toFixed(2)} MB`, valueClass: 'text-emerald-700', badge: `-${savedPct}%`, badgeClass: 'bg-emerald-100 text-emerald-700' },
                    { label: 'Waktu Kirim', value: `${compTimeSec.toFixed(1)} dtk`, badge: `vs ${rawTimeSec.toFixed(0)}s` },
                    { label: 'Kualitas Media', value: `${visualQuality}%`, barPct: visualQuality, barColor: visualQuality > 80 ? 'bg-violet-500' : 'bg-amber-500' }
                ]
            });
        }

        /* ======================================================================
           BAB 03: BANDWIDTH & RESOLUSI VIDEO
           ====================================================================== */
        build_bandwidth() {
            this.runtime = {
                packets: [],
                spawnTimer: 0,
                animTime: 0,
                frameAccum: 0
            };

            this.stageEl.innerHTML = `
                <div class="flex-1 grid grid-cols-12 items-center p-3 gap-2.5 stage-grid-bg">
                    <!-- Server -->
                    <div class="col-span-2 flex flex-col items-center justify-center">
                        <div class="w-16 h-20 sm:w-20 sm:h-24">${Vectors.serverTower('#059669', 'VIDEO')}</div>
                        <span class="text-[10px] font-mono font-bold text-slate-600 mt-1">Server Media</span>
                    </div>

                    <!-- Dynamic Pipe Canvas -->
                    <div class="col-span-5 h-full min-h-[210px] flex flex-col justify-between">
                        <div class="text-center text-[10px] font-mono font-bold text-slate-500">PIPA BANDWIDTH JARINGAN</div>
                        <div class="flex-1 relative">
                            <canvas id="p3PipeCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                        </div>
                        <div id="p3PipeCaption" class="text-center text-[10px] font-mono font-bold text-emerald-700">Aliran Lancar</div>
                    </div>

                    <!-- Video Output Screen -->
                    <div class="col-span-5 h-full min-h-[210px] flex flex-col bg-slate-900 rounded-2xl p-2 shadow-lg border-2 border-slate-800">
                        <div class="flex-1 relative rounded-xl overflow-hidden bg-black">
                            <canvas id="p3PlayerCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                        </div>
                        <div class="flex items-center justify-between pt-1.5 px-1 text-[10px] font-mono text-slate-300">
                            <span>PLAYER 2D</span>
                            <span id="p3PlayerResTag" class="text-emerald-400 font-bold">1080p</span>
                        </div>
                    </div>
                </div>
            `;

            const presets = [
                { label: '3G', bw: 1.2 },
                { label: '4G', bw: 5.0 },
                { label: 'Wi-Fi', bw: 10.0 },
                { label: 'Fiber', bw: 25.0 }
            ];

            this.controlsEl.innerHTML = `
                <div>
                    <label class="block text-[11px] font-bold text-slate-600 mb-1.5">Preset Koneksi Cepat</label>
                    <div class="grid grid-cols-4 gap-1.5">
                        ${presets.map(p => `
                            <button type="button" data-bwpreset="${p.bw}" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-xl py-1.5 text-[11px] font-bold text-slate-700 transition-all active:scale-95">
                                ${p.label}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-600">Kapasitas Bandwidth</span>
                        <span id="p3BwVal" class="font-mono text-slate-900 font-bold">${this.state.bandwidth.toFixed(1)} Mbps</span>
                    </div>
                    <input id="p3BwSlider" type="range" min="0.5" max="30" step="0.5" value="${this.state.bandwidth}" class="sim-slider">
                </div>

                <div>
                    <label class="block text-[11px] font-bold text-slate-600 mb-1.5">Target Resolusi Video (Bitrate)</label>
                    <div class="grid grid-cols-3 gap-1.5">
                        ${RESOLUTIONS.map((r, i) => `
                            <button type="button" data-residx="${i}" class="seg-btn ${this.state.targetResIndex === i ? 'active' : 'bg-white/80 text-slate-700'} border border-slate-200 rounded-xl py-1.5 px-2 text-center">
                                <div class="text-xs font-bold">${r.label}</div>
                                <div class="font-mono text-[9px] opacity-75">${r.bitrate} Mbps</div>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;

            const bwSlider = document.getElementById('p3BwSlider');
            const bwVal = document.getElementById('p3BwVal');

            bwSlider.addEventListener('input', (e) => {
                this.state.bandwidth = Number(e.target.value);
                bwVal.textContent = `${this.state.bandwidth.toFixed(1)} Mbps`;
            });

            this.controlsEl.querySelectorAll('[data-bwpreset]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.state.bandwidth = Number(btn.dataset.bwpreset);
                    bwSlider.value = this.state.bandwidth;
                    bwVal.textContent = `${this.state.bandwidth.toFixed(1)} Mbps`;
                    AudioFX.playClick(700);
                });
            });

            this.controlsEl.querySelectorAll('[data-residx]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.state.targetResIndex = Number(btn.dataset.residx);
                    this.controlsEl.querySelectorAll('[data-residx]').forEach(b => {
                        const isAct = Number(b.dataset.residx) === this.state.targetResIndex;
                        b.classList.toggle('active', isAct);
                        b.classList.toggle('bg-white/80', !isAct);
                        b.classList.toggle('text-slate-700', !isAct);
                    });
                    AudioFX.playClick(620);
                });
            });
        }

        tick_bandwidth(dt, now) {
            const pipeCanvas = document.getElementById('p3PipeCanvas');
            const playerCanvas = document.getElementById('p3PlayerCanvas');
            if (!pipeCanvas || !playerCanvas) return;

            const rt = this.runtime;
            const res = RESOLUTIONS[this.state.targetResIndex];
            const ratio = this.state.bandwidth / res.bitrate;
            const isCongested = ratio < 0.85;
            const isBuffering = ratio < 0.45;
            const effFps = isBuffering ? 0 : Math.round(clamp(ratio * 60, 10, 60));

            // 1. Draw Pipe Canvas
            const { w, h, ctx } = fitCanvas(pipeCanvas);
            ctx.clearRect(0, 0, w, h);

            const pipeHeight = clamp(24 + (this.state.bandwidth / 30) * (h * 0.56), 24, h * 0.72);
            const pipeY = (h - pipeHeight) / 2;

            // Pipe shell
            ctx.fillStyle = isCongested ? 'rgba(254, 226, 226, 0.85)' : 'rgba(209, 250, 229, 0.75)';
            ctx.strokeStyle = isCongested ? '#EF4444' : '#059669';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.roundRect(6, pipeY, w - 12, pipeHeight, 12);
            ctx.fill();
            ctx.stroke();

            // Spawn data packets proportional to target bitrate
            rt.spawnTimer += dt;
            const spawnRate = clamp(0.28 / Math.sqrt(res.bitrate), 0.04, 0.28);
            if (rt.spawnTimer >= spawnRate) {
                rt.spawnTimer = 0;
                const pktRadius = clamp(4 + res.bitrate * 0.35, 5, 11);
                rt.packets.push({
                    x: 14,
                    y: pipeY + pktRadius + Math.random() * Math.max(4, pipeHeight - pktRadius * 2),
                    r: pktRadius,
                    speed: isCongested ? 55 + ratio * 65 : 155 + this.state.bandwidth * 4
                });
            }

            const nextPkts = [];
            for (const p of rt.packets) {
                p.x += p.speed * dt;
                if (p.x > w - 12) continue;
                nextPkts.push(p);
                ctx.fillStyle = isCongested ? '#EF4444' : '#059669';
                ctx.beginPath();
                ctx.arc(p.x, clamp(p.y, pipeY + p.r + 2, pipeY + pipeHeight - p.r - 2), p.r, 0, Math.PI * 2);
                ctx.fill();
            }
            rt.packets = nextPkts;

            // Pipe caption
            const cap = document.getElementById('p3PipeCaption');
            if (cap) {
                cap.textContent = isBuffering ? 'PIPA TERCEKIK — BUFFERING!' : isCongested ? 'PADAT — FPS TURUN' : 'PIPA LEGA — LANCAR';
                cap.className = `text-center text-[10px] font-mono font-bold ${isBuffering ? 'text-rose-600' : isCongested ? 'text-amber-600' : 'text-emerald-700'}`;
            }

            // 2. Draw Simulated Video Player
            if (!isBuffering) {
                rt.frameAccum += dt;
                const frameStep = 1 / Math.max(effFps, 1);
                if (rt.frameAccum >= frameStep) {
                    rt.animTime += rt.frameAccum;
                    rt.frameAccum = 0;
                }
            }
            const pInfo = fitCanvas(playerCanvas);
            drawSimulatedVideoFrame(pInfo.ctx, pInfo.w, pInfo.h, rt.animTime, {
                pixelScale: res.scale,
                isBuffering,
                resLabel: res.label,
                fps: effFps
            });

            const resTag = document.getElementById('p3PlayerResTag');
            if (resTag) resTag.textContent = `${res.label} (${res.bitrate} Mbps)`;

            const qoe = Math.round(clamp(ratio * 85 + (res.scale * 18), 10, 100));
            const m = { resLabel: res.label, requiredBitrate: res.bitrate, ratio, fps: effFps };
            const analysis = this.chapter.analyze(this.state, m);

            this.pushTelemetry(now, {
                qoe: isBuffering ? 18 : qoe,
                liveBadge: isBuffering ? { text: 'BUFFERING', tone: 'bad' } : isCongested ? { text: 'BOTTLENECK', tone: 'warn' } : { text: `${res.label} LANCAR`, tone: 'good' },
                topStats: [`${this.state.bandwidth.toFixed(1)} / ${res.bitrate} Mbps`, `${effFps} FPS`],
                analysis,
                metricsUI: [
                    { label: 'Bandwidth', value: `${this.state.bandwidth.toFixed(1)} Mbps`, barPct: (this.state.bandwidth / 30) * 100, barColor: 'bg-emerald-500' },
                    { label: 'Bitrate Target', value: `${res.bitrate} Mbps`, badge: res.label },
                    { label: 'FPS Efektif', value: `${effFps} FPS`, valueClass: effFps < 30 ? 'text-rose-600' : 'text-emerald-700', barPct: (effFps / 60) * 100, barColor: effFps < 30 ? 'bg-rose-500' : 'bg-emerald-500' },
                    { label: 'Kecukupan', value: `${Math.round(ratio * 100)}%`, valueClass: isCongested ? 'text-rose-600' : 'text-emerald-700' }
                ]
            });
        }

        /* ======================================================================
           BAB 04: LATENCY, JITTER & PACKET LOSS
           ====================================================================== */
        build_latency() {
            this.runtime = {
                packets: [],
                droppedSparks: [],
                arrivalHistory: new Array(45).fill(45),
                spawnTimer: 0,
                animTime: 0,
                glitchFlash: 0,
                totalSent: 0,
                totalLost: 0
            };

            this.stageEl.innerHTML = `
                <div class="flex-1 flex flex-col p-3 gap-2.5 stage-grid-bg">
                    <!-- Top Multi-Hop Path -->
                    <div class="h-[145px] shrink-0 bg-white/80 rounded-xl border border-slate-200 p-2 relative flex flex-col overflow-hidden">
                        <div class="flex justify-between text-[10px] font-mono font-bold text-slate-500 px-1 shrink-0">
                            <span>SERVER</span>
                            <span>HOP 1 (ISP)</span>
                            <span>HOP 2 (BACKBONE)</span>
                            <span>PERANGKAT</span>
                        </div>
                        <div class="flex-1 min-h-0 relative overflow-hidden">
                            <canvas id="p4HopCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                        </div>
                    </div>

                    <!-- Bottom Split: Jitter Waveform + Video Output -->
                    <div class="flex-1 min-h-[155px] grid grid-cols-12 gap-2.5">
                        <div class="col-span-6 bg-slate-900 rounded-xl p-2 flex flex-col overflow-hidden">
                            <div class="flex justify-between text-[10px] font-mono text-amber-300 mb-1 shrink-0">
                                <span>GRAFIK KEDATANGAN (JITTER)</span>
                                <span id="p4WaveLabel">45 ms</span>
                            </div>
                            <div class="flex-1 min-h-0 relative overflow-hidden">
                                <canvas id="p4WaveCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                            </div>
                        </div>

                        <div class="col-span-6 bg-slate-900 rounded-xl p-2 flex flex-col overflow-hidden">
                            <div class="flex justify-between text-[10px] font-mono text-slate-300 mb-1 shrink-0">
                                <span>OUTPUT LAYAR STREAM</span>
                                <span id="p4GlitchTag" class="text-emerald-400">STABIL</span>
                            </div>
                            <div class="flex-1 min-h-0 relative rounded-lg overflow-hidden">
                                <canvas id="p4OutCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            this.controlsEl.innerHTML = `
                <div class="grid grid-cols-3 gap-1.5">
                    <button type="button" data-lpreset="ideal" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-xl py-1.5 text-[11px] font-bold text-slate-700 transition-all">Ideal</button>
                    <button type="button" data-lpreset="crowded" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-xl py-1.5 text-[11px] font-bold text-slate-700 transition-all">Wi-Fi Ramai</button>
                    <button type="button" data-lpreset="bad" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-xl py-1.5 text-[11px] font-bold text-slate-700 transition-all">Sinyal Buruk</button>
                </div>

                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-600">Latency (Ping)</span>
                        <span id="p4LatVal" class="font-mono font-bold text-slate-900">${this.state.latency} ms</span>
                    </div>
                    <input id="p4LatSlider" type="range" min="10" max="500" step="5" value="${this.state.latency}" class="sim-slider">
                </div>

                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-600">Jitter (Fluktuasi Delay)</span>
                        <span id="p4JitVal" class="font-mono font-bold text-slate-900">${this.state.jitter} ms</span>
                    </div>
                    <input id="p4JitSlider" type="range" min="0" max="150" step="2" value="${this.state.jitter}" class="sim-slider">
                </div>

                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-600">Packet Loss</span>
                        <span id="p4LossVal" class="font-mono font-bold text-rose-600">${this.state.packetLoss}%</span>
                    </div>
                    <input id="p4LossSlider" type="range" min="0" max="25" step="1" value="${this.state.packetLoss}" class="sim-slider">
                </div>

                <div class="flex items-center justify-between bg-white/75 rounded-xl px-3 py-2 border border-slate-200 mt-auto">
                    <span class="text-xs font-semibold text-slate-700">Dengar Dampak di Audio</span>
                    <div id="p4AudioToggle" class="toggle-track"><div class="toggle-thumb"></div></div>
                </div>
            `;

            const latS = document.getElementById('p4LatSlider');
            const jitS = document.getElementById('p4JitSlider');
            const losS = document.getElementById('p4LossSlider');

            const syncInputs = () => {
                latS.value = this.state.latency;
                jitS.value = this.state.jitter;
                losS.value = this.state.packetLoss;
                document.getElementById('p4LatVal').textContent = `${this.state.latency} ms`;
                document.getElementById('p4JitVal').textContent = `${this.state.jitter} ms`;
                document.getElementById('p4LossVal').textContent = `${this.state.packetLoss}%`;
            };

            latS.addEventListener('input', (e) => { this.state.latency = Number(e.target.value); syncInputs(); });
            jitS.addEventListener('input', (e) => { this.state.jitter = Number(e.target.value); syncInputs(); });
            losS.addEventListener('input', (e) => { this.state.packetLoss = Number(e.target.value); syncInputs(); });

            const presetMap = {
                ideal: { latency: 25, jitter: 4, packetLoss: 0 },
                crowded: { latency: 140, jitter: 48, packetLoss: 5 },
                bad: { latency: 360, jitter: 115, packetLoss: 16 }
            };
            this.controlsEl.querySelectorAll('[data-lpreset]').forEach(btn => {
                btn.addEventListener('click', () => {
                    Object.assign(this.state, presetMap[btn.dataset.lpreset]);
                    syncInputs();
                    AudioFX.playClick(640);
                });
            });

            const audT = document.getElementById('p4AudioToggle');
            audT.addEventListener('click', () => {
                AudioFX.streamMonitorActive = !AudioFX.streamMonitorActive;
                audT.classList.toggle('active', AudioFX.streamMonitorActive);
                AudioFX.playClick(700);
            });
        }

        tick_latency(dt, now) {
            const hopCanvas = document.getElementById('p4HopCanvas');
            const waveCanvas = document.getElementById('p4WaveCanvas');
            const outCanvas = document.getElementById('p4OutCanvas');
            if (!hopCanvas || !waveCanvas || !outCanvas) return;

            const rt = this.runtime;
            rt.glitchFlash = Math.max(0, rt.glitchFlash - dt * 2.5);

            // Spawn packets with jitter variability
            rt.spawnTimer += dt;
            const jitterFactor = (Math.random() - 0.5) * (this.state.jitter / 150) * 0.24;
            if (rt.spawnTimer >= Math.max(0.08, 0.26 + jitterFactor)) {
                rt.spawnTimer = 0;
                const willDrop = Math.random() * 100 < this.state.packetLoss;
                const travelSec = clamp(0.45 + (this.state.latency / 500) * 2.1, 0.45, 2.7);
                const actualDelay = clamp(this.state.latency + (Math.random() - 0.5) * 2 * this.state.jitter, 8, 600);
                rt.packets.push({
                    t: 0,
                    speed: 1 / travelSec,
                    willDrop,
                    dropAt: 0.35 + Math.random() * 0.4,
                    delaySample: actualDelay
                });
                rt.totalSent++;
            }

            // 1. Multi-Hop Canvas
            const hop = fitCanvas(hopCanvas);
            const { w, h, ctx } = hop;
            ctx.clearRect(0, 0, w, h);

            const cy = h / 2;
            const nodes = [0.07, 0.36, 0.65, 0.93].map(f => w * f);

            // Track line
            ctx.strokeStyle = '#CBD5E1';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(nodes[0], cy);
            ctx.lineTo(nodes[3], cy);
            ctx.stroke();

            // Nodes
            nodes.forEach((nx, i) => {
                ctx.fillStyle = i === 0 ? '#0F172A' : i === 3 ? '#0284C7' : '#334155';
                ctx.beginPath();
                ctx.roundRect(nx - 14, cy - 14, 28, 28, 8);
                ctx.fill();
                ctx.fillStyle = '#FFFFFF';
                ctx.font = '700 8px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(i === 0 ? 'SRV' : i === 3 ? 'DEV' : `R${i}`, nx, cy + 3);
            });

            // Packets
            const nextPkts = [];
            for (const p of rt.packets) {
                p.t += dt * p.speed;
                if (p.willDrop && p.t >= p.dropAt) {
                    rt.totalLost++;
                    rt.glitchFlash = 1;
                    rt.droppedSparks.push({ x: nodes[0] + (nodes[3] - nodes[0]) * p.t, y: cy, life: 1 });
                    if (AudioFX.streamMonitorActive) AudioFX.playDropGlitch();
                    continue;
                }
                if (p.t >= 1) {
                    rt.arrivalHistory.push(p.delaySample);
                    if (rt.arrivalHistory.length > 45) rt.arrivalHistory.shift();
                    continue;
                }
                nextPkts.push(p);
                const px = nodes[0] + (nodes[3] - nodes[0]) * p.t;
                ctx.fillStyle = p.willDrop ? '#EF4444' : '#F59E0B';
                ctx.beginPath();
                ctx.arc(px, cy, 6, 0, Math.PI * 2);
                ctx.fill();
            }
            rt.packets = nextPkts;

            // Drop sparks (red X)
            const nextSparks = [];
            for (const s of rt.droppedSparks) {
                s.life -= dt * 2.2;
                if (s.life <= 0) continue;
                nextSparks.push(s);
                ctx.save();
                ctx.globalAlpha = s.life;
                ctx.strokeStyle = '#EF4444';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.moveTo(s.x - 7, s.y - 7); ctx.lineTo(s.x + 7, s.y + 7);
                ctx.moveTo(s.x + 7, s.y - 7); ctx.lineTo(s.x - 7, s.y + 7);
                ctx.stroke();
                ctx.fillStyle = '#DC2626';
                ctx.font = '700 9px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText('LOST', s.x, s.y - 12);
                ctx.restore();
            }
            rt.droppedSparks = nextSparks;

            // 2. Jitter Arrival Waveform
            const wv = fitCanvas(waveCanvas);
            wv.ctx.clearRect(0, 0, wv.w, wv.h);
            wv.ctx.strokeStyle = 'rgba(148,163,184,0.2)';
            wv.ctx.lineWidth = 1;
            wv.ctx.beginPath();
            wv.ctx.moveTo(0, wv.h * 0.5);
            wv.ctx.lineTo(wv.w, wv.h * 0.5);
            wv.ctx.stroke();

            wv.ctx.strokeStyle = this.state.jitter > 50 ? '#F97316' : '#38BDF8';
            wv.ctx.lineWidth = 2;
            wv.ctx.beginPath();
            rt.arrivalHistory.forEach((val, idx) => {
                const x = (idx / (rt.arrivalHistory.length - 1)) * wv.w;
                const y = wv.h - clamp(val / 550, 0.05, 0.95) * wv.h;
                if (idx === 0) wv.ctx.moveTo(x, y);
                else wv.ctx.lineTo(x, y);
            });
            wv.ctx.stroke();

            const lastSample = Math.round(rt.arrivalHistory[rt.arrivalHistory.length - 1] || this.state.latency);
            const wLbl = document.getElementById('p4WaveLabel');
            if (wLbl) wLbl.textContent = `${lastSample} ms`;

            // 3. Simulated Output Screen
            const jitterStutter = this.state.jitter > 40 && Math.random() < (this.state.jitter / 220);
            if (!jitterStutter) {
                rt.animTime += dt * (this.state.latency > 300 ? 0.72 : 1.0);
            }
            const out = fitCanvas(outCanvas);
            const fpsEff = Math.round(clamp(60 - this.state.jitter * 0.22 - this.state.packetLoss * 1.4, 12, 60));
            drawSimulatedVideoFrame(out.ctx, out.w, out.h, rt.animTime, {
                pixelScale: this.state.packetLoss > 12 ? 0.5 : 0.85,
                glitchLevel: rt.glitchFlash,
                resLabel: '720p',
                fps: fpsEff
            });

            if (AudioFX.streamMonitorActive && now - this.lastAudioBeat > 320) {
                this.lastAudioBeat = now;
                AudioFX.playStreamBeat({
                    jitter: this.state.jitter,
                    packetLoss: this.state.packetLoss
                });
            }

            const gTag = document.getElementById('p4GlitchTag');
            if (gTag) {
                if (rt.glitchFlash > 0.2) { gTag.textContent = 'PACKET GLITCH!'; gTag.className = 'text-rose-400 font-bold'; }
                else if (this.state.jitter > 45) { gTag.textContent = 'TERSENDAT'; gTag.className = 'text-amber-400 font-bold'; }
                else { gTag.textContent = 'STABIL'; gTag.className = 'text-emerald-400 font-bold'; }
            }

            const stability = Math.round(clamp(100 - this.state.latency * 0.1 - this.state.jitter * 0.35 - this.state.packetLoss * 2.5, 5, 100));
            const analysis = this.chapter.analyze(this.state);

            this.pushTelemetry(now, {
                qoe: stability,
                liveBadge: stability >= 75 ? { text: 'JALUR SEHAT', tone: 'good' } : stability >= 45 ? { text: 'TERGANGGU', tone: 'warn' } : { text: 'KRITIS', tone: 'bad' },
                topStats: [`Ping ${this.state.latency}ms`, `Loss ${this.state.packetLoss}%`],
                analysis,
                metricsUI: [
                    { label: 'Latency', value: `${this.state.latency} ms`, barPct: (this.state.latency / 500) * 100, barColor: this.state.latency > 150 ? 'bg-amber-500' : 'bg-emerald-500' },
                    { label: 'Jitter', value: `${this.state.jitter} ms`, barPct: (this.state.jitter / 150) * 100, barColor: this.state.jitter > 45 ? 'bg-orange-500' : 'bg-sky-500' },
                    { label: 'Packet Loss', value: `${this.state.packetLoss}%`, valueClass: this.state.packetLoss > 3 ? 'text-rose-600' : 'text-emerald-700', barPct: (this.state.packetLoss / 25) * 100, barColor: 'bg-rose-500' },
                    { label: 'Stabilitas', value: `${stability}%`, barPct: stability, barColor: stability > 70 ? 'bg-emerald-500' : 'bg-rose-500' }
                ]
            });
        }

        /* ======================================================================
           BAB 05: BUFFERING & ADAPTIVE BITRATE (ABR)
           ====================================================================== */
        build_buffering() {
            this.runtime = {
                buffer: 55,
                activeResIndex: 4, // 1080p
                isBuffering: false,
                abrTimer: 0,
                dropRemaining: 0,
                animTime: 0,
                wavePhase: 0,
                abrLog: 'Siap memantau jaringan'
            };

            this.stageEl.innerHTML = `
                <div class="flex-1 grid grid-cols-12 items-stretch p-3 gap-2.5 stage-grid-bg">
                    <!-- Left: Live Network Stream & ABR Decision -->
                    <div class="col-span-3 bg-white/85 rounded-2xl p-2.5 border border-slate-200 flex flex-col justify-between">
                        <div class="text-[10px] font-mono font-bold text-slate-500 uppercase">Masukan Jaringan</div>
                        <div class="my-auto flex flex-col items-center">
                            <div class="w-14 h-16">${Vectors.routerBox('#2563EB', 'STREAM')}</div>
                            <div id="p5EffBw" class="font-mono font-extrabold text-base sm:text-lg text-blue-700 mt-1">9.0 Mbps</div>
                            <div id="p5DropAlert" class="hidden mt-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-mono text-[10px] font-bold animate-pulse">
                                DROP SINYAL!
                            </div>
                        </div>
                        <div id="p5AbrLog" class="text-[10px] font-medium text-slate-600 bg-slate-100 rounded-lg p-1.5 text-center leading-snug">
                            ABR memantau buffer
                        </div>
                    </div>

                    <!-- Middle: Animated Buffer Tank -->
                    <div class="col-span-3 bg-white/85 rounded-2xl p-2.5 border border-slate-200 flex flex-col justify-between items-center">
                        <div class="text-[10px] font-mono font-bold text-slate-500 uppercase">Tangki Buffer</div>
                        <div class="w-full flex-1 my-1.5 relative rounded-xl overflow-hidden bg-slate-100 border-2 border-slate-300 min-h-[150px]">
                            <canvas id="p5TankCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                        </div>
                        <div id="p5BufStatus" class="font-mono text-xs font-bold text-emerald-700">55% Aman</div>
                    </div>

                    <!-- Right: Video Player Output -->
                    <div class="col-span-6 bg-slate-900 rounded-2xl p-2.5 flex flex-col shadow-lg">
                        <div class="flex-1 relative rounded-xl overflow-hidden bg-black min-h-[180px]">
                            <canvas id="p5PlayerCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                        </div>
                        <div class="flex items-center justify-between pt-2 px-1 text-[10px] font-mono text-slate-300">
                            <span id="p5AbrBadge" class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">ABR: OTOMATIS</span>
                            <span id="p5BitrateFooter">Bitrate: 8.0 Mbps</span>
                        </div>
                    </div>
                </div>
            `;

            this.controlsEl.innerHTML = `
                <div class="flex items-center justify-between bg-white/85 rounded-xl px-3 py-2.5 border border-slate-200 shadow-xs">
                    <div>
                        <div class="text-xs font-bold text-slate-800">Adaptive Bitrate (ABR)</div>
                        <div class="text-[10px] text-slate-500">Otomatis ubah resolusi saat sinyal drop</div>
                    </div>
                    <div id="p5AbrToggle" class="toggle-track ${this.state.abrEnabled ? 'active' : ''}">
                        <div class="toggle-thumb"></div>
                    </div>
                </div>

                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-600">Bandwidth Dasar</span>
                        <span id="p5BwVal" class="font-mono font-bold text-slate-900">${this.state.bandwidth.toFixed(1)} Mbps</span>
                    </div>
                    <input id="p5BwSlider" type="range" min="0.5" max="20" step="0.5" value="${this.state.bandwidth}" class="sim-slider">
                </div>

                <div id="p5ManualResBox" class="${this.state.abrEnabled ? 'opacity-50 pointer-events-none' : ''} transition-opacity">
                    <label class="block text-[11px] font-bold text-slate-600 mb-1">Kunci Resolusi (saat ABR OFF)</label>
                    <div class="grid grid-cols-3 gap-1.5">
                        ${RESOLUTIONS.slice(0, 6).map((r, i) => `
                            <button type="button" data-p5res="${i}" class="seg-btn ${this.state.lockedResIndex === i ? 'active' : 'bg-white/80 text-slate-700'} border border-slate-200 rounded-lg py-1 text-[11px] font-bold">
                                ${r.label}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <button id="p5DropBtn" type="button" class="mt-auto w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95">
                    <i data-lucide="wifi-off" class="w-4 h-4"></i>
                    <span id="p5DropBtnText">Picu Drop Sinyal (5 Detik)</span>
                </button>
            `;

            const abrTog = document.getElementById('p5AbrToggle');
            const resBox = document.getElementById('p5ManualResBox');
            abrTog.addEventListener('click', () => {
                this.state.abrEnabled = !this.state.abrEnabled;
                abrTog.classList.toggle('active', this.state.abrEnabled);
                resBox.classList.toggle('opacity-50', this.state.abrEnabled);
                resBox.classList.toggle('pointer-events-none', this.state.abrEnabled);
                if (!this.state.abrEnabled) {
                    this.runtime.activeResIndex = this.state.lockedResIndex;
                    this.runtime.abrLog = `Resolusi dikunci ke ${RESOLUTIONS[this.state.lockedResIndex].label}`;
                } else {
                    this.runtime.abrLog = 'ABR aktif kembali';
                }
                AudioFX.playClick(660);
            });

            document.getElementById('p5BwSlider').addEventListener('input', (e) => {
                this.state.bandwidth = Number(e.target.value);
                document.getElementById('p5BwVal').textContent = `${this.state.bandwidth.toFixed(1)} Mbps`;
            });

            this.controlsEl.querySelectorAll('[data-p5res]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.state.lockedResIndex = Number(btn.dataset.p5res);
                    if (!this.state.abrEnabled) {
                        this.runtime.activeResIndex = this.state.lockedResIndex;
                    }
                    this.controlsEl.querySelectorAll('[data-p5res]').forEach(b => {
                        const act = Number(b.dataset.p5res) === this.state.lockedResIndex;
                        b.classList.toggle('active', act);
                        b.classList.toggle('bg-white/80', !act);
                        b.classList.toggle('text-slate-700', !act);
                    });
                    AudioFX.playClick(600);
                });
            });

            document.getElementById('p5DropBtn').addEventListener('click', () => {
                this.runtime.dropRemaining = 5.0;
                AudioFX.playDropGlitch();
            });
        }

        tick_buffering(dt, now) {
            const tankCanvas = document.getElementById('p5TankCanvas');
            const playerCanvas = document.getElementById('p5PlayerCanvas');
            if (!tankCanvas || !playerCanvas) return;

            const rt = this.runtime;
            rt.wavePhase += dt * 4;

            if (rt.dropRemaining > 0) {
                rt.dropRemaining = Math.max(0, rt.dropRemaining - dt);
            }
            const effectiveBw = rt.dropRemaining > 0 ? Math.min(this.state.bandwidth, 0.8) : this.state.bandwidth;

            // ABR Evaluation every 1.1s
            if (this.state.abrEnabled) {
                rt.abrTimer += dt;
                if (rt.abrTimer >= 1.1) {
                    rt.abrTimer = 0;
                    const currRes = RESOLUTIONS[rt.activeResIndex];
                    if ((rt.buffer < 30 || effectiveBw < currRes.bitrate * 0.92) && rt.activeResIndex > 0) {
                        rt.activeResIndex--;
                        rt.abrLog = `ABR Turun → ${RESOLUTIONS[rt.activeResIndex].label}`;
                    } else if (rt.buffer > 68 && rt.activeResIndex < RESOLUTIONS.length - 1) {
                        const nextRes = RESOLUTIONS[rt.activeResIndex + 1];
                        if (effectiveBw >= nextRes.bitrate * 1.15) {
                            rt.activeResIndex++;
                            rt.abrLog = `ABR Naik → ${nextRes.label}`;
                        }
                    }
                }
            } else {
                rt.activeResIndex = this.state.lockedResIndex;
            }

            const res = RESOLUTIONS[rt.activeResIndex];
            const drainRate = 22; // % per second base scale
            const netFill = ((effectiveBw / res.bitrate) - 1) * drainRate * dt;

            if (rt.isBuffering) {
                // While paused, player doesn't drain — buffer fills purely from incoming bandwidth
                rt.buffer = clamp(rt.buffer + (effectiveBw / res.bitrate) * drainRate * 0.85 * dt, 0, 100);
                if (rt.buffer >= 18) rt.isBuffering = false;
            } else {
                rt.buffer = clamp(rt.buffer + netFill, 0, 100);
                if (rt.buffer <= 0.5) {
                    rt.buffer = 0;
                    rt.isBuffering = true;
                }
            }

            // Draw Buffer Tank Liquid
            const tank = fitCanvas(tankCanvas);
            tank.ctx.clearRect(0, 0, tank.w, tank.h);
            const fillH = (rt.buffer / 100) * tank.h;
            const topY = tank.h - fillH;
            const liquidColor = rt.buffer < 20 ? '#EF4444' : rt.buffer < 45 ? '#F59E0B' : '#10B981';

            tank.ctx.fillStyle = liquidColor;
            tank.ctx.beginPath();
            tank.ctx.moveTo(0, tank.h);
            for (let x = 0; x <= tank.w; x += 6) {
                const wave = Math.sin(x * 0.08 + rt.wavePhase) * (rt.buffer > 2 ? 4 : 0);
                tank.ctx.lineTo(x, topY + wave);
            }
            tank.ctx.lineTo(tank.w, tank.h);
            tank.ctx.closePath();
            tank.ctx.fill();

            // Percentage label inside tank
            tank.ctx.fillStyle = rt.buffer > 48 ? '#FFFFFF' : '#0F172A';
            tank.ctx.font = '800 18px "JetBrains Mono", monospace';
            tank.ctx.textAlign = 'center';
            tank.ctx.fillText(`${Math.round(rt.buffer)}%`, tank.w / 2, tank.h / 2 + 6);

            // Draw Video Player
            if (!rt.isBuffering) rt.animTime += dt;
            const pInfo = fitCanvas(playerCanvas);
            drawSimulatedVideoFrame(pInfo.ctx, pInfo.w, pInfo.h, rt.animTime, {
                pixelScale: res.scale,
                isBuffering: rt.isBuffering,
                resLabel: res.label,
                fps: rt.isBuffering ? 0 : 60,
                subtitle: rt.isBuffering ? 'Menunggu tangki buffer terisi...' : `Memutar ${res.label} • ${res.desc}`
            });

            // DOM updates
            document.getElementById('p5EffBw').textContent = `${effectiveBw.toFixed(1)} Mbps`;
            document.getElementById('p5EffBw').className = `font-mono font-extrabold text-base sm:text-lg mt-1 ${rt.dropRemaining > 0 ? 'text-rose-600' : 'text-blue-700'}`;
            const dropAlert = document.getElementById('p5DropAlert');
            dropAlert.classList.toggle('hidden', rt.dropRemaining <= 0);
            if (rt.dropRemaining > 0) dropAlert.textContent = `DROP ${rt.dropRemaining.toFixed(1)}s`;

            document.getElementById('p5DropBtnText').textContent = rt.dropRemaining > 0
                ? `Sinyal Sedang Drop (${rt.dropRemaining.toFixed(1)} dtk)`
                : 'Picu Drop Sinyal (5 Detik)';
            document.getElementById('p5AbrLog').textContent = rt.abrLog;
            document.getElementById('p5BufStatus').textContent = rt.isBuffering ? '0% KOSONG!' : `${Math.round(rt.buffer)}% ${rt.buffer > 45 ? 'Aman' : 'Menipis'}`;
            document.getElementById('p5BufStatus').className = `font-mono text-xs font-bold ${rt.isBuffering ? 'text-rose-600' : rt.buffer > 45 ? 'text-emerald-700' : 'text-amber-600'}`;
            document.getElementById('p5AbrBadge').textContent = this.state.abrEnabled ? 'ABR: OTOMATIS' : 'ABR: MATI (MANUAL)';
            document.getElementById('p5BitrateFooter').textContent = `Bitrate: ${res.bitrate} Mbps`;

            const qoe = rt.isBuffering ? 15 : Math.round(clamp(55 + res.scale * 35 + (rt.buffer > 25 ? 10 : 0), 20, 100));
            const m = {
                isBuffering: rt.isBuffering,
                activeRes: res.label,
                activeResIndex: rt.activeResIndex,
                effectiveBw,
                buffer: rt.buffer
            };
            const analysis = this.chapter.analyze(this.state, m);

            this.pushTelemetry(now, {
                qoe,
                liveBadge: rt.isBuffering ? { text: 'BUFFERING', tone: 'bad' } : { text: `${res.label} • BUF ${Math.round(rt.buffer)}%`, tone: rt.buffer < 25 ? 'warn' : 'good' },
                topStats: [this.state.abrEnabled ? 'ABR ON' : 'ABR OFF', `${effectiveBw.toFixed(1)} Mbps`],
                analysis,
                metricsUI: [
                    { label: 'Isi Buffer', value: `${Math.round(rt.buffer)}%`, barPct: rt.buffer, barColor: rt.buffer < 20 ? 'bg-rose-500' : 'bg-emerald-500' },
                    { label: 'Resolusi Aktif', value: res.label, badge: this.state.abrEnabled ? 'AUTO' : 'LOCK' },
                    { label: 'Bitrate Video', value: `${res.bitrate} Mbps`, valueClass: 'text-blue-700' },
                    { label: 'Status Putar', value: rt.isBuffering ? 'TERHENTI' : 'BERJALAN', valueClass: rt.isBuffering ? 'text-rose-600' : 'text-emerald-700' }
                ]
            });
        }

        /* ======================================================================
           BAB 06: PROTOKOL TRANSMISI (TCP vs UDP PARALEL)
           ====================================================================== */
        build_protocols() {
            this.runtime = {
                tcpPackets: [],
                udpPackets: [],
                tcpRetransmitQueue: 0,
                tcpRetransmits: 0,
                tcpBufferPause: 0,
                udpDropped: 0,
                udpGlitch: 0,
                tcpAnim: 0,
                udpAnim: 0,
                spawnTimer: 0,
                burstBoost: 0
            };

            this.stageEl.innerHTML = `
                <div class="flex-1 flex flex-col justify-between p-3 gap-2.5 stage-grid-bg">
                    <!-- TOP LANE: TCP -->
                    <div class="flex-1 grid grid-cols-12 gap-2.5 bg-white/85 rounded-2xl p-2.5 border border-sky-200 shadow-xs">
                        <div class="col-span-7 flex flex-col justify-between">
                            <div class="flex items-center justify-between">
                                <span class="px-2 py-0.5 rounded-md bg-sky-600 text-white font-mono text-[10px] font-bold">TCP (HLS / DASH)</span>
                                <span id="p6TcpNote" class="text-[10px] font-mono font-semibold text-sky-700">Kirim ulang jika hilang</span>
                            </div>
                            <div class="flex-1 relative min-h-[72px]">
                                <canvas id="p6TcpLane" class="absolute inset-0 w-full h-full block"></canvas>
                            </div>
                        </div>
                        <div class="col-span-5 bg-slate-900 rounded-xl p-1.5 flex flex-col">
                            <div class="flex-1 relative rounded-lg overflow-hidden min-h-[82px]">
                                <canvas id="p6TcpPlayer" class="absolute inset-0 w-full h-full block"></canvas>
                            </div>
                        </div>
                    </div>

                    <!-- BOTTOM LANE: UDP -->
                    <div class="flex-1 grid grid-cols-12 gap-2.5 bg-white/85 rounded-2xl p-2.5 border border-rose-200 shadow-xs">
                        <div class="col-span-7 flex flex-col justify-between">
                            <div class="flex items-center justify-between">
                                <span class="px-2 py-0.5 rounded-md bg-rose-600 text-white font-mono text-[10px] font-bold">UDP (WebRTC / Live)</span>
                                <span id="p6UdpNote" class="text-[10px] font-mono font-semibold text-rose-700">Lanjut terus tanpa tunggu</span>
                            </div>
                            <div class="flex-1 relative min-h-[72px]">
                                <canvas id="p6UdpLane" class="absolute inset-0 w-full h-full block"></canvas>
                            </div>
                        </div>
                        <div class="col-span-5 bg-slate-900 rounded-xl p-1.5 flex flex-col">
                            <div class="flex-1 relative rounded-lg overflow-hidden min-h-[82px]">
                                <canvas id="p6UdpPlayer" class="absolute inset-0 w-full h-full block"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            this.controlsEl.innerHTML = `
                <div class="grid grid-cols-3 gap-1.5">
                    <button type="button" data-ppreset="0" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-xl py-1.5 text-[11px] font-bold text-slate-700">0% Bersih</button>
                    <button type="button" data-ppreset="6" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-xl py-1.5 text-[11px] font-bold text-slate-700">6% Padat</button>
                    <button type="button" data-ppreset="15" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-xl py-1.5 text-[11px] font-bold text-slate-700">15% Berat</button>
                </div>

                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-600">Packet Loss</span>
                        <span id="p6LossVal" class="font-mono font-bold text-rose-600">${this.state.packetLoss}%</span>
                    </div>
                    <input id="p6LossSlider" type="range" min="0" max="20" step="1" value="${this.state.packetLoss}" class="sim-slider">
                </div>

                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-600">Latency Jalur</span>
                        <span id="p6LatVal" class="font-mono font-bold text-slate-900">${this.state.latency} ms</span>
                    </div>
                    <input id="p6LatSlider" type="range" min="20" max="300" step="10" value="${this.state.latency}" class="sim-slider">
                </div>

                <div class="bg-white/75 rounded-xl p-2.5 border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
                    <strong class="text-sky-700">TCP:</strong> Paket hilang → <span class="font-mono">Retransmit</span> → video jeda, gambar tetap utuh.<br>
                    <strong class="text-rose-700">UDP:</strong> Paket hilang → dilewati → real-time tanpa jeda, muncul <em>glitch</em>.
                </div>

                <button id="p6BurstBtn" type="button" class="mt-auto w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95">
                    <i data-lucide="zap" class="w-4 h-4"></i>
                    <span>Simulasikan Lonjakan Loss</span>
                </button>
            `;

            const lossS = document.getElementById('p6LossSlider');
            const latS = document.getElementById('p6LatSlider');

            lossS.addEventListener('input', (e) => {
                this.state.packetLoss = Number(e.target.value);
                document.getElementById('p6LossVal').textContent = `${this.state.packetLoss}%`;
            });
            latS.addEventListener('input', (e) => {
                this.state.latency = Number(e.target.value);
                document.getElementById('p6LatVal').textContent = `${this.state.latency} ms`;
            });
            this.controlsEl.querySelectorAll('[data-ppreset]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.state.packetLoss = Number(btn.dataset.ppreset);
                    lossS.value = this.state.packetLoss;
                    document.getElementById('p6LossVal').textContent = `${this.state.packetLoss}%`;
                    AudioFX.playClick(640);
                });
            });
            document.getElementById('p6BurstBtn').addEventListener('click', () => {
                this.runtime.burstBoost = 2.5;
                AudioFX.playDropGlitch();
            });
        }

        tick_protocols(dt, now) {
            const tcpLane = document.getElementById('p6TcpLane');
            const udpLane = document.getElementById('p6UdpLane');
            const tcpPlayer = document.getElementById('p6TcpPlayer');
            const udpPlayer = document.getElementById('p6UdpPlayer');
            if (!tcpLane || !udpLane || !tcpPlayer || !udpPlayer) return;

            const rt = this.runtime;
            if (rt.burstBoost > 0) rt.burstBoost = Math.max(0, rt.burstBoost - dt);
            rt.tcpBufferPause = Math.max(0, rt.tcpBufferPause - dt);
            rt.udpGlitch = Math.max(0, rt.udpGlitch - dt * 2.4);

            const effLoss = rt.burstBoost > 0 ? Math.min(40, this.state.packetLoss + 24) : this.state.packetLoss;
            const speed = clamp(1.3 - (this.state.latency / 350) * 0.75, 0.45, 1.3);

            rt.spawnTimer += dt;
            if (rt.spawnTimer >= 0.34) {
                rt.spawnTimer = 0;
                const drop = Math.random() * 100 < effLoss;
                rt.tcpPackets.push({ t: 0, dir: 1, drop, dropAt: 0.52, type: 'data' });
                rt.udpPackets.push({ t: 0, drop, dropAt: 0.52 });
            }

            // Draw TCP Lane
            const tLane = fitCanvas(tcpLane);
            tLane.ctx.clearRect(0, 0, tLane.w, tLane.h);
            const ty = tLane.h / 2;
            tLane.ctx.strokeStyle = '#BAE6FD';
            tLane.ctx.lineWidth = 4;
            tLane.ctx.beginPath();
            tLane.ctx.moveTo(14, ty); tLane.ctx.lineTo(tLane.w - 14, ty);
            tLane.ctx.stroke();

            const nextTcp = [];
            for (const p of rt.tcpPackets) {
                p.t += dt * speed * p.dir;
                if (p.dir === 1 && p.drop && p.t >= p.dropAt) {
                    // Turn into NACK/Retransmit arrow going back!
                    p.drop = false;
                    p.dir = -1;
                    p.type = 'retransmit';
                    rt.tcpRetransmits++;
                    rt.tcpBufferPause = clamp(0.6 + this.state.latency / 180, 0.65, 2.2);
                    nextTcp.push(p);
                    continue;
                }
                if (p.dir === -1 && p.t <= 0.02) {
                    // Server resends packet safely
                    p.dir = 1;
                    p.type = 'resent';
                    nextTcp.push(p);
                    continue;
                }
                if (p.dir === 1 && p.t >= 1) continue;
                nextTcp.push(p);

                const px = 14 + (tLane.w - 28) * p.t;
                tLane.ctx.fillStyle = p.type === 'retransmit' ? '#F59E0B' : p.type === 'resent' ? '#10B981' : '#0284C7';
                tLane.ctx.beginPath();
                tLane.ctx.roundRect(px - 10, ty - 8 + (p.dir === -1 ? -14 : 0), 20, 16, 4);
                tLane.ctx.fill();
                tLane.ctx.fillStyle = '#FFFFFF';
                tLane.ctx.font = '700 8px "JetBrains Mono", monospace';
                tLane.ctx.textAlign = 'center';
                tLane.ctx.fillText(p.type === 'retransmit' ? 'ACK' : 'TCP', px, ty + 3 + (p.dir === -1 ? -14 : 0));
            }
            rt.tcpPackets = nextTcp;

            // Draw UDP Lane
            const uLane = fitCanvas(udpLane);
            uLane.ctx.clearRect(0, 0, uLane.w, uLane.h);
            const uy = uLane.h / 2;
            uLane.ctx.strokeStyle = '#FECDD3';
            uLane.ctx.lineWidth = 4;
            uLane.ctx.beginPath();
            uLane.ctx.moveTo(14, uy); uLane.ctx.lineTo(uLane.w - 14, uy);
            uLane.ctx.stroke();

            const nextUdp = [];
            for (const p of rt.udpPackets) {
                p.t += dt * speed * 1.18;
                if (p.drop && p.t >= p.dropAt) {
                    rt.udpDropped++;
                    rt.udpGlitch = 1.0;
                    continue;
                }
                if (p.t >= 1) continue;
                nextUdp.push(p);

                const px = 14 + (uLane.w - 28) * p.t;
                uLane.ctx.fillStyle = p.drop ? '#EF4444' : '#E11D48';
                uLane.ctx.beginPath();
                uLane.ctx.roundRect(px - 10, uy - 8, 20, 16, 4);
                uLane.ctx.fill();
                uLane.ctx.fillStyle = '#FFFFFF';
                uLane.ctx.font = '700 8px "JetBrains Mono", monospace';
                uLane.ctx.textAlign = 'center';
                uLane.ctx.fillText('UDP', px, uy + 3);
            }
            rt.udpPackets = nextUdp;

            // Render both video players
            const tcpPaused = rt.tcpBufferPause > 0;
            if (!tcpPaused) rt.tcpAnim += dt;
            rt.udpAnim += dt; // UDP never stops!

            const tp = fitCanvas(tcpPlayer);
            drawSimulatedVideoFrame(tp.ctx, tp.w, tp.h, rt.tcpAnim, {
                pixelScale: 0.9,
                isBuffering: tcpPaused,
                resLabel: 'TCP 1080p',
                fps: tcpPaused ? 0 : 60
            });

            const up = fitCanvas(udpPlayer);
            drawSimulatedVideoFrame(up.ctx, up.w, up.h, rt.udpAnim, {
                pixelScale: 0.85,
                glitchLevel: rt.udpGlitch,
                resLabel: 'UDP LIVE',
                fps: Math.max(24, 60 - Math.round(effLoss * 1.4))
            });

            document.getElementById('p6TcpNote').textContent = tcpPaused ? 'Menunggu Retransmit (Jeda)' : 'Utuh & Berurutan';
            document.getElementById('p6UdpNote').textContent = rt.udpGlitch > 0.1 ? 'Paket Hilang → Glitch!' : 'Real-Time Tanpa Jeda';

            const qoe = Math.round(clamp(100 - effLoss * 3.2 - this.state.latency * 0.08, 20, 100));
            const m = { tcpRetransmits: rt.tcpRetransmits, udpDropped: rt.udpDropped };
            const analysis = this.chapter.analyze(this.state, m);

            this.pushTelemetry(now, {
                qoe,
                liveBadge: effLoss === 0 ? { text: 'KEDUANYA MULUS', tone: 'good' } : { text: `LOSS ${effLoss}%`, tone: effLoss >= 12 ? 'bad' : 'warn' },
                topStats: [`TCP Retrans: ${rt.tcpRetransmits}`, `UDP Drop: ${rt.udpDropped}`],
                analysis,
                metricsUI: [
                    { label: 'Retransmit TCP', value: `${rt.tcpRetransmits}x`, valueClass: 'text-sky-700' },
                    { label: 'Status TCP', value: tcpPaused ? 'BUFFERING' : 'UTUH', valueClass: tcpPaused ? 'text-amber-600' : 'text-emerald-700' },
                    { label: 'Frame Drop UDP', value: `${rt.udpDropped} frm`, valueClass: 'text-rose-600' },
                    { label: 'Delay UDP', value: `${this.state.latency} ms`, badge: 'Real-Time' }
                ]
            });
        }

        /* ======================================================================
           BAB 07: MULTI-PLATFORM & MULTI-APLIKASI MULTIMEDIA
           ====================================================================== */
        build_multiplatform() {
            this.runtime = {
                animTime: 0,
                buffer: 80,
                // Cloud gaming state
                targetShipX: 0.5, // user's immediate input (0.12..0.88)
                actualShipX: 0.5, // delayed server response
                stars: Array.from({ length: 14 }, () => ({ x: Math.random(), y: Math.random(), s: 0.25 + Math.random() * 0.45 })),
                pendingInputs: 0,
                // Video call state
                callPackets: [],
                callSpawn: 0
            };

            const renderStageForPlatform = () => {
                const mode = this.state.platform;
                let inner = '';

                if (mode === 'streaming') {
                    inner = `
                        <div class="flex-1 grid grid-cols-12 gap-3 p-3 items-center">
                            <div class="col-span-4 flex flex-col gap-2 bg-white/85 rounded-2xl p-3 border border-slate-200 h-full justify-between">
                                <div class="flex items-center gap-2">
                                    ${Vectors.deviceBadge('streaming')}
                                    <div>
                                        <div class="text-xs font-extrabold text-slate-900">Video Streaming</div>
                                        <div class="text-[10px] text-slate-500">YouTube / Netflix (1 Arah)</div>
                                    </div>
                                </div>
                                <div class="text-[11px] text-slate-600 leading-relaxed">
                                    Menggunakan <strong>Buffer</strong> untuk menyimpan video beberapa detik di depan sehingga <strong>tahan terhadap Latency tinggi</strong>.
                                </div>
                                <div class="bg-slate-100 rounded-xl p-2">
                                    <div class="flex justify-between text-[10px] font-mono font-bold mb-1">
                                        <span>Buffer VOD</span>
                                        <span id="p7StreamBufTxt">80%</span>
                                    </div>
                                    <div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                                        <div id="p7StreamBufBar" class="h-full bg-emerald-500 rounded-full" style="width:80%"></div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-span-8 bg-slate-900 rounded-2xl p-2.5 h-full min-h-[210px] flex flex-col shadow-lg">
                                <div class="flex-1 relative rounded-xl overflow-hidden">
                                    <canvas id="p7MainCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                                </div>
                            </div>
                        </div>
                    `;
                } else if (mode === 'videocall') {
                    inner = `
                        <div class="flex-1 flex flex-col justify-between p-3 gap-2">
                            <div class="grid grid-cols-12 gap-2 items-center flex-1">
                                <!-- Local User -->
                                <div class="col-span-4 bg-white/90 rounded-2xl p-2 border border-emerald-200 shadow-xs flex flex-col items-center">
                                    <div class="w-full max-w-[130px] aspect-[12/11]">${Vectors.avatarPerson('#DBEAFE', '#2563EB', '#1E293B', 'Kamu (Live)')}</div>
                                    <div class="mt-1.5 flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700">
                                        <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                        <span>UPLOAD AKTIF</span>
                                    </div>
                                </div>

                                <!-- Bidirectional Canvas -->
                                <div class="col-span-4 h-full min-h-[120px] flex flex-col justify-center">
                                    <div class="text-center text-[10px] font-mono font-bold text-slate-500 mb-1">2 ARAH (UPLOAD ↔ DOWNLOAD)</div>
                                    <div class="h-[100px] relative">
                                        <canvas id="p7MainCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                                    </div>
                                    <div id="p7CallSyncBadge" class="text-center text-[10px] font-mono font-bold text-emerald-700 mt-1">Sinkronisasi Audio OK</div>
                                </div>

                                <!-- Remote User -->
                                <div class="col-span-4 bg-white/90 rounded-2xl p-2 border border-slate-200 shadow-xs flex flex-col items-center relative overflow-hidden">
                                    <div id="p7RemoteAvatar" class="w-full max-w-[130px] aspect-[12/11] transition-all duration-150">${Vectors.avatarPerson('#DCFCE7', '#0D9488', '#334155', 'Rekan Bicara')}</div>
                                    <div id="p7RemoteStatus" class="mt-1.5 text-[10px] font-mono font-bold text-slate-600">Delay: ${this.state.latency} ms</div>
                                </div>
                            </div>
                        </div>
                    `;
                } else {
                    // Cloud Gaming interactive mini-game!
                    inner = `
                        <div class="flex-1 flex flex-col p-3 gap-2">
                            <div class="flex-1 relative bg-slate-950 rounded-2xl overflow-hidden border-2 border-purple-500/40 min-h-[195px]">
                                <canvas id="p7MainCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                            </div>
                            <div class="flex items-center justify-between gap-2 bg-white/85 rounded-xl px-3 py-2 border border-slate-200">
                                <div class="text-[11px] font-semibold text-slate-700">
                                    Uji <strong>Input Lag</strong> langsung: gerakkan pesawat!
                                    <span class="hidden sm:inline text-slate-400">(tombol layar atau A / D)</span>
                                </div>
                                <div class="flex items-center gap-2 shrink-0">
                                    <button id="p7MoveLeft" type="button" class="game-ctrl-btn px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-purple-600 text-white font-mono font-bold text-xs active:scale-95 transition-colors">← KIRI</button>
                                    <button id="p7MoveRight" type="button" class="game-ctrl-btn px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-purple-600 text-white font-mono font-bold text-xs active:scale-95 transition-colors">KANAN →</button>
                                </div>
                            </div>
                        </div>
                    `;
                }

                this.stageEl.innerHTML = `
                    <div class="flex-1 flex flex-col justify-between stage-grid-bg">
                        <!-- Persistent 3-App Comparison Strip -->
                        <div class="grid grid-cols-3 gap-2 px-3 pt-2.5">
                            ${[
                                { id: 'streaming', label: 'Video Streaming', icon: 'tv' },
                                { id: 'videocall', label: 'Video Call', icon: 'video' },
                                { id: 'cloudgaming', label: 'Cloud Gaming', icon: 'gamepad-2' }
                            ].map(tab => `
                                <button type="button" data-p7tab="${tab.id}" class="flex items-center justify-between px-2.5 py-1.5 rounded-xl border text-left transition-all ${this.state.platform === tab.id ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white/80 text-slate-700 border-slate-200 hover:bg-white'}">
                                    <span class="flex items-center gap-1.5 text-[11px] font-bold truncate">
                                        <i data-lucide="${tab.icon}" class="w-3.5 h-3.5 shrink-0"></i>
                                        <span class="truncate">${tab.label}</span>
                                    </span>
                                    <span id="p7TabQoe_${tab.id}" class="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/15">--%</span>
                                </button>
                            `).join('')}
                        </div>
                        ${inner}
                    </div>
                `;

                if (window.lucide) window.lucide.createIcons();

                // Bind stage tabs
                this.stageEl.querySelectorAll('[data-p7tab]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        this.state.platform = btn.dataset.p7tab;
                        AudioFX.playClick(680);
                        renderStageForPlatform();
                    });
                });

                // Bind Cloud Gaming controls with authentic network latency queue!
                const queueMove = (delta) => {
                    const nextTarget = clamp(this.runtime.targetShipX + delta, 0.12, 0.88);
                    this.runtime.targetShipX = nextTarget;
                    this.runtime.pendingInputs++;
                    AudioFX.playClick(760);

                    const delayMs = Math.max(15, this.state.latency + (Math.random() - 0.5) * this.state.jitter);
                    this.addTimer(setTimeout(() => {
                        this.runtime.actualShipX = nextTarget;
                        this.runtime.pendingInputs = Math.max(0, this.runtime.pendingInputs - 1);
                    }, delayMs));
                };

                const btnL = document.getElementById('p7MoveLeft');
                const btnR = document.getElementById('p7MoveRight');
                if (btnL) btnL.addEventListener('click', () => queueMove(-0.16));
                if (btnR) btnR.addEventListener('click', () => queueMove(0.16));

                this.runtime.queueMove = queueMove;
            };

            // Keyboard support for Cloud Gaming (A / D)
            this.keyHandler = (e) => {
                if (this.state.platform !== 'cloudgaming' || !this.runtime.queueMove) return;
                if (e.key === 'a' || e.key === 'A') this.runtime.queueMove(-0.16);
                if (e.key === 'd' || e.key === 'D') this.runtime.queueMove(0.16);
            };
            window.addEventListener('keydown', this.keyHandler);

            this.controlsEl.innerHTML = `
                <div>
                    <label class="block text-[11px] font-bold text-slate-600 mb-1.5">Preset Kondisi Jaringan (Bandingkan 3 App!)</label>
                    <div class="grid grid-cols-2 gap-1.5">
                        <button type="button" data-mp="fiber" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-xl py-1.5 px-2 text-[11px] font-bold text-slate-700">Fiber 5G (Ideal)</button>
                        <button type="button" data-mp="sat" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-xl py-1.5 px-2 text-[11px] font-bold text-slate-700">Ping Tinggi (180ms)</button>
                        <button type="button" data-mp="cafe" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-xl py-1.5 px-2 text-[11px] font-bold text-slate-700">Wi-Fi Padat</button>
                        <button type="button" data-mp="weak" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-xl py-1.5 px-2 text-[11px] font-bold text-slate-700">Sinyal Lemah</button>
                    </div>
                </div>

                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-600">Bandwidth</span>
                        <span id="p7BwVal" class="font-mono font-bold text-slate-900">${this.state.bandwidth} Mbps</span>
                    </div>
                    <input id="p7BwSlider" type="range" min="1" max="30" step="1" value="${this.state.bandwidth}" class="sim-slider">
                </div>

                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-600">Latency (Ping)</span>
                        <span id="p7LatVal" class="font-mono font-bold text-slate-900">${this.state.latency} ms</span>
                    </div>
                    <input id="p7LatSlider" type="range" min="15" max="350" step="5" value="${this.state.latency}" class="sim-slider">
                </div>

                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-600">Jitter</span>
                        <span id="p7JitVal" class="font-mono font-bold text-slate-900">${this.state.jitter} ms</span>
                    </div>
                    <input id="p7JitSlider" type="range" min="0" max="100" step="2" value="${this.state.jitter}" class="sim-slider">
                </div>
            `;

            const bwS = document.getElementById('p7BwSlider');
            const latS = document.getElementById('p7LatSlider');
            const jitS = document.getElementById('p7JitSlider');
            const syncVals = () => {
                bwS.value = this.state.bandwidth;
                latS.value = this.state.latency;
                jitS.value = this.state.jitter;
                document.getElementById('p7BwVal').textContent = `${this.state.bandwidth} Mbps`;
                document.getElementById('p7LatVal').textContent = `${this.state.latency} ms`;
                document.getElementById('p7JitVal').textContent = `${this.state.jitter} ms`;
            };

            bwS.addEventListener('input', (e) => { this.state.bandwidth = Number(e.target.value); syncVals(); });
            latS.addEventListener('input', (e) => { this.state.latency = Number(e.target.value); syncVals(); });
            jitS.addEventListener('input', (e) => { this.state.jitter = Number(e.target.value); syncVals(); });

            const mpPresets = {
                fiber: { bandwidth: 25, latency: 20, jitter: 3 },
                sat: { bandwidth: 15, latency: 210, jitter: 22 },
                cafe: { bandwidth: 7, latency: 115, jitter: 55 },
                weak: { bandwidth: 2, latency: 260, jitter: 75 }
            };
            this.controlsEl.querySelectorAll('[data-mp]').forEach(btn => {
                btn.addEventListener('click', () => {
                    Object.assign(this.state, mpPresets[btn.dataset.mp]);
                    syncVals();
                    AudioFX.playClick(640);
                });
            });

            renderStageForPlatform();
        }

        tick_multiplatform(dt, now) {
            const canvas = document.getElementById('p7MainCanvas');
            if (!canvas) return;
            const rt = this.runtime;
            rt.animTime += dt;

            const qStream = computeAppQoE('streaming', this.state.bandwidth, this.state.latency, this.state.jitter);
            const qCall = computeAppQoE('videocall', this.state.bandwidth, this.state.latency, this.state.jitter);
            const qGame = computeAppQoE('cloudgaming', this.state.bandwidth, this.state.latency, this.state.jitter);

            // Update QoE badges on all 3 tabs simultaneously!
            [['streaming', qStream], ['videocall', qCall], ['cloudgaming', qGame]].forEach(([id, score]) => {
                const el = document.getElementById(`p7TabQoe_${id}`);
                if (el) el.textContent = `${score}%`;
            });

            const { w, h, ctx } = fitCanvas(canvas);
            const mode = this.state.platform;

            if (mode === 'streaming') {
                const resIdx = this.state.bandwidth >= 18 ? 5 : this.state.bandwidth >= 8 ? 4 : this.state.bandwidth >= 4 ? 3 : this.state.bandwidth >= 2 ? 2 : 1;
                const res = RESOLUTIONS[resIdx];
                const isBuf = this.state.bandwidth < 1.5;
                rt.buffer = clamp(rt.buffer + (isBuf ? -15 : 10) * dt, isBuf ? 12 : 65, 96);

                drawSimulatedVideoFrame(ctx, w, h, rt.animTime, {
                    pixelScale: res.scale,
                    isBuffering: isBuf,
                    resLabel: res.label,
                    fps: isBuf ? 0 : 60,
                    subtitle: `Buffer meredam Latency ${this.state.latency} ms`
                });
                const bTxt = document.getElementById('p7StreamBufTxt');
                const bBar = document.getElementById('p7StreamBufBar');
                if (bTxt) bTxt.textContent = `${Math.round(rt.buffer)}%`;
                if (bBar) bBar.style.width = `${rt.buffer}%`;
            } else if (mode === 'videocall') {
                ctx.clearRect(0, 0, w, h);
                const y1 = h * 0.32;
                const y2 = h * 0.68;

                // Two-way lines
                ctx.strokeStyle = '#94A3B8';
                ctx.lineWidth = 2;
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                ctx.moveTo(6, y1); ctx.lineTo(w - 6, y1);
                ctx.moveTo(6, y2); ctx.lineTo(w - 6, y2);
                ctx.stroke();
                ctx.setLineDash([]);

                rt.callSpawn += dt;
                if (rt.callSpawn >= 0.25) {
                    rt.callSpawn = 0;
                    const spd = clamp(1.3 - (this.state.latency / 380) * 0.85, 0.35, 1.3);
                    rt.callPackets.push({ t: 0, dir: 1, y: y1, spd });
                    rt.callPackets.push({ t: 1, dir: -1, y: y2, spd });
                }
                const nextCP = [];
                for (const p of rt.callPackets) {
                    p.t += dt * p.spd * p.dir;
                    if (p.t < 0 || p.t > 1) continue;
                    nextCP.push(p);
                    const px = 8 + (w - 16) * p.t;
                    ctx.fillStyle = p.dir === 1 ? '#2563EB' : '#0D9488';
                    ctx.beginPath();
                    ctx.arc(px, p.y, 5, 0, Math.PI * 2);
                    ctx.fill();
                }
                rt.callPackets = nextCP;

                const syncBadge = document.getElementById('p7CallSyncBadge');
                const remAvatar = document.getElementById('p7RemoteAvatar');
                const remStatus = document.getElementById('p7RemoteStatus');
                if (syncBadge) {
                    syncBadge.textContent = this.state.latency > 160 ? 'Audio Tumpang Tindih (Delay!)' : this.state.jitter > 45 ? 'Suara & Video Tersendat' : 'Percakapan Real-Time Lancar';
                    syncBadge.className = `text-center text-[10px] font-mono font-bold mt-1 ${qCall >= 75 ? 'text-emerald-700' : qCall >= 45 ? 'text-amber-600' : 'text-rose-600'}`;
                }
                if (remAvatar) {
                    const blurPx = this.state.bandwidth < 3 ? 2.5 : this.state.jitter > 55 ? 1.5 : 0;
                    remAvatar.style.filter = blurPx ? `blur(${blurPx}px)` : 'none';
                }
                if (remStatus) remStatus.textContent = `Delay: ${this.state.latency} ms • Jitter ${this.state.jitter} ms`;
            } else {
                // Cloud Gaming Canvas
                ctx.fillStyle = '#090D16';
                ctx.fillRect(0, 0, w, h);

                // Moving starfield
                ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
                rt.stars.forEach(st => {
                    st.y += dt * st.s;
                    if (st.y > 1) { st.y = 0; st.x = Math.random(); }
                    ctx.fillRect(st.x * w, st.y * h, 2, 2 + st.s * 4);
                });

                // Grid perspective lines
                ctx.strokeStyle = 'rgba(168, 85, 247, 0.22)';
                ctx.lineWidth = 1;
                for (let i = 1; i < 6; i++) {
                    const gx = (w / 6) * i;
                    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
                }

                // Target ghost reticle (User's immediate button press)
                const ghostX = rt.targetShipX * w;
                const shipY = h * 0.72;
                ctx.save();
                ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
                ctx.setLineDash([4, 3]);
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(ghostX, shipY, 18, 0, Math.PI * 2);
                ctx.stroke();
                ctx.fillStyle = '#38BDF8';
                ctx.font = '600 9px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText('INPUT KAMU', ghostX, shipY - 24);
                ctx.restore();

                // Actual Ship (moves ONLY after latency delay!)
                const shipX = rt.actualShipX * w;
                ctx.save();
                ctx.fillStyle = '#A855F7';
                ctx.beginPath();
                ctx.moveTo(shipX, shipY - 18);
                ctx.lineTo(shipX + 16, shipY + 14);
                ctx.lineTo(shipX, shipY + 7);
                ctx.lineTo(shipX - 16, shipY + 14);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#F8FAFC';
                ctx.beginPath();
                ctx.arc(shipX, shipY - 2, 4.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#E9D5FF';
                ctx.font = '700 9px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText('RESPON SERVER', shipX, shipY + 28);
                ctx.restore();

                // Top HUD
                ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
                ctx.beginPath(); ctx.roundRect(10, 10, 175, 24, 6); ctx.fill();
                ctx.fillStyle = this.state.latency > 100 ? '#FB7185' : '#34D399';
                ctx.font = '700 10px "JetBrains Mono", monospace';
                ctx.textAlign = 'left';
                ctx.fillText(`INPUT LAG: ${this.state.latency} ms`, 18, 25);

                if (this.state.bandwidth < 5) {
                    ctx.fillStyle = 'rgba(245, 158, 11, 0.9)';
                    ctx.textAlign = 'right';
                    ctx.fillText('KOMPRESI BURAM (BW RENDAH)', w - 12, 25);
                }
            }

            const activeQoe = mode === 'streaming' ? qStream : mode === 'videocall' ? qCall : qGame;
            const analysis = this.chapter.analyze(this.state, { qoe: activeQoe });

            this.pushTelemetry(now, {
                qoe: activeQoe,
                liveBadge: activeQoe >= 75 ? { text: `NYAMAN (${activeQoe}%)`, tone: 'good' } : activeQoe >= 45 ? { text: `KURANG STABIL`, tone: 'warn' } : { text: `TERGANGGU`, tone: 'bad' },
                topStats: [`${this.state.bandwidth} Mbps`, `Ping ${this.state.latency}ms`],
                analysis,
                metricsUI: [
                    { label: 'QoE Streaming', value: `${qStream}%`, barPct: qStream, barColor: qStream >= 75 ? 'bg-emerald-500' : 'bg-amber-500' },
                    { label: 'QoE Video Call', value: `${qCall}%`, barPct: qCall, barColor: qCall >= 75 ? 'bg-teal-500' : 'bg-amber-500' },
                    { label: 'QoE Cloud Game', value: `${qGame}%`, barPct: qGame, barColor: qGame >= 75 ? 'bg-purple-500' : 'bg-rose-500' },
                    { label: 'Fokus Aktif', value: mode === 'streaming' ? 'Bandwidth' : mode === 'videocall' ? 'Ping+Jitter' : 'Ultra Ping', valueClass: 'text-teal-700' }
                ]
            });
        }

        /* ======================================================================
           BAB 08: SANDBOX LAB — SIMULATOR STREAMING & TELEMETRI PENUH
           ====================================================================== */
        build_sandbox() {
            this.runtime = {
                buffer: 62,
                activeResIndex: 4,
                isBuffering: false,
                abrTimer: 0,
                animTime: 0,
                glitch: 0,
                packets: [],
                spawnTimer: 0,
                historyBw: new Array(60).fill(12),
                historyBuf: new Array(60).fill(62),
                historyFps: new Array(60).fill(60),
                histTimer: 0,
                fluctPhase: 0
            };

            this.stageEl.innerHTML = `
                <div class="flex-1 flex flex-col p-2.5 gap-2 stage-grid-bg">
                    <!-- Upper Pipeline + Output -->
                    <div class="grid grid-cols-12 gap-2 flex-1 min-h-[190px]">
                        <!-- Network Pipeline Canvas -->
                        <div class="col-span-5 bg-white/85 rounded-xl p-2 border border-slate-200 flex flex-col justify-between">
                            <div class="flex items-center justify-between text-[10px] font-mono font-bold text-slate-600">
                                <span id="p8PipeTag">TCP • H.264</span>
                                <span id="p8BufMini" class="text-emerald-700">BUF 62%</span>
                            </div>
                            <div class="flex-1 relative min-h-[115px]">
                                <canvas id="p8PipeCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                            </div>
                            <div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div id="p8BufBar" class="h-full bg-emerald-500 transition-all duration-150" style="width:62%"></div>
                            </div>
                        </div>

                        <!-- Main Multimedia Output -->
                        <div class="col-span-7 bg-slate-900 rounded-xl p-2 flex flex-col shadow-md">
                            <div class="flex-1 relative rounded-lg overflow-hidden min-h-[145px]">
                                <canvas id="p8PlayerCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                            </div>
                        </div>
                    </div>

                    <!-- Lower Real-Time Telemetry Oscilloscope -->
                    <div class="h-[110px] bg-slate-900 rounded-xl p-2 flex flex-col border border-slate-700">
                        <div class="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-300 mb-1">
                            <span class="font-bold text-white">GRAFIK TELEMETRI REAL-TIME</span>
                            <div class="flex items-center gap-3">
                                <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-sky-400"></span>BW</span>
                                <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-emerald-400"></span>Buffer%</span>
                                <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-violet-400"></span>FPS</span>
                            </div>
                        </div>
                        <div class="flex-1 relative">
                            <canvas id="p8GraphCanvas" class="absolute inset-0 w-full h-full block"></canvas>
                        </div>
                    </div>
                </div>
            `;

            this.controlsEl.innerHTML = `
                <!-- 4 Real-World Presets -->
                <div class="grid grid-cols-2 gap-1.5">
                    <button type="button" data-sp="ideal" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-lg py-1 px-2 text-[10px] font-bold text-slate-700">Fiber Ideal</button>
                    <button type="button" data-sp="train" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-lg py-1 px-2 text-[10px] font-bold text-slate-700">Di Kereta (Fluktuatif)</button>
                    <button type="button" data-sp="cafe" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-lg py-1 px-2 text-[10px] font-bold text-slate-700">Wi-Fi Kafe Padat</button>
                    <button type="button" data-sp="3g" class="bg-white/85 hover:bg-slate-900 hover:text-white border border-slate-200 rounded-lg py-1 px-2 text-[10px] font-bold text-slate-700">Gaming di 3G</button>
                </div>

                <!-- Compact Selectors -->
                <div class="grid grid-cols-3 gap-1.5">
                    <select id="p8AppSel" class="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-800">
                        <option value="streaming">Streaming</option>
                        <option value="videocall">Video Call</option>
                        <option value="cloudgaming">Cloud Game</option>
                    </select>
                    <select id="p8ProtoSel" class="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-800">
                        <option value="tcp">TCP</option>
                        <option value="udp">UDP</option>
                    </select>
                    <select id="p8CodecSel" class="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-800">
                        <option value="h264">H.264</option>
                        <option value="av1">AV1 (-35%)</option>
                        <option value="raw">RAW (8x)</option>
                    </select>
                </div>

                <!-- Toggles Row -->
                <div class="grid grid-cols-3 gap-1.5 text-[10px] font-bold">
                    <button id="p8AbrBtn" type="button" class="seg-btn active border border-slate-200 rounded-lg py-1.5">ABR: ON</button>
                    <button id="p8FluctBtn" type="button" class="seg-btn bg-white/80 text-slate-700 border border-slate-200 rounded-lg py-1.5">Fluktuasi: OFF</button>
                    <button id="p8AudioBtn" type="button" class="seg-btn bg-white/80 text-slate-700 border border-slate-200 rounded-lg py-1.5">Audio: OFF</button>
                </div>

                <!-- 4 Compact Sliders -->
                <div class="space-y-1.5">
                    <div>
                        <div class="flex justify-between text-[11px] font-semibold">
                            <span class="text-slate-600">Bandwidth</span>
                            <span id="p8BwVal" class="font-mono font-bold">${this.state.bandwidth} Mbps</span>
                        </div>
                        <input id="p8BwS" type="range" min="1" max="30" step="0.5" value="${this.state.bandwidth}" class="sim-slider">
                    </div>
                    <div>
                        <div class="flex justify-between text-[11px] font-semibold">
                            <span class="text-slate-600">Latency</span>
                            <span id="p8LatVal" class="font-mono font-bold">${this.state.latency} ms</span>
                        </div>
                        <input id="p8LatS" type="range" min="10" max="400" step="5" value="${this.state.latency}" class="sim-slider">
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <div class="flex justify-between text-[10px] font-semibold">
                                <span class="text-slate-600">Jitter</span>
                                <span id="p8JitVal" class="font-mono font-bold">${this.state.jitter}ms</span>
                            </div>
                            <input id="p8JitS" type="range" min="0" max="120" step="2" value="${this.state.jitter}" class="sim-slider">
                        </div>
                        <div>
                            <div class="flex justify-between text-[10px] font-semibold">
                                <span class="text-slate-600">Loss</span>
                                <span id="p8LossVal" class="font-mono font-bold text-rose-600">${this.state.packetLoss}%</span>
                            </div>
                            <input id="p8LossS" type="range" min="0" max="20" step="1" value="${this.state.packetLoss}" class="sim-slider">
                        </div>
                    </div>
                </div>
            `;

            const appSel = document.getElementById('p8AppSel');
            const protoSel = document.getElementById('p8ProtoSel');
            const codecSel = document.getElementById('p8CodecSel');
            const abrBtn = document.getElementById('p8AbrBtn');
            const fluctBtn = document.getElementById('p8FluctBtn');
            const audioBtn = document.getElementById('p8AudioBtn');
            const bwS = document.getElementById('p8BwS');
            const latS = document.getElementById('p8LatS');
            const jitS = document.getElementById('p8JitS');
            const lossS = document.getElementById('p8LossS');

            const syncAll = () => {
                appSel.value = this.state.appMode;
                protoSel.value = this.state.protocol;
                codecSel.value = this.state.codec;
                bwS.value = this.state.bandwidth;
                latS.value = this.state.latency;
                jitS.value = this.state.jitter;
                lossS.value = this.state.packetLoss;

                document.getElementById('p8BwVal').textContent = `${this.state.bandwidth} Mbps`;
                document.getElementById('p8LatVal').textContent = `${this.state.latency} ms`;
                document.getElementById('p8JitVal').textContent = `${this.state.jitter}ms`;
                document.getElementById('p8LossVal').textContent = `${this.state.packetLoss}%`;

                abrBtn.textContent = `ABR: ${this.state.abrEnabled ? 'ON' : 'OFF'}`;
                abrBtn.classList.toggle('active', this.state.abrEnabled);
                abrBtn.classList.toggle('bg-white/80', !this.state.abrEnabled);
                abrBtn.classList.toggle('text-slate-700', !this.state.abrEnabled);

                fluctBtn.textContent = `Fluktuasi: ${this.state.fluctuate ? 'ON' : 'OFF'}`;
                fluctBtn.classList.toggle('active', this.state.fluctuate);
                fluctBtn.classList.toggle('bg-white/80', !this.state.fluctuate);
                fluctBtn.classList.toggle('text-slate-700', !this.state.fluctuate);
            };

            appSel.addEventListener('change', (e) => { this.state.appMode = e.target.value; AudioFX.playClick(620); });
            protoSel.addEventListener('change', (e) => { this.state.protocol = e.target.value; AudioFX.playClick(640); });
            codecSel.addEventListener('change', (e) => { this.state.codec = e.target.value; AudioFX.playClick(660); });
            bwS.addEventListener('input', (e) => { this.state.bandwidth = Number(e.target.value); syncAll(); });
            latS.addEventListener('input', (e) => { this.state.latency = Number(e.target.value); syncAll(); });
            jitS.addEventListener('input', (e) => { this.state.jitter = Number(e.target.value); syncAll(); });
            lossS.addEventListener('input', (e) => { this.state.packetLoss = Number(e.target.value); syncAll(); });

            abrBtn.addEventListener('click', () => { this.state.abrEnabled = !this.state.abrEnabled; syncAll(); AudioFX.playClick(680); });
            fluctBtn.addEventListener('click', () => { this.state.fluctuate = !this.state.fluctuate; syncAll(); AudioFX.playClick(680); });
            audioBtn.addEventListener('click', () => {
                AudioFX.streamMonitorActive = !AudioFX.streamMonitorActive;
                audioBtn.textContent = `Audio: ${AudioFX.streamMonitorActive ? 'ON' : 'OFF'}`;
                audioBtn.classList.toggle('active', AudioFX.streamMonitorActive);
                audioBtn.classList.toggle('bg-white/80', !AudioFX.streamMonitorActive);
                audioBtn.classList.toggle('text-slate-700', !AudioFX.streamMonitorActive);
                AudioFX.playClick(700);
            });

            const scenarioPresets = {
                ideal: { appMode: 'streaming', protocol: 'tcp', codec: 'av1', abrEnabled: true, bandwidth: 25, latency: 18, jitter: 3, packetLoss: 0, fluctuate: false },
                train: { appMode: 'streaming', protocol: 'tcp', codec: 'h264', abrEnabled: true, bandwidth: 6, latency: 110, jitter: 45, packetLoss: 4, fluctuate: true },
                cafe: { appMode: 'videocall', protocol: 'udp', codec: 'h264', abrEnabled: true, bandwidth: 5, latency: 145, jitter: 65, packetLoss: 7, fluctuate: true },
                '3g': { appMode: 'cloudgaming', protocol: 'udp', codec: 'h264', abrEnabled: false, bandwidth: 2, latency: 290, jitter: 85, packetLoss: 12, fluctuate: false }
            };
            this.controlsEl.querySelectorAll('[data-sp]').forEach(btn => {
                btn.addEventListener('click', () => {
                    Object.assign(this.state, scenarioPresets[btn.dataset.sp]);
                    this.runtime.activeResIndex = this.state.abrEnabled ? 3 : 4;
                    syncAll();
                    AudioFX.playPacketBurst();
                });
            });

            syncAll();
        }

        tick_sandbox(dt, now) {
            const pipeCanvas = document.getElementById('p8PipeCanvas');
            const playerCanvas = document.getElementById('p8PlayerCanvas');
            const graphCanvas = document.getElementById('p8GraphCanvas');
            if (!pipeCanvas || !playerCanvas || !graphCanvas) return;

            const rt = this.runtime;
            rt.fluctPhase += dt * 1.4;
            rt.glitch = Math.max(0, rt.glitch - dt * 2.5);

            // Effective bandwidth calculation
            const fluctMult = this.state.fluctuate ? (0.55 + 0.45 * Math.sin(rt.fluctPhase) + 0.15 * Math.cos(rt.fluctPhase * 2.7)) : 1.0;
            const rawBw = Math.max(0.4, this.state.bandwidth * fluctMult);
            const lossPenalty = this.state.protocol === 'tcp' ? (this.state.packetLoss / 100) * 2.1 : (this.state.packetLoss / 100) * 1.0;
            const effectiveBw = Math.max(0.25, rawBw * (1 - clamp(lossPenalty, 0, 0.85)));

            const codec = CODECS[this.state.codec];

            // ABR adjustment
            if (this.state.abrEnabled) {
                rt.abrTimer += dt;
                if (rt.abrTimer >= 1.2) {
                    rt.abrTimer = 0;
                    const currBitrate = RESOLUTIONS[rt.activeResIndex].bitrate * codec.factor;
                    if ((rt.buffer < 28 || effectiveBw < currBitrate * 0.9) && rt.activeResIndex > 0) {
                        rt.activeResIndex--;
                    } else if (rt.buffer > 70 && rt.activeResIndex < RESOLUTIONS.length - 1) {
                        const nextBitrate = RESOLUTIONS[rt.activeResIndex + 1].bitrate * codec.factor;
                        if (effectiveBw >= nextBitrate * 1.18) rt.activeResIndex++;
                    }
                }
            } else {
                rt.activeResIndex = 4; // Lock 1080p when ABR OFF
            }

            const res = RESOLUTIONS[rt.activeResIndex];
            const activeBitrate = res.bitrate * codec.factor;

            // Buffer logic (TCP pauses on empty; UDP never buffers but glitches/drops FPS)
            if (this.state.protocol === 'tcp') {
                const drain = 20;
                if (rt.isBuffering) {
                    rt.buffer = clamp(rt.buffer + (effectiveBw / activeBitrate) * drain * 0.9 * dt, 0, 100);
                    if (rt.buffer >= 16) rt.isBuffering = false;
                } else {
                    rt.buffer = clamp(rt.buffer + ((effectiveBw / activeBitrate) - 1) * drain * dt, 0, 100);
                    if (rt.buffer <= 0.5) { rt.buffer = 0; rt.isBuffering = true; }
                }
            } else {
                rt.isBuffering = false;
                rt.buffer = clamp(25 + (effectiveBw / activeBitrate) * 35, 10, 75);
                if (this.state.packetLoss > 0 && Math.random() < (this.state.packetLoss / 100) * 0.35) {
                    rt.glitch = 1.0;
                }
            }

            const fps = rt.isBuffering ? 0 : Math.round(clamp(60 * Math.min(1, effectiveBw / activeBitrate) - this.state.jitter * 0.12 - (this.state.protocol === 'udp' ? this.state.packetLoss * 1.1 : 0), 10, 60));

            // 1. Pipeline Canvas
            const pC = fitCanvas(pipeCanvas);
            pC.ctx.clearRect(0, 0, pC.w, pC.h);
            const cy = pC.h / 2;
            const pipeH = clamp(20 + (effectiveBw / 30) * (pC.h * 0.52), 20, pC.h * 0.65);

            pC.ctx.fillStyle = rt.isBuffering ? 'rgba(254, 226, 226, 0.9)' : 'rgba(224, 242, 254, 0.85)';
            pC.ctx.strokeStyle = rt.isBuffering ? '#EF4444' : '#0284C7';
            pC.ctx.lineWidth = 2;
            pC.ctx.beginPath();
            pC.ctx.roundRect(6, cy - pipeH / 2, pC.w - 12, pipeH, 10);
            pC.ctx.fill();
            pC.ctx.stroke();

            rt.spawnTimer += dt;
            if (rt.spawnTimer >= 0.14) {
                rt.spawnTimer = 0;
                rt.packets.push({
                    x: 12,
                    y: cy + (Math.random() - 0.5) * (pipeH - 12),
                    drop: Math.random() * 100 < this.state.packetLoss,
                    spd: clamp(180 - this.state.latency * 0.32, 45, 180)
                });
            }
            const nextP = [];
            for (const p of rt.packets) {
                p.x += p.spd * dt;
                if (p.drop && p.x > pC.w * 0.55) continue;
                if (p.x > pC.w - 10) continue;
                nextP.push(p);
                const clampedY = clamp(p.y, cy - pipeH / 2 + 7, cy + pipeH / 2 - 7);
                pC.ctx.fillStyle = p.drop ? '#EF4444' : this.state.protocol === 'tcp' ? '#0284C7' : '#E11D48';
                pC.ctx.beginPath();
                pC.ctx.arc(p.x, clampedY, 4.5, 0, Math.PI * 2);
                pC.ctx.fill();
            }
            rt.packets = nextP;

            // 2. Output Screen
            if (!rt.isBuffering) rt.animTime += dt * (fps / 60);
            const outC = fitCanvas(playerCanvas);
            const modeLabel = this.state.appMode === 'streaming' ? 'Streaming' : this.state.appMode === 'videocall' ? 'Video Call' : 'Cloud Game';
            drawSimulatedVideoFrame(outC.ctx, outC.w, outC.h, rt.animTime, {
                pixelScale: res.scale,
                isBuffering: rt.isBuffering,
                glitchLevel: rt.glitch,
                resLabel: `${res.label} ${this.state.codec.toUpperCase()}`,
                fps,
                subtitle: `${modeLabel} • ${this.state.protocol.toUpperCase()} • Ping ${this.state.latency} ms`
            });

            // 3. Telemetry Graph
            rt.histTimer += dt;
            if (rt.histTimer >= 0.15) {
                rt.histTimer = 0;
                rt.historyBw.push(effectiveBw); rt.historyBw.shift();
                rt.historyBuf.push(rt.buffer); rt.historyBuf.shift();
                rt.historyFps.push(fps); rt.historyFps.shift();
            }

            const gC = fitCanvas(graphCanvas);
            gC.ctx.clearRect(0, 0, gC.w, gC.h);
            // Subtle grid lines
            gC.ctx.strokeStyle = 'rgba(148,163,184,0.16)';
            gC.ctx.lineWidth = 1;
            [0.25, 0.5, 0.75].forEach(r => {
                gC.ctx.beginPath(); gC.ctx.moveTo(0, gC.h * r); gC.ctx.lineTo(gC.w, gC.h * r); gC.ctx.stroke();
            });

            const drawCurve = (arr, maxVal, color) => {
                gC.ctx.strokeStyle = color;
                gC.ctx.lineWidth = 2;
                gC.ctx.beginPath();
                arr.forEach((v, i) => {
                    const x = (i / (arr.length - 1)) * gC.w;
                    const y = gC.h - clamp(v / maxVal, 0.03, 0.97) * gC.h;
                    if (i === 0) gC.ctx.moveTo(x, y);
                    else gC.ctx.lineTo(x, y);
                });
                gC.ctx.stroke();
            };
            drawCurve(rt.historyBw, 30, '#38BDF8');
            drawCurve(rt.historyBuf, 100, '#34D399');
            drawCurve(rt.historyFps, 60, '#A78BFA');

            // Audio monitor pulse
            if (AudioFX.streamMonitorActive && now - this.lastAudioBeat > 320) {
                this.lastAudioBeat = now;
                AudioFX.playStreamBeat({
                    isBuffering: rt.isBuffering,
                    jitter: this.state.jitter,
                    packetLoss: this.state.packetLoss
                });
            }

            // Mini stage labels
            document.getElementById('p8PipeTag').textContent = `${this.state.protocol.toUpperCase()} • ${this.state.codec.toUpperCase()}`;
            document.getElementById('p8BufMini').textContent = `BUF ${Math.round(rt.buffer)}%`;
            const bBar = document.getElementById('p8BufBar');
            bBar.style.width = `${rt.buffer}%`;
            bBar.className = `h-full transition-all duration-150 ${rt.buffer < 20 ? 'bg-rose-500' : rt.buffer < 45 ? 'bg-amber-500' : 'bg-emerald-500'}`;

            const qoe = computeAppQoE(this.state.appMode, effectiveBw, this.state.latency, this.state.jitter, this.state.packetLoss, rt.isBuffering);
            const m = {
                isBuffering: rt.isBuffering,
                activeBitrate,
                effectiveBw,
                activeRes: res.label,
                fps,
                buffer: rt.buffer,
                qoe
            };
            const analysis = this.chapter.analyze(this.state, m);

            this.pushTelemetry(now, {
                qoe,
                liveBadge: rt.isBuffering ? { text: 'BUFFERING', tone: 'bad' } : { text: `${res.label} • ${fps} FPS`, tone: qoe >= 75 ? 'good' : qoe >= 45 ? 'warn' : 'bad' },
                topStats: [`Eff ${effectiveBw.toFixed(1)} Mbps`, `Bitrate ${activeBitrate.toFixed(1)}M`],
                analysis,
                metricsUI: [
                    { label: 'Resolusi & FPS', value: `${res.label} / ${fps}`, barPct: (fps / 60) * 100, barColor: 'bg-violet-500' },
                    { label: 'Buffer Health', value: `${Math.round(rt.buffer)}%`, barPct: rt.buffer, barColor: rt.buffer < 20 ? 'bg-rose-500' : 'bg-emerald-500' },
                    { label: 'BW Efektif', value: `${effectiveBw.toFixed(1)} Mbps`, badge: `Need ${activeBitrate.toFixed(1)}M` },
                    { label: 'Skor QoE', value: `${qoe}%`, valueClass: qoe >= 75 ? 'text-emerald-700' : qoe >= 45 ? 'text-amber-600' : 'text-rose-600' }
                ]
            });
        }
    }

    window.NetMedia.SimulationEngine = SimulationEngine;
})();

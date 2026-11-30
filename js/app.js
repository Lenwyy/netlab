/* ==========================================================================
   NetMedia Lab - Main Application Controller
   Mengelola navigasi 8 bab, efek partikel transisi, modal daftar bab,
   shortcut keyboard, dan sinkronisasi UI telemetri live.
   ========================================================================== */

(function () {
    const Chapters = window.NetMedia.Chapters;
    const AudioFX = window.NetMedia.Audio;
    const SimulationEngine = window.NetMedia.SimulationEngine;

    /* ----------------------------------------------------------------------
       1. Geometric Particle Transition Burst (Non-Blocking)
       ---------------------------------------------------------------------- */
    class ParticleTransition {
        constructor(canvasId) {
            this.canvas = document.getElementById(canvasId);
            this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
            this.particles = [];
            this.rafId = null;
            if (this.canvas) {
                this.resize();
                window.addEventListener('resize', () => this.resize());
            }
        }

        resize() {
            if (!this.canvas) return;
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }

        burst(accent = '#0284C7') {
            if (!this.canvas || !this.ctx) return;
            if (this.rafId) cancelAnimationFrame(this.rafId);

            const cx = this.canvas.width / 2;
            const cy = this.canvas.height * 0.44;
            const palette = [accent, '#38BDF8', '#10B981', '#F59E0B', '#64748B'];

            this.particles = Array.from({ length: 42 }, () => {
                const angle = Math.random() * Math.PI * 2;
                const speed = 3 + Math.random() * 7;
                return {
                    x: cx + (Math.random() - 0.5) * 180,
                    y: cy + (Math.random() - 0.5) * 110,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    size: 4 + Math.random() * 5,
                    color: palette[Math.floor(Math.random() * palette.length)],
                    alpha: 0.9,
                    shape: Math.random() > 0.5 ? 'rect' : 'circle'
                };
            });

            const loop = () => {
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                let alive = 0;

                for (const p of this.particles) {
                    p.x += p.vx;
                    p.y += p.vy;
                    p.vx *= 0.96;
                    p.vy *= 0.96;
                    p.alpha -= 0.032;
                    if (p.alpha <= 0) continue;
                    alive++;

                    this.ctx.save();
                    this.ctx.globalAlpha = p.alpha;
                    this.ctx.fillStyle = p.color;
                    this.ctx.beginPath();
                    if (p.shape === 'circle') {
                        this.ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
                    } else {
                        this.ctx.roundRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size, 2);
                    }
                    this.ctx.fill();
                    this.ctx.restore();
                }

                if (alive > 0) {
                    this.rafId = requestAnimationFrame(loop);
                } else {
                    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                    this.rafId = null;
                }
            };
            this.rafId = requestAnimationFrame(loop);
        }
    }

    /* ----------------------------------------------------------------------
       2. App Initialization & DOM Bindings
       ---------------------------------------------------------------------- */
    document.addEventListener('DOMContentLoaded', () => {
        const appBody = document.getElementById('appBody');
        const bgGlowRing = document.getElementById('bgGlowRing');
        const brandBadge = document.getElementById('brandBadge');

        const chapterBadge = document.getElementById('chapterBadge');
        const chapterTitle = document.getElementById('chapterTitle');
        const chapterSubtitle = document.getElementById('chapterSubtitle');
        const chapterTagText = document.getElementById('chapterTagText');
        const chapterTagDot = document.getElementById('chapterTagDot');
        const stageModeLabel = document.getElementById('stageModeLabel');
        const stageLiveBadge = document.getElementById('stageLiveBadge');
        const stageTopStats = document.getElementById('stageTopStats');
        const qoeBadge = document.getElementById('qoeBadge');

        const conceptText = document.getElementById('conceptText');
        const impactText = document.getElementById('impactText');
        const liveAnalysisText = document.getElementById('liveAnalysisText');
        const liveAnalysisCard = document.getElementById('liveAnalysisCard');

        const progressBar = document.getElementById('progressBar');
        const progressBarContainer = document.getElementById('progressBarContainer');
        const currentSlideIndex = document.getElementById('currentSlideIndex');
        const totalSlideCount = document.getElementById('totalSlideCount');
        const chapterDots = document.getElementById('chapterDots');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const nextBtnLabel = document.getElementById('nextBtnLabel');

        const soundToggleBtn = document.getElementById('soundToggleBtn');
        const resetChapterBtn = document.getElementById('resetChapterBtn');
        const gridToggleBtn = document.getElementById('gridToggleBtn');
        const closeGridBtn = document.getElementById('closeGridBtn');
        const chapterGridModal = document.getElementById('chapterGridModal');
        const gridContainer = document.getElementById('gridContainer');

        const particles = new ParticleTransition('particleCanvas');
        const engine = new SimulationEngine({
            stageEl: document.getElementById('stageContainer'),
            controlsEl: document.getElementById('controlsContainer'),
            metricsEl: document.getElementById('metricsContainer')
        });

        let currentIndex = 0;
        let lastGlowClass = 'bg-sky-400';

        totalSlideCount.textContent = String(Chapters.length).padStart(2, '0');

        // Build Footer Quick Dots
        function renderDots() {
            chapterDots.innerHTML = Chapters.map((ch, idx) => `
                <button type="button" data-dot="${idx}" title="${ch.code}: ${ch.title}"
                    class="h-2.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-7 bg-slate-900' : 'w-2.5 bg-slate-400/50 hover:bg-slate-600'}">
                </button>
            `).join('');

            chapterDots.querySelectorAll('[data-dot]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const target = Number(btn.dataset.dot);
                    if (target !== currentIndex) {
                        goToChapter(target, true);
                    }
                });
            });
        }

        // Update Live Telemetry UI from SimulationEngine
        function handleTelemetry(payload) {
            if (payload.metricsUI) {
                engine.renderMetrics(payload.metricsUI);
            }

            // Live status pill
            if (payload.liveBadge) {
                const toneMap = {
                    good: { wrap: 'bg-emerald-100 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500' },
                    info: { wrap: 'bg-sky-100 text-sky-800 border-sky-200', dot: 'bg-sky-500' },
                    warn: { wrap: 'bg-amber-100 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
                    bad: { wrap: 'bg-rose-100 text-rose-800 border-rose-200', dot: 'bg-rose-500 animate-ping' }
                };
                const style = toneMap[payload.liveBadge.tone] || toneMap.info;
                stageLiveBadge.className = `inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-[10px] sm:text-xs font-mono font-bold ${style.wrap}`;
                stageLiveBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full ${style.dot}"></span><span>${payload.liveBadge.text}</span>`;
            }

            // Top quick stat pills
            if (payload.topStats) {
                stageTopStats.innerHTML = payload.topStats.map(s =>
                    `<span class="px-2 py-0.5 rounded-md bg-white/80 border border-slate-200/80 text-slate-700">${s}</span>`
                ).join('');
            }

            // QoE Score badge
            if (typeof payload.qoe === 'number') {
                const q = payload.qoe;
                const cls = q >= 75
                    ? 'bg-emerald-100 text-emerald-800'
                    : q >= 45
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800';
                qoeBadge.className = `text-[11px] font-mono font-bold px-2 py-0.5 rounded-md ${cls}`;
                qoeBadge.textContent = `QoE: ${q}%`;
            }

            // Live Analysis card
            if (payload.analysis) {
                liveAnalysisText.textContent = payload.analysis.text;
                liveAnalysisCard.classList.remove('border-l-emerald-500', 'border-l-amber-500', 'border-l-rose-500');
                const bCls = payload.analysis.level === 'bad'
                    ? 'border-l-rose-500'
                    : payload.analysis.level === 'warn'
                        ? 'border-l-amber-500'
                        : 'border-l-emerald-500';
                liveAnalysisCard.classList.add(bCls);
            }
        }

        // Navigate & Mount Chapter
        function goToChapter(index, withTransition = true) {
            currentIndex = Math.max(0, Math.min(index, Chapters.length - 1));
            const ch = Chapters[currentIndex];

            if (withTransition) {
                particles.burst(ch.accent);
                AudioFX.playTransition();
            }

            // Visual Theme
            appBody.style.backgroundColor = ch.bgColor;
            document.documentElement.style.setProperty('--accent-color', ch.accent);
            brandBadge.style.backgroundColor = ch.accent;
            chapterTagDot.style.backgroundColor = ch.accent;

            if (lastGlowClass) bgGlowRing.classList.remove(lastGlowClass);
            bgGlowRing.classList.add(ch.glowColor);
            lastGlowClass = ch.glowColor;

            // Header & Info Cards
            chapterBadge.textContent = ch.code;
            chapterBadge.style.backgroundColor = ch.accent;
            chapterTitle.textContent = ch.title;
            chapterSubtitle.textContent = ch.subtitle;
            chapterTagText.textContent = ch.tag;
            stageModeLabel.textContent = ch.stageModeLabel;

            conceptText.textContent = ch.concept;
            impactText.textContent = ch.impact;

            // Progress & Dock
            currentSlideIndex.textContent = String(currentIndex + 1).padStart(2, '0');
            progressBar.style.width = `${((currentIndex + 1) / Chapters.length) * 100}%`;
            prevBtn.disabled = currentIndex === 0;
            nextBtnLabel.textContent = currentIndex === Chapters.length - 1 ? 'Ke Bab 01' : 'Selanjutnya';
            renderDots();

            // Mount interactive simulation
            engine.mountChapter(ch, handleTelemetry);
        }

        // Chapter Selector Grid Modal
        function populateModal() {
            gridContainer.innerHTML = Chapters.map((ch, idx) => {
                const isCurr = idx === currentIndex;
                return `
                    <button type="button" data-modal-ch="${idx}" class="text-left p-3.5 rounded-2xl border transition-all hover:scale-[1.02] flex flex-col justify-between gap-2 ${
                        isCurr
                            ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                            : 'border-slate-200 bg-slate-50 hover:bg-white text-slate-800 hover:shadow-sm'
                    }">
                        <div class="flex items-center justify-between w-full">
                            <span class="font-mono font-bold text-xs px-2 py-0.5 rounded-md" style="background:${isCurr ? 'rgba(255,255,255,0.16)' : ch.bgColor}; color:${isCurr ? '#fff' : ch.accent}">
                                ${ch.code}
                            </span>
                            <span class="w-2.5 h-2.5 rounded-full" style="background:${ch.accent}"></span>
                        </div>
                        <div>
                            <div class="font-bold text-xs sm:text-sm leading-snug mb-1">${ch.title}</div>
                            <div class="text-[10px] ${isCurr ? 'text-slate-300' : 'text-slate-500'} leading-snug">${ch.tag}</div>
                        </div>
                    </button>
                `;
            }).join('');

            gridContainer.querySelectorAll('[data-modal-ch]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const idx = Number(btn.dataset.modalCh);
                    closeModal();
                    if (idx !== currentIndex) goToChapter(idx, true);
                });
            });
        }

        function openModal() {
            AudioFX.playClick(620);
            populateModal();
            chapterGridModal.classList.add('modal-open');
        }

        function closeModal() {
            chapterGridModal.classList.remove('modal-open');
        }

        // Event Listeners
        prevBtn.addEventListener('click', () => {
            if (currentIndex > 0) goToChapter(currentIndex - 1, true);
        });

        nextBtn.addEventListener('click', () => {
            const nextIdx = currentIndex < Chapters.length - 1 ? currentIndex + 1 : 0;
            goToChapter(nextIdx, true);
        });

        progressBarContainer.addEventListener('click', (e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = (e.clientX - rect.left) / rect.width;
            const target = Math.min(Math.floor(ratio * Chapters.length), Chapters.length - 1);
            if (target !== currentIndex) goToChapter(target, true);
        });

        soundToggleBtn.addEventListener('click', () => {
            AudioFX.enabled = !AudioFX.enabled;
            if (AudioFX.enabled) AudioFX.playClick(720);
            soundToggleBtn.innerHTML = AudioFX.enabled
                ? `<i data-lucide="volume-2" class="w-4 h-4 text-emerald-600"></i><span class="hidden sm:inline">Suara: ON</span>`
                : `<i data-lucide="volume-x" class="w-4 h-4 text-slate-400"></i><span class="hidden sm:inline">Suara: OFF</span>`;
            if (window.lucide) window.lucide.createIcons();
        });

        resetChapterBtn.addEventListener('click', () => {
            engine.resetCurrent();
        });

        gridToggleBtn.addEventListener('click', openModal);
        closeGridBtn.addEventListener('click', closeModal);
        chapterGridModal.addEventListener('click', (e) => {
            if (e.target === chapterGridModal) closeModal();
        });

        window.addEventListener('keydown', (e) => {
            // Jangan ganggu slider / select / input
            const tag = document.activeElement ? document.activeElement.tagName : '';
            if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

            if (e.key === 'Escape') {
                closeModal();
                return;
            }
            if (chapterGridModal.classList.contains('modal-open')) return;

            if (e.key === 'ArrowRight') {
                e.preventDefault();
                const nextIdx = currentIndex < Chapters.length - 1 ? currentIndex + 1 : 0;
                goToChapter(nextIdx, true);
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                if (currentIndex > 0) goToChapter(currentIndex - 1, true);
            }
        });

        // Boot App on Chapter 01
        if (window.lucide) window.lucide.createIcons();
        goToChapter(0, false);
    });
})();

/* ==========================================================================
   NetMedia Lab - Web Audio API Synthesizer
   Menghasilkan efek suara UI, transisi bab, dan simulasi gangguan audio stream
   secara mandiri (tanpa file audio eksternal).
   ========================================================================== */

window.NetMedia = window.NetMedia || {};

(function () {
    class SoundEngine {
        constructor() {
            this.ctx = null;
            this.enabled = true;
            this.streamMonitorActive = false;
            this.noteIndex = 0;
            this.scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 440.00, 392.00];
        }

        ensureContext() {
            if (!this.enabled) return null;
            try {
                if (!this.ctx) {
                    const AudioCtx = window.AudioContext || window.webkitAudioContext;
                    if (!AudioCtx) return null;
                    this.ctx = new AudioCtx();
                }
                if (this.ctx.state === 'suspended') {
                    this.ctx.resume().catch(() => {});
                }
                return this.ctx;
            } catch (e) {
                return null;
            }
        }

        playClick(freq = 640) {
            const ctx = this.ensureContext();
            if (!ctx || ctx.state !== 'running') return;
            try {
                const now = ctx.currentTime;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now);
                osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.045);

                gain.gain.setValueAtTime(0.06, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.055);
            } catch (e) { /* ignore autoplay block */ }
        }

        playTransition() {
            const ctx = this.ensureContext();
            if (!ctx || ctx.state !== 'running') return;
            try {
                const now = ctx.currentTime;

                // Soft filtered air whoosh
                const bufferSize = Math.floor(ctx.sampleRate * 0.14);
                const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
                const output = buffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) {
                    output[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
                }

                const noise = ctx.createBufferSource();
                noise.buffer = buffer;

                const filter = ctx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.frequency.setValueAtTime(750, now);
                filter.frequency.exponentialRampToValueAtTime(2400, now + 0.14);

                const noiseGain = ctx.createGain();
                noiseGain.gain.setValueAtTime(0.1, now);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

                noise.connect(filter);
                filter.connect(noiseGain);
                noiseGain.connect(ctx.destination);
                noise.start(now);

                // Warm two-note chime
                const osc = ctx.createOscillator();
                const oscGain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(493.88, now);
                osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.18);

                oscGain.gain.setValueAtTime(0.075, now);
                oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

                osc.connect(oscGain);
                oscGain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.24);
            } catch (e) { /* ignore */ }
        }

        playPacketBurst() {
            const ctx = this.ensureContext();
            if (!ctx || ctx.state !== 'running') return;
            try {
                const now = ctx.currentTime;
                [523.25, 659.25, 783.99].forEach((f, idx) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(f, now + idx * 0.04);
                    gain.gain.setValueAtTime(0.045, now + idx * 0.04);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.09);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now + idx * 0.04);
                    osc.stop(now + idx * 0.04 + 0.1);
                });
            } catch (e) { /* ignore */ }
        }

        playDropGlitch() {
            const ctx = this.ensureContext();
            if (!ctx || ctx.state !== 'running') return;
            try {
                const now = ctx.currentTime;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(140, now);
                osc.frequency.linearRampToValueAtTime(75, now + 0.08);

                gain.gain.setValueAtTime(0.045, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.095);
            } catch (e) { /* ignore */ }
        }

        /**
         * Memainkan nada pendek ritmis untuk mendemonstrasikan dampak
         * Buffering, Jitter, Kompresi, atau Packet Loss pada audio stream.
         */
        playStreamBeat({ isBuffering = false, jitter = 0, packetLoss = 0, compressionLevel = 0 } = {}) {
            if (!this.enabled || !this.streamMonitorActive) return;
            const ctx = this.ensureContext();
            if (!ctx || ctx.state !== 'running') return;

            if (isBuffering) {
                // Audio berhenti saat buffering
                return;
            }

            // Packet loss dapat memutus nada atau menimbulkan glitch singkat
            if (packetLoss > 0 && Math.random() * 100 < packetLoss * 1.4) {
                this.playDropGlitch();
                return;
            }

            try {
                const now = ctx.currentTime;
                const baseFreq = this.scale[this.noteIndex % this.scale.length];
                this.noteIndex++;

                // Jitter memengaruhi timing & sedikit detune
                const jitterDelay = jitter > 15 ? (Math.random() * Math.min(jitter, 150)) / 1000 : 0;
                const detune = jitter > 40 ? (Math.random() - 0.5) * 35 : 0;

                const osc = ctx.createOscillator();
                const filter = ctx.createBiquadFilter();
                const gain = ctx.createGain();

                // Kompresi ekstrem menurunkan kejernihan audio (low-pass lebih ketat)
                osc.type = compressionLevel >= 2 ? 'square' : 'triangle';
                osc.frequency.setValueAtTime(baseFreq, now + jitterDelay);
                osc.detune.setValueAtTime(detune, now + jitterDelay);

                filter.type = 'lowpass';
                const cutoff = compressionLevel === 3 ? 650 : compressionLevel === 2 ? 1400 : 4200;
                filter.frequency.setValueAtTime(cutoff, now + jitterDelay);

                gain.gain.setValueAtTime(0.001, now + jitterDelay);
                gain.gain.linearRampToValueAtTime(0.055, now + jitterDelay + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, now + jitterDelay + 0.19);

                osc.connect(filter);
                filter.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now + jitterDelay);
                osc.stop(now + jitterDelay + 0.21);
            } catch (e) { /* ignore */ }
        }
    }

    window.NetMedia.Audio = new SoundEngine();
})();

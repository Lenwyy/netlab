/* ==========================================================================
   NetMedia Lab - 2D Vector SVG Assets
   Ilustrasi vector 2D bergaya modern-flat untuk perangkat jaringan & multimedia.
   ========================================================================== */

window.NetMedia = window.NetMedia || {};

window.NetMedia.Vectors = {
    serverTower(accent = '#0284c7', badgeText = 'CDN') {
        return `
            <svg viewBox="0 0 110 120" class="w-full h-full drop-shadow-sm" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="18" y="14" width="74" height="92" rx="12" fill="#1E293B"/>
                <rect x="24" y="22" width="62" height="20" rx="5" fill="#334155"/>
                <rect x="24" y="48" width="62" height="20" rx="5" fill="#334155"/>
                <rect x="24" y="74" width="62" height="20" rx="5" fill="#334155"/>
                <!-- Blinking LEDs -->
                <circle cx="34" cy="32" r="3.5" fill="#34D399" class="animate-pulse"/>
                <circle cx="45" cy="32" r="3.5" fill="${accent}"/>
                <rect x="56" y="30" width="22" height="4" rx="2" fill="#64748B"/>
                <circle cx="34" cy="58" r="3.5" fill="#38BDF8" class="animate-pulse"/>
                <circle cx="45" cy="58" r="3.5" fill="#FBBF24"/>
                <rect x="56" y="56" width="22" height="4" rx="2" fill="#64748B"/>
                <circle cx="34" cy="84" r="3.5" fill="#34D399"/>
                <rect x="44" y="82" width="34" height="4" rx="2" fill="#64748B"/>
                <!-- Top Badge -->
                <rect x="33" y="4" width="44" height="16" rx="8" fill="${accent}"/>
                <text x="55" y="15" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">${badgeText}</text>
            </svg>
        `;
    },

    routerBox(accent = '#0ea5e9', label = 'ROUTER') {
        return `
            <svg viewBox="0 0 120 90" class="w-full h-full drop-shadow-sm" fill="none" xmlns="http://www.w3.org/2000/svg">
                <!-- Antennas -->
                <line x1="34" y1="42" x2="26" y2="14" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
                <circle cx="26" cy="14" r="4" fill="${accent}"/>
                <line x1="86" y1="42" x2="94" y2="14" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
                <circle cx="94" cy="14" r="4" fill="${accent}"/>
                <!-- Signal Arcs -->
                <path d="M48 24 C54 18, 66 18, 72 24" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" opacity="0.85"/>
                <path d="M53 31 C57 27, 63 27, 67 31" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" opacity="0.95"/>
                <!-- Body -->
                <rect x="16" y="40" width="88" height="32" rx="9" fill="#0F172A"/>
                <rect x="22" y="46" width="76" height="20" rx="5" fill="#1E293B"/>
                <!-- Indicator lights -->
                <circle cx="34" cy="56" r="3.5" fill="#34D399" class="animate-pulse"/>
                <circle cx="46" cy="56" r="3.5" fill="#38BDF8"/>
                <circle cx="58" cy="56" r="3.5" fill="#FBBF24"/>
                <rect x="70" y="53" width="20" height="6" rx="3" fill="${accent}" opacity="0.85"/>
                <!-- Label -->
                <text x="60" y="84" text-anchor="middle" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">${label}</text>
            </svg>
        `;
    },

    mediaIcon(type) {
        if (type === 'text') {
            return `
                <svg viewBox="0 0 96 96" class="w-full h-full" fill="none">
                    <rect x="16" y="10" width="64" height="76" rx="12" fill="#FFFFFF" stroke="#0284C7" stroke-width="3"/>
                    <rect x="28" y="26" width="40" height="6" rx="3" fill="#0284C7"/>
                    <rect x="28" y="40" width="34" height="5" rx="2.5" fill="#94A3B8"/>
                    <rect x="28" y="52" width="40" height="5" rx="2.5" fill="#94A3B8"/>
                    <rect x="28" y="64" width="26" height="5" rx="2.5" fill="#CBD5E1"/>
                </svg>
            `;
        }
        if (type === 'image') {
            return `
                <svg viewBox="0 0 96 96" class="w-full h-full" fill="none">
                    <rect x="10" y="16" width="76" height="64" rx="12" fill="#E0F2FE" stroke="#8B5CF6" stroke-width="3"/>
                    <circle cx="31" cy="36" r="8" fill="#FBBF24"/>
                    <path d="M14 68 L36 46 L54 62 L66 50 L82 68 V74 C82 76 80 78 78 78 H18 C16 78 14 76 14 74 Z" fill="#8B5CF6" opacity="0.85"/>
                </svg>
            `;
        }
        if (type === 'audio') {
            return `
                <svg viewBox="0 0 96 96" class="w-full h-full" fill="none">
                    <rect x="12" y="16" width="72" height="64" rx="14" fill="#ECFDF5" stroke="#10B981" stroke-width="3"/>
                    <rect x="24" y="42" width="6" height="14" rx="3" fill="#10B981"/>
                    <rect x="34" y="30" width="6" height="38" rx="3" fill="#059669"/>
                    <rect x="45" y="24" width="6" height="50" rx="3" fill="#10B981"/>
                    <rect x="56" y="34" width="6" height="30" rx="3" fill="#34D399"/>
                    <rect x="66" y="40" width="6" height="18" rx="3" fill="#10B981"/>
                </svg>
            `;
        }
        // video
        return `
            <svg viewBox="0 0 96 96" class="w-full h-full" fill="none">
                <rect x="10" y="18" width="76" height="60" rx="12" fill="#0F172A" stroke="#F59E0B" stroke-width="3"/>
                <circle cx="48" cy="48" r="16" fill="#F59E0B"/>
                <polygon points="44,40 58,48 44,56" fill="#0F172A"/>
                <rect x="18" y="24" width="8" height="5" rx="2" fill="#334155"/>
                <rect x="30" y="24" width="8" height="5" rx="2" fill="#334155"/>
                <rect x="58" y="24" width="8" height="5" rx="2" fill="#334155"/>
                <rect x="70" y="24" width="8" height="5" rx="2" fill="#334155"/>
            </svg>
        `;
    },

    avatarPerson(bg = '#DBEAFE', shirt = '#2563EB', hair = '#1E293B', label = 'Kamu') {
        return `
            <svg viewBox="0 0 120 110" class="w-full h-full" fill="none">
                <rect width="120" height="110" rx="14" fill="${bg}"/>
                <!-- Shoulders -->
                <path d="M24 110 C24 83, 40 74, 60 74 C80 74, 96 83, 96 110 Z" fill="${shirt}"/>
                <!-- Neck -->
                <rect x="52" y="62" width="16" height="16" rx="6" fill="#FDBA74"/>
                <!-- Face -->
                <circle cx="60" cy="46" r="21" fill="#FED7AA"/>
                <!-- Hair -->
                <path d="M39 44 C39 28, 49 21, 60 21 C71 21, 81 28, 81 44 C76 35, 68 33, 60 33 C52 33, 44 35, 39 44 Z" fill="${hair}"/>
                <!-- Eyes & Smile -->
                <circle cx="53" cy="46" r="2.4" fill="#1E293B"/>
                <circle cx="67" cy="46" r="2.4" fill="#1E293B"/>
                <path d="M54 55 Q60 60 66 55" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round"/>
                <!-- Name Tag -->
                <rect x="8" y="84" width="48" height="18" rx="6" fill="rgba(15,23,42,0.72)"/>
                <text x="32" y="96" text-anchor="middle" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="9" font-weight="600">${label}</text>
            </svg>
        `;
    },

    deviceBadge(type) {
        if (type === 'streaming') {
            return `
                <svg viewBox="0 0 64 50" class="w-7 h-7" fill="none">
                    <rect x="4" y="4" width="56" height="34" rx="6" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5"/>
                    <polygon points="27,14 41,21 27,28" fill="#38BDF8"/>
                    <rect x="22" y="42" width="20" height="4" rx="2" fill="#475569"/>
                </svg>
            `;
        }
        if (type === 'videocall') {
            return `
                <svg viewBox="0 0 64 50" class="w-7 h-7" fill="none">
                    <rect x="6" y="8" width="38" height="34" rx="7" fill="#0F172A" stroke="#10B981" stroke-width="2.5"/>
                    <polygon points="44,19 58,12 58,38 44,31" fill="#10B981"/>
                    <circle cx="25" cy="22" r="5" fill="#E2E8F0"/>
                    <path d="M16 35 C16 30 20 28 25 28 C30 28 34 30 34 35" fill="#E2E8F0"/>
                </svg>
            `;
        }
        return `
            <svg viewBox="0 0 64 50" class="w-7 h-7" fill="none">
                <rect x="6" y="12" width="52" height="28" rx="14" fill="#0F172A" stroke="#A855F7" stroke-width="2.5"/>
                <rect x="17" y="23" width="12" height="4" rx="2" fill="#E2E8F0"/>
                <rect x="21" y="19" width="4" height="12" rx="2" fill="#E2E8F0"/>
                <circle cx="43" cy="22" r="3" fill="#F43F5E"/>
                <circle cx="49" cy="28" r="3" fill="#38BDF8"/>
            </svg>
        `;
    }
};

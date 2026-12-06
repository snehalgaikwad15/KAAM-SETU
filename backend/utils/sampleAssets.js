const fs = require('fs');
const path = require('path');

const samplesDir = path.join(__dirname, '..', 'uploads', 'samples');

function ensureSampleAssets() {
  if (!fs.existsSync(samplesDir)) {
    fs.mkdirSync(samplesDir, { recursive: true });
  }

  const avatarConfigs = [
    { file: 'worker-1.svg', initials: 'RK', bg: '#0F294A', accent: '#F97316', label: 'Electrician' },
    { file: 'worker-2.svg', initials: 'SP', bg: '#1E3A5F', accent: '#0EA5E9', label: 'Plumber' },
    { file: 'worker-3.svg', initials: 'MD', bg: '#7C2D12', accent: '#F59E0B', label: 'Carpenter' },
    { file: 'worker-4.svg', initials: 'VJ', bg: '#1E293B', accent: '#EC4899', label: 'Painter' },
    { file: 'worker-5.svg', initials: 'AS', bg: '#0F294A', accent: '#10B981', label: 'Mason' },
    { file: 'worker-6.svg', initials: 'NK', bg: '#312E81', accent: '#F97316', label: 'Welder' },
    { file: 'worker-7.svg', initials: 'PG', bg: '#064E3B', accent: '#FBBF24', label: 'Furniture' },
    { file: 'worker-8.svg', initials: 'DM', bg: '#334155', accent: '#FB923C', label: 'Construction' },
    { file: 'worker-9.svg', initials: 'AK', bg: '#1E3A8A', accent: '#F97316', label: 'Electrician' },
    { file: 'worker-10.svg', initials: 'SB', bg: '#0C4A6E', accent: '#38BDF8', label: 'Plumber' },
    { file: 'worker-11.svg', initials: 'RS', bg: '#4C1D95', accent: '#F97316', label: 'Painter' },
    { file: 'worker-12.svg', initials: 'GM', bg: '#78350F', accent: '#F59E0B', label: 'Carpenter' }
  ];

  avatarConfigs.forEach(({ file, initials, bg, accent, label }) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
  <defs>
    <linearGradient id="g-${initials}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="#1E293B"/>
    </linearGradient>
  </defs>
  <rect width="320" height="320" rx="32" fill="url(#g-${initials})"/>
  <circle cx="160" cy="118" r="56" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-width="4"/>
  <path d="M84 268 C84 212 118 190 160 190 C202 190 236 212 236 268" fill="${accent}" fill-opacity="0.25" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
  <text x="160" y="132" text-anchor="middle" font-family="Arial, sans-serif" font-size="42" font-weight="700" fill="#FFFFFF">${initials}</text>
  <rect x="70" y="258" width="180" height="34" rx="17" fill="${accent}"/>
  <text x="160" y="280" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">${label.toUpperCase()}</text>
</svg>`;
    fs.writeFileSync(path.join(samplesDir, file), svg, 'utf8');
  });

  const portfolioConfigs = [
    { file: 'port-electrical.svg', title: '3-Phase MCB & Smart Wiring', sub: 'Completed Residential Panel', c1: '#0F294A', c2: '#F97316', icon: '⚡' },
    { file: 'port-plumbing.svg', title: 'Modern Bathroom Sanitary Fitout', sub: 'Concealed CPVC & Diverter', c1: '#0C4A6E', c2: '#0EA5E9', icon: '💧' },
    { file: 'port-carpentry.svg', title: 'Teakwood Modular Kitchen', sub: 'Custom Cabinets & Soft-Close', c1: '#78350F', c2: '#F59E0B', icon: '🪚' },
    { file: 'port-painting.svg', title: 'Exterior Waterproof Texture Coat', sub: 'Weatherproof Emulsion Finish', c1: '#312E81', c2: '#EC4899', icon: '🎨' },
    { file: 'port-masonry.svg', title: 'Italian Marble & Vitrified Tiling', sub: 'Precision Laser Level Flooring', c1: '#064E3B', c2: '#10B981', icon: '🧱' },
    { file: 'port-welding.svg', title: 'MS Safety Gate & Stair Railing', sub: 'MIG Welded Powder-Coated Frame', c1: '#1E293B', c2: '#FB923C', icon: '🔥' },
    { file: 'port-furniture.svg', title: 'Handcrafted Sheesham Wardrobe', sub: 'Melamine Polish & Sliding Doors', c1: '#451A03', c2: '#D97706', icon: '🪑' },
    { file: 'port-construction.svg', title: 'RCC Slab & Duplex Extension', sub: 'Structural Masonry & Curing', c1: '#334155', c2: '#F97316', icon: '🏗️' }
  ];

  portfolioConfigs.forEach(({ file, title, sub, c1, c2 }) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
  </defs>
  <rect width="800" height="520" fill="url(#bg)"/>
  <circle cx="680" cy="110" r="140" fill="${c2}" fill-opacity="0.18"/>
  <circle cx="130" cy="430" r="160" fill="${c2}" fill-opacity="0.12"/>
  <rect x="56" y="56" width="688" height="408" rx="24" fill="#FFFFFF" fill-opacity="0.06" stroke="${c2}" stroke-opacity="0.45" stroke-width="2"/>
  <rect x="96" y="108" width="220" height="36" rx="18" fill="${c2}"/>
  <text x="206" y="131" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">KAAM-SETU VERIFIED WORK</text>
  <text x="96" y="230" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#FFFFFF">${title}</text>
  <text x="96" y="276" font-family="Arial, sans-serif" font-size="20" fill="#CBD5E1">${sub}</text>
  <rect x="96" y="330" width="160" height="80" rx="12" fill="#FFFFFF" fill-opacity="0.12"/>
  <rect x="276" y="330" width="160" height="80" rx="12" fill="#FFFFFF" fill-opacity="0.12"/>
  <rect x="456" y="330" width="240" height="80" rx="12" fill="${c2}" fill-opacity="0.22" stroke="${c2}" stroke-width="1.5"/>
  <text x="176" y="376" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#FFFFFF">Quality Checked</text>
  <text x="356" y="376" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#FFFFFF">On-Time Delivery</text>
  <text x="576" y="376" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#FDBA74">Portfolio Project</text>
</svg>`;
    fs.writeFileSync(path.join(samplesDir, file), svg, 'utf8');
  });

  const docSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="380" viewBox="0 0 600 380">
  <rect width="600" height="380" rx="20" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="3"/>
  <rect x="0" y="0" width="600" height="72" rx="20" fill="#0F294A"/>
  <text x="30" y="45" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#FFFFFF">SAMPLE IDENTITY DOCUMENT (MASKED)</text>
  <rect x="36" y="106" width="130" height="160" rx="12" fill="#E2E8F0"/>
  <circle cx="101" cy="162" r="30" fill="#94A3B8"/>
  <path d="M56 244 C56 210 76 198 101 198 C126 198 146 210 146 244" fill="#94A3B8"/>
  <text x="196" y="135" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#0F172A">Government ID / Trade Card (Demo Copy)</text>
  <text x="196" y="175" font-family="Arial, sans-serif" font-size="16" fill="#475569">Document Number: XXXX-XXXX-4829</text>
  <text x="196" y="210" font-family="Arial, sans-serif" font-size="16" fill="#475569">Purpose: KAAM-SETU Platform Identity Review</text>
  <rect x="196" y="236" width="240" height="36" rx="8" fill="#FFF7ED" stroke="#F97316"/>
  <text x="316" y="259" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#EA580C">PRIVATE - ADMIN REVIEW ONLY</text>
  <text x="30" y="335" font-family="Arial, sans-serif" font-size="13" fill="#64748B">Note: Platform verification confirms document submission, not a government license.</text>
</svg>`;
  fs.writeFileSync(path.join(samplesDir, 'sample-id-doc.svg'), docSvg, 'utf8');
}

module.exports = { ensureSampleAssets };

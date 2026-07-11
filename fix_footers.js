const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const newSvg = `                        <!-- Premium Inline SVG Logo -->
                        <svg class="h-8 w-auto" viewBox="0 0 180 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <g class="logo-mark">
                                <path d="M22.5 5L37.6554 13.75V31.25L22.5 40L7.34456 31.25V13.75L22.5 5Z" fill="#2d3748" />
                                <path d="M15 15V26H22V28H13V15H15Z" fill="#ef4444" />
                                <path d="M26 15H28V20H32V15H34V28H32V22H28V28H26V15Z" fill="#ffffff" />
                            </g>
                            <text x="45" y="28" font-family="'Inter', sans-serif" font-weight="700" font-size="22" fill="#ef4444" letter-spacing="-0.5">Labour<tspan fill="#000f22" class="dark:fill-white">Hub</tspan></text>
                        </svg>`;

// Fix Footer 1 (Worker Registration Template)
const oldSvgFooter1 = /<svg class="h-8 w-auto" viewBox="0 0 180 40" fill="none" xmlns="http:\/\/www\.w3\.org\/2000\/svg">[\s\S]*?<rect x="2" y="2" width="36" height="36" rx="8" fill="#0A2540"\/>[\s\S]*?<circle cx="16" cy="20" r="6" stroke="#ffffff" stroke-width="2\.5" fill="none"\/>[\s\S]*?<circle cx="24" cy="20" r="6" stroke="#FF8000" stroke-width="2\.5" fill="none"\/>[\s\S]*?<text x="48" y="27" font-family="'Plus Jakarta Sans', sans-serif" font-size="20" font-weight="800" fill="#000f22" letter-spacing="-0\.03em">Labour<tspan fill="#FF8000">Hub<\/tspan><\/text>[\s\S]*?<\/svg>/;

if (oldSvgFooter1.test(html)) {
    html = html.replace(oldSvgFooter1, newSvg);
    console.log("Replaced footer 1 logo.");
} else {
    console.log("Could not find footer 1 logo.");
}

// Fix Footer 2 (Main Page Template)
const oldSpanFooter2 = /<span class="font-headline-md text-headline-md font-bold text-primary cursor-pointer" onclick="navigateTo\('home'\)">LabourHub<\/span>/;
const newSpanFooter2 = `<div class="cursor-pointer mb-2" onclick="navigateTo('home')">
${newSvg}
                    </div>`;

if (oldSpanFooter2.test(html)) {
    html = html.replace(oldSpanFooter2, newSpanFooter2);
    console.log("Replaced footer 2 logo.");
} else {
    console.log("Could not find footer 2 logo.");
}

fs.writeFileSync('index.html', html, 'utf8');

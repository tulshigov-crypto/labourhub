const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const regexOldSvg = /<!-- Premium Inline SVG Logo -->\s*<svg[^>]*viewBox="0 0 180 40"[\s\S]*?<\/svg>/g;
const regexOldImgHome = /<img src="\.\/assets\/logo_lh\.png" alt="LH Logo" class="h-10 w-auto">\s*<span class="font-headline-md text-xl font-bold tracking-tight text-on-surface">Labour<span class="text-\[#D32F2F\]">Hub<\/span><\/span>/g;
const regexOldImgProfile = /<img src="\.\/assets\/logo_lh\.png" alt="LH Logo" class="h-8 w-auto">\s*<span class="font-headline-md text-lg font-bold tracking-tight text-on-surface">Labour<span class="text-\[#D32F2F\]">Hub<\/span><\/span>/g;

const newLogo = `<!-- Transparent LH SVG Logo -->
                        <svg class="h-10 w-auto" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <polygon points="20,2 36,11 36,29 20,38 4,29 4,11" fill="#313638"/>
                            <text x="11" y="27" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#D32F2F">L</text>
                            <text x="21" y="27" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#FFFFFF">H</text>
                        </svg>
                        <span class="font-headline-md text-xl font-bold tracking-tight text-[#D32F2F]">Labour<span class="text-white">Hub</span></span>`;

const newLogoProfile = `<!-- Transparent LH SVG Logo -->
                        <svg class="h-8 w-auto" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <polygon points="20,2 36,11 36,29 20,38 4,29 4,11" fill="#313638"/>
                            <text x="11" y="27" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#D32F2F">L</text>
                            <text x="21" y="27" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#FFFFFF">H</text>
                        </svg>
                        <span class="font-headline-md text-lg font-bold tracking-tight text-[#D32F2F]">Labour<span class="text-white">Hub</span></span>`;

// Replace image based ones
html = html.replace(regexOldImgHome, newLogo);
html = html.replace(regexOldImgProfile, newLogoProfile);

// Replace SVG based ones
html = html.replace(regexOldSvg, newLogo);

fs.writeFileSync('index.html', html, 'utf8');
console.log("Replaced with regex.");

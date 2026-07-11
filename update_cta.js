const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const oldCTA = `<div class="grid grid-cols-1 md:grid-cols-2 gap-stack-lg">
                <!-- Hire Workers -->
                <div class="relative overflow-hidden bg-[#ebeef0] rounded-3xl p-stack-lg flex flex-col justify-between group h-80">
                    <div class="relative z-10">
                        <h2 class="font-headline-lg text-headline-lg text-primary mb-4">Hire Workers</h2>
                        <p class="font-body-lg text-on-surface-variant mb-8 max-w-xs">Access our pool of 50,000+ verified professionals ready for your next project.</p>
                        <button onclick="navigateTo('marketplace')" class="px-8 py-3 bg-primary text-on-primary rounded-lg font-label-md transition-all hover:bg-primary-container active:scale-[0.98]">
                            Find Talent
                        </button>
                    </div>
                    <!-- Abstract Badge Graphic -->
                    <div class="absolute -right-8 -bottom-8 opacity-10 group-hover:opacity-20 transition-opacity">
                        <span class="material-symbols-outlined text-[200px]" style="font-variation-settings: 'FILL' 1;">badge</span>
                    </div>
                </div>
                <!-- Register as Worker -->
                <div class="relative overflow-hidden bg-[#0a5c2f] rounded-3xl p-stack-lg flex flex-col justify-between group h-80">
                    <div class="relative z-10">
                        <h2 class="font-headline-lg text-headline-lg text-white mb-4">Register as Worker</h2>
                        <p class="font-body-lg text-white/80 mb-8 max-w-xs">Join Nigeria's leading marketplace for skilled labor and find high-paying jobs.</p>
                        <button onclick="navigateTo('register')" class="px-8 py-3 bg-white text-[#0a5c2f] rounded-lg font-label-md transition-all hover:bg-white/90 active:scale-[0.98]">
                            Start Working
                        </button>
                    </div>
                    <!-- Abstract Work Graphic -->
                    <div class="absolute -right-8 -bottom-8 opacity-10 group-hover:opacity-20 transition-opacity">
                        <span class="material-symbols-outlined text-[200px]" style="font-variation-settings: 'FILL' 1;">work</span>
                    </div>
                </div>
            </div>`;

const newCTA = `<div class="grid grid-cols-1 md:grid-cols-3 gap-stack-lg">
                <!-- Hire Workers -->
                <div class="relative overflow-hidden bg-[#ebeef0] rounded-3xl p-stack-lg flex flex-col justify-between group h-80">
                    <div class="relative z-10">
                        <h2 class="font-headline-lg text-headline-lg text-primary mb-4">Hire Workers</h2>
                        <p class="font-body-lg text-on-surface-variant mb-8 max-w-xs">Access our pool of 50,000+ verified professionals ready for your next project.</p>
                        <button onclick="navigateTo('marketplace')" class="px-8 py-3 bg-primary text-on-primary rounded-lg font-label-md transition-all hover:bg-primary-container active:scale-[0.98]">
                            Find Talent
                        </button>
                    </div>
                    <!-- Abstract Badge Graphic -->
                    <div class="absolute -right-8 -bottom-8 opacity-10 group-hover:opacity-20 transition-opacity">
                        <span class="material-symbols-outlined text-[200px]" style="font-variation-settings: 'FILL' 1;">badge</span>
                    </div>
                </div>
                <!-- Register as Worker -->
                <div class="relative overflow-hidden bg-[#0a5c2f] rounded-3xl p-stack-lg flex flex-col justify-between group h-80">
                    <div class="relative z-10">
                        <h2 class="font-headline-lg text-headline-lg text-white mb-4">Register as Worker</h2>
                        <p class="font-body-lg text-white/80 mb-8 max-w-xs">Join our leading marketplace for skilled labor and find high-paying jobs.</p>
                        <button onclick="navigateTo('register')" class="px-8 py-3 bg-white text-[#0a5c2f] rounded-lg font-label-md transition-all hover:bg-white/90 active:scale-[0.98]">
                            Start Working
                        </button>
                    </div>
                    <!-- Abstract Work Graphic -->
                    <div class="absolute -right-8 -bottom-8 opacity-10 group-hover:opacity-20 transition-opacity">
                        <span class="material-symbols-outlined text-[200px]" style="font-variation-settings: 'FILL' 1;">work</span>
                    </div>
                </div>
                <!-- Register as Owner -->
                <div class="relative overflow-hidden bg-[#002f5a] rounded-3xl p-stack-lg flex flex-col justify-between group h-80">
                    <div class="relative z-10">
                        <h2 class="font-headline-lg text-headline-lg text-white mb-4">Register as Owner</h2>
                        <p class="font-body-lg text-white/80 mb-8 max-w-xs">List your business, manage sites, and find the right talent for your projects.</p>
                        <button onclick="navigateTo('register')" class="px-8 py-3 bg-white text-[#002f5a] rounded-lg font-label-md transition-all hover:bg-white/90 active:scale-[0.98]">
                            Register Business
                        </button>
                    </div>
                    <!-- Abstract Store Graphic -->
                    <div class="absolute -right-8 -bottom-8 opacity-10 group-hover:opacity-20 transition-opacity">
                        <span class="material-symbols-outlined text-[200px]" style="font-variation-settings: 'FILL' 1;">store</span>
                    </div>
                </div>
            </div>`;

// Use simple replacement but handle potential whitespace differences
const regexStart = /<div class="grid grid-cols-1 md:grid-cols-2 gap-stack-lg">[\s\S]*?Register as Worker[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/;

if (regexStart.test(html)) {
    html = html.replace(regexStart, newCTA);
    fs.writeFileSync('index.html', html, 'utf8');
    console.log("Successfully added Owner CTA.");
} else {
    console.log("Failed to find CTA section regex.");
}

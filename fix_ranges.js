const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Replace corrupted symbols
html = html.replace(/â‚¹/g, '₹');
html = html.replace(/Â©/g, '&copy;');

// 2. Wrap static rupees with currency-symbol class so they update dynamically if changeCurrency is called
html = html.replace(/₹(\d+)/g, '<span class="currency-symbol">₹</span>$1');

// 3. Replace the static Min/Max range displays with actual input fields
const oldRangeDisplay = /<div class="grid grid-cols-2 gap-3">[\s\S]*?<div class="bg-white p-3 rounded-lg border border-outline-variant">[\s\S]*?<span class="block text-\[10px\] text-outline uppercase font-bold">Min Range<\/span>[\s\S]*?<span class="text-on-surface font-label-md">.*?(?:200).*?<\/span>[\s\S]*?<\/div>[\s\S]*?<div class="bg-white p-3 rounded-lg border border-outline-variant">[\s\S]*?<span class="block text-\[10px\] text-outline uppercase font-bold">Max Range<\/span>[\s\S]*?<span id="range-max-display" class="text-on-surface font-label-md">.*?(?:2000).*?<\/span>[\s\S]*?<\/div>[\s\S]*?<\/div>/;

const newRangeDisplay = `<div class="grid grid-cols-2 gap-3">
                                    <div class="bg-white p-2 rounded-lg border border-outline-variant focus-within:border-secondary transition-colors">
                                        <span class="block text-[10px] text-outline uppercase font-bold px-1">Min Range</span>
                                        <div class="flex items-center gap-1 text-on-surface font-label-md">
                                            <span class="currency-symbol pl-1">₹</span>
                                            <input id="range-min-input" type="number" class="w-full bg-transparent border-none outline-none p-1 text-on-surface font-label-md appearance-none" value="200" min="0" onchange="handleRangeInput('min')">
                                        </div>
                                    </div>
                                    <div class="bg-white p-2 rounded-lg border border-outline-variant focus-within:border-secondary transition-colors">
                                        <span class="block text-[10px] text-outline uppercase font-bold px-1">Max Range</span>
                                        <div class="flex items-center gap-1 text-on-surface font-label-md">
                                            <span class="currency-symbol pl-1">₹</span>
                                            <input id="range-max-input" type="number" class="w-full bg-transparent border-none outline-none p-1 text-on-surface font-label-md appearance-none" value="2000" min="0" onchange="handleRangeInput('max')">
                                        </div>
                                    </div>
                                </div>`;

if (oldRangeDisplay.test(html)) {
    html = html.replace(oldRangeDisplay, newRangeDisplay);
    console.log("Successfully replaced Range display with inputs.");
} else {
    console.log("Regex for range display did NOT match.");
}

// 4. Also update the mobile max range display to an input if we want to be thorough, 
// but let's stick to the main marketplace filter first since it matches the user image.

fs.writeFileSync('index.html', html, 'utf8');
console.log("Replaced encodings and saved.");

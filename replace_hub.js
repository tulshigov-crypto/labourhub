const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// Replace all instances of text-white on Hub to black for light mode
html = html.split('<span class="text-white">Hub</span>').join('<span class="text-[#000f22] dark:text-white">Hub</span>');

fs.writeFileSync('index.html', html, 'utf8');
console.log("Replaced Hub text color.");

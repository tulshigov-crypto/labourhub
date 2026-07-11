const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const regex = /<!-- Pagination -->[\s\S]*?<div class="flex justify-center mt-12 gap-2">[\s\S]*?<\/div>/;

if (regex.test(html)) {
    html = html.replace(regex, '');
    fs.writeFileSync('index.html', html, 'utf8');
    console.log("Successfully removed pagination.");
} else {
    console.log("Could not find pagination block.");
}

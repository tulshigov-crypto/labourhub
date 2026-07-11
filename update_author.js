const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const targetText = '2026 devloped by Ankit';
const newText = '2026 devloped by Ankit_STARK-042';

if (html.includes(targetText)) {
    html = html.split(targetText).join(newText);
    fs.writeFileSync('index.html', html, 'utf8');
    console.log("Successfully updated the author text.");
} else {
    console.log("Could not find the target text.");
}

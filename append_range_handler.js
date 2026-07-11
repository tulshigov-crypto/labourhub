const fs = require('fs');
let appJs = fs.readFileSync('app.js', 'utf8');

const newFunction = `
window.handleRangeInput = function(type) {
    if (type === 'min') {
        const minVal = document.getElementById('range-min-input').value;
        currentFilters.budgetMin = minVal ? parseInt(minVal) : 0;
    } else if (type === 'max') {
        const maxVal = document.getElementById('range-max-input').value;
        currentFilters.budgetMax = maxVal ? parseInt(maxVal) : 2000;
        
        // Update slider visually if it exists
        const budgetRange = document.getElementById('marketplace-budget-range');
        if (budgetRange) budgetRange.value = currentFilters.budgetMax;
    }
};
`;

if (!appJs.includes('window.handleRangeInput = function')) {
    fs.writeFileSync('app.js', appJs + newFunction, 'utf8');
    console.log("Appended handleRangeInput to app.js");
} else {
    console.log("Function already exists.");
}

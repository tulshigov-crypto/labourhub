const fs = require('fs');
let js = fs.readFileSync('app.js', 'utf8');

const newFunctions = `
window.handleRoleChange = function(role) {
    const mainPhotoLabel = document.getElementById('main-photo-label');
    const bizPhotoContainer = document.getElementById('business-photo-container');
    
    if (role === 'owner') {
        if (mainPhotoLabel) mainPhotoLabel.innerText = "Upload Owner Photo";
        if (bizPhotoContainer) bizPhotoContainer.classList.remove('hidden');
    } else {
        if (mainPhotoLabel) mainPhotoLabel.innerText = "Upload Profile Photo";
        if (bizPhotoContainer) bizPhotoContainer.classList.add('hidden');
    }
};

window.handleCustomSelect = function(selectId, inputId) {
    const selectEl = document.getElementById(selectId);
    const inputEl = document.getElementById(inputId);
    
    if (selectEl && inputEl) {
        if (selectEl.value === 'other') {
            inputEl.classList.remove('hidden');
            inputEl.required = true;
        } else {
            inputEl.classList.add('hidden');
            inputEl.required = false;
        }
    }
};
`;

fs.writeFileSync('app.js', js + newFunctions, 'utf8');
console.log("Appended JS functions successfully.");

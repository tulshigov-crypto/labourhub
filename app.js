
// Worker Database - Starts empty in local mock mode
let WORKER_DB = [];

// --- GLOBAL FETCH MOCK FOR PROTOTYPING ---
const originalFetch = window.fetch;
window.fetch = async function(...args) {
    const url = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url ? args[0].url : '');
    
    // Only intercept local backend calls
    if (url.includes('http://localhost:3000/workers')) {
        try {
            const res = await originalFetch(...args);
            if(res.ok) return res;
        } catch (e) {
            console.warn("Mocking fetch due to backend unavailability:", url);
        }
        
        // Mock Response logic based on METHOD
        const method = (args[1] && args[1].method) ? args[1].method.toUpperCase() : 'GET';
        
        if (method === 'GET') {
            const match = url.match(/\/workers\/(.+)$/);
            if(match) {
                const id = match[1];
                const w = WORKER_DB.find(x => String(x.id || x._id) === String(id));
                if(w) return new Response(JSON.stringify(w), {status: 200});
                return new Response("Not Found", {status: 404});
            }
            return new Response(JSON.stringify(WORKER_DB), {status: 200});
        }
        
        if (method === 'POST') {
            const body = JSON.parse(args[1].body);
            body.id = `mock_${Date.now()}`;
            WORKER_DB.push(body);
            return new Response(JSON.stringify(body), {status: 201});
        }
        
        if (method === 'PUT') {
            const body = JSON.parse(args[1].body);
            const match = url.match(/\/workers\/(.+)$/);
            if(match) {
                const id = match[1];
                const idx = WORKER_DB.findIndex(x => String(x.id || x._id) === String(id));
                if(idx > -1) WORKER_DB[idx] = {...WORKER_DB[idx], ...body};
                return new Response(JSON.stringify(WORKER_DB[idx] || body), {status: 200});
            }
        }
        
        if (method === 'DELETE') {
            const match = url.match(/\/workers\/(.+)$/);
            if(match) {
                const id = match[1];
                WORKER_DB = WORKER_DB.filter(x => String(x.id || x._id) !== String(id));
                return new Response("{}", {status: 200});
            }
        }
        
        return new Response("{}", {status: 200});
    }
    
    return originalFetch(...args);
};

// LocalStorage Fallback Helpers for Backend Limitations
window.saveWorkerExtendedData = function(id, data) {
    if (!id) return;
    try {
        const existingStr = localStorage.getItem(`worker_ext_${id}`);
        const existing = existingStr ? JSON.parse(existingStr) : {};
        const updated = { ...existing, ...data };
        localStorage.setItem(`worker_ext_${id}`, JSON.stringify(updated));
    } catch(e) {}
};

window.getWorkerExtendedData = function(id) {
    if (!id) return {};
    try {
        const str = localStorage.getItem(`worker_ext_${id}`);
        return str ? JSON.parse(str) : {};
    } catch(e) { return {}; }
};

let currentFilters = {
    search: "",
    trade: "all",
    budgetMin: 0,
    budgetMax: 2000,
    sortBy: "rating"
};

let savedWorkers = JSON.parse(localStorage.getItem("savedWorkers") || "[]");
let authMode = "signup"; // signup or login

let currentUser = null; // Stores logged-in user profile
let currentRotationIndex = 0; // For worker rotation
let rotationIntervalId = null; // For worker rotation interval

// Mock Auth State logic removed

// SPA Navigation Router
function navigateTo(viewName, params = {}) {
    let hash = `#${viewName}`;
    if (Object.keys(params).length > 0) {
        const query = Object.keys(params).map(k => `${k}=${encodeURIComponent(params[k])}`).join('&');
        hash += `?${query}`;
    }
    window.location.hash = hash;
}

function router() {
    const rawHash = window.location.hash || "#home";
    const [viewHash, queryStr] = rawHash.split('?');
    const viewName = viewHash.replace('#', '');

    // Parse Query Params
    const params = {};
    if (queryStr) {
        queryStr.split('&').forEach(pair => {
            const [k, v] = pair.split('=');
            params[k] = decodeURIComponent(v);
        });
    }

    const viewport = document.getElementById("view-viewport");
    if (!viewport) {
        console.error("Router Initialization Error: Root container '#view-viewport' not found in DOM. App cannot render.");
        return;
    }
    const template = document.getElementById(`template-${viewName}`);

    if (!template) {
        console.error(`Router Error: Template not found for 'template-${viewName}'. Falling back to 'home'.`);
        navigateTo('home');
        return;
    }

    // Set viewport animation
    viewport.innerHTML = "";
    const content = template.content.cloneNode(true);

    // Create view wrapper to handle transitions
    const wrapper = document.createElement("div");
    wrapper.className = "view-transition flex-grow flex flex-col w-full";
    wrapper.appendChild(content);
    viewport.appendChild(wrapper);

    // Initialise View Specific Logics
    try {
        console.log(`[Router] Successfully navigating to view: ${viewName}`);
        initView(viewName, params);
    } catch (err) {
        console.error(`[Router] Error initializing view '${viewName}':`, err);
    }

    // Scroll to top on navigation
    window.scrollTo({ top: 0, behavior: 'instant' });
}

// Initialise page components and bind interactive events
async function initView(viewName, params) {
    updateHeaders(); // Apply auth state to headers on view load
    updateHomeCategoryCounters(); // Update counters if on home or marketplace
    if (viewName === "home") {
        renderHomeLiveWorkers();
        setupHomeSearchListeners();

        // Ensure video background autoplays after template cloning
        const heroVideo = document.querySelector("#view-viewport video");
        if (heroVideo) {
            heroVideo.play().catch(err => {
                console.log("Autoplay prevented or video failed to play:", err);
            });
        }

        // Category selection pre-fill when navigating to marketplace
        if (params.trade) {
            navigateTo("marketplace", { trade: params.trade });
        }
    }
    else if (viewName === "marketplace") {
        // Initialise filter state from params
        currentFilters.trade = params.trade || "all";
        currentFilters.search = params.search || "";
        currentFilters.budgetMin = params.budgetMin ? parseInt(params.budgetMin) : 0;
        currentFilters.budgetMax = params.budgetMax ? parseInt(params.budgetMax) : 3000;
        currentFilters.sortBy = params.sortBy || "rating";

        setupMarketplaceFilters();
        renderMarketplaceWorkers();
    }
    else if (viewName === "profile") {
        const workerId = params.id;
        if (!workerId) return navigateTo('home');
        
        try {
            let w;
            const res = await fetch(`http://localhost:3000/workers/${workerId}`);
            if (res.ok) {
                w = await res.json();
            } else {
                // Fallback for backends that don't support GET /workers/:id
                const allRes = await fetch(`http://localhost:3000/workers`);
                if (!allRes.ok) throw new Error("Failed to fetch workers list");
                const allWorkers = await allRes.json();
                w = allWorkers.find(worker => String(worker.id || worker._id) === String(workerId));
                if (!w) throw new Error("Worker not found");
            }
            
            // Normalize backend data to fit frontend UI schema
            const savedAvatar = localStorage.getItem(`avatar_${w.id || w._id}`);
            const extData = window.getWorkerExtendedData(w.id || w._id);
            const workerData = {
                ...w,
                id: w.id || w._id,
                name: w.name || "Unknown Worker",
                avatar: savedAvatar || extData.avatar || w.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(w.name || 'Worker')}&background=random&size=150`,
                location: w.location || w.city || "Local",
                trade: w.role ? w.role.toLowerCase() : (w.skill ? w.skill.toLowerCase() : "helper"),
                role: w.role || w.skill || "Professional",
                experience: extData.experience || w.experience || Math.floor(Math.random() * 5) + 1,
                specialty: extData.specialty || w.specialty || w.role || w.skill || "General Work",
                rateMin: extData.rateMin || w.rate_min || w.rateMin || 500,
                rateMax: extData.rateMax || w.rate_max || w.rateMax || ((w.rate_min || 500)),
                rate: extData.rate || w.rate || `${currentCurrencySymbol}${w.rate_min || 500}`,
                totalRatingScore: extData.totalRatingScore || w.totalRatingScore || 0,
                ratingCount: extData.ratingCount || w.ratingCount || 0,
                rating: extData.rating || (w.ratingCount ? (w.totalRatingScore / w.ratingCount).toFixed(1) : "New"),
                bio: extData.bio || w.bio || "Hardworking professional ready to help.",
                jobsDone: extData.jobsDone || parseInt(w.jobsDone) || 0,
                phone: w.phone || "",
                email: w.email || ""
            };
            
            renderWorkerProfile(workerData);
        } catch (err) {
            console.error("Failed to load worker profile:", err);
            alert("Worker not found or error loading profile.");
            navigateTo('home');
        }
    }
    else if (viewName === "login") {
        switchAuthTab(authMode);
    }
    else if (viewName === "register") {
        // Prepare file picker variables if user is in register screen
        document.getElementById("worker-registration-form").reset();
    }
    else if (viewName === "edit-profile") {
        const workerId = params.id;
        if (!workerId) return navigateTo('home');
        
        // Prevent editing if not their profile
        const myProfileId = localStorage.getItem('myProfileId');
        if (workerId !== myProfileId) {
            alert("You do not have permission to edit this profile.");
            return navigateTo('profile', { id: workerId });
        }

        try {
            let worker;
            const res = await fetch(`http://localhost:3000/workers/${workerId}`);
            if (res.ok) {
                worker = await res.json();
            } else {
                // Fallback for backends that don't support GET /workers/:id
                const allRes = await fetch(`http://localhost:3000/workers`);
                if (!allRes.ok) throw new Error("Failed to fetch workers list");
                const allWorkers = await allRes.json();
                worker = allWorkers.find(w => String(w.id || w._id) === String(workerId));
                if (!worker) throw new Error("Worker not found");
            }
            
            document.getElementById("edit_full_name").value = worker.name || "";
            document.getElementById("edit_phone").value = worker.phone || "";
            document.getElementById("edit_email").value = worker.email || "";
            document.getElementById("edit_location").value = worker.location || worker.city || "";
            document.getElementById("edit_salary").value = worker.rateMin || "";
            document.getElementById("edit_jobs").value = worker.jobsDone || "0";
            document.getElementById("edit_about").value = worker.bio || "";

            const tradeToSelect = worker.trade || worker.skill;
            const tradeOpt = document.querySelector(`#edit_skill option[value="${tradeToSelect}"]`);
            if (tradeOpt) document.getElementById("edit_skill").value = tradeToSelect;

            document.getElementById("worker-edit-form").dataset.workerId = workerId;
        } catch(e) {
            console.error("Failed to load profile for edit:", e);
            alert("Error loading profile for edit");
            navigateTo('home');
        }
    }
    else if (viewName === "register-owner") {
        const form = document.getElementById("owner-registration-form");
        if (form) form.reset();
    }
}

/* =========================================================================
   AUTH & HEADER LOGICS
   ========================================================================= */
async function loginWithGoogle() {
    alert("Google Login integration is pending real backend setup. Please use Registration to create a profile.");
}

async function loginWithEmail(e) {
    if (e) e.preventDefault();
    alert("Email Login integration is pending real backend setup. Please use Registration to create a profile.");
}

function updateHeaders() {
    const myProfileId = localStorage.getItem('myProfileId');
    let realUser = null;
    if (myProfileId && WORKER_DB && WORKER_DB.length > 0) {
        realUser = WORKER_DB.find(w => String(w.id || w._id) === String(myProfileId));
    }

    // Update Home Header
    const homeSignInText = document.getElementById("home-signin-text");
    const homeSignInIcon = document.getElementById("home-signin-icon");
    if (homeSignInText) {
        homeSignInText.innerText = realUser ? realUser.name : "Sign In";
    }
    if (homeSignInIcon && realUser) {
        homeSignInIcon.innerText = "check_circle"; // Indicate signed in
        homeSignInIcon.classList.remove("text-primary");
        homeSignInIcon.classList.add("text-green-500");
    } else if (homeSignInIcon) {
        homeSignInIcon.innerText = "account_circle";
        homeSignInIcon.classList.add("text-primary");
        homeSignInIcon.classList.remove("text-green-500");
    }

    // Update Marketplace Header User Button
    const marketplaceUserBtnText = document.getElementById("marketplace-user-btn-text");
    if (marketplaceUserBtnText) {
        marketplaceUserBtnText.innerText = realUser ? realUser.name : "Guest User";
    }
}

function detectCurrency() {
    try {
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (timeZone === 'Asia/Calcutta' || timeZone === 'Asia/Kolkata') return '₹';
        if (timeZone.startsWith('America/')) return '$';
        if (timeZone.startsWith('Europe/London')) return '£';
        if (timeZone.startsWith('Europe/')) return '€';
    } catch (e) {
        console.warn("Currency detection failed, defaulting to $");
    }
    return '$'; // Fallback
}

let currentCurrencySymbol = detectCurrency();

function changeCurrency(code) {
    const symbolMap = {
        'INR': '₹',
        'USD': '$',
        'EUR': '€',
        'GBP': '£',
        'AUD': '$'
    };
    currentCurrencySymbol = symbolMap[code] || '$';

    // Update simple DOM elements
    document.querySelectorAll(".currency-symbol").forEach(el => {
        el.textContent = currentCurrencySymbol;
    });

    // Update filter labels and inputs if present
    const rangeMinLabels = document.querySelectorAll(".range-min-label");
    const rangeMaxLabels = document.querySelectorAll(".range-max-label");
    if (rangeMinLabels.length) rangeMinLabels.forEach(el => el.textContent = `Min: ${currentCurrencySymbol}${currentFilters.budgetMin}`);
    if (rangeMaxLabels.length) rangeMaxLabels.forEach(el => el.textContent = `Max: ${currentCurrencySymbol}${currentFilters.budgetMax}`);

    // Re-render workers to update rates
    renderHomeLiveWorkers();

    // Check if on marketplace and re-render
    const marketplaceContainer = document.getElementById("marketplace-workers-grid");
    if (marketplaceContainer && marketplaceContainer.closest('.view-transition')) {
        renderMarketplaceWorkers();
    }
}

/* =========================================================================
   NOTIFICATION SYSTEM
   ========================================================================= */
let notificationList = [];
let unreadNotificationsCount = 0;
let isNotificationDropdownOpen = false;

window.sendNotification = function(title, message, icon = 'info', type = 'normal') {
    notificationList.unshift({
        id: 'notif_' + Date.now(),
        title: title,
        message: message,
        icon: icon,
        type: type,
        timestamp: new Date(),
        read: false
    });
    unreadNotificationsCount++;
    renderNotificationUI();
}

function renderNotificationUI() {
    const badge = document.getElementById("notification-badge");
    if (badge) {
        if (unreadNotificationsCount > 0) {
            badge.innerText = unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    const listEl = document.getElementById("notification-list");
    if (!listEl) return;

    if (notificationList.length === 0) {
        listEl.innerHTML = `<div id="notification-empty" class="p-8 text-center flex flex-col items-center justify-center">
                                <span class="material-symbols-outlined text-4xl text-outline-variant mb-2 dark:text-white/20">notifications_off</span>
                                <p class="font-body-md text-sm text-on-surface-variant dark:text-white/60">No new notifications</p>
                            </div>`;
    } else {
        let html = '';
        notificationList.forEach(notif => {
            const timeAgo = Math.floor((new Date() - notif.timestamp) / 60000);
            const timeStr = timeAgo < 1 ? 'Just now' : (timeAgo < 60 ? `${timeAgo}m ago` : (timeAgo < 1440 ? `${Math.floor(timeAgo/60)}h ago` : `${Math.floor(timeAgo/1440)}d ago`));
            const bgClass = notif.read ? 'bg-transparent' : 'bg-blue-50 dark:bg-blue-900/20';
            
            html += `
                <div class="p-4 border-b border-outline-variant/30 flex gap-3 hover:bg-surface-container-low transition-colors cursor-pointer ${bgClass}">
                    <div class="mt-1 flex-shrink-0">
                        <span class="material-symbols-outlined text-primary text-xl">${notif.icon}</span>
                    </div>
                    <div>
                        <h4 class="font-headline-md text-sm font-bold text-on-surface dark:text-white">${notif.title}</h4>
                        <p class="font-body-md text-xs text-on-surface-variant dark:text-white/70 mt-1">${notif.message}</p>
                        <p class="font-label-sm text-[10px] text-outline mt-2">${timeStr}</p>
                    </div>
                </div>
            `;
        });
        listEl.innerHTML = html;
    }
}

window.toggleNotifications = function(event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const dropdown = document.getElementById("notification-dropdown");
    if (!dropdown) return;
    
    isNotificationDropdownOpen = !isNotificationDropdownOpen;
    
    if (isNotificationDropdownOpen) {
        dropdown.classList.remove('opacity-0', 'scale-95', 'pointer-events-none');
        dropdown.classList.add('opacity-100', 'scale-100');
    } else {
        dropdown.classList.remove('opacity-100', 'scale-100');
        dropdown.classList.add('opacity-0', 'scale-95', 'pointer-events-none');
    }
};

window.markAllRead = function(event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    notificationList.forEach(n => n.read = true);
    unreadNotificationsCount = 0;
    renderNotificationUI();
};

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    const dropdown = document.getElementById("notification-dropdown");
    const btn = document.getElementById("notification-btn");
    
    if (isNotificationDropdownOpen && dropdown && btn) {
        if (!dropdown.contains(e.target) && !btn.contains(e.target)) {
            isNotificationDropdownOpen = false;
            dropdown.classList.remove('opacity-100', 'scale-100');
            dropdown.classList.add('opacity-0', 'scale-95', 'pointer-events-none');
        }
    }
});

// Trigger a mock system broadcast for testing
setTimeout(() => {
    sendNotification('System Update', 'New features have been added to the LabourHub platform!', 'campaign', 'broadcast');
}, 8000);

function updateHomeCategoryCounters() {
    const counts = {
        construction: 0,
        driver: 0,
        electrician: 0,
        helper: 0,
        other: 0
    };
    WORKER_DB.forEach(w => {
        if (counts[w.trade] !== undefined) {
            counts[w.trade]++;
        } else {
            counts.other++;
        }
    });

    const ids = {
        construction: "count-construction",
        driver: "count-driver",
        electrician: "count-electrician",
        helper: "count-helper",
        other: "count-other"
    };

    for (const [trade, id] of Object.entries(ids)) {
        const el = document.getElementById(id);
        if (el) {
            el.innerText = `${counts[trade]} Workers`;
        }
    }
}

window.fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement("canvas");
                const MAX_WIDTH = 150;
                const MAX_HEIGHT = 150;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);
                // Heavy compression to guarantee payload < 50kb
                const dataUrl = canvas.toDataURL("image/jpeg", 0.4);
                resolve(dataUrl);
            };
            img.onerror = reject;
            img.src = event.target.result;
        };
        reader.onerror = error => reject(error);
    });
};

window.handleDeleteProfile = async function() {
    const workerId = localStorage.getItem('myProfileId');
    if (!workerId) return;

    if (!confirm("Are you sure you want to delete your profile? This cannot be undone.")) {
        return;
    }

    try {
        const res = await fetch(`http://localhost:3000/workers/${workerId}`, {
            method: 'DELETE'
        });
        
        if (res.ok) {
            WORKER_DB = WORKER_DB.filter(w => String(w.id || w._id) !== String(workerId));
            localStorage.removeItem('myProfileId');
            alert("Profile deleted successfully.");
            navigateTo('home');
        } else {
            alert("Failed to delete profile from server.");
        }
    } catch (e) {
        console.error("Error deleting profile:", e);
        alert("An error occurred while deleting the profile.");
    }
};

window.handleQuickAvatarChange = async function(input) {
    if (!input || !input.files || !input.files[0]) return;
    
    const workerId = localStorage.getItem('myProfileId');
    if (!workerId) return;

    try {
        const base64Image = await window.fileToBase64(input.files[0]);
        
        // Update local database immediately for fast UI feedback
        const workerIndex = WORKER_DB.findIndex(w => String(w.id || w._id) === String(workerId));
        if (workerIndex !== -1) {
            WORKER_DB[workerIndex].avatar = base64Image;
        }
        
        // Also update the UI immediately
        const avatarImg = document.getElementById("profile-avatar");
        if (avatarImg) avatarImg.src = base64Image;

        // Fallback: Save to localStorage to persist across refreshes in case the backend DB rejects long base64 strings
        localStorage.setItem(`avatar_${workerId}`, base64Image);

        // Perform partial update to backend database using PUT (fetch full first to avoid overriding)
        const getRes = await fetch(`http://localhost:3000/workers/${workerId}`);
        if (!getRes.ok) throw new Error("Worker not found");
        const workerObj = await getRes.json();
        workerObj.avatar = base64Image;

        const res = await fetch(`http://localhost:3000/workers/${workerId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(workerObj)
        });
        
        if (!res.ok) {
            throw new Error("Failed to save avatar to server");
        }
        
        // Clear input to allow re-uploading the same file if needed
        input.value = "";
    } catch (e) {
        console.error("Quick avatar upload error:", e);
        alert("Failed to upload avatar. Please try again.");
    }
};

window.openRatingModal = function() {
    const modal = document.getElementById("rating-modal");
    if (modal) modal.classList.remove("hidden");
};

window.closeRatingModal = function() {
    const modal = document.getElementById("rating-modal");
    if (modal) modal.classList.add("hidden");
};

window.submitRating = async function(stars) {
    const workerId = window.location.hash.split('?id=')[1]?.split('&')[0];
    if (!workerId) return;

    try {
        const res = await fetch(`http://localhost:3000/workers/${workerId}`);
        if (!res.ok) throw new Error("Worker not found");
        let worker = await res.json();

        let newTotalScore = (worker.totalRatingScore || 0) + stars;
        let newCount = (worker.ratingCount || 0) + 1;
        let newRating = (newTotalScore / newCount).toFixed(1);

        worker.totalRatingScore = newTotalScore;
        worker.ratingCount = newCount;
        worker.rating = newRating;

        // Fallback: Save rating to localStorage
        window.saveWorkerExtendedData(workerId, {
            totalRatingScore: newTotalScore,
            ratingCount: newCount,
            rating: newRating
        });

        const putRes = await fetch(`http://localhost:3000/workers/${workerId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(worker)
        });

        if (!putRes.ok) throw new Error("Failed to save rating");

        // Update local DB
        const workerIndex = WORKER_DB.findIndex(w => String(w.id || w._id) === String(workerId));
        if (workerIndex !== -1) {
            WORKER_DB[workerIndex].totalRatingScore = newTotalScore;
            WORKER_DB[workerIndex].ratingCount = newCount;
            WORKER_DB[workerIndex].rating = newRating;
        }

        // Update UI
        const ratingEl = document.getElementById("profile-rating");
        if (ratingEl) ratingEl.innerText = newRating;

        closeRatingModal();
        alert(`Thank you! You rated this worker ${stars} stars.`);
    } catch (e) {
        console.error("Error submitting rating:", e);
        alert("Failed to submit rating.");
    }
};

/* =========================================================================
   ROUTING ENGINE
   ========================================================================= */

/* =========================================================================
   HOME VIEW LOGICS
   ========================================================================= */
function renderHomeLiveWorkers() {
    const container = document.getElementById("home-live-workers");
    if (!container) return;

    if (rotationIntervalId) {
        clearInterval(rotationIntervalId);
        rotationIntervalId = null;
    }

    if (WORKER_DB.length === 0) {
        container.innerHTML = `
            <div class="col-span-full py-16 text-center text-on-surface-variant bg-white rounded-2xl border border-dashed border-outline-variant/40 dark:text-[#c4c6ce] dark:bg-[#0a2540]">
                <span class="material-symbols-outlined text-5xl text-outline mb-2 dark:text-[#a0a3ab]">group_off</span>
                <p class="font-headline-md text-primary font-bold dark:text-white">No Workers Available Yet</p>
                <p class="text-sm mt-1">Be the first worker to join the platform.</p>
                <button onclick="navigateTo('register')" class="mt-4 px-6 py-2 bg-primary text-white rounded-lg font-label-md transition-all hover:bg-primary-container">
                    Register Now
                </button>
            </div>
        `;
        return;
    }

    // Function to render the current batch
    const renderBatch = () => {
        const batch = WORKER_DB.slice(currentRotationIndex, currentRotationIndex + 4);
        container.innerHTML = batch.map(w => `
            <div class="bg-white rounded-[24px] overflow-hidden card-shadow group border border-outline-variant/30 hover:border-secondary hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col justify-between h-[450px] dark:bg-[#0a2540] dark:border-[#3b5068] fade-in" onclick="navigateTo('profile', {id: '${w.id}'})">
                <div class="flex flex-col h-full justify-between">
                    <div class="relative h-48 overflow-hidden bg-surface-container-low dark:bg-[#0a2540]">
                        <img class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="${w.name}" src="${w.avatar}" onerror="this.onerror=null; this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(w.name || 'Worker')}&background=random&size=150';"/>
                        <!-- Status Badge -->
                        <div class="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm dark:bg-[#0a2540]/95">
                            <span class="w-2 h-2 rounded-full ${w.id === 'sarah' || w.id === 'liam' ? 'bg-gray-400' : 'bg-green-500 pulse-live'}"></span>
                            <span class="text-[10px] font-bold uppercase text-on-surface dark:text-white">${w.id === 'sarah' || w.id === 'liam' ? 'Offline' : 'Online'}</span>
                        </div>
                        <!-- Favorite Button -->
                        <button onclick="event.stopPropagation(); this.classList.toggle('active-favorite');" class="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-2 rounded-full shadow-sm hover:scale-110 active:scale-95 transition-all text-on-surface-variant hover:text-red-500 dark:bg-[#0a2540]/90 dark:text-[#c4c6ce]">
                            <span class="material-symbols-outlined text-lg" style="font-variation-settings: 'FILL' 0;">favorite</span>
                        </button>
                    </div>
                    <div class="p-6 flex-grow flex flex-col justify-between">
                        <div>
                            <div class="flex justify-between items-start mb-2">
                                <h3 class="font-headline-md text-primary font-bold text-lg leading-tight hover:text-secondary dark:text-white">${w.name}</h3>
                                <div class="flex items-center gap-1 text-secondary font-bold text-sm">
                                    <span class="material-symbols-outlined text-base" style="font-variation-settings: 'FILL' 1;">star</span>
                                    <span>${w.rating}</span>
                                </div>
                            </div>
                            <p class="text-on-surface-variant font-body-md text-sm mb-3 dark:text-[#c4c6ce]">${w.role}</p>
                            <div class="flex gap-2 mb-4 flex-wrap">
                                <span class="bg-surface-container px-2.5 py-1 rounded-lg text-label-sm text-on-surface-variant border border-outline-variant/20 text-xs dark:bg-[#1e3a5f] dark:text-[#c4c6ce] dark:border-[#3b5068]">${w.experience}+ Yrs Exp</span>
                                <span class="bg-surface-container px-2.5 py-1 rounded-lg text-label-sm text-on-surface-variant border border-outline-variant/20 text-xs dark:bg-[#1e3a5f] dark:text-[#c4c6ce] dark:border-[#3b5068]">${w.specialty}</span>
                            </div>
                        </div>
                        <div class="flex items-center justify-between pt-4 border-t border-outline-variant/30 mt-auto dark:border-[#3b5068]">
                            <div class="flex flex-col">
                                <span class="text-[9px] text-outline uppercase font-bold tracking-wider dark:text-[#a0a3ab]">Estimated Rate</span>
                                <span class="text-primary font-headline-md font-bold text-base dark:text-white">${currentCurrencySymbol}${w.rateMin}</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <!-- Chat Button -->
                                <button onclick="event.stopPropagation(); alert('Opening chat with ${w.name}...')" class="w-10 h-10 rounded-full border border-green-500/30 text-green-600 bg-green-50 hover:bg-green-100 flex items-center justify-center transition-colors dark:text-green-300 dark:bg-green-900/40">
                                    <span class="material-symbols-outlined text-lg">chat</span>
                                </button>
                                <!-- Hire Button -->
                                <button onclick="event.stopPropagation(); navigateTo('profile', {id: '${w.id}'})" class="bg-[#004bb0] hover:bg-[#003885] text-white px-4 py-2.5 rounded-xl font-label-md transition-all font-bold text-xs flex items-center gap-1">
                                    <span class="material-symbols-outlined text-sm">phone</span>
                                    Hire
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join("");
    };

    // Initial render
    renderBatch();

    // Start rotation if more than 4 workers
    if (WORKER_DB.length > 4) {
        rotationIntervalId = setInterval(() => {
            currentRotationIndex += 4;
            if (currentRotationIndex >= WORKER_DB.length) {
                currentRotationIndex = 0; // Loop back
            }
            renderBatch();
        }, 10000); // 10 seconds
    }
}

function setupHomeSearchListeners() {
    const input = document.getElementById("hero-search-input");
    if (!input) return;
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            triggerHeroSearch();
        }
    });
}

// ----------------------------------------------------
// Home Page View Logic
// ----------------------------------------------------
function triggerHeroSearch() {
    const input = document.getElementById("hero-search-input");
    if (!input) return;
    const val = input.value.trim();
    navigateTo("marketplace", { search: val });
}

/* =========================================================================
   MARKETPLACE VIEW LOGICS
   ========================================================================= */
function setupMarketplaceFilters() {
    const searchBar = document.getElementById("marketplace-search-bar");
    const categorySelect = document.getElementById("marketplace-category-select");
    const budgetRange = document.getElementById("marketplace-budget-range");
    const manualMin = document.getElementById("manual-min-budget");
    const manualMax = document.getElementById("manual-max-budget");

    // Apply currency
    const currency = currentCurrencySymbol;
    document.querySelectorAll(".currency-symbol").forEach(el => {
        el.textContent = currency;
    });
    const rangeMinLabels = document.querySelectorAll(".range-min-label");
    const rangeMaxLabels = document.querySelectorAll(".range-max-label");
    if (rangeMinLabels.length) rangeMinLabels.forEach(el => el.textContent = `Min: ${currency}${currentFilters.budgetMin}`);
    if (rangeMaxLabels.length) rangeMaxLabels.forEach(el => el.textContent = `Max: ${currency}${currentFilters.budgetMax}`);

    // Mobile inputs
    const mobileSearchBar = document.getElementById("mobile-search-bar");
    const mobileCategorySelect = document.getElementById("mobile-category-select");
    const mobileBudgetRange = document.getElementById("mobile-budget-range");

    if (searchBar) {
        searchBar.value = currentFilters.search;
        // Sync header input keypresses
        searchBar.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                currentFilters.search = searchBar.value.trim();
                applyFilters();
            }
        });
    }

    if (categorySelect) {
        categorySelect.value = currentFilters.trade;
        categorySelect.addEventListener("change", () => {
            currentFilters.trade = categorySelect.value;
            applyFilters();
        });
    }

    if (budgetRange) {
        budgetRange.value = currentFilters.budgetMax;
        if (manualMax) manualMax.value = currentFilters.budgetMax;
        if (manualMin) manualMin.value = currentFilters.budgetMin;

        budgetRange.addEventListener("input", (e) => {
            const val = e.target.value;
            if (manualMax) manualMax.value = val;
            currentFilters.budgetMax = parseInt(val);
        });

        if (manualMin) {
            manualMin.addEventListener("change", (e) => {
                let val = parseInt(e.target.value) || 0;
                if (val > currentFilters.budgetMax) val = currentFilters.budgetMax;
                currentFilters.budgetMin = val;
                e.target.value = val;
                applyFilters();
            });
        }
        if (manualMax) {
            manualMax.addEventListener("change", (e) => {
                let val = parseInt(e.target.value) || 2000;
                if (val < currentFilters.budgetMin) val = currentFilters.budgetMin;
                currentFilters.budgetMax = val;
                e.target.value = val;
                budgetRange.value = val;
                applyFilters();
            });
        }
    }

    // Sync mobile widgets if present
    if (mobileSearchBar) mobileSearchBar.value = currentFilters.search;
    if (mobileCategorySelect) mobileCategorySelect.value = currentFilters.trade;
    if (mobileBudgetRange) {
        mobileBudgetRange.value = currentFilters.budgetMax;
        const mobDisp = document.getElementById("mobile-range-max-display");
        if (mobDisp) mobDisp.textContent = `Max: ₹${currentFilters.budgetMax}`;
        mobileBudgetRange.addEventListener("input", (e) => {
            const val = e.target.value;
            if (mobDisp) mobDisp.textContent = `Max: ₹${val}`;
            currentFilters.budgetMax = parseInt(val);
        });
    }
}

function toggleMobileFilters() {
    const content = document.getElementById("mobile-filter-content");
    if (content) {
        content.classList.toggle("hidden");
    }
}

function applyFilters(isMobile = false) {
    if (isMobile) {
        const mobSearch = document.getElementById("mobile-search-bar");
        const mobCat = document.getElementById("mobile-category-select");
        if (mobSearch) currentFilters.search = mobSearch.value.trim();
        if (mobCat) currentFilters.trade = mobCat.value;
    } else {
        const searchBar = document.getElementById("marketplace-search-bar");
        if (searchBar) currentFilters.search = searchBar.value.trim();
    }

    navigateTo("marketplace", {
        search: currentFilters.search,
        trade: currentFilters.trade,
        budgetMin: currentFilters.budgetMin,
        budgetMax: currentFilters.budgetMax,
        sortBy: currentFilters.sortBy
    });
}

function sortWorkers() {
    const select = document.getElementById("marketplace-sort-select");
    if (select) {
        currentFilters.sortBy = select.value;
        renderMarketplaceWorkers();
    }
}

// Smart Fuzzy Search (Typo Tolerance & Case Insensitivity)
function fuzzyMatch(pattern, text) {
    if (!pattern) return true;
    if (!text) return false;
    pattern = pattern.toLowerCase();
    text = text.toLowerCase();
    
    // Direct inclusion (very fast for exact or substring matches)
    if (text.includes(pattern)) return true;
    
    // Split query by spaces and check if each word fuzzy-matches any word in the text
    const patternWords = pattern.split(/\s+/).filter(w => w.length > 0);
    const textWords = text.split(/\s+/).filter(w => w.length > 0);
    
    if (patternWords.length === 0) return true;
    
    // Levenshtein distance function
    const getLevenshteinDistance = (a, b) => {
        const matrix = [];
        for (let i = 0; i <= b.length; i++) {
            matrix[i] = [i];
        }
        for (let j = 0; j <= a.length; j++) {
            matrix[0][j] = j;
        }
        for (let i = 1; i <= b.length; i++) {
            for (let j = 1; j <= a.length; j++) {
                if (b.charAt(i - 1) === a.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1, // substitution
                        Math.min(matrix[i][j - 1] + 1, // insertion
                        matrix[i - 1][j] + 1) // deletion
                    );
                }
            }
        }
        return matrix[b.length][a.length];
    };

    // Check if every pattern word has a close match in the text words
    for (let pWord of patternWords) {
        let maxAllowedDistance = pWord.length <= 3 ? 0 : (pWord.length <= 5 ? 1 : 2);
        let wordMatched = false;
        
        for (let tWord of textWords) {
            // First check substring (e.g. pattern "hack" in "hacker")
            if (tWord.includes(pWord)) {
                wordMatched = true;
                break;
            }
            // Then check Levenshtein distance
            if (Math.abs(tWord.length - pWord.length) <= maxAllowedDistance) {
                let dist = getLevenshteinDistance(pWord, tWord);
                if (dist <= maxAllowedDistance) {
                    wordMatched = true;
                    break;
                }
            }
        }
        
        if (!wordMatched) return false; // This pattern word wasn't found (even with typos)
    }
    
    return true; // All words in the search query had a fuzzy match
}

function renderMarketplaceWorkers() {
    const container = document.getElementById("marketplace-workers-grid");
    const countDisplay = document.getElementById("marketplace-results-count");
    if (!container) return;

    // Filter database
    let filtered = WORKER_DB.filter(worker => {
        // Trade match
        const mainTrades = ['construction', 'driver', 'electrician', 'helper'];
        const matchesTrade = (currentFilters.trade === "all") || 
                             (currentFilters.trade === "other" && !mainTrades.includes(worker.trade)) ||
                             (worker.trade === currentFilters.trade);

        // Budget match
        const matchesBudget = worker.rateMin >= currentFilters.budgetMin && worker.rateMin <= currentFilters.budgetMax;

        // Keyword Search match (matches name, role, trade, specialty, location, or bio)
        const query = currentFilters.search;
        const matchesSearch = !query ||
            fuzzyMatch(query, worker.name) ||
            fuzzyMatch(query, worker.role) ||
            fuzzyMatch(query, worker.trade) ||
            fuzzyMatch(query, worker.specialty) ||
            fuzzyMatch(query, worker.location) ||
            fuzzyMatch(query, worker.bio);

        return matchesTrade && matchesBudget && matchesSearch;
    });

    // Sort database
    if (currentFilters.sortBy === "rating") {
        filtered.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
    } else if (currentFilters.sortBy === "experience") {
        filtered.sort((a, b) => parseInt(b.experience) - parseInt(a.experience));
    } else if (currentFilters.sortBy === "budget-asc") {
        filtered.sort((a, b) => a.rateMin - b.rateMin);
    } else if (currentFilters.sortBy === "budget-desc") {
        filtered.sort((a, b) => b.rateMin - a.rateMin);
    }

    if (countDisplay) {
        countDisplay.textContent = `Showing ${filtered.length} verified professionals near you`;
    }

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="col-span-full py-16 text-center text-on-surface-variant bg-white rounded-2xl border border-dashed border-outline-variant/40 dark:text-[#c4c6ce] dark:bg-[#0a2540]">
                <span class="material-symbols-outlined text-5xl text-outline mb-2 dark:text-[#a0a3ab]">person_search</span>
                <p class="font-headline-md text-primary font-bold dark:text-white">No Professionals Found</p>
                <p class="text-sm mt-1">Try relaxing your search terms or expanding your daily budget slider.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map(w => `
        <div class="bg-white rounded-[24px] overflow-hidden card-shadow group border border-outline-variant/30 hover:border-secondary hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col justify-between h-[450px] dark:bg-[#0a2540] dark:border-[#3b5068]" onclick="navigateTo('profile', {id: '${w.id}'})">
            <div class="flex flex-col h-full justify-between">
                <div class="relative h-48 overflow-hidden bg-surface-container-low dark:bg-[#0a2540]">
                    <img class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="${w.name}" src="${w.avatar}" onerror="this.onerror=null; this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(w.name || 'Worker')}&background=random&size=150';"/>
                    <!-- Status Badge -->
                    <div class="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm dark:bg-[#0a2540]/95">
                        <span class="w-2 h-2 rounded-full ${w.id === 'sarah' || w.id === 'liam' ? 'bg-gray-400' : 'bg-green-500 pulse-live'}"></span>
                        <span class="text-[10px] font-bold uppercase text-on-surface dark:text-white">${w.id === 'sarah' || w.id === 'liam' ? 'Offline' : 'Online'}</span>
                    </div>
                    <!-- Favorite Button -->
                    <button onclick="event.stopPropagation(); this.classList.toggle('active-favorite');" class="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-2 rounded-full shadow-sm hover:scale-110 active:scale-95 transition-all text-on-surface-variant hover:text-red-500 dark:bg-[#0a2540]/90 dark:text-[#c4c6ce]">
                        <span class="material-symbols-outlined text-lg" style="font-variation-settings: 'FILL' 0;">favorite</span>
                    </button>
                </div>
                <div class="p-6 flex-grow flex flex-col justify-between">
                    <div>
                        <div class="flex justify-between items-start mb-2">
                            <h3 class="font-headline-md text-primary font-bold text-lg leading-tight hover:text-secondary dark:text-white">${w.name}</h3>
                            <div class="flex items-center gap-1 text-secondary font-bold text-sm">
                                <span class="material-symbols-outlined text-base" style="font-variation-settings: 'FILL' 1;">star</span>
                                <span>${w.rating}</span>
                            </div>
                        </div>
                        <p class="text-on-surface-variant font-body-md text-sm mb-3 dark:text-[#c4c6ce]">${w.role}</p>
                        <div class="flex gap-2 mb-4 flex-wrap">
                            <span class="bg-surface-container px-2.5 py-1 rounded-lg text-label-sm text-on-surface-variant border border-outline-variant/20 text-xs dark:bg-[#1e3a5f] dark:text-[#c4c6ce] dark:border-[#3b5068]">${w.experience}+ Yrs Exp</span>
                            <span class="bg-surface-container px-2.5 py-1 rounded-lg text-label-sm text-on-surface-variant border border-outline-variant/20 text-xs dark:bg-[#1e3a5f] dark:text-[#c4c6ce] dark:border-[#3b5068]">${w.specialty}</span>
                        </div>
                    </div>
                    <div class="flex items-center justify-between pt-4 border-t border-outline-variant/30 mt-auto dark:border-[#3b5068]">
                        <div class="flex flex-col">
                            <span class="text-[9px] text-outline uppercase font-bold tracking-wider dark:text-[#a0a3ab]">Estimated Rate</span>
                            <span class="text-primary font-headline-md font-bold text-base dark:text-white">${currentCurrencySymbol}${w.rateMin}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <!-- Chat Button -->
                            <button onclick="event.stopPropagation(); alert('Opening chat with ${w.name}...')" class="w-10 h-10 rounded-full border border-green-500/30 text-green-600 bg-green-50 hover:bg-green-100 flex items-center justify-center transition-colors dark:text-green-300 dark:bg-green-900/40">
                                <span class="material-symbols-outlined text-lg">chat</span>
                            </button>
                            <!-- Hire Button -->
                            <button onclick="event.stopPropagation(); navigateTo('profile', {id: '${w.id}'})" class="bg-[#004bb0] hover:bg-[#003885] text-white px-4 py-2.5 rounded-xl font-label-md transition-all font-bold text-xs flex items-center gap-1">
                                <span class="material-symbols-outlined text-sm">phone</span>
                                Hire
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join("");
}

/* =========================================================================
   WORKER DETAIL VIEW LOGICS
   ========================================================================= */
function renderWorkerProfile(worker) {
    if (!worker) {
        navigateTo('home');
        return;
    }
    
    const workerId = worker.id || worker._id;

    // Bind elements
    const avatar = document.getElementById("profile-avatar");
    const name = document.getElementById("profile-name");
    const skill = document.getElementById("profile-skill");
    const experience = document.getElementById("profile-experience");
    const location = document.getElementById("profile-location");
    const bio = document.getElementById("profile-bio");
    const phone = document.getElementById("profile-phone");
    const email = document.getElementById("profile-email");
    const rating = document.getElementById("profile-rating");
    const jobs = document.getElementById("profile-jobs");
    const waBtn = document.getElementById("profile-whatsapp-btn");
    const waText = document.getElementById("whatsapp-btn-text");

    if (avatar) avatar.src = worker.avatar;
    if (name) name.textContent = worker.name;
    if (skill) skill.textContent = worker.role;
    if (experience) experience.textContent = `${worker.experience}+ Years`;
    if (location) location.textContent = worker.location;
    if (bio) bio.textContent = worker.bio;
    if (phone) phone.textContent = worker.phone;
    if (email) email.textContent = worker.email;
    if (rating) rating.textContent = worker.rating;
    if (jobs) jobs.textContent = worker.jobsDone;

    if (waBtn && worker.phone) {
        const clearPhone = String(worker.phone).replace(/[^0-9]/g, "");
        waBtn.href = `https://wa.me/${clearPhone}`;
    }
    if (waText && worker.name) {
        waText.textContent = `Message ${String(worker.name).split(' ')[0]}`;
    }

    const editBtn = document.getElementById("edit-profile-btn");
    const deleteBtn = document.getElementById("delete-profile-btn");
    const quickEditBtn = document.getElementById("quick-edit-avatar-btn");
    const rateBtn = document.getElementById("rate-worker-btn");
    if (editBtn) {
        const myProfileId = localStorage.getItem('myProfileId');
        if (String(workerId) === String(myProfileId)) {
            editBtn.style.display = 'flex';
            editBtn.onclick = () => navigateTo('edit-profile', { id: workerId });
            if (deleteBtn) deleteBtn.style.display = 'flex';
            if (quickEditBtn) quickEditBtn.style.display = 'flex';
            if (rateBtn) rateBtn.style.display = 'none'; // Cannot rate yourself
        } else {
            editBtn.style.display = 'none';
            if (deleteBtn) deleteBtn.style.display = 'none';
            if (quickEditBtn) quickEditBtn.style.display = 'none';
            if (rateBtn) rateBtn.style.display = 'flex';
        }
    }

    // Saved State sync
    updateSaveWorkerUI(workerId);
}

function updateSaveWorkerUI(workerId) {
    const icon = document.getElementById("save-icon");
    const text = document.getElementById("save-text");
    if (!icon || !text) return;

    if (savedWorkers.includes(workerId)) {
        icon.classList.remove("text-outline");
        icon.classList.add("text-red-500");
        icon.style.fontVariationSettings = "'FILL' 1";
        text.textContent = "Saved";
        text.classList.add("text-red-600");
    } else {
        icon.classList.add("text-outline");
        icon.classList.remove("text-red-500");
        icon.style.fontVariationSettings = "'FILL' 0";
        text.textContent = "Save";
        text.classList.remove("text-red-600");
    }
}

function toggleSaveWorker() {
    const rawHash = window.location.hash || "#home";
    const queryStr = rawHash.split('?')[1];
    if (!queryStr) return;

    // Extract ID
    const workerId = queryStr.split('&').find(p => p.startsWith('id='))?.split('=')[1];
    if (!workerId) return;

    if (savedWorkers.includes(workerId)) {
        savedWorkers = savedWorkers.filter(id => id !== workerId);
    } else {
        savedWorkers.push(workerId);
    }

    localStorage.setItem("savedWorkers", JSON.stringify(savedWorkers));
    updateSaveWorkerUI(workerId);
}

/* =========================================================================
   LOGIN & SIGN UP VIEW LOGICS
   ========================================================================= */
function switchAuthTab(mode) {
    authMode = mode;
    const signupTab = document.getElementById('signup-tab');
    const loginTab = document.getElementById('login-tab');
    const formTitle = document.getElementById('form-title');
    const formSubtitle = document.getElementById('form-subtitle');
    const authBtnText = document.getElementById('auth-btn-text');

    if (!signupTab || !loginTab) return;

    if (mode === 'signup') {
        signupTab.classList.add('active-tab', 'text-primary');
        signupTab.classList.remove('text-on-surface-variant');
        loginTab.classList.remove('active-tab', 'text-primary');
        loginTab.classList.add('text-on-surface-variant');

        if (formTitle) formTitle.innerText = "Create your account";
        if (formSubtitle) formSubtitle.innerText = "Join the community today.";
        if (authBtnText) authBtnText.innerText = "Continue";
    } else {
        loginTab.classList.add('active-tab', 'text-primary');
        loginTab.classList.remove('text-on-surface-variant');
        signupTab.classList.remove('active-tab', 'text-primary');
        signupTab.classList.add('text-on-surface-variant');

        if (formTitle) formTitle.innerText = "Welcome back";
        if (formSubtitle) formSubtitle.innerText = "Log in to your existing account.";
        if (authBtnText) authBtnText.innerText = "Login";
    }
}

async function handleAuthSubmit(event) {
    event.preventDefault();
    alert("Authentication integration is pending real backend setup. Please use Registration to create a profile.");
}

async function handlePhoneSubmit(e) {
    if (e) e.preventDefault();
    alert("Phone OTP integration is pending real backend setup. Please use Registration to create a profile.");
}

/* =========================================================================
   REGISTER WORKER VIEW LOGICS
   ========================================================================= */
function handlePhotoUploadChange(input) {
    const label = document.getElementById("photo-upload-label");
    const sublabel = document.getElementById("photo-upload-sublabel");
    const uploadArea = input.closest(".custom-upload");

    if (input.files && input.files[0]) {
        const fileName = input.files[0].name;
        if (label) label.textContent = `File selected: ${fileName}`;
        if (sublabel) sublabel.textContent = "Click again to replace image";
        if (uploadArea) {
            uploadArea.style.borderColor = "#000f22";
            uploadArea.style.backgroundColor = "#fbf1f1";
        }
    }
}

async function handleRegistrationSubmit(event) {
    event.preventDefault();

    const fullName = document.getElementById("reg_full_name").value.trim();
    const phone = document.getElementById("reg_phone").value.trim();
    const email = document.getElementById("reg_email").value.trim();
    let trade = document.getElementById("reg_skill").value;
    if (trade === "other") {
        const customTrade = document.getElementById("reg_skill_custom")?.value.trim();
        if (customTrade) trade = customTrade;
    }
    let experienceVal = document.getElementById("reg_experience").value;
    if (experienceVal === "other") {
        const customExp = document.getElementById("reg_experience_custom")?.value.trim();
        if (customExp) experienceVal = customExp;
    }
    const location = document.getElementById("reg_location").value.trim();
    const budget = document.getElementById("reg_salary").value.trim();
    const jobsInput = document.getElementById("reg_jobs");
    const jobsDoneVal = jobsInput ? jobsInput.value.trim() : "0";
    const aboutInput = document.getElementById("reg_about");
    const bioVal = aboutInput && aboutInput.value.trim() !== "" ? aboutInput.value.trim() : `Professional registered worker. Highly motivated and ready to work in ${location}.`;

    let role = trade || "Worker";

    let avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName || 'Worker')}&background=random&size=150`;
    const photoInput = document.getElementById("reg-photo-upload");
    if (photoInput && photoInput.files && photoInput.files[0]) {
        try {
            avatarUrl = await window.fileToBase64(photoInput.files[0]);
        } catch (err) {
            console.error("Error reading file:", err);
        }
    }

    const id = currentUser ? currentUser.uid : `reg_${Date.now()}`;
    const newWorker = {
        id: id,
        name: fullName,
        role: role,
        trade: trade,
        location: location,
        rating: "5.0",
        reviews: "0",
        experience: experienceVal.replace(/\D/g, "") || "5",
        rate: `${currentCurrencySymbol}${budget}`,
        rateMin: parseInt(budget),
        rateMax: parseInt(budget),
        phone: phone,
        email: email,
        avatar: avatarUrl,
        specialty: "New Member",
        bio: bioVal,
        jobsDone: parseInt(jobsDoneVal) || 0
    };

    try {
        let savedId = newWorker.id;
        try {
            const response = await fetch("http://localhost:3000/workers", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: newWorker.name,
                    city: newWorker.location,
                    skill: newWorker.trade,
                    phone: newWorker.phone,
                    avatar: avatarUrl,
                    experience: newWorker.experience,
                    bio: newWorker.bio,
                    jobsDone: newWorker.jobsDone,
                    email: newWorker.email,
                    available: true
                })
            });
            if (response.ok) {
                const savedWorker = await response.json();
                savedId = savedWorker.id || savedWorker._id || newWorker.id;
            } else {
                console.warn("Backend not ok, falling back to mock mode");
                if (typeof WORKER_DB !== 'undefined') WORKER_DB.push(newWorker);
            }
        } catch (e) {
            console.warn("Fetch failed, mock mode activated", e);
            if (typeof WORKER_DB !== 'undefined') WORKER_DB.push(newWorker);
        }

        // Save My Profile ID to simulate login state
        localStorage.setItem("myProfileId", savedId);

        // Fallback: Save extended data that the backend ignores
        window.saveWorkerExtendedData(savedId, {
            experience: newWorker.experience,
            bio: newWorker.bio,
            jobsDone: newWorker.jobsDone,
            rateMin: newWorker.rateMin,
            rateMax: newWorker.rateMax,
            rate: newWorker.rate,
            email: newWorker.email,
            avatar: newWorker.avatar
        });

        alert("Registration Successful!");
        if (typeof window.sendNotification === 'function') {
            window.sendNotification("Welcome to LabourHub!", "Your professional profile has been successfully created. Start exploring jobs now.", "celebration");
        }

        navigateTo('profile', { id: savedId });
    } catch (e) {
        alert("Registration Failed: " + e.message);
    }
}

async function handleEditProfileSubmit(event) {
            event.preventDefault();

            const form = document.getElementById("worker-edit-form");
            const workerId = form.dataset.workerId;

            const workerIndex = WORKER_DB.findIndex(w => String(w.id || w._id) === String(workerId));
            if (workerIndex === -1) {
                alert("Worker not found!");
                return;
            }

            const fullName = document.getElementById("edit_full_name").value.trim();
            const phone = document.getElementById("edit_phone").value.trim();
            const email = document.getElementById("edit_email").value.trim();
            let trade = document.getElementById("edit_skill").value;
            if (trade === "other") {
                const customTrade = document.getElementById("edit_skill_custom")?.value.trim();
                if (customTrade) trade = customTrade;
            }
            let experienceVal = document.getElementById("edit_experience").value;
            if (experienceVal === "other") {
                const customExp = document.getElementById("edit_experience_custom")?.value.trim();
                if (customExp) experienceVal = customExp;
            }
            const location = document.getElementById("edit_location").value.trim();
            const budget = document.getElementById("edit_salary").value.trim();
            const jobsInput = document.getElementById("edit_jobs");
            const jobsDoneVal = jobsInput ? jobsInput.value.trim() : "0";
            const aboutInput = document.getElementById("edit_about");
            const bioVal = aboutInput && aboutInput.value.trim() !== "" ? aboutInput.value.trim() : `Professional registered worker. Highly motivated and ready to work in ${location}.`;

            let avatarUrl = WORKER_DB[workerIndex].avatar;
            const photoInput = document.getElementById("edit-photo-upload");
            if (photoInput && photoInput.files && photoInput.files[0]) {
                try {
                    avatarUrl = await window.fileToBase64(photoInput.files[0]);
                } catch (err) {
                    console.error("Error reading file:", err);
                }
            }

            if (avatarUrl) {
                localStorage.setItem(`avatar_${workerId}`, avatarUrl);
            }

            try {
                const updatedExtData = {
                    experience: experienceVal ? experienceVal.replace(/\D/g, "") : undefined,
                    bio: bioVal,
                    jobsDone: parseInt(jobsDoneVal) || 0,
                    rateMin: parseInt(budget),
                    rateMax: parseInt(budget),
                    rate: `${currentCurrencySymbol}${budget}`,
                    email: email,
                    avatar: avatarUrl
                };
                window.saveWorkerExtendedData(workerId, updatedExtData);

                const response = await fetch(`http://localhost:3000/workers/${workerId}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: fullName,
                        city: location,
                        skill: trade,
                        phone: phone,
                        avatar: avatarUrl,
                        experience: updatedExtData.experience,
                        bio: updatedExtData.bio,
                        jobsDone: updatedExtData.jobsDone,
                        available: true
                    })
                });

                if (!response.ok) throw new Error("Failed to update profile on server");
                
                // Keep local DB updated so immediate render works
                WORKER_DB[workerIndex] = {
                    ...WORKER_DB[workerIndex],
                    name: fullName,
                    trade: trade || WORKER_DB[workerIndex].trade,
                    role: trade || WORKER_DB[workerIndex].role,
                    location: location,
                    experience: experienceVal ? experienceVal.replace(/\D/g, "") : WORKER_DB[workerIndex].experience,
                    rate: `${currentCurrencySymbol}${budget}`,
                    rateMin: parseInt(budget),
                    rateMax: parseInt(budget),
                    phone: phone,
                    email: email,
                    avatar: avatarUrl,
                    bio: bioVal,
                    jobsDone: parseInt(jobsDoneVal) || 0
                };

                alert("Profile Updated Successfully!");
                navigateTo('profile', { id: workerId });
            } catch(e) {
                alert("Update Failed: " + e.message);
            }
        }

        async function handleOwnerRegistrationSubmit(event) {
            event.preventDefault();

            const fullName = document.getElementById("reg_owner_name").value.trim();
            const businessName = document.getElementById("reg_business_name").value.trim();

            const ownerData = {
                name: fullName,
                businessName: businessName,
                createdAt: new Date().toISOString()
            };

            try {
                alert(`Registration Successful! Welcome to LabourHub, ${businessName}. Your owner profile has been created. (Mock)`);
                navigateTo('home');
            } catch (e) {
                alert("Owner Registration Failed: " + e.message);
            }
        }

        // Router Event Hooks
        window.addEventListener("hashchange", router);
        window.addEventListener("DOMContentLoaded", async () => {

            // LOAD WORKERS FROM LOCAL JSON
            try {
                const response = await fetch("http://localhost:3000/workers");
                const rawWorkers = await response.json();

                // Normalize backend data to fit frontend UI schema (handling missing fields)
                WORKER_DB = rawWorkers.map((w, index) => {
                    const savedAvatar = localStorage.getItem(`avatar_${w.id || w._id}`);
                    const extData = window.getWorkerExtendedData(w.id || w._id);
                    return {
                        ...w,
                        id: w.id || w._id || `worker-${index}`,
                        name: w.name || "Unknown Worker",
                        avatar: savedAvatar || extData.avatar || w.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(w.name || 'Worker')}&background=random&size=150`,
                        location: w.location || w.city || "Local",
                        trade: w.role ? w.role.toLowerCase() : (w.skill ? w.skill.toLowerCase() : "helper"),
                        role: w.role || w.skill || "Professional",
                        experience: extData.experience || w.experience || Math.floor(Math.random() * 5) + 1,
                        specialty: extData.specialty || w.specialty || w.role || w.skill || "General Work",
                        rateMin: extData.rateMin || w.rate_min || w.rateMin || 500,
                        rateMax: extData.rateMax || w.rate_max || w.rateMax || ((w.rate_min || 500)),
                        rate: extData.rate || w.rate || `${currentCurrencySymbol}${w.rate_min || 500}`,
                        totalRatingScore: extData.totalRatingScore || w.totalRatingScore || 0,
                        ratingCount: extData.ratingCount || w.ratingCount || 0,
                        rating: extData.rating || (w.ratingCount ? (w.totalRatingScore / w.ratingCount).toFixed(1) : "New"),
                        bio: extData.bio || w.bio || "Hardworking professional ready to help.",
                        jobsDone: extData.jobsDone || parseInt(w.jobsDone) || 0
                    };
                });

                console.log("Workers loaded:", WORKER_DB);
                console.log("First worker:", WORKER_DB[0]);

            } catch (err) {
                console.error("Failed to load workers:", err);
            }

            // Navigate home if no route specified
            if (!window.location.hash) {
                navigateTo('home');
            } else {
                router();
            }

            // Initialize Dark Mode
            const savedTheme = localStorage.getItem('theme');

            if (savedTheme === 'dark') {
                document.documentElement.classList.remove('light');
                document.documentElement.classList.add('dark');

                setTimeout(() => {
                    const icon = document.getElementById('dark-mode-icon');
                    if (icon) {
                        icon.textContent = 'light_mode';
                    }
                }, 100);
            }
        });

        function toggleDarkMode() {
            const html = document.documentElement;
            const icon = document.getElementById('dark-mode-icon');
            if (html.classList.contains('dark')) {
                html.classList.remove('dark');
                html.classList.add('light');
                if (icon) icon.textContent = 'dark_mode';
                localStorage.setItem('theme', 'light');
            } else {
                html.classList.remove('light');
                html.classList.add('dark');
                if (icon) icon.textContent = 'light_mode';
                localStorage.setItem('theme', 'dark');
            }
        }

        // Expose functions to global window object for inline HTML event handlers
        // (needed since type="module" scopes variables)
        window.navigateTo = navigateTo;
        window.loginWithGoogle = loginWithGoogle;
        if (typeof sortWorkers !== 'undefined') window.sortWorkers = sortWorkers;
        if (typeof toggleMobileFilters !== 'undefined') window.toggleMobileFilters = toggleMobileFilters;
        if (typeof applyFilters !== 'undefined') window.applyFilters = applyFilters;
        if (typeof toggleSaveWorker !== 'undefined') window.toggleSaveWorker = toggleSaveWorker;
        if (typeof switchAuthTab !== 'undefined') window.switchAuthTab = switchAuthTab;
        if (typeof handleAuthSubmit !== 'undefined') window.handleAuthSubmit = handleAuthSubmit;
        if (typeof handlePhotoUploadChange !== 'undefined') window.handlePhotoUploadChange = handlePhotoUploadChange;
        if (typeof handleRegistrationSubmit !== 'undefined') window.handleRegistrationSubmit = handleRegistrationSubmit;
        if (typeof handleOwnerRegistrationSubmit !== 'undefined') window.handleOwnerRegistrationSubmit = handleOwnerRegistrationSubmit;
        if (typeof handleEditProfileSubmit !== 'undefined') window.handleEditProfileSubmit = handleEditProfileSubmit;
        if (typeof toggleDarkMode !== 'undefined') window.toggleDarkMode = toggleDarkMode;

        window.handleNavProfileClick = function() {
            const myProfileId = localStorage.getItem('myProfileId');
            if (myProfileId) {
                navigateTo('profile', { id: myProfileId });
            } else if (WORKER_DB && WORKER_DB.length > 0) {
                // For prototype purposes, show the first worker's profile if not registered
                navigateTo('profile', { id: WORKER_DB[0].id });
            } else {
                navigateTo('login');
            }
        };

        window.handleRoleChange = function (role) {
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

        window.handleCustomSelect = function (selectId, inputId) {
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

        window.handleRangeInput = function (type, isMobile = false) {
            const prefix = isMobile ? 'mobile-' : '';
            if (type === 'min') {
                const minVal = document.getElementById(prefix + 'range-min-input').value;
                currentFilters.budgetMin = minVal ? parseInt(minVal) : 0;
            } else if (type === 'max') {
                const maxVal = document.getElementById(prefix + 'range-max-input').value;
                currentFilters.budgetMax = maxVal ? parseInt(maxVal) : 2000;
            }
        };

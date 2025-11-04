// This file manages all updates to the HTML.
// It reads data from game.js and data.js, but does not
// change the game state.

// --- Pre-load Audio ---
const sounds = {
    clickChai: new Audio('assets/audio/click_chai.mp3'),
    coinRegister: new Audio('assets/audio/coin_register.mp3')
};

// --- DOM Element References ---
// We get all the elements we need to update once at the start.
const elements = {
    // Left Column
    coinCount: document.getElementById('coin-count'),
    cpsDisplay: document.getElementById('cps-display'),
    kettleButton: document.getElementById('kettle-button'),
    selfieBoostButton: document.getElementById('selfie-boost-button'),

    // Right Column
    tabs: document.querySelectorAll('.tab-button'),
    storePanels: document.querySelectorAll('.store-panel'),
    upgradesList: document.getElementById('upgrades-list'),
    assistantsList: document.getElementById('assistants-list'),
};

// --- Main UI Update Functions ---

/**
 * Updates the main coin and CPS counters.
 * @param {number} coins - The current number of coins.
 * @param {number} cps - The current coins per second.
 */
function updateCoinDisplay(coins, cps) {
    elements.coinCount.textContent = Math.floor(coins); // Show whole numbers
    elements.cpsDisplay.textContent = `per second: ${cps.toFixed(1)}`; // Show one decimal place
}

/**
 * Creates the initial buttons for all upgrades in the shop.
 */
function drawUpgrades() {
    // Clear any existing content
    elements.upgradesList.innerHTML = ''; 
    
    for (const upgradeId in allUpgrades) {
        const upgrade = allUpgrades[upgradeId];
        
        // Create the button element
        const button = document.createElement('button');
        button.className = 'upgrade';
        button.id = upgrade.id; // Set the ID for our click listener
        
        // Store the *base* cost. We'll calculate the discount
        // in real-time in updateStoreAvailability.
        button.dataset.baseCost = upgrade.cost;
        
        // Set the text content
        button.innerHTML = `
            <strong>${upgrade.name}</strong>
            <small>${upgrade.description}</small>
            <span id="cost-${upgrade.id}">Cost: ${upgrade.cost}</span>
        `;
        
        // Add the new button to the list
        elements.upgradesList.appendChild(button);
    }
}

/**
 * Creates the initial items for all assistants in the shop.
 */
function drawAssistants() {
    elements.assistantsList.innerHTML = '';
    
    for (const assistantId in allAssistants) {
        const assistant = allAssistants[assistantId];
        
        // Create the main div for the item
        const div = document.createElement('div');
        div.className = 'assistant';
        div.id = assistant.id; // Set the ID for our click listener
        
        // Store the *base* cost. The actual cost will be updated.
        div.dataset.baseCost = assistant.baseCost;
        
        div.innerHTML = `
            <div class="assistant-avatar">
                <img src="${assistant.avatar}" alt="${assistant.name}">
            </div>
            <div class="assistant-info">
                <strong>${assistant.name}</strong>
                <small>${assistant.description}</small>
                <span id="cost-${assistant.id}">Cost: ${assistant.baseCost}</span>
            </div>
            <div id="count-${assistant.id}" class="assistant-count">0</div>
        `;
        
        elements.assistantsList.appendChild(div);
    }
}

// --- Dynamic UI Update Functions ---

/**
 * Updates the displayed cost and count for a specific assistant.
 * @param {string} assistantId - The ID of the assistant (e.g., "raju")
 * @param {number} count - The new count to display
 * @param {number} nextCost - The cost of the *next* assistant
 */
function updateAssistantDisplay(assistantId, count, nextCost) {
    const countEl = document.getElementById(`count-${assistantId}`);
    const costEl = document.getElementById(`cost-${assistantId}`);
    
    if (countEl) {
        countEl.textContent = count;
    }
    if (costEl) {
        costEl.textContent = `Cost: ${nextCost}`;
    }
}

/**
 * Shows a brief "pop" animation on the kettle.
 */
function showClickAnimation() {
    elements.kettleButton.classList.add('clicked');
    
    // Remove the class after the animation finishes (100ms)
    setTimeout(() => {
        elements.kettleButton.classList.remove('clicked');
    }, 100); // Must match the transition time in style.css
}

/**
 * Adds click listeners to the store tabs to switch panels.
 */
function initTabs() {
    elements.tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Get the target panel from the tab's "data-tab" attribute
            const target = tab.dataset.tab; // e.g., "upgrades"
            
            // Remove 'active' from all tabs and panels
            elements.tabs.forEach(t => t.classList.remove('active'));
            elements.storePanels.forEach(p => p.classList.remove('active'));
            
            // Add 'active' to the clicked tab and the target panel
            tab.classList.add('active');
            document.getElementById(target + '-list').classList.add('active');
        });
    });
}

/**
 * Grays out buttons we can't afford.
 * @param {object} state - The entire game state from getGameState().
 */
function updateStoreAvailability(state) {
    const currentCoins = state.coins;
    
    // Check Upgrades
    elements.upgradesList.querySelectorAll('.upgrade').forEach(button => {
        // Get the discounted cost
        const baseCost = parseInt(button.dataset.baseCost, 10);
        const actualCost = Math.floor(baseCost * state.costReduction);
        
        // Update the cost display in real-time
        const costEl = document.getElementById(`cost-${button.id}`);
        if (costEl) {
            costEl.textContent = `Cost: ${actualCost}`;
        }
        
        if (currentCoins >= actualCost) {
            button.classList.remove('disabled');
        } else {
            button.classList.add('disabled');
        }
    });

    // Check Assistants
    elements.assistantsList.querySelectorAll('.assistant').forEach(div => {
        // We get the *current* cost from the span, which is
        // updated by our game loop in main.js
        const costEl = document.getElementById(`cost-${div.id}`);
        const cost = parseInt(costEl.textContent.replace('Cost: ', ''), 10);
        
        if (currentCoins >= cost) {
            div.classList.remove('disabled');
        } else {
            div.classList.add('disabled');
        }
    });
}

/**
 * Hides a purchased upgrade from the store.
 * @param {string} upgradeId - The ID of the upgrade to hide.
 */
function hidePurchasedUpgrade(upgradeId) {
    const upgradeEl = document.getElementById(upgradeId);
    if (upgradeEl) {
        upgradeEl.style.display = 'none'; // Hide it
    }
}

/**
 * Updates the Selfie Boost button text, visibility, and disabled state.
 */
function updateSelfieBoostButton() {
    const button = elements.selfieBoostButton;
    const state = getGameState(); // Get the latest state
    
    if (!state.boost_selfie_unlocked) {
        button.classList.add('hidden'); // Keep it hidden
        return;
    }
    
    // If we're here, it's unlocked. Show it.
    button.classList.remove('hidden');

    if (state.boost_selfie_active) {
        // Boost is active
        const timeLeft = Math.ceil((state.boost_selfie_end_time - Date.now()) / 1000);
        button.textContent = `HYPE! (${timeLeft}s)`;
        button.disabled = true;
    } else if (Date.now() < state.boost_selfie_cooldown_end_time) {
        // On cooldown
        const timeLeft = Math.ceil((state.boost_selfie_cooldown_end_time - Date.now()) / 1000);
        button.textContent = `Cooldown (${timeLeft}s)`;
        button.disabled = true;
    } else {
        // Ready to use
        button.textContent = "Start Hype! 🤳";
        button.disabled = false;
    }
}

/**
 * Plays the "meme" animation and sound for a hired assistant.
 * @param {string} assistantId - The ID of the assistant (e.g., "raju")
 */
function playAssistantAnimation(assistantId) {
    const assistant = allAssistants[assistantId];
    if (!assistant) return;

    // 1. Create the Animation Div (common setup)
    const animDiv = document.createElement('div');
    animDiv.classList.add('assistant-meme-base');
    animDiv.style.backgroundImage = `url(${assistant.avatar})`;
    
    if (assistantId !== 'modi' && assistantId !== 'amit') {
        animDiv.style.top = `${Math.random() * (window.innerHeight - 100)}px`;
        animDiv.style.left = `${Math.random() * (window.innerWidth - 100)}px`;
    }

    // 2. Create the Audio
    const audio = new Audio(assistant.sound);

    // 3. Set up the cleanup listener (works for all)
    animDiv.addEventListener('animationend', () => {
        if (animDiv.parentNode) {
            document.body.removeChild(animDiv);
        }
        audio.pause();
        audio.currentTime = 0;
    });

    // 4. Handle fixed vs. dynamic animations
    if (assistantId === 'adani' || assistantId === 'modi') {
        // --- FIXED DURATION ---
        animDiv.classList.add(assistant.animationClass);
        document.body.appendChild(animDiv);
        audio.play().catch(e => console.error("Error playing sound:", e));
    } else {
        // --- DYNAMIC DURATION (Raju, Amit) ---
        audio.addEventListener('loadedmetadata', () => {
            const duration = audio.duration;
            animDiv.style.animationDuration = `${duration}s`;
            animDiv.classList.add(assistant.animationClass);
            document.body.appendChild(animDiv);
            audio.play().catch(e => console.error("Error playing sound:", e));
        });
        audio.load();
    }
}

// --- NEW FUNCTIONS ---

/**
 * Plays the kettle click sound.
 */
function playClickSound() {
    sounds.clickChai.currentTime = 0; // Rewind to start in case of rapid clicks
    sounds.clickChai.play().catch(e => console.error("Error playing click sound:", e));
}

/**
 * Plays the purchase sound.
 */
function playPurchaseSound() {
    sounds.coinRegister.currentTime = 0;
    sounds.coinRegister.play().catch(e => console.error("Error playing purchase sound:", e));
}
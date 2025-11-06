// This file manages all updates to the HTML.
// It reads data from game.js and data.js, but does not
// change the game state.

// --- Pre-load Audio ---
const sounds = {
    clickChai: new Audio('assets/audio/click_chai.mp3'),
    coinRegister: new Audio('assets/audio/coin_register.mp3'),
    themeMusic: new Audio('assets/audio/theme_music.mp3')
};
sounds.themeMusic.loop = true;

// This flag ensures we only try to start the music once
let themeMusicStarted = false;

// --- NEW COUNTER ---
// This tracks how many meme sounds are playing
let activeMemeSounds = 0;

// --- DOM Element References ---
const elements = {
    // Left Column
    coinCount: document.getElementById('coin-count'),
    cpsDisplay: document.getElementById('cps-display'),
    prestigeBonusDisplay: document.getElementById('prestige-bonus-display'),
    kettleButton: document.getElementById('kettle-button'),
    selfieBoostButton: document.getElementById('selfie-boost-button'),

    // Right Column
    tabs: document.querySelectorAll('.tab-button'),
    storePanels: document.querySelectorAll('.store-panel'),
    upgradesList: document.getElementById('upgrades-list'),
    assistantsList: document.getElementById('assistants-list'),
    
    // Prestige Panel
    prestigeList: document.getElementById('prestige-list'),
    politicalCapitalDisplay: document.getElementById('political-capital-display'),
    prestigeGain: document.getElementById('prestige-gain'),
    prestigeButton: document.getElementById('prestige-button'),
    prestigeUpgradeStore: document.getElementById('prestige-upgrade-store'),
};

// --- Main UI Update Functions ---

/**
 * Updates the main coin and CPS counters.
 */
function updateCoinDisplay(coins, cps, prestigeBonus) {
    elements.coinCount.textContent = Math.floor(coins);
    elements.cpsDisplay.textContent = `per second: ${cps.toFixed(1)}`;
    elements.prestigeBonusDisplay.textContent = `Global Bonus: +${prestigeBonus.toFixed(0)}%`;
}

/**
 * Creates the initial buttons for all upgrades in the shop.
 */
function drawUpgrades() {
    elements.upgradesList.innerHTML = ''; 
    for (const upgradeId in allUpgrades) {
        const upgrade = allUpgrades[upgradeId];
        const button = document.createElement('button');
        button.className = 'upgrade';
        button.id = upgrade.id;
        button.dataset.baseCost = upgrade.cost;
        button.innerHTML = `
            <strong>${upgrade.name}</strong>
            <small>${upgrade.description}</small>
            <span id="cost-${upgrade.id}">Cost: ${upgrade.cost}</span>
        `;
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
        const div = document.createElement('div');
        div.className = 'assistant';
        div.id = assistant.id;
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

/**
 * Creates the initial buttons for the Prestige Skill Tree.
 */
function drawPrestigeUpgrades() {
    const store = elements.prestigeUpgradeStore;
    store.innerHTML = '<h3>Political Skill Tree</h3>'; // Clear/reset header
    
    for (const upgradeId in allPrestigeUpgrades) {
        const upgrade = allPrestigeUpgrades[upgradeId];
        const button = document.createElement('button');
        button.className = 'prestige-upgrade';
        button.id = upgrade.id;
        button.dataset.cost = upgrade.cost;
        
        button.innerHTML = `
            <strong>${upgrade.name}</strong>
            <small>${upgrade.description}</small>
            <span>Cost: ${upgrade.cost} ☕️</span>
        `;
        store.appendChild(button);
    }
}

// --- Dynamic UI Update Functions ---

function updateAssistantDisplay(assistantId, count, nextCost) {
    const countEl = document.getElementById(`count-${assistantId}`);
    const costEl = document.getElementById(`cost-${assistantId}`);
    if (countEl) countEl.textContent = count;
    if (costEl) costEl.textContent = `Cost: ${nextCost}`;
}

function showClickAnimation() {
    elements.kettleButton.classList.add('clicked');
    setTimeout(() => {
        elements.kettleButton.classList.remove('clicked');
    }, 100);
}

function initTabs() {
    elements.tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;
            elements.tabs.forEach(t => t.classList.remove('active'));
            elements.storePanels.forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(target + '-list').classList.add('active');
        });
    });
}

/**
 * Grays out buttons we can't afford.
 */
function updateStoreAvailability(gameData) {
    const currentCoins = gameData.coins;
    
    // Check Upgrades
    elements.upgradesList.querySelectorAll('.upgrade').forEach(button => {
        const baseCost = parseInt(button.dataset.baseCost, 10);
        const actualCost = Math.floor(baseCost * gameData.costReduction);
        
        const costEl = document.getElementById(`cost-${button.id}`);
        if (costEl) costEl.textContent = `Cost: ${actualCost}`;
        
        button.disabled = currentCoins < actualCost;
    });

    // Check Assistants
    elements.assistantsList.querySelectorAll('.assistant').forEach(div => {
        const costEl = document.getElementById(`cost-${div.id}`);
        // Need to calculate the true cost to check availability
        const currentCost = getAssistantNextCost(div.id);
        costEl.textContent = `Cost: ${currentCost}`;
        
        div.classList.toggle('disabled', currentCoins < currentCost);
    });
}

function hidePurchasedUpgrade(upgradeId) {
    const upgradeEl = document.getElementById(upgradeId);
    if (upgradeEl) upgradeEl.style.display = 'none';
}

function updateSelfieBoostButton(gameData) {
    const button = elements.selfieBoostButton;
    if (!gameData.boost_selfie_unlocked) {
        button.classList.add('hidden');
        return;
    }
    
    button.classList.remove('hidden');

    if (gameData.boost_selfie_active) {
        const timeLeft = Math.ceil((gameData.boost_selfie_end_time - Date.now()) / 1000);
        button.textContent = `HYPE! (${timeLeft}s)`;
        button.disabled = true;
    } else if (Date.now() < gameData.boost_selfie_cooldown_end_time) {
        const timeLeft = Math.ceil((gameData.boost_selfie_cooldown_end_time - Date.now()) / 1000);
        button.textContent = `Cooldown (${timeLeft}s)`;
        button.disabled = true;
    } else {
        button.textContent = "Start Hype! 🤳";
        button.disabled = false;
    }
}

/**
 * Updates the Prestige tab UI.
 */
function updatePrestigeTab(prestigeData, coinsGained, canPrestige) {
    elements.politicalCapitalDisplay.textContent = prestigeData.politicalCapital;
    elements.prestigeGain.textContent = `${coinsGained} ☕️`;
    elements.prestigeButton.disabled = !canPrestige;
}

/**
 * Updates the Prestige Skill Tree UI.
 */
function updatePrestigeStoreAvailability(prestigeData) {
    elements.prestigeUpgradeStore.querySelectorAll('.prestige-upgrade').forEach(button => {
        const cost = parseInt(button.dataset.cost, 10);
        
        if (prestigeData.ownedUpgrades[button.id]) {
            // Player already owns this
            button.disabled = true;
            button.textContent = "Purchased";
        } else {
            // Player doesn't own it, check cost
            button.disabled = prestigeData.politicalCapital < cost;
        }
    });
}


/**
* Plays the "meme" animation and sound.
*/
function playAssistantAnimation(assistantId) {
    const assistant = allAssistants[assistantId];
    if (!assistant) return;

    // --- PAUSE THEME MUSIC (if it's the first sound) ---
    if (activeMemeSounds === 0 && themeMusicStarted) {
        sounds.themeMusic.pause();
    }
    activeMemeSounds++; // Increment counter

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
        if (animDiv.parentNode) document.body.removeChild(animDiv);
        audio.pause();
        audio.currentTime = 0;
        
        activeMemeSounds--; // Decrement counter
        
        // --- RESUME THEME MUSIC (if it's the *last* sound) ---
        if (activeMemeSounds === 0 && themeMusicStarted) {
            sounds.themeMusic.play().catch(e => console.error("Error resuming theme:", e));
        }
    });

    // 4. Handle fixed vs. dynamic animations
    if (assistantId === 'adani' || assistantId === 'modi') {
        animDiv.classList.add(assistant.animationClass);
        document.body.appendChild(animDiv);
        audio.play().catch(e => console.error("Error playing sound:", e));
    } else {
        audio.addEventListener('loadedmetadata', () => {
            animDiv.style.animationDuration = `${audio.duration}s`;
            animDiv.classList.add(assistant.animationClass);
            document.body.appendChild(animDiv);
            audio.play().catch(e => console.error("Error playing sound:", e));
        });
        audio.load();
    }
}

function playClickSound() {
    sounds.clickChai.currentTime = 0;
    sounds.clickChai.play().catch(e => console.error("Error playing click sound:", e));
}

function playPurchaseSound() {
    sounds.coinRegister.currentTime = 0;
    sounds.coinRegister.play().catch(e => console.error("Error playing purchase sound:", e));
}

/**
 * Starts the theme music. Called on the first user click.
 */
function startThemeMusic() {
    if (themeMusicStarted) return; // Don't run more than once
    
    sounds.themeMusic.play().catch(e => {
        console.error("Theme music failed to play:", e);
    });
    themeMusicStarted = true;
}
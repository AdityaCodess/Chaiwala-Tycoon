// This file is the entry point.
// It sets up event listeners and starts the game loop.

// --- Main Game Loop ---
let gameLoopInterval;

/**
 * The main "tick" function that runs once per second.
 */
function runGameLoop() {
    // 1. Run the game logic tick
    gameTick();

    // 2. Get the new game state
    const state = getGameState();

    // 3. Calculate effective values
    const effectiveCPS = state.coinsPerSecond * state.globalMultiplier;

    // 4. Update the UI
    updateCoinDisplay(state.coins, effectiveCPS);
    
    // 5. Update store availability (gray out buttons)
    updateStoreAvailability(state); // Pass the whole state

    // 6. Update assistant costs (since they change)
    for (const assistantId in allAssistants) {
        const nextCost = getAssistantNextCost(assistantId);
        const count = state.assistants[assistantId];
        updateAssistantDisplay(assistantId, count, nextCost);
    }
    
    // 7. Update boost button every second
    updateSelfieBoostButton();
}

// --- Event Handlers ---

/**
 * Handles clicks on the main kettle.
 */
function handleKettleClick() {
    clickChai();
    showClickAnimation();
    playClickSound(); // --- ADDED ---
    
    // Update display immediately after a click
    const state = getGameState();
    const effectiveCPS = state.coinsPerSecond * state.globalMultiplier;
    
    updateCoinDisplay(state.coins, effectiveCPS);
    updateStoreAvailability(state); // Check if we can afford things now
}

/**
 * Handles clicks inside the Upgrades panel (using event delegation).
 */
function handleUpgradeClick(event) {
    // Find the closest parent that is a .upgrade button
    const upgradeButton = event.target.closest('.upgrade');
    
    if (upgradeButton) {
        const upgradeId = upgradeButton.id;
        
        if (buyUpgrade(upgradeId)) {
            // Purchase was successful!
            playPurchaseSound(); // --- ADDED ---
            console.log("Purchased upgrade:", upgradeId);
            
            // Update UI
            if (allUpgrades[upgradeId].type !== 'multiplier') {
                // Hide one-time purchases (but not multipliers)
                hidePurchasedUpgrade(upgradeId);
            }
            const state = getGameState();
            const effectiveCPS = state.coinsPerSecond * state.globalMultiplier;
            updateCoinDisplay(state.coins, effectiveCPS);
        } else {
            // Not enough coins
            console.log("Could not purchase upgrade:", upgradeId);
        }
    }
}

/**
 * Handles clicks inside the Assistants panel (using event delegation).
 */
function handleAssistantClick(event) {
    const assistantDiv = event.target.closest('.assistant');
    
    if (assistantDiv) {
        const assistantId = assistantDiv.id;
        
        if (hireAssistant(assistantId)) {
            // Hire was successful!
            playPurchaseSound(); // --- ADDED ---
            console.log("Hired assistant:", assistantId);
            
            // --- PLAY THE MEME ANIMATION ---
            playAssistantAnimation(assistantId);
            
            // Update UI (the game loop will handle most of this)
            const state = getGameState();
            const nextCost = getAssistantNextCost(assistantId);
            const effectiveCPS = state.coinsPerSecond * state.globalMultiplier;
            
            updateAssistantDisplay(assistantId, state.assistants[assistantId], nextCost);
            updateCoinDisplay(state.coins, effectiveCPS);
        } else {
            console.log("Could not hire assistant:", assistantId);
        }
    }
}

/**
 * Handles clicks on the Selfie Boost button.
 */
function handleSelfieBoostClick() {
    if (activateSelfieBoost()) {
        // If activation was successful, update the button UI immediately
        updateSelfieBoostButton();
    }
}


// --- Game Initialization ---

/**
 * Sets up all initial event listeners and starts the game.
 */
function init() {
    // Get all the UI elements (defined in ui.js)
    const { kettleButton, upgradesList, assistantsList, selfieBoostButton } = elements;
    
    // 1. Draw the store items
    drawUpgrades();
    drawAssistants();
    
    // 2. Initialize the tabs
    initTabs();
    
    // 3. Set up event listeners
    kettleButton.addEventListener('click', handleKettleClick);
    upgradesList.addEventListener('click', handleUpgradeClick);
    assistantsList.addEventListener('click', handleAssistantClick);
    selfieBoostButton.addEventListener('click', handleSelfieBoostClick);
    
    // 4. Start the main game loop (runs once per second)
    gameLoopInterval = setInterval(runGameLoop, 1000);

    // 5. Run one initial update to show correct counts/costs
    runGameLoop();
    
    console.log("Chaiwala Tycoon initialized!");
}

// Wait for the HTML document to be fully loaded before starting
document.addEventListener('DOMContentLoaded', init);
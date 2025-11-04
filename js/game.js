// This file manages the game's state and logic.

// The main object that holds all the player's data.
let gameState = {
    coins: 11111110,
    coinsPerClick: 1,
    coinsPerSecond: 0,
    globalMultiplier: 1.0,  // For 'Atmanirbhar Cup'
    costReduction: 1.0,     // For 'Adani' (1.0 = no reduction)
    
    assistants: {
        "raju": 0,
        "amit": 0,
        "adani": 0,
        "modi": 0
    },
    upgrades: {}, // We'll store owned upgrade IDs here
    
    boost_selfie_unlocked: false,
    boost_selfie_active: false,
    boost_selfie_end_time: 0,       // Timestamp when the boost ends
    boost_selfie_cooldown_end_time: 0 // Timestamp when it can be used again
};

// --- CORE FUNCTIONS ---

/**
 * Called when the player clicks the kettle.
 */
function clickChai() {
    // Check if boost is active
    let clickValue = gameState.coinsPerClick;
    if (gameState.boost_selfie_active) {
        clickValue *= 3; // 3x multiplier!
    }
    
    // Apply global multiplier
    gameState.coins += (clickValue * gameState.globalMultiplier);
}

/**
 * Called when the player tries to buy an upgrade.
 */
function buyUpgrade(upgradeId) {
    const upgrade = allUpgrades[upgradeId];
    const actualCost = Math.floor(upgrade.cost * gameState.costReduction);

    // 1. Check if they have enough coins
    if (gameState.coins >= actualCost) {
        // 2. Check that they don't already own it
        if (!gameState.upgrades[upgradeId]) {
            // 3. Subtract coins
            gameState.coins -= actualCost;
            
            // 4. Mark as purchased
            gameState.upgrades[upgradeId] = true;
            
            // 5. Apply the effect
            applyUpgradeEffect(upgrade);
            
            return true; // Purchase was successful
        }
    }
    return false; // Purchase failed
}

/**
 * Called when the player tries to hire an assistant.
 */
function hireAssistant(assistantId) {
    const currentCost = calculateAssistantCost(assistantId);

    // 1. Check if they have enough coins
    if (gameState.coins >= currentCost) {
        // 2. Subtract coins
        gameState.coins -= currentCost;
        
        // 3. Add the assistant
        gameState.assistants[assistantId]++;
        
        // 4. Recalculate based on the new assistant
        const assistant = allAssistants[assistantId];
        if (assistant.type === 'cost_reduction') {
            recalculateCostReduction();
        } else {
            recalculateCPS();
        }
        
        return true; // Hire was successful
    }
    return false; // Hire failed
}

/**
 * The main game "tick", called once per second by main.js
 */
function gameTick() {
    // Add income from assistants, applying global multiplier
    gameState.coins += (gameState.coinsPerSecond * gameState.globalMultiplier);
    
    // Check if the selfie boost is active and needs to end
    if (gameState.boost_selfie_active && Date.now() > gameState.boost_selfie_end_time) {
        gameState.boost_selfie_active = false;
        console.log("Hype Boost ended.");
    }
}


// --- HELPER FUNCTIONS ---

/**
 * Applies the effect of a purchased upgrade.
 */
function applyUpgradeEffect(upgrade) {
    if (upgrade.type === 'click') {
        gameState.coinsPerClick += upgrade.effect;
    }
    
    if (upgrade.type === 'multiplier') {
        gameState.globalMultiplier += upgrade.effect;
    }
    
    if (upgrade.type === 'unlock' && upgrade.effect === 'boost_selfie') {
        gameState.boost_selfie_unlocked = true;
    }
}

/**
 * Recalculates the total Coins Per Second (CPS)
 * from all owned assistants.
 */
function recalculateCPS() {
    let totalCPS = 0;
    
    for (const assistantId in gameState.assistants) {
        if (allAssistants[assistantId].cps > 0) {
            const assistantData = allAssistants[assistantId];
            const count = gameState.assistants[assistantId];
            totalCPS += assistantData.cps * count;
        }
    }
    
    gameState.coinsPerSecond = totalCPS; // Store the *base* CPS
}

/**
 * Recalculates the total cost reduction multiplier.
 */
function recalculateCostReduction() {
    let reduction = 1.0; // Start at 100% (no reduction)
    
    const adaniData = allAssistants['adani'];
    const adaniCount = gameState.assistants['adani'];
    
    // Each Adani reduces cost by 1% (multiplicatively)
    // 1 -> 0.99, 2 -> 0.99 * 0.99 = 0.9801, etc.
    reduction = Math.pow(1.0 - adaniData.effect, adaniCount);
    
    gameState.costReduction = reduction;
}

/**
 * Calculates the cost of the *next* assistant.
 * Cost increases by 15% for each one you own.
 * This cost is *then* reduced by the global cost reduction.
 */
function calculateAssistantCost(assistantId) {
    const assistant = allAssistants[assistantId];
    const count = gameState.assistants[assistantId];
    
    // Use the formula: cost = baseCost * (1.15 ^ count)
    const baseCost = Math.floor(assistant.baseCost * Math.pow(1.15, count));
    
    // Apply Adani's discount
    const actualCost = Math.floor(baseCost * gameState.costReduction);
    
    return actualCost;
}

/**
 * Tries to activate the Selfie Hype Boost.
 */
function activateSelfieBoost() {
    // Check if it's unlocked, not already active, and not on cooldown
    if (gameState.boost_selfie_unlocked && 
        !gameState.boost_selfie_active && 
        Date.now() > gameState.boost_selfie_cooldown_end_time) 
    {
        // Activate!
        gameState.boost_selfie_active = true;
        gameState.boost_selfie_end_time = Date.now() + 30000; // 30 seconds
        gameState.boost_selfie_cooldown_end_time = Date.now() + 180000; // 3 minute cooldown
        
        console.log("Hype Boost activated!");
        return true;
    }
    
    console.log("Could not activate boost.");
    return false;
}

/**
 * A "getter" function to safely get the game state.
 * This is what ui.js and main.js will use.
 */
function getGameState() {
    // Return a *copy* to prevent accidental changes
    return { ...gameState };
}

/**
 * A "getter" for the cost of the next assistant.
 */
function getAssistantNextCost(assistantId) {
    return calculateAssistantCost(assistantId);
}
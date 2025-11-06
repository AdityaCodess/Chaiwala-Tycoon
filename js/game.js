// This file manages the game's state and logic.

// --- Constants ---
const PRESTIGE_COST = 100000000; // 100 Million
const SAVE_KEY = "chaiwalaTycoonSave";

// --- Data Structure ---
let playerData = {
    game: {
        coins: 0,
        coinsPerClick: 1,
        coinsPerSecond: 0,
        globalMultiplier: 1.0,
        costReduction: 1.0,
        assistants: {
            "raju": 0, "amit": 0, "adani": 0, "modi": 0
        },
        upgrades: {},
        boost_selfie_unlocked: false,
        boost_selfie_active: false,
        boost_selfie_end_time: 0,
        boost_selfie_cooldown_end_time: 0
    },
    prestige: {
        politicalCapital: 0,
        ownedUpgrades: {} // NEW: This stores our skill tree
    }
};

// --- Save/Load Functions ---

function saveGame() {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(playerData));
    } catch (e) {
        console.error("Could not save game:", e);
    }
}

function loadGame() {
    const savedData = localStorage.getItem(SAVE_KEY);
    
    if (savedData) {
        try {
            const parsedData = JSON.parse(savedData);
            
            // Merge loaded data into the default structure
            if (parsedData.game) {
                playerData.game = Object.assign(playerData.game, parsedData.game);
            }
            if (parsedData.prestige) {
                playerData.prestige = Object.assign(playerData.prestige, parsedData.prestige);
            }
            
            console.log("Game loaded!");
        } catch (e) {
            console.error("Could not parse save data:", e);
            localStorage.removeItem(SAVE_KEY); // Clear bad data
        }
    } else {
        console.log("No save file found, starting new game.");
        // Apply "start with" buffs for the very first game
        playerData.game = getNewGameState(playerData.prestige.ownedUpgrades);
    }
}

/**
 * Returns a fresh, default 'game' object,
 * applying permanent prestige buffs.
 */
function getNewGameState(prestigeUpgrades) {
    let newState = {
        coins: 0,
        coinsPerClick: 1,
        coinsPerSecond: 0,
        globalMultiplier: 1.0,
        costReduction: 1.0,
        assistants: {
            "raju": 0, "amit": 0, "adani": 0, "modi": 0
        },
        upgrades: {},
        boost_selfie_unlocked: false,
        boost_selfie_active: false,
        boost_selfie_end_time: 0,
        boost_selfie_cooldown_end_time: 0
    };
    
    // --- Apply Permanent Buffs ---
    if (prestigeUpgrades['loyal_follower']) {
        newState.assistants.raju = 1;
    }
    
    // (Other "start with" buffs would go here)
    
    return newState;
}


// --- CORE FUNCTIONS (Updated) ---

function clickChai() {
    const prestige = playerData.prestige;
    const game = playerData.game;
    
    let clickValue = game.coinsPerClick;
    
    // Apply "Kettle Handling"
    if (prestige.ownedUpgrades['kettle_handling']) {
        clickValue *= 2;
    }
    
    // Apply "Selfie" boost
    if (game.boost_selfie_active) {
        clickValue *= 3;
    }
    
    // Apply "Golden Cup"
    let globalBonus = game.globalMultiplier;
    if (prestige.ownedUpgrades['golden_cup']) {
        globalBonus *= 2;
    }

    game.coins += (clickValue * globalBonus);
}

function buyUpgrade(upgradeId) {
    const upgrade = allUpgrades[upgradeId];
    const actualCost = Math.floor(upgrade.cost * playerData.game.costReduction);

    if (playerData.game.coins >= actualCost) {
        if (!playerData.game.upgrades[upgradeId]) {
            playerData.game.coins -= actualCost;
            playerData.game.upgrades[upgradeId] = true;
            applyUpgradeEffect(upgrade);
            return true;
        }
    }
    return false;
}

function hireAssistant(assistantId) {
    const currentCost = calculateAssistantCost(assistantId);

    if (playerData.game.coins >= currentCost) {
        playerData.game.coins -= currentCost;
        playerData.game.assistants[assistantId]++;
        
        const assistant = allAssistants[assistantId];
        if (assistant.type === 'cost_reduction') {
            recalculateCostReduction();
        } else {
            recalculateCPS();
        }
        return true;
    }
    return false;
}

function gameTick() {
    // Apply "Golden Cup"
    let globalBonus = playerData.game.globalMultiplier;
    if (playerData.prestige.ownedUpgrades['golden_cup']) {
        globalBonus *= 2;
    }
    
    const income = (playerData.game.coinsPerSecond * globalBonus);
    playerData.game.coins += income;
    
    // Check selfie boost
    if (playerData.game.boost_selfie_active && Date.now() > playerData.game.boost_selfie_end_time) {
        playerData.game.boost_selfie_active = false;
    }
}


// --- Prestige Functions ---

function prestigeReset() {
    if (playerData.game.coins < PRESTIGE_COST) {
        return false; // Not enough coins
    }
    
    const capitalGained = calculatePrestigeGained();
    
    // Add to permanent total
    playerData.prestige.politicalCapital += capitalGained;
    
    // Reset the 'game' part of the state, applying buffs
    playerData.game = getNewGameState(playerData.prestige.ownedUpgrades);
    
    saveGame();
    return true;
}

/**
 * --- NEW FUNCTION ---
 * Buys a permanent prestige upgrade.
 */
function buyPrestigeUpgrade(upgradeId) {
    const upgrade = allPrestigeUpgrades[upgradeId];
    const prestige = playerData.prestige;

    if (prestige.politicalCapital >= upgrade.cost) {
        if (!prestige.ownedUpgrades[upgradeId]) {
            prestige.politicalCapital -= upgrade.cost;
            prestige.ownedUpgrades[upgradeId] = true;
            
            // If it's a "start with" buff, apply it now
            if (upgradeId === 'loyal_follower') {
                if (playerData.game.assistants.raju < 1) {
                    playerData.game.assistants.raju = 1;
                }
            }
            
            saveGame();
            return true;
        }
    }
    return false;
}

// --- HELPER FUNCTIONS (Updated) ---

function applyUpgradeEffect(upgrade) {
    if (upgrade.type === 'click') {
        playerData.game.coinsPerClick += upgrade.effect;
    }
    if (upgrade.type === 'multiplier') {
        playerData.game.globalMultiplier += upgrade.effect;
    }
    if (upgrade.type === 'unlock' && upgrade.effect === 'boost_selfie') {
        playerData.game.boost_selfie_unlocked = true;
    }
}

function recalculateCPS() {
    let totalCPS = 0;
    for (const assistantId in playerData.game.assistants) {
        if (allAssistants[assistantId].cps > 0) {
            const assistantData = allAssistants[assistantId];
            const count = playerData.game.assistants[assistantId];
            totalCPS += assistantData.cps * count;
        }
    }
    playerData.game.coinsPerSecond = totalCPS;
}

function recalculateCostReduction() {
    let reduction = 1.0;
    const adaniData = allAssistants['adani'];
    const adaniCount = playerData.game.assistants['adani'];
    reduction = Math.pow(1.0 - adaniData.effect, adaniCount);
    playerData.game.costReduction = reduction;
}

function calculateAssistantCost(assistantId) {
    const assistant = allAssistants[assistantId];
    const count = playerData.game.assistants[assistantId];
    
    let baseCost = assistant.baseCost;
    
    // Apply "Efficient Strategist"
    if (assistantId === 'amit' && playerData.prestige.ownedUpgrades['efficient_strategist']) {
        baseCost *= 0.5; // 50% cheaper
    }
    
    const cost = Math.floor(baseCost * Math.pow(1.15, count));
    const actualCost = Math.floor(cost * playerData.game.costReduction);
    return actualCost;
}

function activateSelfieBoost() {
    const game = playerData.game;
    if (game.boost_selfie_unlocked && !game.boost_selfie_active && Date.now() > game.boost_selfie_cooldown_end_time) {
        game.boost_selfie_active = true;
        game.boost_selfie_end_time = Date.now() + 30000;
        game.boost_selfie_cooldown_end_time = Date.now() + 180000;
        return true;
    }
    return false;
}

function calculatePrestigeGained() {
    if (playerData.game.coins < PRESTIGE_COST) {
        return 0;
    }
    let capital = Math.floor(10 * Math.sqrt(playerData.game.coins / PRESTIGE_COST));
    
    // Apply "Political Momentum"
    if (playerData.prestige.ownedUpgrades['political_momentum']) {
        capital *= 1.1;
    }
    
    return Math.floor(capital);
}

// --- "Getter" Functions ---
function getPlayerData() {
    return playerData;
}

function getAssistantNextCost(assistantId) {
    return calculateAssistantCost(assistantId);
}
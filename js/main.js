// This file is the entry point.
// It sets up event listeners and starts the game loop.

// --- Main Game Loop ---
let gameLoopInterval;
let saveGameInterval;

function runGameLoop() {
    // 1. Run the game logic tick
    gameTick();

    // 2. Get the new game state
    const state = getPlayerData();
    const game = state.game;
    const prestige = state.prestige;

    // 3. Calculate effective values
    let prestigeBonus = 0;
    if (prestige.ownedUpgrades['golden_cup']) {
        prestigeBonus += 100; // 100%
    }
    // (We could add more flat bonuses here)
    const effectiveCPS = (game.coinsPerSecond * game.globalMultiplier) * (1 + prestigeBonus / 100);
    
    // 4. Calculate prestige gain
    const capitalToGain = calculatePrestigeGained();
    const canPrestige = game.coins >= PRESTIGE_COST;

    // 5. Update the UI
    updateCoinDisplay(game.coins, effectiveCPS, prestigeBonus);
    updateStoreAvailability(game);
    updateSelfieBoostButton(game);
    updatePrestigeTab(prestige, capitalToGain, canPrestige);
    updatePrestigeStoreAvailability(prestige); // Update the skill tree

    // 6. Update assistant costs
    for (const assistantId in allAssistants) {
        const nextCost = getAssistantNextCost(assistantId);
        const count = game.assistants[assistantId];
        updateAssistantDisplay(assistantId, count, nextCost);
    }
}

// --- Event Handlers ---

function handleKettleClick() {
    // --- NEW: Start theme music on first click ---
    startThemeMusic(); 
    
    clickChai();
    showClickAnimation();
    playClickSound();
    
    // Quick UI update
    const state = getPlayerData();
    const prestigeBonus = state.prestige.ownedUpgrades['golden_cup'] ? 100 : 0;
    const effectiveCPS = (state.game.coinsPerSecond * state.game.globalMultiplier) * (1 + prestigeBonus / 100);
    updateCoinDisplay(state.game.coins, effectiveCPS, prestigeBonus);
    updateStoreAvailability(state.game);
}

function handleUpgradeClick(event) {
    const upgradeButton = event.target.closest('.upgrade');
    if (!upgradeButton) return;
    
    const upgradeId = upgradeButton.id;
    if (buyUpgrade(upgradeId)) {
        playPurchaseSound();
        if (allUpgrades[upgradeId].type !== 'multiplier') {
            hidePurchasedUpgrade(upgradeId);
        }
    }
}

function handleAssistantClick(event) {
    const assistantDiv = event.target.closest('.assistant');
    if (!assistantDiv) return;
    
    const assistantId = assistantDiv.id;
    if (hireAssistant(assistantId)) {
        playPurchaseSound();
        playAssistantAnimation(assistantId);
    }
}

function handleSelfieBoostClick() {
    if (activateSelfieBoost()) {
        updateSelfieBoostButton(getPlayerData().game);
    }
}

function handlePrestigeClick() {
    if (playerData.game.coins < PRESTIGE_COST) {
        alert("You must have at least 100,000,000 coins to run for office!");
        return;
    }
    
    if (confirm("Are you sure you want to run for office? This will reset your current game, but grant you Political Capital!")) {
        if (prestigeReset()) {
            location.reload(); // Reload to see the changes
        }
    }
}

/**
 * Handles clicks inside the Prestige Skill Tree.
 */
function handlePrestigeUpgradeClick(event) {
    const upgradeButton = event.target.closest('.prestige-upgrade');
    if (!upgradeButton) return;

    const upgradeId = upgradeButton.id;
    if (buyPrestigeUpgrade(upgradeId)) {
        playPurchaseSound();
        // The game loop will automatically update the UI
        console.log("Purchased prestige upgrade:", upgradeId);
    }
}


// --- Game Initialization ---

function init() {
    // 1. Load game data FIRST
    loadGame();
    
    // 2. Get all the UI elements
    const { kettleButton, upgradesList, assistantsList, selfieBoostButton, prestigeButton, prestigeUpgradeStore } = elements;
    
    // 3. Draw all store items
    drawUpgrades();
    drawAssistants();
    drawPrestigeUpgrades(); // Draw the new skill tree
    
    // 4. Reflect loaded state
    const state = getPlayerData();
    for (const upgradeId in state.game.upgrades) {
        if (allUpgrades[upgradeId] && allUpgrades[upgradeId].type !== 'multiplier') {
             hidePurchasedUpgrade(upgradeId);
        }
    }
    
    // 5. Initialize the tabs
    initTabs();
    
    // 6. Set up event listeners
    kettleButton.addEventListener('click', handleKettleClick);
    upgradesList.addEventListener('click', handleUpgradeClick);
    assistantsList.addEventListener('click', handleAssistantClick);
    selfieBoostButton.addEventListener('click', handleSelfieBoostClick);
    prestigeButton.addEventListener('click', handlePrestigeClick);
    prestigeUpgradeStore.addEventListener('click', handlePrestigeUpgradeClick); // New Listener
    
    // 7. Start the main game loop (runs 10 times per sec for smooth UI)
    gameLoopInterval = setInterval(runGameLoop, 100); // Faster loop!

    // 8. Start the save loop (runs every 5 seconds)
    saveGameInterval = setInterval(saveGame, 5000);
    
    console.log("Chaiwala Tycoon initialized! (Prestige 2.0)");
}

// Wait for the HTML document to be fully loaded before starting
document.addEventListener('DOMContentLoaded', init);
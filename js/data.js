// This file defines the "database" of all purchasable items.

const allUpgrades = {
    // Click Upgrades
    "bigger_kettle": {
        id: "bigger_kettle",
        name: "Bigger Kettle",
        description: "Sell 2 teas per click.",
        cost: 50,
        type: "click",
        effect: 1, // Adds +1 to coins per click
    },
    "kadak_chai": {
        id: "kadak_chai",
        name: "'Kadak' Chai",
        description: "Stronger chai is worth more. +5 coins per click.",
        cost: 250,
        type: "click",
        effect: 5,
    },
    "atmanirbhar_cup": {
        id: "atmanirbhar_cup",
        name: "Atmanirbhar Cup",
        description: "Self-reliant cups. +5% to all profits.",
        cost: 5000,
        type: "multiplier",
        effect: 0.05 // 5%
    },

    // Special Upgrades
    "selfie_chai": {
        id: "selfie_chai",
        name: "Selfie with Chai",
        description: "Unlocks the 'Hype Boost' button for 3x click power.",
        cost: 1500,
        type: "unlock",
        effect: "boost_selfie" // A custom key we can check for
    }
};

const allAssistants = {
    "raju": {
        id: "raju",
        name: "Raju",
        description: "Sells 1 chai every 5 seconds.",
        baseCost: 100,
        cps: 0.2, // 1 chai / 5 seconds = 0.2 chai per second
        avatar: "assets/images/raju_avatar.png",
        animationClass: "raju-animation",
        sound: "assets/audio/raju_sound.mp3"
    },
    "amit": {
        id: "amit",
        name: "Amit",
        description: "Expert strategist. Sells 5 chai per second.",
        baseCost: 1000,
        cps: 5,
        avatar: "assets/images/amit_avatar.png",
        animationClass: "amit-animation",
        sound: "assets/audio/amit_sound.mp3"
    },
    "adani": {
        id: "adani",
        name: "Adani",
        description: "Master of infrastructure. Reduces all costs by 1%.",
        baseCost: 10000,
        cps: 0,
        type: "cost_reduction",
        effect: 0.01, // 1%
        avatar: "assets/images/adani_avatar.png",
        animationClass: "adani-animation",
        sound: "assets/audio/adani_sound.mp3"
    },
    "modi": {
        id: "modi",
        name: "Supreme Chai Minister",
        description: "The final form. Adds +1000 chai per second.",
        baseCost: 1000000, // 1 Million
        cps: 1000,
        avatar: "assets/images/modi_avatar.png",
        animationClass: "modi-animation",
        sound: "assets/audio/modi_sound.mp3"
    },
};

// --- NEW PRESTIGE SKILL TREE ---
const allPrestigeUpgrades = {
    "loyal_follower": {
        id: "loyal_follower",
        name: "Loyal Follower",
        description: "Start every new game with 1 free Raju.",
        cost: 2,
    },
    "kettle_handling": {
        id: "kettle_handling",
        name: "Kettle Handling",
        description: "Your clicks are permanently 100% (2x) more effective.",
        cost: 3,
    },
    "political_momentum": {
        id: "political_momentum",
        name: "Political Momentum",
        description: "Gain +10% more Political Capital from every prestige.",
        cost: 5,
    },
    "efficient_strategist": {
        id: "efficient_strategist",
        name: "Efficient Strategist",
        description: "Amit is 50% cheaper, permanently.",
        cost: 5,
    },
    "golden_cup": {
        id: "golden_cup",
        name: "The Golden Cup",
        description: "Permanently doubles the profit of ALL chai (clicks and idle).",
        cost: 10,
    }
};
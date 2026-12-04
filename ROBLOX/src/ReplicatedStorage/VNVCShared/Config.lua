local Config = {}

Config.VERSION = "0.1.0-prototype"
Config.SECONDS_PER_GAME_DAY = 120
Config.DAYS_PER_MONTH = 30
Config.MONTHS_PER_YEAR = 12
Config.JUNE_MONTH = 6
Config.NPC_RESPAWN_SECONDS = 20
Config.NPC_ROAM_RADIUS = 48
Config.DATASTORE_NAME = "VNVC_WorldState_v1"

Config.Factions = {
    Human = {
        displayName = "Phe Người",
        population = 100,
        food = 100,
        morale = 70,
        power = 60,
        territories = 3,
    },
    Vampire = {
        displayName = "Phe Ma Cà Rồng",
        population = 80,
        food = 90,
        morale = 75,
        power = 65,
        territories = 3,
    },
}

Config.NPCs = {
    { id = "human_guard", name = "Lính gác Người", faction = "Human", role = "Guard" },
    { id = "human_farmer", name = "Nông dân Người", faction = "Human", role = "Farmer" },
    { id = "human_merchant", name = "Thương nhân Người", faction = "Human", role = "Merchant" },
    { id = "vampire_scout", name = "Trinh sát Ma Cà Rồng", faction = "Vampire", role = "Scout" },
    { id = "vampire_warrior", name = "Chiến binh Ma Cà Rồng", faction = "Vampire", role = "Warrior" },
    { id = "vampire_noble", name = "Quý tộc Ma Cà Rồng", faction = "Vampire", role = "Noble" },
}

return Config

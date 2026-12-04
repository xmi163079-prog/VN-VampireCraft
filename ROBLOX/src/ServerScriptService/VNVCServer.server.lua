local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local shared = ReplicatedStorage:WaitForChild("VNVCShared")
local Config = require(shared:WaitForChild("Config"))
local WorldState = require(shared:WaitForChild("WorldState"))
local NpcService = require(script.Parent:WaitForChild("VNVCNpcService"))

local store = DataStoreService:GetDataStore(Config.DATASTORE_NAME)
local state = WorldState.new()
local elapsed = 0
local saving = false

local function loadState()
    local ok, saved = pcall(function()
        return store:GetAsync("world")
    end)
    if ok then
        state = WorldState.normalize(saved)
    else
        warn("[VNVC] DataStore load failed; using a fresh in-memory world:", saved)
    end
end

local function saveState()
    if saving then return end
    saving = true
    local snapshot = state
    local ok, err = pcall(function()
        store:SetAsync("world", snapshot)
    end)
    if not ok then
        warn("[VNVC] DataStore save failed:", err)
    end
    saving = false
end

local function printStatus()
    local human = state.factions.Human
    local vampire = state.factions.Vampire
    print(string.format(
        "[VNVC] v%s | Year %d, Month %d, Day %d | Humans: %d pop / %d land | Vampires: %d pop / %d land",
        Config.VERSION, state.year, state.month, state.day,
        human.population, human.territories, vampire.population, vampire.territories
    ))
end

loadState()
NpcService.start(Vector3.new(0, 6, 0))
printStatus()

task.spawn(function()
    while true do
        task.wait(Config.SECONDS_PER_GAME_DAY)
        WorldState.advanceDay(state)
        printStatus()
        saveState()
    end
end)

Players.PlayerRemoving:Connect(function()
    saveState()
end)

game:BindToClose(function()
    saveState()
end)

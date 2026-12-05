local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local shared = ReplicatedStorage:WaitForChild("VNVCShared")
local Config = require(shared:WaitForChild("Config"))
local WorldState = require(shared:WaitForChild("WorldState"))
local WorldBuilder = require(script.Parent:WaitForChild("VNVCWorldBuilder"))
local NpcService = require(script.Parent:WaitForChild("VNVCNpcService"))
local InteractionService = require(script.Parent:WaitForChild("VNVCInteractionService"))
local store = DataStoreService:GetDataStore(Config.DATASTORE_NAME)
local state = WorldState.new()
local saving = false
local function loadState()
    local ok,saved = pcall(function() return store:GetAsync("world") end)
    if ok then state = WorldState.normalize(saved)
    else warn("[VNVC] DataStore load failed; using a fresh in-memory world:",saved) end
end
local function saveState()
    if saving then return end
    saving = true
    local ok,err = pcall(function() store:SetAsync("world",state) end)
    if not ok then warn("[VNVC] DataStore save failed:",err) end
    saving = false
end
local function printStatus()
    local h,v = state.factions.Human,state.factions.Vampire
    print(string.format("[VNVC] v%s | Year %d, Month %d, Day %d | Humans: %d pop / %d land | Vampires: %d pop / %d land",Config.VERSION,state.year,state.month,state.day,h.population,h.territories,v.population,v.territories))
end
loadState()
local map = WorldBuilder.build()
if map then
    NpcService.start({Human=map.humanSpawn,Vampire=map.vampireSpawn})
    local npcFolder = workspace:WaitForChild("VNVC_NPCs")
    InteractionService.start(map.folder, npcFolder)
else
    warn("[VNVC] Map generation failed; NPCs were not spawned.")
end
printStatus()
task.spawn(function()
    while true do
        task.wait(Config.SECONDS_PER_GAME_DAY)
        WorldState.advanceDay(state)
        printStatus()
        saveState()
    end
end)
Players.PlayerRemoving:Connect(saveState)
game:BindToClose(saveState)

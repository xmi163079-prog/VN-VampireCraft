local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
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
-- VIRUS ma ca rong: NPC ma ca rong o gan se lam tang muc phoi nhiem cua nguoi choi.
local infectionClock = {}
Players.PlayerAdded:Connect(function(player)
    player:SetAttribute("VNVCFaction", player:GetAttribute("VNVCFaction") or "Human")
    player:SetAttribute("VNVCInfection", player:GetAttribute("VNVCInfection") or 0)
end)
RunService.Heartbeat:Connect(function(dt)
    for _, player in ipairs(Players:GetPlayers()) do
        if player:GetAttribute("VNVCFaction") ~= "Vampire" then
            local character = player.Character
            local root = character and character:FindFirstChild("HumanoidRootPart")
            local exposed = false
            if root then
                local folder = workspace:FindFirstChild("VNVC_NPCs")
                if folder then
                    for _, npc in ipairs(folder:GetChildren()) do
                        if npc:GetAttribute("VNVCFaction") == "Vampire" and npc.PrimaryPart
                            and (npc.PrimaryPart.Position - root.Position).Magnitude <= 12 then
                            exposed = true
                            break
                        end
                    end
                end
            end
            local level = player:GetAttribute("VNVCInfection") or 0
            level = exposed and math.min(100, level + dt * 3) or math.max(0, level - dt * 0.5)
            player:SetAttribute("VNVCInfection", level)
            if level >= 100 then
                player:SetAttribute("VNVCFaction", "Vampire")
                player:SetAttribute("VNVCTransformed", true)
                player:SetAttribute("VNVCMessage", "VIRUS ma cà rồng: Bạn đã chuyển hóa thành Ma Cà Rồng!")
                player:SetAttribute("VNVCMessageUpdated", os.time())
            end
        end
    end
end)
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

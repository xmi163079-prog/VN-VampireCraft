-- VN VampireCraft Roblox Edition
-- Procedural starter world: two faction settlements and a neutral plaza.
-- Original Roblox Parts only; no Minecraft assets are used.

local Workspace = game:GetService("Workspace")

local ROOT_NAME = "VNVC_World"
local old = Workspace:FindFirstChild(ROOT_NAME)
if old then
    old:Destroy()
end

local world = Instance.new("Folder")
world.Name = ROOT_NAME
world.Parent = Workspace

local function part(parent, name, size, position, color, material)
    local p = Instance.new("Part")
    p.Name = name
    p.Size = size
    p.Position = position
    p.Anchored = true
    p.TopSurface = Enum.SurfaceType.Smooth
    p.BottomSurface = Enum.SurfaceType.Smooth
    p.Color = color
    p.Material = material or Enum.Material.Slate
    p.Parent = parent
    return p
end

local grass = Color3.fromRGB(83, 126, 76)
local stone = Color3.fromRGB(105, 108, 115)
local humanColor = Color3.fromRGB(75, 145, 205)
local vampireColor = Color3.fromRGB(112, 65, 145)
local wood = Color3.fromRGB(116, 82, 55)
local neutral = Color3.fromRGB(190, 175, 130)

part(world, "WorldGround", Vector3.new(360, 2, 240), Vector3.new(0, -1, 0), grass, Enum.Material.Grass)

local function building(parent, name, center, wallColor, width, depth, height)
    local model = Instance.new("Model")
    model.Name = name
    model.Parent = parent
    part(model, "Foundation", Vector3.new(width + 2, 1, depth + 2), center + Vector3.new(0, 0, 0), stone)
    part(model, "Walls", Vector3.new(width, height, depth), center + Vector3.new(0, height / 2 + 1, 0), wallColor, Enum.Material.WoodPlanks)
    part(model, "Roof", Vector3.new(width + 3, 2, depth + 3), center + Vector3.new(0, height + 2, 0), wood, Enum.Material.Wood)
    part(model, "Door", Vector3.new(4, 7, 0.5), center + Vector3.new(0, 4.5, -depth / 2 - 0.3), wood, Enum.Material.Wood)
    return model
end

local humanTown = Instance.new("Folder")
humanTown.Name = "HumanSettlement"
humanTown.Parent = world

local vampireTown = Instance.new("Folder")
vampireTown.Name = "VampireSettlement"
vampireTown.Parent = world

local neutralZone = Instance.new("Folder")
neutralZone.Name = "NeutralPlaza"
neutralZone.Parent = world

-- Main road and central neutral plaza.
part(world, "NorthSouthRoad", Vector3.new(18, 0.3, 220), Vector3.new(0, 0.15, 0), neutral, Enum.Material.Cobblestone)
part(neutralZone, "PlazaFloor", Vector3.new(72, 0.5, 58), Vector3.new(0, 0.3, 0), stone, Enum.Material.Cobblestone)
part(neutralZone, "PeaceFountainBase", Vector3.new(16, 2, 16), Vector3.new(0, 1.5, 0), neutral, Enum.Material.Marble)
part(neutralZone, "PeaceFountainPillar", Vector3.new(5, 8, 5), Vector3.new(0, 6, 0), Color3.fromRGB(125, 170, 190), Enum.Material.Marble)

-- Human settlement, west side.
part(humanTown, "TownSquare", Vector3.new(84, 0.4, 72), Vector3.new(-112, 0.2, 0), neutral, Enum.Material.Cobblestone)
building(humanTown, "HumanHall", Vector3.new(-112, 0.5, -20), humanColor, 28, 22, 18)
building(humanTown, "HumanMarket", Vector3.new(-145, 0.5, 16), Color3.fromRGB(170, 145, 95), 22, 18, 12)
building(humanTown, "HumanWatchtower", Vector3.new(-78, 0.5, 18), humanColor, 12, 12, 30)

-- Vampire settlement, east side.
part(vampireTown, "TownSquare", Vector3.new(84, 0.4, 72), Vector3.new(112, 0.2, 0), neutral, Enum.Material.Cobblestone)
building(vampireTown, "VampireKeep", Vector3.new(112, 0.5, -20), vampireColor, 30, 24, 22)
building(vampireTown, "VampireArchive", Vector3.new(78, 0.5, 18), Color3.fromRGB(85, 65, 105), 22, 18, 14)
building(vampireTown, "VampireTower", Vector3.new(146, 0.5, 18), vampireColor, 12, 12, 32)

local function makeNpc(name, faction, role, position, tint)
    local model = Instance.new("Model")
    model.Name = name
    model:SetAttribute("Faction", faction)
    model:SetAttribute("Role", role)

    local root = Instance.new("Part")
    root.Name = "HumanoidRootPart"
    root.Size = Vector3.new(2, 2, 1)
    root.Position = position + Vector3.new(0, 3, 0)
    root.Transparency = 1
    root.CanCollide = false
    root.Anchored = false
    root.Parent = model

    local torso = Instance.new("Part")
    torso.Name = "Torso"
    torso.Size = Vector3.new(2, 2, 1)
    torso.Position = root.Position
    torso.Color = tint
    torso.Anchored = false
    torso.Parent = model

    local head = Instance.new("Part")
    head.Name = "Head"
    head.Size = Vector3.new(2, 1, 1)
    head.Position = root.Position + Vector3.new(0, 1.5, 0)
    head.Color = Color3.fromRGB(220, 190, 165)
    head.Anchored = false
    head.Parent = model

    local humanoid = Instance.new("Humanoid")
    humanoid.RigType = Enum.HumanoidRigType.R6
    humanoid.MaxHealth = 100
    humanoid.Health = 100
    humanoid.Parent = model

    local rootJoint = Instance.new("Motor6D")
    rootJoint.Name = "RootJoint"
    rootJoint.Part0 = root
    rootJoint.Part1 = torso
    rootJoint.C0 = CFrame.new()
    rootJoint.Parent = root

    local neck = Instance.new("Motor6D")
    neck.Name = "Neck"
    neck.Part0 = torso
    neck.Part1 = head
    neck.C0 = CFrame.new(0, 1.5, 0)
    neck.Parent = torso

    model.PrimaryPart = root
    model.Parent = world
    return model
end

local humanSpawns = {
    { "HumanGuard", "Guard", Vector3.new(-112, 1, 30) },
    { "HumanFarmer", "Farmer", Vector3.new(-145, 1, -24) },
    { "HumanMerchant", "Merchant", Vector3.new(-78, 1, -24) },
}
local vampireSpawns = {
    { "VampireScout", "Scout", Vector3.new(112, 1, 30) },
    { "VampireWarrior", "Warrior", Vector3.new(78, 1, -24) },
    { "VampireNoble", "Noble", Vector3.new(146, 1, -24) },
}

for _, data in ipairs(humanSpawns) do
    makeNpc(data[1], "Human", data[2], data[3], humanColor)
end
for _, data in ipairs(vampireSpawns) do
    makeNpc(data[1], "Vampire", data[2], data[3], vampireColor)
end

print("[VN VampireCraft] Starter world built: Human town, Vampire town, neutral plaza, six NPCs.")

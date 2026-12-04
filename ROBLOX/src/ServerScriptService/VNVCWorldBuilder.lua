local WorldBuilder = {}
local function part(parent, name, size, position, color, material)
    local p = Instance.new("Part")
    p.Name, p.Size, p.Position = name, size, position
    p.Anchored = true
    p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
    p.Color, p.Material = color, material or Enum.Material.SmoothPlastic
    p.Parent = parent
    return p
end
local function building(parent, name, center, wallColor, roofColor)
    local model = Instance.new("Model")
    model.Name, model.Parent = name, parent
    part(model, "Floor", Vector3.new(22,1,18), center + Vector3.new(0,1,0), Color3.fromRGB(105,99,86), Enum.Material.WoodPlanks)
    part(model, "BackWall", Vector3.new(22,12,1), center + Vector3.new(0,7,-8.5), wallColor)
    part(model, "LeftWall", Vector3.new(1,12,18), center + Vector3.new(-10.5,7,0), wallColor)
    part(model, "RightWall", Vector3.new(1,12,18), center + Vector3.new(10.5,7,0), wallColor)
    part(model, "FrontLeft", Vector3.new(7,12,1), center + Vector3.new(-7.5,7,8.5), wallColor)
    part(model, "FrontRight", Vector3.new(7,12,1), center + Vector3.new(7.5,7,8.5), wallColor)
    part(model, "Roof", Vector3.new(24,2,20), center + Vector3.new(0,14,0), roofColor, Enum.Material.Slate)
    part(model, "DoorHeader", Vector3.new(8,2,1), center + Vector3.new(0,12,8.5), roofColor)
end
local function settlement(parent, name, center, wallColor, roofColor, accent)
    local model = Instance.new("Model")
    model.Name, model.Parent = name, parent
    part(model, "VillageGround", Vector3.new(72,1,64), center, accent, Enum.Material.Ground)
    part(model, "MainRoad", Vector3.new(10,0.4,64), center + Vector3.new(0,0.7,0), Color3.fromRGB(115,108,96), Enum.Material.Cobblestone)
    building(model, "Hall", center + Vector3.new(-20,0,-12), wallColor, roofColor)
    building(model, "House", center + Vector3.new(20,0,-12), wallColor, roofColor)
    building(model, "Workshop", center + Vector3.new(0,0,19), wallColor, roofColor)
    part(model, "FactionBanner", Vector3.new(2,15,2), center + Vector3.new(0,8,-29), accent, Enum.Material.Metal)
    return center + Vector3.new(0,4,25)
end
function WorldBuilder.build()
    local existing = workspace:FindFirstChild("VNVC_World")
    if existing then
        local hx, hz = existing:GetAttribute("HumanSpawnX"), existing:GetAttribute("HumanSpawnZ")
        local vx, vz = existing:GetAttribute("VampireSpawnX"), existing:GetAttribute("VampireSpawnZ")
        if hx and hz and vx and vz then
            return { folder=existing, humanSpawn=Vector3.new(hx,4,hz), vampireSpawn=Vector3.new(vx,4,vz) }
        end
        existing:Destroy()
    end
    local world = Instance.new("Folder")
    world.Name, world.Parent = "VNVC_World", workspace
    part(world, "WorldBase", Vector3.new(260,2,120), Vector3.new(0,-1,0), Color3.fromRGB(69,105,69), Enum.Material.Grass)
    part(world, "CentralRoad", Vector3.new(260,0.35,9), Vector3.new(0,0.2,0), Color3.fromRGB(112,105,94), Enum.Material.Cobblestone)
    part(world, "NeutralPlaza", Vector3.new(42,0.5,42), Vector3.new(0,0.4,0), Color3.fromRGB(153,145,125), Enum.Material.Cobblestone)
    part(world, "NeutralMonument", Vector3.new(8,18,8), Vector3.new(0,9.5,0), Color3.fromRGB(105,115,126), Enum.Material.Slate)
    local humanSpawn = settlement(world, "HumanSettlement", Vector3.new(-82,0,0), Color3.fromRGB(190,173,133), Color3.fromRGB(70,116,76), Color3.fromRGB(55,130,75))
    local vampireSpawn = settlement(world, "VampireSettlement", Vector3.new(82,0,0), Color3.fromRGB(93,83,102), Color3.fromRGB(70,38,63), Color3.fromRGB(117,48,83))
    world:SetAttribute("HumanSpawnX", humanSpawn.X)
    world:SetAttribute("HumanSpawnZ", humanSpawn.Z)
    world:SetAttribute("VampireSpawnX", vampireSpawn.X)
    world:SetAttribute("VampireSpawnZ", vampireSpawn.Z)
    return { folder=world, humanSpawn=humanSpawn, vampireSpawn=vampireSpawn }
end
return WorldBuilder

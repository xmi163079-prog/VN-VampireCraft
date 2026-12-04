local PathfindingService = game:GetService("PathfindingService")
local Config = require(game:GetService("ReplicatedStorage"):WaitForChild("VNVCShared"):WaitForChild("Config"))
local NpcService = {}
local activeFolder
local factionColors = { Human=Color3.fromRGB(64,145,90), Vampire=Color3.fromRGB(116,54,83) }
local function makePart(model, name, size, color, position)
    local p = Instance.new("Part")
    p.Name, p.Size, p.Color, p.Position = name, size, color, position
    p.Material, p.Anchored, p.CanCollide = Enum.Material.SmoothPlastic, false, true
    p.Parent = model
    return p
end
local function buildNpc(definition, spawnPosition)
    local model = Instance.new("Model")
    model.Name = definition.id
    local color = factionColors[definition.faction]
    local root = makePart(model,"HumanoidRootPart",Vector3.new(2,2,1),color,spawnPosition)
    root.Transparency, root.CanCollide = 1, false
    local torso = makePart(model,"Torso",Vector3.new(2,2,1),color,spawnPosition)
    local head = makePart(model,"Head",Vector3.new(2,1,1),Color3.fromRGB(222,190,158),spawnPosition+Vector3.new(0,1.5,0))
    local la = makePart(model,"Left Arm",Vector3.new(1,2,1),color,spawnPosition+Vector3.new(-1.5,0,0))
    local ra = makePart(model,"Right Arm",Vector3.new(1,2,1),color,spawnPosition+Vector3.new(1.5,0,0))
    local ll = makePart(model,"Left Leg",Vector3.new(1,2,1),Color3.fromRGB(45,48,58),spawnPosition+Vector3.new(-0.5,-2,0))
    local rl = makePart(model,"Right Leg",Vector3.new(1,2,1),Color3.fromRGB(45,48,58),spawnPosition+Vector3.new(0.5,-2,0))
    local humanoid = Instance.new("Humanoid")
    humanoid.DisplayName, humanoid.MaxHealth, humanoid.Health = definition.name, 100, 100
    humanoid.Parent = model
    model.PrimaryPart = root
    local function motor(name,p0,p1,c0,c1)
        local joint = Instance.new("Motor6D")
        joint.Name, joint.Part0, joint.Part1, joint.C0, joint.C1 = name,p0,p1,c0,c1
        joint.Parent = p0
    end
    motor("RootJoint",root,torso,CFrame.new(),CFrame.new())
    motor("Neck",torso,head,CFrame.new(0,1,0),CFrame.new(0,-0.5,0))
    motor("Left Shoulder",torso,la,CFrame.new(-1,0.5,0),CFrame.new(0,0.5,0))
    motor("Right Shoulder",torso,ra,CFrame.new(1,0.5,0),CFrame.new(0,0.5,0))
    motor("Left Hip",torso,ll,CFrame.new(-0.5,-1,0),CFrame.new(0,1,0))
    motor("Right Hip",torso,rl,CFrame.new(0.5,-1,0),CFrame.new(0,1,0))
    model:SetAttribute("VNVCFaction",definition.faction)
    model:SetAttribute("VNVCNPCType",definition.id)
    model.Parent = activeFolder
    return model
end
local function moveWithTimeout(humanoid,destination,timeout)
    local finished, connection = false, nil
    connection = humanoid.MoveToFinished:Connect(function()
        finished = true
        if connection then connection:Disconnect() end
    end)
    humanoid:MoveTo(destination)
    local started = os.clock()
    while not finished and os.clock()-started < timeout and humanoid.Health > 0 do task.wait(0.2) end
    if connection then connection:Disconnect() end
    return finished
end
local function roam(model,origin)
    task.spawn(function()
        local humanoid,root = model:FindFirstChildOfClass("Humanoid"),model.PrimaryPart
        while model.Parent and humanoid and root and humanoid.Health > 0 do
            local offset = Vector3.new(math.random(-Config.NPC_ROAM_RADIUS,Config.NPC_ROAM_RADIUS),0,math.random(-Config.NPC_ROAM_RADIUS,Config.NPC_ROAM_RADIUS))
            local destination = origin + offset
            local path = PathfindingService:CreatePath()
            local ok = pcall(function() path:ComputeAsync(root.Position,destination) end)
            if ok and path.Status == Enum.PathStatus.Success then
                for _,waypoint in ipairs(path:GetWaypoints()) do
                    if not model.Parent then break end
                    if waypoint.Action == Enum.PathWaypointAction.Jump then humanoid.Jump = true end
                    if not moveWithTimeout(humanoid,waypoint.Position,8) then break end
                end
            else
                moveWithTimeout(humanoid,destination,8)
            end
            task.wait(math.random(3,7))
        end
    end)
end
function NpcService.start(spawnOrigins)
    activeFolder = workspace:FindFirstChild("VNVC_NPCs") or Instance.new("Folder")
    activeFolder.Name = "VNVC_NPCs"
    activeFolder:ClearAllChildren()
    activeFolder.Parent = workspace
    local counts = { Human=0, Vampire=0 }
    for _,definition in ipairs(Config.NPCs) do
        counts[definition.faction] += 1
        local origin = spawnOrigins[definition.faction]
        local offset = Vector3.new((counts[definition.faction]-2)*7,0,0)
        local npc = buildNpc(definition,origin+offset)
        roam(npc,origin)
    end
end
return NpcService

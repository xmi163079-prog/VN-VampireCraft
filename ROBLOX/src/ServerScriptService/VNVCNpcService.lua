local PathfindingService = game:GetService("PathfindingService")
local Config = require(game:GetService("ReplicatedStorage"):WaitForChild("VNVCShared"):WaitForChild("Config"))

local NpcService = {}
local activeFolder
local factionColors = {
    Human = Color3.fromRGB(64, 145, 90),
    Vampire = Color3.fromRGB(116, 54, 83),
}

local function makePart(model, name, size, color, position)
    local p = Instance.new("Part")
    p.Name, p.Size, p.Color, p.Position = name, size, color, position
    p.Material = Enum.Material.SmoothPlastic
    p.Anchored, p.CanCollide = false, true
    p.Parent = model
    return p
end

local function buildNpc(definition, spawnPosition)
    local model = Instance.new("Model")
    model.Name = definition.id
    local color = factionColors[definition.faction]
    local root = makePart(model, "HumanoidRootPart", Vector3.new(2,2,1), color, spawnPosition)
    root.Transparency, root.CanCollide = 1, false
    local torso = makePart(model, "Torso", Vector3.new(2,2,1), color, spawnPosition)
    local head = makePart(model, "Head", Vector3.new(2,1,1), Color3.fromRGB(222,190,158), spawnPosition + Vector3.new(0,1.5,0))
    local la = makePart(model, "Left Arm", Vector3.new(1,2,1), color, spawnPosition + Vector3.new(-1.5,0,0))
    local ra = makePart(model, "Right Arm", Vector3.new(1,2,1), color, spawnPosition + Vector3.new(1.5,0,0))
    local ll = makePart(model, "Left Leg", Vector3.new(1,2,1), Color3.fromRGB(45,48,58), spawnPosition + Vector3.new(-0.5,-2,0))
    local rl = makePart(model, "Right Leg", Vector3.new(1,2,1), Color3.fromRGB(45,48,58), spawnPosition + Vector3.new(0.5,-2,0))

    local humanoid = Instance.new("Humanoid")
    humanoid.DisplayName, humanoid.MaxHealth, humanoid.Health = definition.name, 100, 100
    humanoid.Parent = model
    model.PrimaryPart = root

    local function motor(name, p0, p1, c0, c1)
        local joint = Instance.new("Motor6D")
        joint.Name, joint.Part0, joint.Part1, joint.C0, joint.C1 = name, p0, p1, c0, c1
        joint.Parent = p0
    end
    motor("RootJoint", root, torso, CFrame.new(), CFrame.new())
    motor("Neck", torso, head, CFrame.new(0,1,0), CFrame.new(0,-0.5,0))
    motor("Left Shoulder", torso, la, CFrame.new(-1,0.5,0), CFrame.new(0,0.5,0))
    motor("Right Shoulder", torso, ra, CFrame.new(1,0.5,0), CFrame.new(0,0.5,0))
    motor("Left Hip", torso, ll, CFrame.new(-0.5,-1,0), CFrame.new(0,1,0))
    motor("Right Hip", torso, rl, CFrame.new(0.5,-1,0), CFrame.new(0,1,0))

    model:SetAttribute("VNVCFaction", definition.faction)
    model:SetAttribute("VNVCNPCType", definition.id)
    model:SetAttribute("VNVCJob", definition.role)
    model:SetAttribute("VNVCWorkStatus", "Đang nhận nhiệm vụ")

    local tag = Instance.new("BillboardGui")
    tag.Name, tag.Size, tag.StudsOffset = "NPCNameTag", UDim2.fromOffset(180,42), Vector3.new(0,2.6,0)
    tag.AlwaysOnTop, tag.Parent = true, head
    local label = Instance.new("TextLabel")
    label.Size, label.BackgroundTransparency = UDim2.fromScale(1,1), 1
    label.Text = definition.name .. " • " .. definition.role
    label.TextColor3, label.TextStrokeTransparency = Color3.new(1,1,1), 0.35
    label.TextScaled, label.Font = true, Enum.Font.GothamBold
    label.Parent = tag

    model.Parent = activeFolder
    return model
end

local function moveWithTimeout(humanoid, destination, timeout)
    local finished, connection = false, nil
    connection = humanoid.MoveToFinished:Connect(function()
        finished = true
        if connection then connection:Disconnect() end
    end)
    humanoid:MoveTo(destination)
    local started = os.clock()
    while not finished and os.clock() - started < timeout and humanoid.Health > 0 do
        task.wait(0.2)
    end
    if connection then connection:Disconnect() end
    return finished
end

local function travel(model, destination)
    local humanoid, root = model:FindFirstChildOfClass("Humanoid"), model.PrimaryPart
    if not humanoid or not root or humanoid.Health <= 0 then return false end
    local path = PathfindingService:CreatePath({
        AgentRadius = 2,
        AgentHeight = 5,
        AgentCanJump = true,
    })
    local ok = pcall(function() path:ComputeAsync(root.Position, destination) end)
    if not ok or path.Status ~= Enum.PathStatus.Success then
        return moveWithTimeout(humanoid, destination, 7)
    end
    for _, waypoint in ipairs(path:GetWaypoints()) do
        if not model.Parent or humanoid.Health <= 0 then return false end
        if waypoint.Action == Enum.PathWaypointAction.Jump then humanoid.Jump = true end
        if not moveWithTimeout(humanoid, waypoint.Position, 7) then return false end
    end
    return true
end

local function setWork(model, status)
    if model.Parent then model:SetAttribute("VNVCWorkStatus", status) end
end

local function waitAtWork(model, seconds)
    local untilTime = os.clock() + seconds
    while model.Parent and os.clock() < untilTime do task.wait(1) end
end

local function jobLoop(model, origin, definition, offset)
    task.spawn(function()
        local role = definition.role
        local patrolPoints = {
            origin + Vector3.new(-29,0,-20),
            origin + Vector3.new(29,0,-20),
            origin + Vector3.new(29,0,20),
            origin + Vector3.new(-29,0,20),
        }

        while model.Parent do
            if role == "Guard" then
                setWork(model, "Tuần tra cổng thành")
                for _, point in ipairs(patrolPoints) do
                    if not model.Parent then break end
                    travel(model, point)
                    model:SetAttribute("VNVCPatrols", (model:GetAttribute("VNVCPatrols") or 0) + 1)
                    waitAtWork(model, 2)
                end
            elseif role == "Farmer" then
                setWork(model, "Chăm sóc nông trại")
                travel(model, origin + Vector3.new(-23,0,-19))
                waitAtWork(model, 5)
                setWork(model, "Thu hoạch lương thực")
                model:SetAttribute("VNVCFoodProduced", (model:GetAttribute("VNVCFoodProduced") or 0) + 1)
                waitAtWork(model, 3)
                travel(model, origin + Vector3.new(-10,0,-19))
            elseif role == "Merchant" then
                setWork(model, "Mở quầy và buôn bán")
                travel(model, origin + Vector3.new(15,0,18))
                model:SetAttribute("VNVCTradeVisits", (model:GetAttribute("VNVCTradeVisits") or 0) + 1)
                waitAtWork(model, 12)
                setWork(model, "Kiểm tra hàng hóa")
                travel(model, origin + Vector3.new(4,0,12))
                waitAtWork(model, 5)
            elseif role == "Scout" then
                setWork(model, "Trinh sát vùng ngoại vi")
                for _, point in ipairs(patrolPoints) do
                    if not model.Parent then break end
                    travel(model, point)
                    model:SetAttribute("VNVCScans", (model:GetAttribute("VNVCScans") or 0) + 1)
                    waitAtWork(model, 2)
                end
            elseif role == "Warrior" then
                setWork(model, "Canh phòng thành trì")
                travel(model, origin + Vector3.new(0,0,27))
                waitAtWork(model, 6)
                travel(model, origin + Vector3.new(20,0,0))
                waitAtWork(model, 6)
            elseif role == "Noble" then
                setWork(model, "Quản lý lãnh địa")
                travel(model, origin + Vector3.new(-15,0,-15))
                waitAtWork(model, 10)
                setWork(model, "Họp bàn trong thành")
                travel(model, origin + Vector3.new(0,0,5))
                waitAtWork(model, 10)
            else
                setWork(model, "Đi tuần")
                travel(model, origin + Vector3.new(math.random(-20,20),0,math.random(-20,20)))
                waitAtWork(model, 5)
            end
            waitAtWork(model, 1)
        end
    end)
end

function NpcService.start(spawnOrigins)
    activeFolder = workspace:FindFirstChild("VNVC_NPCs") or Instance.new("Folder")
    activeFolder.Name = "VNVC_NPCs"
    activeFolder:ClearAllChildren()
    activeFolder.Parent = workspace

    local counts = { Human = 0, Vampire = 0 }
    for _, definition in ipairs(Config.NPCs) do
        counts[definition.faction] += 1
        local origin = spawnOrigins[definition.faction]
        local offset = Vector3.new((counts[definition.faction] - 2) * 7, 0, 0)
        local npc = buildNpc(definition, origin + offset)
        jobLoop(npc, origin, definition, offset)
    end
end

return NpcService

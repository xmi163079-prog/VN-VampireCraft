local PathfindingService = game:GetService("PathfindingService")
local Config = require(game:GetService("ReplicatedStorage"):WaitForChild("VNVCShared"):WaitForChild("Config"))

local NpcService = {}
local activeFolder

local factionColors = {
    Human = Color3.fromRGB(64, 145, 90),
    Vampire = Color3.fromRGB(116, 54, 83),
}

local function makePart(model, name, size, color, position)
    local part = Instance.new("Part")
    part.Name = name
    part.Size = size
    part.Color = color
    part.Material = Enum.Material.SmoothPlastic
    part.Anchored = false
    part.CanCollide = true
    part.Position = position
    part.Parent = model
    return part
end

local function buildNpc(definition, spawnPosition)
    local model = Instance.new("Model")
    model.Name = definition.id

    local baseColor = factionColors[definition.faction]
    local root = makePart(model, "HumanoidRootPart", Vector3.new(2, 2, 1), baseColor, spawnPosition)
    root.Transparency = 1
    root.CanCollide = false

    local torso = makePart(model, "Torso", Vector3.new(2, 2, 1), baseColor, spawnPosition)
    local head = makePart(model, "Head", Vector3.new(2, 1, 1), Color3.fromRGB(222, 190, 158), spawnPosition + Vector3.new(0, 1.5, 0))
    local leftArm = makePart(model, "Left Arm", Vector3.new(1, 2, 1), baseColor, spawnPosition + Vector3.new(-1.5, 0, 0))
    local rightArm = makePart(model, "Right Arm", Vector3.new(1, 2, 1), baseColor, spawnPosition + Vector3.new(1.5, 0, 0))
    local leftLeg = makePart(model, "Left Leg", Vector3.new(1, 2, 1), Color3.fromRGB(45, 48, 58), spawnPosition + Vector3.new(-0.5, -2, 0))
    local rightLeg = makePart(model, "Right Leg", Vector3.new(1, 2, 1), Color3.fromRGB(45, 48, 58), spawnPosition + Vector3.new(0.5, -2, 0))

    local humanoid = Instance.new("Humanoid")
    humanoid.DisplayName = definition.name
    humanoid.MaxHealth = 100
    humanoid.Health = 100
    humanoid.Parent = model
    model.PrimaryPart = root
    model.Parent = activeFolder

    local function motor(name, part0, part1, c0, c1)
        local joint = Instance.new("Motor6D")
        joint.Name = name
        joint.Part0 = part0
        joint.Part1 = part1
        joint.C0 = c0
        joint.C1 = c1
        joint.Parent = part0
    end

    motor("RootJoint", root, torso, CFrame.new(), CFrame.new())
    motor("Neck", torso, head, CFrame.new(0, 1, 0), CFrame.new(0, -0.5, 0))
    motor("Left Shoulder", torso, leftArm, CFrame.new(-1, 0.5, 0), CFrame.new(0, 0.5, 0))
    motor("Right Shoulder", torso, rightArm, CFrame.new(1, 0.5, 0), CFrame.new(0, 0.5, 0))
    motor("Left Hip", torso, leftLeg, CFrame.new(-0.5, -1, 0), CFrame.new(0, 1, 0))
    motor("Right Hip", torso, rightLeg, CFrame.new(0.5, -1, 0), CFrame.new(0, 1, 0))

    model:SetAttribute("VNVCFaction", definition.faction)
    model:SetAttribute("VNVCNPCType", definition.id)
    return model
end

local function roam(model, origin)
    task.spawn(function()
        local humanoid = model:FindFirstChildOfClass("Humanoid")
        local root = model.PrimaryPart
        while model.Parent and humanoid and root and humanoid.Health > 0 do
            local offset = Vector3.new(
                math.random(-Config.NPC_ROAM_RADIUS, Config.NPC_ROAM_RADIUS),
                0,
                math.random(-Config.NPC_ROAM_RADIUS, Config.NPC_ROAM_RADIUS)
            )
            local destination = origin + offset
            local path = PathfindingService:CreatePath()
            local ok = pcall(function()
                path:ComputeAsync(root.Position, destination)
            end)
            if ok and path.Status == Enum.PathStatus.Success then
                for _, waypoint in ipairs(path:GetWaypoints()) do
                    if not model.Parent then break end
                    humanoid:MoveTo(waypoint.Position)
                    local reached = humanoid.MoveToFinished:Wait()
                    if not reached then break end
                end
            else
                humanoid:MoveTo(destination)
                humanoid.MoveToFinished:Wait()
            end
            task.wait(math.random(3, 7))
        end
    end)
end

function NpcService.start(spawnOrigin)
    activeFolder = workspace:FindFirstChild("VNVC_NPCs") or Instance.new("Folder")
    activeFolder.Name = "VNVC_NPCs"
    activeFolder.Parent = workspace

    for index, definition in ipairs(Config.NPCs) do
        local offset = Vector3.new((index - 1) * 5, 4, 0)
        local npc = buildNpc(definition, spawnOrigin + offset)
        roam(npc, spawnOrigin + offset)
    end
end

return NpcService

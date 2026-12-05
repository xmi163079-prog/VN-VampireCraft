local Players = game:GetService("Players")

local InteractionService = {}
local PRICE = 5
local lastUse = setmetatable({}, { __mode = "k" })
local function onCooldown(player, key)
    local now = os.clock()
    lastUse[player] = lastUse[player] or {}
    local previous = lastUse[player][key] or 0
    if now - previous < 2 then return true end
    lastUse[player][key] = now
    return false
end

local function message(player, text)
    player:SetAttribute("VNVCMessage", text)
    player:SetAttribute("VNVCMessageUpdated", os.time())
end

local function ensureStats(player)
    local stats = player:FindFirstChild("leaderstats")
    if not stats then
        stats = Instance.new("Folder")
        stats.Name = "leaderstats"
        stats.Parent = player
    end
    for name, initial in pairs({ Coins = 20, Food = 0 }) do
        if not stats:FindFirstChild(name) then
            local value = Instance.new("IntValue")
            value.Name, value.Value, value.Parent = name, initial, stats
        end
    end
end

Players.PlayerAdded:Connect(ensureStats)
for _, player in ipairs(Players:GetPlayers()) do ensureStats(player) end

local function addPrompt(parent, name, action, object, callback)
    local prompt = Instance.new("ProximityPrompt")
    prompt.Name = name
    prompt.ActionText = action
    prompt.ObjectText = object
    prompt.KeyboardKeyCode = Enum.KeyCode.E
    prompt.GamepadKeyCode = Enum.KeyCode.ButtonX
    prompt.HoldDuration = 0.25
    prompt.MaxActivationDistance = 10
    prompt.RequiresLineOfSight = false
    prompt.Parent = parent
    prompt.Triggered:Connect(callback)
    return prompt
end

local function attachNpcPrompt(npc)
    local root = npc:FindFirstChild("HumanoidRootPart")
    if not root or root:FindFirstChild("VNVCInteractPrompt") then return end
    local role = npc:GetAttribute("VNVCJob")
    local faction = npc:GetAttribute("VNVCFaction")
    local action = role == "Merchant" and "Giao dịch" or "Trò chuyện"
    addPrompt(root, "VNVCInteractPrompt", action, npc.Name, function(player)
        if onCooldown(player, npc:GetAttribute("VNVCNPCType") or npc.Name) then return end
        ensureStats(player)
        if player:GetAttribute("VNVCFaction") == "Vampire" and faction == "Human" then
            npc:SetAttribute("VNVCFaction", "Vampire")
            npc:SetAttribute("VNVCNPCType", "VampireConverted")
            for _, part in ipairs(npc:GetDescendants()) do
                if part:IsA("BasePart") and part.Name ~= "HumanoidRootPart" then
                    part.Color = Color3.fromRGB(116, 54, 83)
                end
            end
            message(player, "NPC Con Người đã bị VIRUS ma cà rồng chuyển hóa và đổi phe.")
            return
        end
        local stats = player:FindFirstChild("leaderstats")
        local coins, food = stats and stats:FindFirstChild("Coins"), stats and stats:FindFirstChild("Food")
        if role == "Merchant" then
            if coins.Value < PRICE then
                message(player, "Cần 5 xu để đổi lấy 1 lương thực.")
                return
            end
            coins.Value -= PRICE
            food.Value += 1
            message(player, "Giao dịch thành công: -5 xu, +1 lương thực.")
        elseif role == "Farmer" then
            food.Value += 1
            message(player, "Nông dân tặng bạn 1 lương thực.")
        elseif role == "Guard" or role == "Warrior" then
            message(player, faction == "Human" and "Lính gác: Khu định cư Người đang được bảo vệ." or "Chiến binh: Thành trì Ma Cà Rồng đang được canh phòng.")
        elseif role == "Scout" then
            message(player, "Trinh sát: Khu vực quanh lãnh địa đã được ghi nhận.")
        elseif role == "Noble" then
            message(player, "Quý tộc: Hãy giữ quảng trường trung lập là nơi đối thoại.")
        else
            message(player, "NPC: Xin chào!")
        end
    end)
end

function InteractionService.start(worldFolder, npcFolder)
    for _, npc in ipairs(npcFolder:GetChildren()) do attachNpcPrompt(npc) end
    npcFolder.ChildAdded:Connect(attachNpcPrompt)

    local plaza = worldFolder and worldFolder:FindFirstChild("NeutralPlaza")
    if plaza and not plaza:FindFirstChild("VNVCDiplomacyPrompt") then
        addPrompt(plaza, "VNVCDiplomacyPrompt", "Tham gia đối thoại", "Quảng trường trung lập", function(player)
            if onCooldown(player, "NeutralPlaza") then return end
            ensureStats(player)
            local reputation = player:GetAttribute("VNVCDiplomacy") or 0
            player:SetAttribute("VNVCDiplomacy", reputation + 1)
            message(player, "Bạn đã tham gia đối thoại hòa bình. Điểm ngoại giao: " .. tostring(reputation + 1))
        end)
    end
end

return InteractionService

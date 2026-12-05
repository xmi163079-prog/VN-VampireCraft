local Players = game:GetService("Players")
local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

local gui = Instance.new("ScreenGui")
gui.Name = "VNVCMessageGui"
gui.ResetOnSpawn = false
gui.Parent = playerGui

local label = Instance.new("TextLabel")
label.Name = "Message"
label.AnchorPoint = Vector2.new(0.5, 1)
label.Position = UDim2.new(0.5, 0, 0.94, 0)
label.Size = UDim2.new(0.82, 0, 0, 64)
label.BackgroundColor3 = Color3.fromRGB(25, 30, 38)
label.BackgroundTransparency = 0.12
label.TextColor3 = Color3.fromRGB(255, 255, 255)
label.TextWrapped = true
label.TextScaled = true
label.Font = Enum.Font.GothamMedium
label.Visible = false
label.Parent = gui

local corner = Instance.new("UICorner")
corner.CornerRadius = UDim.new(0, 10)
corner.Parent = label

local lastUpdate = 0
local function refresh()
    local updated = player:GetAttribute("VNVCMessageUpdated") or 0
    if updated == lastUpdate then return end
    lastUpdate = updated
    label.Text = player:GetAttribute("VNVCMessage") or ""
    label.Visible = label.Text ~= ""
end

player:GetAttributeChangedSignal("VNVCMessageUpdated"):Connect(refresh)
player:GetAttributeChangedSignal("VNVCMessage"):Connect(refresh)
refresh()

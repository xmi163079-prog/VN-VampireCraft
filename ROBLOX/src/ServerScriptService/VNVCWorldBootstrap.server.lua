-- Legacy bootstrap intentionally kept as a no-op.
-- VNVCServer.server.lua is the single owner of world creation and NPC startup.
-- Keeping this script prevents duplicate map generation and duplicate NPCs.
print("[VN VampireCraft] World bootstrap is managed by VNVCServer.")

package vn.vampirecraft.fabric.client;

import net.fabricmc.fabric.api.client.rendering.v1.ModelLayerRegistry;
import net.minecraft.client.model.geom.ModelLayerLocation;
import vn.vampirecraft.fabric.VNVampireCraft;

public final class VNVCModelLayers {
    public static final ModelLayerLocation NPC = new ModelLayerLocation(
        VNVampireCraft.id("npc"), "main"
    );

    private VNVCModelLayers() {}

    public static void register() {
        ModelLayerRegistry.registerModelLayer(NPC, VNVCNpcModel::createBodyLayer);
    }
}

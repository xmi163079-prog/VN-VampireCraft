package vn.vampirecraft.fabric.client;

import net.fabricmc.api.ClientModInitializer;
import net.minecraft.client.renderer.entity.EntityRenderers;
import vn.vampirecraft.fabric.entity.VNVCEntityTypes;

public final class VNVCClient implements ClientModInitializer {
    @Override
    public void onInitializeClient() {
        VNVCModelLayers.register();
        EntityRenderers.register(VNVCEntityTypes.HUMAN_GUARD,
            context -> new VNVCNpcRenderer(context, "human"));
        EntityRenderers.register(VNVCEntityTypes.HUMAN_FARMER,
            context -> new VNVCNpcRenderer(context, "human"));
        EntityRenderers.register(VNVCEntityTypes.HUMAN_MERCHANT,
            context -> new VNVCNpcRenderer(context, "human"));
        EntityRenderers.register(VNVCEntityTypes.VAMPIRE_SCOUT,
            context -> new VNVCNpcRenderer(context, "vampire"));
        EntityRenderers.register(VNVCEntityTypes.VAMPIRE_WARRIOR,
            context -> new VNVCNpcRenderer(context, "vampire"));
        EntityRenderers.register(VNVCEntityTypes.VAMPIRE_NOBLE,
            context -> new VNVCNpcRenderer(context, "vampire"));
    }
}

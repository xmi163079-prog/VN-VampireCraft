package vn.vampirecraft.fabric.client;

import net.minecraft.client.renderer.entity.EntityRendererProvider;
import net.minecraft.client.renderer.entity.MobRenderer;
import net.minecraft.client.renderer.entity.state.LivingEntityRenderState;
import net.minecraft.resources.Identifier;
import vn.vampirecraft.fabric.VNVampireCraft;
import vn.vampirecraft.fabric.entity.VNVCNpcEntity;

public final class VNVCNpcRenderer extends MobRenderer<VNVCNpcEntity, LivingEntityRenderState, VNVCNpcModel> {
    private final Identifier texture;

    public VNVCNpcRenderer(EntityRendererProvider.Context context, String factionTexture) {
        super(context, new VNVCNpcModel(context.bakeLayer(VNVCModelLayers.NPC)), 0.35F);
        this.texture = VNVampireCraft.id("textures/entity/" + factionTexture + ".png");
    }

    @Override
    public LivingEntityRenderState createRenderState() {
        return new LivingEntityRenderState();
    }

    @Override
    public Identifier getTextureLocation(LivingEntityRenderState state) {
        return texture;
    }
}

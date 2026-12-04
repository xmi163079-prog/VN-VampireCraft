package vn.vampirecraft.fabric.entity;

import net.fabricmc.fabric.api.object.builder.v1.entity.FabricDefaultAttributeRegistry;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.MobCategory;

import vn.vampirecraft.fabric.VNVampireCraft;

/** Registration for original VN VampireCraft entities; vanilla entity IDs are untouched. */
public final class VNVCEntityTypes {
    public static final EntityType<VNVCNpcEntity> HUMAN_GUARD = register("human_guard");
    public static final EntityType<VNVCNpcEntity> HUMAN_FARMER = register("human_farmer");
    public static final EntityType<VNVCNpcEntity> HUMAN_MERCHANT = register("human_merchant");
    public static final EntityType<VNVCNpcEntity> VAMPIRE_SCOUT = register("vampire_scout");
    public static final EntityType<VNVCNpcEntity> VAMPIRE_WARRIOR = register("vampire_warrior");
    public static final EntityType<VNVCNpcEntity> VAMPIRE_NOBLE = register("vampire_noble");

    private VNVCEntityTypes() {}

    private static EntityType<VNVCNpcEntity> register(String path) {
        ResourceKey<EntityType<?>> key = ResourceKey.create(
            Registries.ENTITY_TYPE,
            Identifier.fromNamespaceAndPath(VNVampireCraft.MOD_ID, path)
        );
        EntityType<VNVCNpcEntity> type = Registry.register(
            BuiltInRegistries.ENTITY_TYPE,
            key,
            EntityType.Builder.<VNVCNpcEntity>of(VNVCNpcEntity::new, MobCategory.CREATURE)
                .sized(0.6F, 1.95F)
                .clientTrackingRange(8)
                .build(key)
        );
        FabricDefaultAttributeRegistry.register(type, VNVCNpcEntity.createAttributes());
        return type;
    }

    public static void initialize() {
        // Referencing this method forces all six entity registrations to load.
    }
}

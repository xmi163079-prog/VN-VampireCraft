package vn.vampirecraft.fabric;

import net.fabricmc.api.ModInitializer;
import net.minecraft.resources.Identifier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import vn.vampirecraft.fabric.entity.VNVCEntityTypes;

public final class VNVampireCraft implements ModInitializer {
    public static final String MOD_ID = "vn_vampirecraft";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);

    @Override
    public void onInitialize() {
        VNVCEntityTypes.initialize();
        LOGGER.info("VN VampireCraft Java adapter initialized with six peaceful faction NPC types.");
    }

    public static Identifier id(String path) {
        return Identifier.fromNamespaceAndPath(MOD_ID, path);
    }
}

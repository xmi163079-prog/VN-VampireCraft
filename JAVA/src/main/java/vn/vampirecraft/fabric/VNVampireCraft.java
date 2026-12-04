package vn.vampirecraft.fabric;

import net.fabricmc.api.ModInitializer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Fabric adapter entrypoint. Gameplay systems are added here through supported
 * Fabric/Minecraft APIs; the shared domain model remains independent of the loader.
 */
public final class VNVampireCraft implements ModInitializer {
    public static final String MOD_ID = "vn_vampirecraft";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);

    @Override
    public void onInitialize() {
        LOGGER.info("VN VampireCraft Java adapter initialized.");
        LOGGER.info("Shared world rules are maintained separately from Minecraft internals.");
    }
}

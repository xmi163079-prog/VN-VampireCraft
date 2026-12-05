package vn.vampirecraft.fabric;

import net.fabricmc.api.ModInitializer;
import net.minecraft.resources.Identifier;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.phys.AABB;
import net.fabricmc.fabric.api.event.lifecycle.v1.ServerTickEvents;
import vn.vampirecraft.fabric.entity.VNVCNpcEntity;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import vn.vampirecraft.fabric.entity.VNVCEntityTypes;

public final class VNVampireCraft implements ModInitializer {\n    private static final Map<UUID, Integer> INFECTION_TICKS = new HashMap<>();\n    private static int tickCounter = 0;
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

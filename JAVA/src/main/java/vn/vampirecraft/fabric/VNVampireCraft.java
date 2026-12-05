package vn.vampirecraft.fabric;

import net.fabricmc.api.ModInitializer;
import net.fabricmc.fabric.api.event.lifecycle.v1.ServerTickEvents;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.server.level.ServerPlayer;
import vn.vampirecraft.fabric.entity.VNVCEntityTypes;
import vn.vampirecraft.fabric.entity.VNVCNpcEntity;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

public final class VNVampireCraft implements ModInitializer {
    public static final String MOD_ID = "vn_vampirecraft";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);
    private static final Map<UUID, Integer> INFECTION_TICKS = new HashMap<>();
    private static final Set<UUID> TRANSFORMED_PLAYERS = new HashSet<>();
    private static int tickCounter = 0;

    @Override
    public void onInitialize() {
        VNVCEntityTypes.initialize();
        ServerTickEvents.END_SERVER_TICK.register(server -> {
            if (++tickCounter < 20) return;
            tickCounter = 0;
            for (ServerPlayer player : server.getPlayerList().getPlayers()) {
                if (TRANSFORMED_PLAYERS.contains(player.getUUID())) continue;
                boolean exposed = player.level().getEntitiesOfClass(
                    VNVCNpcEntity.class, player.getBoundingBox().inflate(4.0)
                ).stream().anyMatch(npc ->
                    npc.getType() == VNVCEntityTypes.VAMPIRE_SCOUT
                    || npc.getType() == VNVCEntityTypes.VAMPIRE_WARRIOR
                    || npc.getType() == VNVCEntityTypes.VAMPIRE_NOBLE
                );
                int progress = exposed
                    ? INFECTION_TICKS.getOrDefault(player.getUUID(), 0) + 1
                    : Math.max(0, INFECTION_TICKS.getOrDefault(player.getUUID(), 0) - 1);
                INFECTION_TICKS.put(player.getUUID(), progress);
                if (progress >= 30) {
                    TRANSFORMED_PLAYERS.add(player.getUUID());
                    player.addTag("vnvc_vampire");
                    player.addTag("vnvc_transformed");
                    INFECTION_TICKS.remove(player.getUUID());
                    player.sendSystemMessage(Component.literal(
                        "VIRUS ma cà rồng: Bạn đã chuyển hóa thành Ma Cà Rồng."
                    ));
                }
            }
        });
        LOGGER.info("VN VampireCraft Java adapter initialized with vampire infection progression.");
    }

    public static Identifier id(String path) {
        return Identifier.fromNamespaceAndPath(MOD_ID, path);
    }
}

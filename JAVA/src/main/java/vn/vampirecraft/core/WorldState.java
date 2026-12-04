package vn.vampirecraft.core;

import java.util.ArrayList;
import java.util.List;

/** Shared-domain placeholder; Minecraft/NeoForge integration belongs in an adapter. */
public final class WorldState {
    public int year = 1;
    public int month = 1;
    public int humanPower = 50;
    public int vampirePower = 50;
    public final List<String> humanTerritories = new ArrayList<>(List.of("central_plains"));
    public final List<String> vampireTerritories = new ArrayList<>(List.of("shadow_forest"));
    public final List<String> warHistory = new ArrayList<>();

    public String resolveAbstractJuneWar() {
        int humanScore = humanPower + humanTerritories.size() * 5;
        int vampireScore = vampirePower + vampireTerritories.size() * 5;
        String winner = humanScore == vampireScore
            ? (year % 2 == 1 ? "human" : "vampire")
            : (humanScore > vampireScore ? "human" : "vampire");
        List<String> losing = winner.equals("human") ? vampireTerritories : humanTerritories;
        List<String> winning = winner.equals("human") ? humanTerritories : vampireTerritories;
        String transferred = losing.isEmpty() ? "none" : losing.remove(losing.size() - 1);
        if (!transferred.equals("none")) winning.add(transferred);
        String loser = winner.equals("human") ? "vampire" : "human";
        warHistory.add("year=" + year + ";winner=" + winner + ";loser=" + loser
            + ";territory=" + transferred + ";surrender=true;elimination=false");
        if (winner.equals("human")) {
            humanPower = Math.min(100, humanPower + 3);
            vampirePower = Math.max(10, vampirePower - 2);
        } else {
            vampirePower = Math.min(100, vampirePower + 3);
            humanPower = Math.max(10, humanPower - 2);
        }
        return winner;
    }
}

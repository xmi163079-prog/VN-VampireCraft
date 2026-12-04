local Config = require(script.Parent.Config)

local WorldState = {}

local function copyFaction(source)
    return {
        population = source.population,
        food = source.food,
        morale = source.morale,
        power = source.power,
        territories = source.territories,
    }
end

function WorldState.new()
    return {
        schemaVersion = 1,
        year = 1,
        month = 1,
        day = 1,
        factions = {
            Human = copyFaction(Config.Factions.Human),
            Vampire = copyFaction(Config.Factions.Vampire),
        },
        warHistory = {},
        lastWarYear = 0,
    }
end

function WorldState.normalize(saved)
    if type(saved) ~= "table" or type(saved.factions) ~= "table" then
        return WorldState.new()
    end

    local state = WorldState.new()
    state.year = math.max(1, tonumber(saved.year) or 1)
    state.month = math.clamp(math.floor(tonumber(saved.month) or 1), 1, 12)
    state.day = math.clamp(math.floor(tonumber(saved.day) or 1), 1, 30)

    for _, factionName in ipairs({ "Human", "Vampire" }) do
        local old = saved.factions[factionName]
        if type(old) == "table" then
            for _, key in ipairs({ "population", "food", "morale", "power", "territories" }) do
                if tonumber(old[key]) then
                    state.factions[factionName][key] = math.max(0, tonumber(old[key]))
                end
            end
        end
    end

    if type(saved.warHistory) == "table" then
        state.warHistory = saved.warHistory
    end
    state.lastWarYear = tonumber(saved.lastWarYear) or 0
    return state
end

local function monthlyGrowth(faction, isHuman)
    faction.population = math.max(1, math.floor(faction.population * (isHuman and 1.025 or 1.03)))
    faction.food = math.max(0, math.floor(faction.food + faction.population * (isHuman and 0.08 or 0.055) - faction.population * 0.04))
    faction.morale = math.clamp(faction.morale + (faction.food > 50 and 1 or -2), 0, 100)
    faction.power = math.max(1, math.floor(faction.power + faction.morale * 0.015))
end

local function resolveJuneWar(state)
    if state.lastWarYear == state.year then
        return
    end

    local human = state.factions.Human
    local vampire = state.factions.Vampire
    local humanScore = human.power + human.morale * 0.35 + human.population * 0.08
    local vampireScore = vampire.power + vampire.morale * 0.35 + vampire.population * 0.08
    local winnerName = humanScore >= vampireScore and "Human" or "Vampire"
    local loserName = winnerName == "Human" and "Vampire" or "Human"
    local winner = state.factions[winnerName]
    local loser = state.factions[loserName]
    local transferred = 0

    if loser.territories > 1 then
        loser.territories -= 1
        winner.territories += 1
        transferred = 1
    end

    loser.morale = math.max(10, loser.morale - 8)
    winner.morale = math.min(100, winner.morale + 5)

    table.insert(state.warHistory, {
        year = state.year,
        winner = winnerName,
        loser = loserName,
        territoriesTransferred = transferred,
        loserRemains = true,
    })
    while #state.warHistory > 20 do
        table.remove(state.warHistory, 1)
    end
    state.lastWarYear = state.year
end

function WorldState.advanceDay(state)
    state.day += 1
    if state.day > Config.DAYS_PER_MONTH then
        state.day = 1
        state.month += 1
        monthlyGrowth(state.factions.Human, true)
        monthlyGrowth(state.factions.Vampire, false)

        if state.month > Config.MONTHS_PER_YEAR then
            state.month = 1
            state.year += 1
        end

        if state.month == Config.JUNE_MONTH then
            resolveJuneWar(state)
        end
    end
    return state
end

return WorldState

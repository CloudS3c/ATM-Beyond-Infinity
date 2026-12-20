// Beyond Infinity - Output Multiplier Soul Surges (for Simulated Hydroponic Bed)
// Replaces tick acceleration with pure per-side output multiplication to eliminate TPS lag.

const SURGE_MULTIPLIERS = {
  'beyond_infinity:verdant_soul_surge': 15,
  'beyond_infinity:crimson_soul_surge': 30,
  'beyond_infinity:umbral_soul_surge': 50,
  'beyond_infinity:glitched_soul_surge': 100
}

const SOUL_DURATION_TICKS = 300 // Matches industrialforegoingsouls ConfigSoulSurge.SOUL_TIME

const BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
const ItemStack = Java.loadClass('net.minecraft.world.item.ItemStack')
const SimulatedHydroponicBedTile = Java.loadClass('com.buuz135.industrial.block.agriculturehusbandry.tile.SimulatedHydroponicBedTile')
const HydroponicSimulationProcessorItem = Java.loadClass('com.buuz135.industrial.item.HydroponicSimulationProcessorItem')
const SimulationClass = Java.loadClass('com.buuz135.industrial.item.HydroponicSimulationProcessorItem$Simulation')
const ProcessingAddonItem = Java.loadClass('com.buuz135.industrial.item.addon.ProcessingAddonItem')
const AugmentWrapper = Java.loadClass('com.hrznstudio.titanium.item.AugmentWrapper')
const IFAttachments = Java.loadClass('com.buuz135.industrial.utils.IFAttachments')
const ItemHandlerHelper = Java.loadClass('net.neoforged.neoforge.items.ItemHandlerHelper')
const SoulCapabilities = Java.loadClass('com.buuz135.industrialforegoingsouls.capabilities.SoulCapabilities')
const SoulAction = Java.loadClass('com.buuz135.industrialforegoingsouls.capabilities.ISoulHandler$Action')
const SoulPipeBlock = Java.loadClass('com.buuz135.industrialforegoingsouls.block.SoulPipeBlock')
const SoulSurgeBlock = Java.loadClass('com.buuz135.industrialforegoingsouls.block.SoulSurgeBlock')
const FacingUtil = Java.loadClass('com.hrznstudio.titanium.util.FacingUtil')
const Sideness = Java.loadClass('com.hrznstudio.titanium.util.FacingUtil$Sideness')
const IntArrayReferenceHolderAddon = Java.loadClass('com.hrznstudio.titanium.container.addon.IntArrayReferenceHolderAddon')
const ProgressBarReferenceHolder = Java.loadClass('com.hrznstudio.titanium.container.referenceholder.ProgressBarReferenceHolder')

const ALL_DIRECTIONS = [
  Direction.NORTH,
  Direction.SOUTH,
  Direction.EAST,
  Direction.WEST,
  Direction.UP,
  Direction.DOWN
]

// Tracks progress transitions per Simulated Hydroponic Bed: key -> { lastProgress: number, lastTick: number, barHolder: ProgressBarReferenceHolder }
const bedProgressCache = new Map()
const statePropsCache = new Map()

function getBlockId(state) {
  return String(BuiltInRegistries.BLOCK.getKey(state.getBlock()))
}

function getSurgeProps(state) {
  let id = getBlockId(state)
  let cached = statePropsCache.get(id)
  if (cached) return cached
  let def = state.getBlock().getStateDefinition()
  let props = {
    facing: def.getProperty('facing') || BlockProperties.FACING,
    enabled: def.getProperty('enabled'),
    top: def.getProperty('top'),
    up: def.getProperty('up'),
    down: def.getProperty('down'),
    east: def.getProperty('east'),
    west: def.getProperty('west')
  }
  statePropsCache.set(id, props)
  return props
}

function getBedBarHolder(bed) {
  let factories = bed.getContainerAddons()
  for (let i = 0; i < factories.size(); i++) {
    let addon = factories.get(i).create()
    if (addon instanceof IntArrayReferenceHolderAddon) {
      let holders = addon.getIntArrayReferenceHolders()
      for (let j = 0; j < holders.size(); j++) {
        let holder = holders.get(j)
        if (holder instanceof ProgressBarReferenceHolder) {
          return holder
        }
      }
    }
  }
  return null
}

function getBedInventories(bed) {
  let invs = { output: null, simulation: null, seed: null }
  let multiInv = bed.getMultiInventoryComponent()
  if (multiInv == null) return invs
  let it = multiInv.getInventoryHandlers().iterator()
  while (it.hasNext()) {
    let handler = it.next()
    let name = String(handler.getName())
    if (name === 'output') invs.output = handler
    else if (name === 'simulation') invs.simulation = handler
    else if (name === 'seed') invs.seed = handler
  }
  return invs
}

function canConnectPipe(level, neighborPos, fromDir) {
  let state = level.getBlockState(neighborPos)
  let blk = state.getBlock()
  if (blk instanceof SoulPipeBlock || blk instanceof SoulSurgeBlock) return true
  if (SURGE_MULTIPLIERS[getBlockId(state)] !== undefined) return true
  return level.getCapability(SoulCapabilities.BLOCK, neighborPos, fromDir) != null
}

function updateSurgeVisualState(level, pos, state, active) {
  let props = getSurgeProps(state)
  let facing = state.getValue(props.facing)
  let backDir = facing.getOpposite()
  let nextTop = false
  let nextUp = false
  let nextDown = false
  let nextEast = false
  let nextWest = false

  for (let i = 0; i < ALL_DIRECTIONS.length; i++) {
    let dir = ALL_DIRECTIONS[i]
    if (dir.equals(backDir)) continue

    let conn = canConnectPipe(level, pos.relative(dir), dir.getOpposite())
    if (dir.equals(facing)) {
      nextTop = conn
    } else if (facing.getAxis().isVertical()) {
      if (dir.equals(Direction.EAST)) nextEast = conn
      else if (dir.equals(Direction.WEST)) nextWest = conn
      else if (dir.equals(Direction.NORTH)) nextDown = conn
      else if (dir.equals(Direction.SOUTH)) nextUp = conn
    } else {
      let side = FacingUtil.getFacingRelative(facing, dir)
      if (side.equals(Sideness.LEFT)) nextEast = conn
      else if (side.equals(Sideness.RIGHT)) nextWest = conn
      else if (side.equals(Sideness.TOP)) nextUp = conn
      else if (side.equals(Sideness.BOTTOM)) nextDown = conn
    }
  }

  if (
    Boolean(state.getValue(props.enabled)) !== Boolean(active) ||
    Boolean(state.getValue(props.top)) !== Boolean(nextTop) ||
    Boolean(state.getValue(props.up)) !== Boolean(nextUp) ||
    Boolean(state.getValue(props.down)) !== Boolean(nextDown) ||
    Boolean(state.getValue(props.east)) !== Boolean(nextEast) ||
    Boolean(state.getValue(props.west)) !== Boolean(nextWest)
  ) {
    let nextState = state
      .setValue(props.enabled, Boolean(active))
      .setValue(props.top, Boolean(nextTop))
      .setValue(props.up, Boolean(nextUp))
      .setValue(props.down, Boolean(nextDown))
      .setValue(props.east, Boolean(nextEast))
      .setValue(props.west, Boolean(nextWest))
    level.setBlock(pos, nextState, 3)
  }
}

function tryConsumeSoulForSurge(level, pos, entity) {
  let cap = entity.attachments ? entity.attachments.get('soul') : null
  if (cap != null && cap.fill(-1, SoulAction.EXECUTE) > 0) {
    return true
  }
  // Fallback if directly touching a Soul Laser Base without pipes
  for (let i = 0; i < ALL_DIRECTIONS.length; i++) {
    let dir = ALL_DIRECTIONS[i]
    let neighborPos = pos.relative(dir)
    let neighborState = level.getBlockState(neighborPos)
    if (SURGE_MULTIPLIERS[getBlockId(neighborState)] !== undefined) continue
    let neighborCap = level.getCapability(SoulCapabilities.BLOCK, neighborPos, dir.getOpposite())
    if (neighborCap != null && neighborCap.drain(1, SoulAction.EXECUTE) > 0) {
      return true
    }
  }
  return false
}

function isSurgeActive(level, pos) {
  let state = level.getBlockState(pos)
  let mult = SURGE_MULTIPLIERS[getBlockId(state)]
  if (!mult) return 0
  if (level.hasNeighborSignal(pos)) return 0
  let be = level.getBlockEntity(pos)
  if (be == null || be.data == null) return 0
  if (be.data.getInt('tickingTime') > 0) return mult
  let cap = be.attachments ? be.attachments.get('soul') : null
  if (cap != null && cap.getSoulInTank(0) > 0) return mult
  return 0
}

function getBedTotalMultiplier(level, bedPos) {
  let sum = 0
  for (let i = 0; i < ALL_DIRECTIONS.length; i++) {
    let dir = ALL_DIRECTIONS[i]
    let surgePos = bedPos.relative(dir)
    let surgeState = level.getBlockState(surgePos)
    let mult = SURGE_MULTIPLIERS[getBlockId(surgeState)]
    if (!mult) continue
    let props = getSurgeProps(surgeState)
    let surgeFacing = surgeState.getValue(props.facing)
    if (!surgeFacing.equals(dir)) continue
    sum += isSurgeActive(level, surgePos)
  }
  return sum
}

function insertMultipliedOutputs(level, bed, extraCycles) {
  if (extraCycles <= 0) return

  let invs = getBedInventories(bed)
  if (invs.simulation == null || invs.seed == null || invs.output == null) return

  let simStack = invs.simulation.getStackInSlot(0)
  let seedStack = invs.seed.getStackInSlot(0)
  if (seedStack.isEmpty() || simStack.isEmpty()) return
  if (!(simStack.getItem() instanceof HydroponicSimulationProcessorItem)) return

  let tag = simStack.get(IFAttachments.HYDROPONIC_SIMULATION_PROCESSOR.get())
  if (tag == null) return
  let sim = new SimulationClass(tag)

  let crop = sim.getCrop()
  if (crop.isEmpty() || !ItemStack.isSameItem(seedStack, crop)) return

  let executions = Number(sim.getExecutions())
  if (executions <= 0) return

  let efficiency = Math.floor(HydroponicSimulationProcessorItem.calculateEfficiency(executions) * 100.0) / 100.0
  let processingMult = 1
  if (bed.hasAugmentInstalled(ProcessingAddonItem.PROCESSING)) {
    let augments = bed.getInstalledAugments(ProcessingAddonItem.PROCESSING)
    if (augments.size() > 0) {
      processingMult = Math.max(1, Math.floor(AugmentWrapper.getType(augments.get(0), ProcessingAddonItem.PROCESSING)))
    }
  }

  let totalCycles = extraCycles * processingMult
  let stats = sim.getStats()
  let rand = level.getRandom()

  for (let i = 0; i < stats.size(); i++) {
    let counted = stats.get(i)
    let baseStack = counted.stack()
    if (baseStack.isEmpty()) continue

    let rate = (Number(counted.amount()) / executions) * efficiency
    let expected = rate * totalCycles
    if (expected <= 0) continue

    let whole = Math.floor(expected)
    let frac = expected - whole
    if (frac > 0 && rand.nextDouble() < frac) {
      whole += 1
    }
    if (whole <= 0) continue

    let maxPerStack = Math.max(1, baseStack.getMaxStackSize())
    while (whole > 0) {
      let give = Math.min(whole, maxPerStack)
      let stackToInsert = baseStack.copy()
      stackToInsert.setCount(give)
      let leftover = ItemHandlerHelper.insertItem(invs.output, stackToInsert, false)
      whole -= give
      if (!leftover.isEmpty()) break
    }
  }
}

Object.keys(SURGE_MULTIPLIERS).forEach(surgeId => {
  BlockEvents.blockEntityTick(surgeId, event => {
    let level = event.level
    if (level.isClientSide) return

    let block = event.block
    let entity = block.entity
    let pos = block.pos
    let state = level.getBlockState(pos)

    let hasSignal = level.hasNeighborSignal(pos)
    let tickingTime = entity.data.getInt('tickingTime')
    let active = false

    if (!hasSignal) {
      if (tickingTime <= 0) {
        if (tryConsumeSoulForSurge(level, pos, entity)) {
          tickingTime = SOUL_DURATION_TICKS
        }
      }
      if (tickingTime > 0) {
        tickingTime -= 1
        active = true
      }
      entity.data.putInt('tickingTime', tickingTime)
    }

    if ((entity.tick % 5) === 0) {
      updateSurgeVisualState(level, pos, state, active)
    }

    if (!active) return

    let props = getSurgeProps(state)
    let facing = state.getValue(props.facing)
    let targetPos = pos.relative(facing.getOpposite())
    if (!level.isLoaded(targetPos)) return

    let targetBE = level.getBlockEntity(targetPos)
    if (!(targetBE instanceof SimulatedHydroponicBedTile)) return

    let gameTime = level.getGameTime()
    let bedKey = `${block.dimension}:${targetPos.asLong()}`

    let tracker = bedProgressCache.get(bedKey)
    if (!tracker) {
      let barHolder = getBedBarHolder(targetBE)
      if (barHolder == null) return
      bedProgressCache.set(bedKey, {
        lastProgress: barHolder.get(0),
        lastTick: gameTime,
        barHolder: barHolder
      })
      return
    }

    let currProgress = tracker.barHolder.get(0)
    let maxProgress = tracker.barHolder.get(1)

    if (tracker.lastTick !== gameTime) {
      if (tracker.lastProgress > 0 && tracker.lastProgress < maxProgress && currProgress > tracker.lastProgress) {
        let totalMult = getBedTotalMultiplier(level, targetPos)
        if (totalMult > 1) {
          insertMultipliedOutputs(level, targetBE, totalMult - 1)
        }
      }
      tracker.lastProgress = currProgress
      tracker.lastTick = gameTime
    }
  })
})

// Crafting recipes for ATM Beyond Infinity

const STAR_IDS = [
  'industrial_star',
  'arcane_star',
  'galactic_star',
  'eldritch_star',
  'singularity_star',
  'infinity_star',
]

ServerEvents.recipes(event => {
  // 1. Star <-> Star Block compression & uncrafting
  STAR_IDS.forEach(starId => {
    let starItem = `beyond_infinity:${starId}`
    let blockItem = `beyond_infinity:${starId}_block`

    event.shaped(
      blockItem,
      [
        'SSS',
        'SSS',
        'SSS',
      ],
      {
        S: starItem,
      }
    ).id(`beyond_infinity:${starId}_block`)

    event.shapeless(`9x ${starItem}`, [blockItem])
      .id(`beyond_infinity:${starId}_from_block`)
  })

  // 2. Replace Re-Avaritia Sculk Crafting Table (requires Singularity Stars at corners)
  event.remove({ output: 'avaritia:sculk_crafting_table' })
  event.shaped(
    'avaritia:sculk_crafting_table',
    [
      'SBS',
      'CXC',
      'SDS',
    ],
    {
      S: 'beyond_infinity:singularity_star',
      B: 'minecraft:sculk_shrieker',
      C: 'minecraft:sculk',
      X: 'avaritia:double_compressed_crafting_table',
      D: 'minecraft:sculk_catalyst',
    }
  ).id('beyond_infinity:sculk_crafting_table')

  // 3. Industrial Star
  event.shaped(
    'beyond_infinity:industrial_star',
    [
      'ERE',
      'MCM',
      'SIS',
    ],
    {
      E: 'evolvedmekanism:alloy_exoversal',
      R: 'nuclearcraft:ring_accelerator_controller',
      M: 'evolvedmekanism:multiversal_induction_provider',
      C: 'evolvedmekanism:multiversal_control_circuit',
      S: 'mekanism_extras:alloy_spectrum',
      I: 'mekanism_extras:infinite_induction_provider',
    }
  ).id('beyond_infinity:industrial_star')

  // 4. Singularity Star
  event.shapeless(
    'beyond_infinity:singularity_star',
    [
      'beyond_infinity:arcane_star',
      'beyond_infinity:galactic_star',
      'allthecompressed:atm_star_block_3x',
      'beyond_infinity:eldritch_star',
      'beyond_infinity:infinity_star',
      'beyond_infinity:industrial_star',
    ]
  ).id('beyond_infinity:singularity_star')

  // 5. Disable Totem of Death Recall crafting
  event.remove({ output: 'justdirethings:totem_of_death_recall' })
})

// 5. Modern Industrialization Quantum Upgrade (append 5x Singularity Star)
ServerEvents.generateData('after_mods', event => {
  event.json(
    'modern_industrialization:recipe/electric_age/upgrades/quantum',
    {
      type: 'modern_industrialization:assembler',
      eu: 32,
      duration: 1000,
      item_inputs: [
        {
          item: 'modern_industrialization:highly_advanced_upgrade',
          amount: 32,
        },
        {
          item: 'modern_industrialization:quantum_circuit',
          amount: 8,
        },
        {
          item: 'modern_industrialization:singularity',
          amount: 1,
        },
        {
          item: 'modern_industrialization:quantum_circuit_board',
          amount: 1,
        },
        {
          item: 'beyond_infinity:singularity_star',
          amount: 5,
        },
      ],
      fluid_inputs: {
        fluid: 'modern_industrialization:uu_matter',
        amount: 50,
      },
      item_outputs: [
        {
          item: 'modern_industrialization:quantum_upgrade',
          amount: 1,
        },
      ],
    }
  )
})

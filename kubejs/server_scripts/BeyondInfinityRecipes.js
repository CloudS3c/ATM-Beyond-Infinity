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
      'beyond_infinity:eldritch_star',
      'beyond_infinity:infinity_star',
      'beyond_infinity:industrial_star',
    ]
  ).id('beyond_infinity:singularity_star')

  // 5. Galactic Star
  event.shaped(
    'beyond_infinity:galactic_star',
    [
      ' C ',
      'BAS',
      ' R ',
    ],
    {
      C: 'adastraplanets:ancient_ship',
      B: 'adastraplanets:rose_crystal_block',
      A: 'allthetweaks:atm_star',
      S: 'adastraplanets:access_card',
      R: 'adastraplanets:tier_10_rocket',
    }
  ).id('beyond_infinity:galactic_star')

  // 6. Arcane Star
  event.shaped(
    'beyond_infinity:arcane_star',
    [
      'FHS',
      'RCL',
      'NB ',
    ],
    {
      F: 'ars_elemancy:elemancer_focus',
      H: 'allthearcanistgear:unobtainium_hat',
      S: 'malum:soul_stained_steel_sword',
      R: 'allthearcanistgear:unobtainium_robes',
      C: 'allthearcanistgear:creative_spell_book',
      L: 'allthearcanistgear:unobtainium_leggings',
      N: 'malum:necklace_of_the_narrow_edge',
      B: 'allthearcanistgear:unobtainium_boots',
    }
  ).id('beyond_infinity:arcane_star')

  // 7. Eldritch Star
  event.shaped(
    'beyond_infinity:eldritch_star',
    [
      'LHA',
      'DEG',
      'BFP',
    ],
    {
      L: 'evilcraft:creative_blood_drop',
      H: 'born_in_chaos_v1:lord_pumpkinheads_hat_helmet',
      A: 'aquamirae:abyssal_upgrade_smithing_template',
      D: 'gobber2:gobber2_chestplate_dragon',
      E: 'scguns:advanced_exo_suit_core',
      G: 'dimdoors:garment_of_reality_chestplate',
      B: 'draconicevolution:chaotic_bow',
      F: 'scguns:flayed_god',
      P: 'oritech:promethium_pickaxe',
    }
  ).id('beyond_infinity:eldritch_star')

  // 8. Paulius Duhas
  event.recipes.modern_industrialization.star_altar(2048, 200)
    .itemIn('6x chemlib:protactinium_metal_block')
    .itemIn('7x chemlib:radium_metal_block')
    .itemIn('6x chemlib:polonium_metal_block')
    .itemIn('7x chemlib:thallium_metal_block')
    .itemIn('6x chemlib:tantalum_metal_block')
    .itemIn('7x chemlib:indium_metal_block')
    .itemIn('6x chemlib:niobium_metal_block')
    .itemIn('7x chemlib:barium_metal_block')
    .itemIn('6x chemlib:titanium_metal_block')
    .itemOut('beyond_infinity:paulius_duhas')
    .id('beyond_infinity:paulius_duhas')

  // 9. Infinity Star
  event.recipes.modern_industrialization.star_altar(2048, 200)
    .itemIn('evolvedmekanism:qio_drive_black_hole')
    .itemIn('nuclearcraft:quantum_upgrade')
    .itemIn('60x nuclearcraft:fuel_xenorium_xen_298')
    .itemIn('nuclearcraft:fuel_californium_lecf_249')
    .itemIn('createteleporters:quantum_casing')
    .itemIn('3x beyond_infinity:paulius_duhas')
    .itemOut('beyond_infinity:infinity_star')
    .id('beyond_infinity:infinity_star')

  // 5. Disable Totem of Death Recall crafting
  event.remove({ output: 'justdirethings:totem_of_death_recall' })

  // 6. Output Multiplier Soul Surges (for Simulated Hydroponic Bed)
  const surgeRecipes = [
    {
      id: 'verdant_soul_surge',
      eu: 8,
      duration: 200,
      inputs: [
        { item: 'industrialforegoingsouls:soul_surge', amount: 15 },
        { item: 'minecraft:green_dye', amount: 1 },
      ],
    },
    {
      id: 'crimson_soul_surge',
      eu: 16,
      duration: 200,
      inputs: [
        { item: 'industrialforegoingsouls:soul_surge', amount: 30 },
        { item: 'minecraft:red_dye', amount: 1 },
      ],
    },
    {
      id: 'umbral_soul_surge',
      eu: 32,
      duration: 200,
      inputs: [
        { item: 'industrialforegoingsouls:soul_surge', amount: 50 },
        { item: 'minecraft:black_dye', amount: 1 },
      ],
    },
    {
      id: 'glitched_soul_surge',
      eu: 64,
      duration: 300,
      inputs: [
        { item: 'industrialforegoingsouls:soul_surge', amount: 64 },
        { item: 'industrialforegoingsouls:soul_surge', amount: 36 },
        { item: 'minecraft:cyan_dye', amount: 1 },
        { item: 'minecraft:black_dye', amount: 1 },
      ],
    },
  ]

  surgeRecipes.forEach(recipe => {
    event
      .custom({
        type: 'modern_industrialization:assembler',
        eu: recipe.eu,
        duration: recipe.duration,
        item_inputs: recipe.inputs,
        item_outputs: [
          {
            item: `beyond_infinity:${recipe.id}`,
            amount: 1,
          },
        ],
      })
      .id(`beyond_infinity:assembler/${recipe.id}`)
  })
})

// 6. Blacklist Paulius Duhas from Modern Industrialization Replicator (UU-Matter duping)
ServerEvents.tags('item', event => {
  event.add('modern_industrialization:replicator_blacklist', 'beyond_infinity:paulius_duhas')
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

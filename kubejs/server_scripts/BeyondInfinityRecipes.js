// Crafting recipes for ATM Beyond Infinity

const STAR_IDS = [
  'industrial_star',
  'arcane_star',
  'galactic_star',
  'eldritch_star',
  'singularity_star',
  'infinity_star',
  'omniversal_star',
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

  // 2. Replace Re-Avaritia Sculk Crafting Table (80x ATM Star Block via 4x Condensed Star Core)
  event.recipes.modern_industrialization.star_altar(2048, 400)
    .itemIn('20x allthetweaks:atm_star_block')
    .itemIn('4x minecraft:echo_shard')
    .itemIn('allthetweaks:oblivion_shard')
    .itemOut('beyond_infinity:condensed_star_core')
    .id('beyond_infinity:condensed_star_core')

  event.remove({ output: 'avaritia:sculk_crafting_table' })
  event.shaped(
    'avaritia:sculk_crafting_table',
    [
      'SBS',
      'CXC',
      'SDS',
    ],
    {
      S: 'beyond_infinity:condensed_star_core',
      B: 'minecraft:sculk_shrieker',
      C: 'minecraft:sculk',
      X: 'avaritia:double_compressed_crafting_table',
      D: 'minecraft:sculk_catalyst',
    }
  ).id('beyond_infinity:sculk_crafting_table')

  // Remove vanilla 3x3 Crystal Matrix bypass & block Neutronium/Infinity/Crystal Matrix from MA, Bees & Botany Pots
  event.remove({ id: 'avaritia:crystal_matrix_ingot_normal' })
  ;[
    'avaritia:neutron_pile',
    'avaritia:neutron_nugget',
    'avaritia:neutron_ingot',
    'avaritia:neutron',
    'avaritia:crystal_matrix_ingot',
    'avaritia:crystal_matrix',
    'avaritia:infinity_catalyst',
    'avaritia:infinity_ingot',
    'avaritia:infinity',
  ].forEach(avItem => {
    event.remove({ mod: 'mysticalagriculture', output: avItem })
    event.remove({ mod: 'mysticalagradditions', output: avItem })
    event.remove({ mod: 'botanypots', output: avItem })
    event.remove({ mod: 'botanypotsmystical', output: avItem })
    event.remove({ mod: 'productivebees', output: avItem })
  })
  event.remove({ mod: 'mysticalagradditions', input: '#c:ingots/neutronium' })
  event.remove({ mod: 'mysticalagriculture', input: '#c:ingots/neutronium' })

  // 2b. Awakened Boss Pantheon Totem & Cross-Mod Endgame Ingots
  event.recipes.modern_industrialization.star_altar(2048, 300)
    .itemIn('2x beyond_infinity:withered_sovereign_core')
    .itemIn('2x beyond_infinity:twilight_crown_shard')
    .itemIn('2x beyond_infinity:cataclysmic_ember')
    .itemIn('2x beyond_infinity:celestial_aegis_shard')
    .itemIn('2x beyond_infinity:chaos_heart_remnant')
    .itemIn('allthemodium:unobtainium_allthemodium_alloy_ingot')
    .itemIn('gobber2:dragon_star')
    .itemOut('beyond_infinity:sovereign_boss_totem')
    .id('beyond_infinity:sovereign_boss_totem')

  event.recipes.modern_industrialization.star_altar(2048, 250)
    .itemIn('malum:malignant_pewter_ingot')
    .itemIn('hextale:radiant_alloy_ingot')
    .itemIn('born_in_chaos_v1:dark_metal_ingot')
    .itemIn('aquamirae:abyssal_amethyst')
    .itemIn('dimdoors:stable_fabric')
    .itemIn('spectrum:bedrock_dust')
    .itemIn('beyond_infinity:twilight_crown_shard')
    .itemIn('beyond_infinity:withered_sovereign_core')
    .itemOut('beyond_infinity:eldritch_void_ingot')
    .id('beyond_infinity:eldritch_void_ingot')

  event.recipes.modern_industrialization.star_altar(2048, 250)
    .itemIn('avaritia:neutron_ingot')
    .itemIn('adastraplanets:cordium_ingot')
    .itemIn('mekanism_extras:ingot_naquadah')
    .itemIn('evolvedmekanism:ingot_plaslitherite')
    .itemIn('nuclearcraft:californium_249')
    .itemIn('beyond_infinity:cataclysmic_ember')
    .itemIn('beyond_infinity:celestial_aegis_shard')
    .itemOut('beyond_infinity:astral_neutron_ingot')
    .id('beyond_infinity:astral_neutron_ingot')

  // 3. Industrial Star (Hyper-Mekanism + BFR + NuclearCraft + Alchemistry + Adv Gens + MekaWeapons)
  event.recipes.modern_industrialization.star_altar(2048, 300)
    .itemIn('evolvedmekanism:alloy_exoversal')
    .itemIn('evolvedmekanism:multiversal_induction_provider')
    .itemIn('evolvedmekanism:multiversal_control_circuit')
    .itemIn('mekanism_extras:alloy_spectrum')
    .itemIn('mekanism_extras:infinite_induction_provider')
    .itemIn('mekanism_extras:naquadah_reactor_controller')
    .itemIn('bfr:fusion_reactor_controller')
    .itemIn('mekanismadvancedgenerators:big_singular_solar_generator')
    .itemIn('nuclearcraft:ring_accelerator_controller')
    .itemIn('alchemistry:fusion_chamber_controller')
    .itemIn('mekaweapons:meka_tana')
    .itemIn('allthetweaks:atm_star')
    .itemIn('beyond_infinity:cataclysmic_ember')
    .itemOut('beyond_infinity:industrial_star')
    .id('beyond_infinity:industrial_star')

  // 4. Arcane Star (Spectrum + Malum + HexTale + Ars Elemancy + Allthearcanistgear)
  event.recipes.modern_industrialization.star_altar(2048, 300)
    .itemIn('ars_elemancy:elemancer_focus')
    .itemIn('allthearcanistgear:creative_spell_book')
    .itemIn('allthearcanistgear:unobtainium_hat')
    .itemIn('allthearcanistgear:unobtainium_robes')
    .itemIn('malum:spirit_crucible')
    .itemIn('malum:necklace_of_the_narrow_edge')
    .itemIn('hextale:hexcore')
    .itemIn('spectrum:bedrock_anvil')
    .itemIn('spectrum:fusion_shrine_basalt')
    .itemIn('beyond_infinity:eldritch_void_ingot')
    .itemIn('beyond_infinity:twilight_crown_shard')
    .itemIn('beyond_infinity:celestial_aegis_shard')
    .itemOut('beyond_infinity:arcane_star')
    .id('beyond_infinity:arcane_star')

  // 5. Galactic Star (Ad Astra Planets + Aeronautics + Propulsion + Lunar Mekanism)
  event.recipes.modern_industrialization.star_altar(2048, 300)
    .itemIn('adastraplanets:ancient_ship')
    .itemIn('adastraplanets:tier_10_rocket')
    .itemIn('adastraplanets:stellar_nasa_workbench')
    .itemIn('adastraplanets:rose_crystal_block')
    .itemIn('adastraplanets:access_card')
    .itemIn('adastraplanets:cordium_ingot')
    .itemIn('adastraplanets:abyssium_ingot')
    .itemIn('createpropulsion:vector_core')
    .itemIn('aeronautics:levitite')
    .itemIn('evolvedmekanism:multiversal_lunar_generator')
    .itemIn('allthetweaks:atm_star')
    .itemIn('beyond_infinity:celestial_aegis_shard')
    .itemOut('beyond_infinity:galactic_star')
    .id('beyond_infinity:galactic_star')

  // 6. Eldritch Star (Aquamirae + Born in Chaos + DimDoors + Unusual Prehistory + Gobber + SCGuns + DE + Oritech)
  event.recipes.modern_industrialization.star_altar(2048, 300)
    .itemIn('evilcraft:creative_blood_drop')
    .itemIn('born_in_chaos_v1:lord_pumpkinheads_hat_helmet')
    .itemIn('aquamirae:abyssal_upgrade_smithing_template')
    .itemIn('aquamirae:rune_of_the_storm')
    .itemIn('gobber2:gobber2_chestplate_dragon')
    .itemIn('scguns:advanced_exo_suit_core')
    .itemIn('scguns:flayed_god')
    .itemIn('dimdoors:garment_of_reality_chestplate')
    .itemIn('dimdoors:rift_blade')
    .itemIn('unusual_prehistory:transmogrifier')
    .itemIn('draconicevolution:chaotic_bow')
    .itemIn('oritech:promethium_pickaxe')
    .itemIn('beyond_infinity:eldritch_void_ingot')
    .itemIn('beyond_infinity:chaos_heart_remnant')
    .itemOut('beyond_infinity:eldritch_star')
    .id('beyond_infinity:eldritch_star')

  // 7. Singularity Star (Create Addons Mastery + Teleporters + Optical + Electro + Avaritia Singularities)
  event.recipes.modern_industrialization.star_altar(2048, 300)
    .itemIn('avaritia:eternal_singularity')
    .itemIn('avaritia:infinity_catalyst')
    .itemIn('createcasing:chorium_ingot')
    .itemIn('createdieselgenerators:huge_diesel_engine')
    .itemIn('createoreexcavation:extractor')
    .itemIn('electroenergetics:high_voltage_capacitor')
    .itemIn('create_new_age:netherite_magnet')
    .itemIn('create_optical:optical_source')
    .itemIn('createteleporters:quantum_mechanism')
    .itemIn('createmechanicalcompanion:quantum_drive')
    .itemIn('createbigcannons:nethersteel_ingot')
    .itemIn('beyond_infinity:condensed_star_core')
    .itemIn('beyond_infinity:withered_sovereign_core')
    .itemOut('beyond_infinity:singularity_star')
    .id('beyond_infinity:singularity_star')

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
  event.recipes.modern_industrialization.star_altar(2048, 300)
    .itemIn('evolvedmekanism:qio_drive_black_hole')
    .itemIn('nuclearcraft:quantum_upgrade')
    .itemIn('60x nuclearcraft:fuel_xenorium_xen_298')
    .itemIn('nuclearcraft:fuel_californium_lecf_249')
    .itemIn('createteleporters:quantum_casing')
    .itemIn('4x beyond_infinity:paulius_duhas')
    .itemIn('4x beyond_infinity:astral_neutron_ingot')
    .itemIn('4x avaritia:infinity_ingot')
    .itemIn('beyond_infinity:chaos_heart_remnant')
    .itemOut('beyond_infinity:infinity_star')
    .id('beyond_infinity:infinity_star')

  // 10. Omniversal Star (The Crown Finale uniting all 6 Stars + Awakened Pantheon + Re-Avaritia)
  event.recipes.modern_industrialization.star_altar(2048, 500)
    .itemIn('beyond_infinity:industrial_star')
    .itemIn('beyond_infinity:arcane_star')
    .itemIn('beyond_infinity:galactic_star')
    .itemIn('beyond_infinity:eldritch_star')
    .itemIn('beyond_infinity:singularity_star')
    .itemIn('beyond_infinity:infinity_star')
    .itemIn('beyond_infinity:sovereign_boss_totem')
    .itemIn('4x beyond_infinity:paulius_duhas')
    .itemIn('4x beyond_infinity:astral_neutron_ingot')
    .itemIn('4x beyond_infinity:eldritch_void_ingot')
    .itemIn('8x avaritia:infinity_ingot')
    .itemIn('allthetweaks:atm_star_block')
    .itemOut('beyond_infinity:omniversal_star')
    .id('beyond_infinity:omniversal_star')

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

// 6. Blacklist custom ingots, remnants, totems, and Stars from Modern Industrialization Replicator (UU-Matter duping)
ServerEvents.tags('item', event => {
  ;[
    'beyond_infinity:paulius_duhas',
    'beyond_infinity:astral_neutron_ingot',
    'beyond_infinity:eldritch_void_ingot',
    'beyond_infinity:sovereign_boss_totem',
    'beyond_infinity:condensed_star_core',
    'beyond_infinity:withered_sovereign_core',
    'beyond_infinity:twilight_crown_shard',
    'beyond_infinity:cataclysmic_ember',
    'beyond_infinity:celestial_aegis_shard',
    'beyond_infinity:chaos_heart_remnant',
    'beyond_infinity:industrial_star',
    'beyond_infinity:arcane_star',
    'beyond_infinity:galactic_star',
    'beyond_infinity:eldritch_star',
    'beyond_infinity:singularity_star',
    'beyond_infinity:infinity_star',
    'beyond_infinity:omniversal_star',
    'beyond_infinity:omniversal_star_block',
  ].forEach(id => {
    event.add('modern_industrialization:replicator_blacklist', id)
  })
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

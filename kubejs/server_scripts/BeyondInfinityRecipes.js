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
  STAR_IDS.forEach(starId => {
    let starItem = `beyond_infinity:${starId}`
    let blockItem = `beyond_infinity:${starId}_block`

    // 9 Stars -> 1 Star Block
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

    // 1 Star Block -> 9 Stars
    event.shapeless(`9x ${starItem}`, [blockItem])
      .id(`beyond_infinity:${starId}_from_block`)
  })
})

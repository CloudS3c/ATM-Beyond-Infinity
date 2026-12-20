// Repairs incompatible third-party cross-mod recipes before KubeJS/NeoForge parses them.
// Requires kubejstweaks (installed in ATM10).

const $JsonObject = Java.loadClass('com.google.gson.JsonObject')
const $JsonArray = Java.loadClass('com.google.gson.JsonArray')

function biRenameItemField(obj) {
  if (obj != null && obj.isJsonObject()) {
    let jo = obj.getAsJsonObject()
    if (jo.has('item') && !jo.has('id')) {
      jo.add('id', jo.remove('item'))
    }
  }
}

function biConvertMekIngredient(ingObj) {
  if (ingObj == null || !ingObj.isJsonObject()) return ingObj
  let src = ingObj.getAsJsonObject()
  let out = new $JsonObject()
  let count = 1
  if (src.has('amount')) count = src.get('amount').getAsInt()
  else if (src.has('count')) count = src.get('count').getAsInt()
  out.addProperty('count', count)

  let inner = src.has('ingredient') ? src.get('ingredient') : src
  if (inner.isJsonArray()) {
    out.addProperty('type', 'neoforge:compound')
    out.add('children', inner)
  } else if (inner.isJsonObject()) {
    let innerObj = inner.getAsJsonObject()
    if (innerObj.has('item')) out.add('item', innerObj.get('item'))
    else if (innerObj.has('tag')) out.add('tag', innerObj.get('tag'))
    else return ingObj
  }
  return out
}

function biUnwrapTargets(root) {
  let targets = [root]
  if (root.has('neoforge:conditions') && root.get('neoforge:conditions').isJsonArray()) {
    let conds = root.getAsJsonArray('neoforge:conditions')
    for (let i = 0; i < conds.size(); i++) {
      let c = conds.get(i)
      if (c.isJsonObject() && c.getAsJsonObject().has('original_recipe')) {
        targets.push(c.getAsJsonObject().getAsJsonObject('original_recipe'))
      }
    }
  }
  return targets
}

KubeJSTweaks.beforeRecipes(event => {
  // 1. Disable ProductiveBees <-> Alchemistry bee recipes:
  // Alchemistry 2.4.5's ITEM_STACK_RESULT codec strips components/NBT from Configurable Bee spawn eggs.
  event.disable(/^productivebees:alchemistry\//)

  // 2. Disable Evolved Mekanism compat recipe referencing non-existent enderio:nethercotta
  event.disable('evolvedmekanism:alloying/compat/enderio/nethercotta')

  // 3. Fix Scorched Guns -> Mekanism recipes (1.21.1 snake_case fields, chemical, id, per_tick_usage)
  event.getEntry(/^scguns:mekanism\//).forEach(entry => {
    biUnwrapTargets(entry.json()).forEach(json => {
      if (json.has('output')) biRenameItemField(json.get('output'))
      if (json.has('input')) json.add('input', biConvertMekIngredient(json.get('input')))
      if (json.has('itemInput')) {
        json.add('item_input', biConvertMekIngredient(json.remove('itemInput')))
      }
      if (json.has('mainInput')) {
        json.add('main_input', biConvertMekIngredient(json.remove('mainInput')))
      }
      if (json.has('extraInput')) {
        json.add('extra_input', biConvertMekIngredient(json.remove('extraInput')))
      }
      if (json.has('chemicalInput')) {
        let chem = json.remove('chemicalInput').getAsJsonObject()
        if (chem.has('gas') && !chem.has('chemical')) {
          chem.add('chemical', chem.remove('gas'))
        }
        json.add('chemical_input', chem)
      }
      let rType = json.has('type') ? json.get('type').getAsString() : ''
      if ((rType == 'mekanism:purifying' || rType == 'mekanism:injecting') && !json.has('per_tick_usage')) {
        json.addProperty('per_tick_usage', true)
      }
    })
  })

  // 4. Fix Scorched Guns -> Create: Crafts & Additions charging recipes
  event.getEntry(/^scguns:create\/charging\//).forEach(entry => {
    biUnwrapTargets(entry.json()).forEach(json => {
      if (json.has('maxChargeRate') && !json.has('max_charge_rate')) {
        json.add('max_charge_rate', json.remove('maxChargeRate'))
      }
      if (json.has('input') && !json.has('ingredients')) {
        let inp = json.remove('input').getAsJsonObject()
        if (inp.has('count')) inp.remove('count')
        let arr = new $JsonArray()
        arr.add(inp)
        json.add('ingredients', arr)
      }
      if (json.has('result') && !json.has('results')) {
        let res = json.remove('result')
        biRenameItemField(res)
        let arr = new $JsonArray()
        arr.add(res)
        json.add('results', arr)
      }
    })
  })

  // 5. Fix Scorched Guns -> Create Mechanical Crafting (unused key 'C')
  event.getEntry('scguns:create/mechanical_crafting/jr_wristbreaker').forEach(entry => {
    biUnwrapTargets(entry.json()).forEach(json => {
      if (json.has('key') && json.get('key').isJsonObject()) {
        json.getAsJsonObject('key').remove('C')
      }
    })
  })

  // 6. Fix Scorched Guns -> Immersive Engineering crusher recipes (base_ingredient -> basePredicate)
  event.getEntry(/^scguns:immersiveengineering\/crusher\//).forEach(entry => {
    biUnwrapTargets(entry.json()).forEach(json => {
      if (json.has('result') && json.get('result').isJsonObject()) {
        let res = json.getAsJsonObject('result')
        if (res.has('base_ingredient') && !res.has('basePredicate')) {
          res.add('basePredicate', res.remove('base_ingredient'))
        }
      }
    })
  })

  // 7. Fix Malum spirit_repair recipes (inputs -> validItems, malum: spirit namespace, regex fields)
  event.getEntry(/^malum:malum\/spirit_repair\//).forEach(entry => {
    biUnwrapTargets(entry.json()).forEach(json => {
      if (json.has('spirits') && json.get('spirits').isJsonArray()) {
        let spirits = json.getAsJsonArray('spirits')
        for (let i = 0; i < spirits.size(); i++) {
          let sp = spirits.get(i).getAsJsonObject()
          if (sp.has('type')) {
            let st = sp.get('type').getAsString()
            if (st.indexOf(':') == -1) sp.addProperty('type', `malum:${st}`)
          }
        }
      }
      if (json.has('itemIdRegex') || json.has('modIdRegex')) {
        let reg = json.has('regex') && json.get('regex').isJsonObject()
          ? json.getAsJsonObject('regex')
          : new $JsonObject()
        if (json.has('itemIdRegex')) reg.add('itemIdRegex', json.remove('itemIdRegex'))
        if (json.has('modIdRegex')) reg.add('modIdRegex', json.remove('modIdRegex'))
        json.add('regex', reg)
      }
      if (json.has('inputs')) {
        let arr = json.remove('inputs')
        if (!json.has('validItems')) json.add('validItems', arr)
      } else if (!json.has('validItems')) {
        json.add('validItems', new $JsonArray())
      }
    })
  })

  // 8. Fix Malum Create milling recipe (grim_talc: results[*].item -> id)
  event.getEntry('malum:create/milling/grim_talc').forEach(entry => {
    biUnwrapTargets(entry.json()).forEach(json => {
      if (json.has('results') && json.get('results').isJsonArray()) {
        let res = json.getAsJsonArray('results')
        for (let i = 0; i < res.size(); i++) {
          biRenameItemField(res.get(i))
        }
      }
    })
  })

  // 9. Fix Spectrum -> Gobber cinderhearth recipes (flatten results[*].result.{id,count})
  event.getEntry(/^spectrum:mod_integration\/gobber\/cinderhearth\//).forEach(entry => {
    biUnwrapTargets(entry.json()).forEach(json => {
      if (json.has('results') && json.get('results').isJsonArray()) {
        let res = json.getAsJsonArray('results')
        for (let i = 0; i < res.size(); i++) {
          let row = res.get(i).getAsJsonObject()
          if (row.has('result') && row.get('result').isJsonObject()) {
            let inner = row.remove('result').getAsJsonObject()
            if (inner.has('id')) row.add('id', inner.get('id'))
            if (inner.has('count')) row.add('count', inner.get('count'))
          }
        }
      }
    })
  })

  // 10. Fix Spectrum -> Gobber globette_nether_from_buds (replace misplaced enchantment_upgrade JSON with anvil_crushing)
  event.getEntry('spectrum:mod_integration/gobber/anvil_crushing/globette_nether_from_buds').forEach(entry => {
    biUnwrapTargets(entry.json()).forEach(json => {
      json.remove('bulk_item')
      json.remove('enchantment')
      json.remove('item_scaling')
      json.remove('level_cap')
      json.remove('xp_scaling')
      json.addProperty('type', 'spectrum:anvil_crushing')
      let ingArr = new $JsonArray()
      let b1 = new $JsonObject(); b1.addProperty('item', 'spectrum:small_globette_nether_bud'); ingArr.add(b1)
      let b2 = new $JsonObject(); b2.addProperty('item', 'spectrum:large_globette_nether_bud'); ingArr.add(b2)
      json.add('ingredient', ingArr)
      json.addProperty('crushedItemsPerPointOfDamage', 1.0)
      json.addProperty('experience', 2.0)
      let resObj = new $JsonObject()
      resObj.addProperty('id', 'gobber2:gobber2_ingot_nether')
      resObj.addProperty('count', 2)
      json.add('result', resObj)
      json.addProperty('particleEffectIdentifier', 'explosion')
      json.addProperty('soundEventIdentifier', 'block.amethyst_cluster.break')
      json.addProperty('required_advancement', 'spectrum:lategame/collect_pure_resource')
    })
  })

  // 11. Nerf Productive Bees Gobber hive output to 1% chance (applies on /reload without restarting)
  event.getEntry(/^productivebees:bee_produce\/gobber\//).forEach(entry => {
    biUnwrapTargets(entry.json()).forEach(json => {
      if (json.has('results') && json.get('results').isJsonArray()) {
        let res = json.getAsJsonArray('results')
        for (let i = 0; i < res.size(); i++) {
          let row = res.get(i).getAsJsonObject()
          let itemStr = row.has('item') ? String(row.get('item').toString()) : ''
          if (itemStr.indexOf('configurable_honeycomb') !== -1) {
            row.addProperty('chance', 0.01)
          }
        }
      }
    })
  })
})

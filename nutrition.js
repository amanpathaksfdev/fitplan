/* FitPlan (c) 2026 Aman Pathak. All rights reserved. Proprietary: no licence granted. See LICENSE. */
/* Nutrition engine: ingredients, Indian dishes (recipes), meal templates and the 7-day meal-plan generator. No DOM: unit-tested with Node. */
(function (root) {
  // ---------- ingredients: per 100 g (or 100 ml) → [name, kcal, protein, carbs, fat, fiber, diet] ----------
  const I = {
    atta: ["Whole-wheat atta", 341, 12.1, 69.4, 1.7, 11.2, "vegan"], rice: ["Basmati rice (raw)", 350, 7.5, 78, 0.5, 1, "vegan"],
    brice: ["Brown rice (raw)", 360, 7.5, 76, 2.7, 3.5, "vegan"], oats: ["Rolled oats", 380, 13, 66, 7, 10, "vegan"],
    poha: ["Poha (raw)", 350, 6.6, 77, 1.2, 2, "vegan"], rava: ["Rava / sooji", 360, 10.5, 74, 1, 3.5, "vegan"],
    besan: ["Besan", 380, 22, 58, 6.5, 11, "vegan"], bread: ["Whole-wheat bread", 250, 10, 43, 3.5, 6, "vegan"],
    quinoa: ["Quinoa (raw)", 368, 14, 64, 6, 7, "vegan"], muesli: ["Muesli (no sugar)", 370, 10, 66, 7, 8, "vegan"],
    idli: ["Idli", 150, 5, 31, 0.7, 1.2, "vegan"], moong: ["Yellow moong dal", 348, 24.5, 59, 1.2, 8, "vegan"],
    masoor: ["Masoor dal", 343, 24.6, 60, 1, 11, "vegan"], toor: ["Toor dal", 335, 22, 58, 1.5, 9, "vegan"],
    chanadal: ["Chana dal", 360, 20.8, 60, 5.6, 12, "vegan"], rajma: ["Rajma (dry)", 333, 23.6, 60, 0.8, 15, "vegan"],
    chickpea: ["Kabuli chana (dry)", 364, 19, 61, 6, 17, "vegan"], sprouts: ["Sprouted moong", 105, 7.5, 18, 0.5, 4, "vegan"],
    soya: ["Soya chunks (dry)", 345, 52, 33, 0.5, 13, "vegan"], paneerlf: ["Low-fat paneer", 180, 20, 5, 9, 0, "veg"],
    paneer: ["Paneer (full-fat)", 265, 18, 3.6, 20, 0, "veg"], tofu: ["Firm tofu", 140, 15, 3, 8, 1, "vegan"],
    milk: ["Toned milk", 58, 3.1, 4.7, 3, 0, "veg"], soymilk: ["Soy milk (unsweetened)", 40, 3.5, 1.5, 2, 0.5, "vegan"],
    curd: ["Curd", 60, 3.5, 4.5, 3, 0, "veg"], greek: ["Greek yogurt / hung curd", 75, 9, 4, 2, 0, "veg"],
    whey: ["Whey protein", 400, 80, 7, 5, 0, "veg"], plantp: ["Plant protein", 383, 73, 10, 6, 3, "vegan"],
    egg: ["Egg (whole)", 143, 12.6, 0.7, 9.5, 0, "egg"], eggw: ["Egg white", 52, 11, 0.7, 0.2, 0, "egg"],
    chicken: ["Chicken breast (raw)", 120, 23, 0, 2.6, 0, "nonveg"], thigh: ["Chicken thigh (raw, skinless)", 145, 19.5, 0, 7.5, 0, "nonveg"],
    mince: ["Chicken mince (raw)", 130, 22, 0, 4.5, 0, "nonveg"], fish: ["Fish fillet (rohu/basa, raw)", 100, 18, 0, 3, 0, "nonveg"],
    oil: ["Cooking oil", 900, 0, 0, 100, 0, "vegan"], ghee: ["Ghee", 900, 0, 0, 100, 0, "veg"], pb: ["Peanut butter", 590, 25, 20, 50, 6, "vegan"],
    almond: ["Almonds", 580, 21, 22, 50, 12, "vegan"], peanut: ["Peanuts", 567, 26, 16, 49, 8.5, "vegan"], chia: ["Chia seeds", 486, 17, 42, 31, 34, "vegan"],
    onion: ["Onion", 40, 1.1, 9, 0.1, 1.7, "vegan"], tomato: ["Tomato", 18, 0.9, 3.9, 0.2, 1.2, "vegan"], spinach: ["Spinach", 23, 2.9, 3.6, 0.4, 2.2, "vegan"],
    capsicum: ["Capsicum", 22, 0.9, 4.6, 0.2, 1.7, "vegan"], peas: ["Green peas", 81, 5.4, 14.5, 0.4, 5.7, "vegan"], potato: ["Potato", 77, 2, 17, 0.1, 2.2, "vegan"],
    veg: ["Mixed vegetables", 35, 2, 7, 0.2, 2.8, "vegan"], cucumber: ["Cucumber", 15, 0.7, 3.6, 0.1, 0.5, "vegan"], carrot: ["Carrot", 41, 0.9, 10, 0.2, 2.8, "vegan"],
    broccoli: ["Broccoli", 34, 2.8, 7, 0.4, 2.6, "vegan"], banana: ["Banana", 89, 1.1, 23, 0.3, 2.6, "vegan"], apple: ["Apple", 52, 0.3, 14, 0.2, 2.4, "vegan"],
    dates: ["Dates", 282, 2.5, 75, 0.4, 8, "vegan"], roastchana: ["Roasted chana", 370, 20, 58, 5.3, 17, "vegan"], makhana: ["Makhana", 350, 9.7, 77, 0.1, 14.5, "vegan"],
    // fasting (vrat) staples
    sabudana: ["Sabudana (sago)", 351, 0.2, 86.9, 0.2, 0.9, "vegan"], kuttu: ["Kuttu atta (buckwheat)", 343, 13.3, 71.5, 3.4, 10, "vegan"], samak: ["Samak rice (barnyard millet)", 340, 11, 65, 4, 10, "vegan"],
    sweetpot: ["Sweet potato", 86, 1.6, 20, 0.1, 3, "vegan"], lauki: ["Lauki (bottle gourd)", 14, 0.6, 3.4, 0.1, 0.5, "vegan"], sendha: ["Sendha namak (rock salt)", 0, 0, 0, 0, 0, "vegan"],
    rajgira: ["Rajgira atta (amaranth)", 371, 13.6, 65.3, 7, 6.7, "vegan"], singhara: ["Singhara atta (water chestnut)", 340, 4, 80, 0.5, 2, "vegan"],
    pomegranate: ["Pomegranate", 83, 1.7, 18.7, 1.2, 4, "vegan"], papaya: ["Papaya", 43, 0.5, 10.8, 0.3, 1.7, "vegan"],
    sugar: ["Sugar", 400, 0, 100, 0, 0, "vegan"], honey: ["Honey", 304, 0.3, 82, 0, 0, "vegan"],
  };
  const DIET_RANK = { vegan: 0, veg: 1, egg: 2, nonveg: 3 };
  const ingredients = Object.entries(I).map(([id, [name, kcal, p, c, f, fib, diet]]) => ({ id, name, kcal, protein: p, carbs: c, fat: f, fiber: fib, diet }));

  // ---------- dishes (recipes): ingredients in grams for ONE unit; u = how a quantity is described ----------
  // u: ["count", singular, plural] · ["bowl", noun] · ["g", grams per unit, noun] · ["main", title, ingredient label, grams per unit] · ["fixed", text]
  const DISHES = {
    roti: { name: "Roti", ing: [["atta", 30], ["oil", 1]], u: ["count", "roti", "rotis"], method: ["Knead atta with water; rest 10 min.", "Roll thin and cook on a hot tawa, then puff over the flame."] },
    rice: { name: "Rice", ing: [["rice", 50]], u: ["g", 150, "cooked rice"], method: ["Rinse, soak 15 min, cook with 2× water (or 2 whistles)."] },
    brownrice: { name: "Brown rice", ing: [["brice", 50]], u: ["g", 150, "cooked brown rice"], method: ["Soak 30 min, cook with 2.5× water (3–4 whistles)."] },
    bread: { name: "Whole-wheat bread", ing: [["bread", 30]], u: ["count", "slice whole-wheat bread", "slices whole-wheat bread"] },
    dal: { name: "Dal tadka", ing: [["moong", 20], ["toor", 20], ["onion", 10], ["tomato", 15], ["oil", 3]], u: ["bowl", "katori dal"],
      method: ["Pressure-cook dal with 3× water, haldi and salt (3 whistles).", "Tadka: oil, jeera, garlic, onion, tomato, chilli; pour over the dal."] },
    sabzi: { name: "Mixed veg sabzi", ing: [["veg", 150], ["onion", 20], ["tomato", 20], ["oil", 5]], u: ["bowl", "katori sabzi"], method: ["Sauté onion, tomato and spices, add chopped veg, cover and cook 10–12 min."] },
    salad: { name: "Salad", ing: [["cucumber", 80], ["onion", 30], ["tomato", 40], ["carrot", 30]], u: ["fixed", "salad"] },
    curd: { name: "Curd", ing: [["curd", 100]], u: ["g", 100, "curd"] },
    raita: { name: "Raita", ing: [["curd", 100], ["cucumber", 30]], u: ["g", 100, "raita"] },
    sambar: { name: "Sambar", ing: [["toor", 25], ["veg", 60], ["tomato", 20], ["oil", 3]], u: ["bowl", "bowl sambar"], method: ["Cook toor dal; add veg, tamarind, sambar powder; simmer 10 min; temper with mustard and curry leaves."] },
    idli: { name: "Idli", ing: [["idli", 40]], u: ["count", "idli", "idlis"] },
    paneerbhurji: { name: "Paneer bhurji", ing: [["paneerlf", 100], ["onion", 30], ["tomato", 40], ["capsicum", 30], ["oil", 5]], u: ["main", "Paneer bhurji", "low-fat paneer", 100],
      method: ["Sauté onion, capsicum, tomato and spices 3 min.", "Add crumbled paneer, cook 3 min; finish with coriander."], time: 10 },
    paneertikka: { name: "Paneer tikka", ing: [["paneerlf", 100], ["curd", 30], ["capsicum", 30], ["onion", 30], ["oil", 5]], u: ["main", "Paneer tikka", "low-fat paneer", 100],
      method: ["Marinate paneer & veg in curd + tikka masala 15 min.", "Pan-grill or air-fry at 200 °C for 10–12 min."], time: 15 },
    matarpaneer: { name: "Matar paneer", ing: [["paneerlf", 100], ["peas", 50], ["onion", 30], ["tomato", 50], ["oil", 5]], u: ["main", "Matar paneer", "low-fat paneer", 100],
      method: ["Cook onion-tomato masala, add peas and ½ cup water 5 min.", "Add paneer cubes, simmer 3 min, finish with garam masala."], time: 15 },
    palakpaneer: { name: "Palak paneer", ing: [["paneerlf", 100], ["spinach", 150], ["onion", 30], ["tomato", 30], ["oil", 5]], u: ["main", "Palak paneer", "low-fat paneer", 100],
      method: ["Blanch and blend spinach.", "Cook masala, add spinach purée 4 min, then paneer 3 min."], time: 20 },
    tofubhurji: { name: "Tofu bhurji", ing: [["tofu", 150], ["onion", 30], ["tomato", 40], ["capsicum", 30], ["oil", 5]], u: ["main", "Tofu bhurji", "firm tofu", 150],
      method: ["Sauté onion, tomato, capsicum, haldi.", "Crumble in tofu, cook 4 min."], time: 10 },
    palaktofu: { name: "Palak tofu", ing: [["tofu", 150], ["spinach", 150], ["onion", 30], ["tomato", 30], ["oil", 5]], u: ["main", "Palak tofu", "firm tofu", 150],
      method: ["Blanch and blend spinach.", "Cook masala, add purée, then tofu cubes 4 min."], time: 20 },
    tofutikka: { name: "Tofu tikka", ing: [["tofu", 150], ["capsicum", 40], ["onion", 30], ["oil", 5]], u: ["main", "Tofu tikka", "firm tofu", 150],
      method: ["Press tofu, cube, toss with lemon + tikka masala.", "Pan-sear 3 min a side or air-fry 12 min."], time: 15 },
    soyacurry: { name: "Soya chunk curry", ing: [["soya", 40], ["onion", 40], ["tomato", 60], ["oil", 5]], u: ["main", "Soya chunk curry", "dry soya chunks", 40],
      method: ["Boil soya 5 min, squeeze.", "Cook onion-tomato masala, add soya + ½ cup water, simmer 8 min."], time: 15 },
    soyakeema: { name: "Soya keema matar", ing: [["soya", 40], ["peas", 40], ["onion", 30], ["tomato", 50], ["oil", 5]], u: ["main", "Soya keema matar", "soya granules", 40],
      method: ["Soak granules 5 min, squeeze.", "Cook with masala and peas 10 min."], time: 15 },
    rajma: { name: "Rajma", ing: [["rajma", 70], ["onion", 40], ["tomato", 60], ["oil", 5]], u: ["bowl", "katori rajma"],
      method: ["Soak overnight; pressure-cook 6–7 whistles.", "Add onion-tomato masala, simmer 10 min."], time: 30 },
    chole: { name: "Chole", ing: [["chickpea", 70], ["onion", 40], ["tomato", 60], ["oil", 5]], u: ["bowl", "katori chole"],
      method: ["Soak overnight; pressure-cook 5–6 whistles.", "Simmer with chole masala 10 min."], time: 30 },
    khichdi: { name: "Moong dal khichdi", ing: [["rice", 30], ["moong", 30], ["veg", 50], ["ghee", 3]], u: ["bowl", "bowl khichdi"],
      method: ["Pressure-cook rice, dal, veg with 4× water and haldi (3 whistles).", "Top with a little ghee."], time: 20 },
    sproutschaat: { name: "Sprouts chaat", ing: [["sprouts", 100], ["onion", 30], ["tomato", 30]], u: ["bowl", "cup sprouts chaat"], method: ["Mix sprouts, onion, tomato, lemon, chaat masala."], nocook: true },
    soyachaat: { name: "Soya chaat", ing: [["soya", 25], ["onion", 30], ["tomato", 30], ["cucumber", 30]], u: ["main", "Soya chaat", "dry soya chunks", 25],
      method: ["Boil soya 5 min, squeeze, mix with onion, tomato, cucumber, lemon, chaat masala."], time: 8 },
    moongchilla: { name: "Moong dal chilla", ing: [["moong", 30], ["onion", 10], ["oil", 2]], u: ["count", "moong dal chilla", "moong dal chillas"],
      method: ["Soak moong overnight, blend with ginger, chilli, salt.", "Spread thin on a hot tawa, 2 min a side."], time: 15 },
    besanchilla: { name: "Besan chilla", ing: [["besan", 25], ["onion", 15], ["tomato", 15], ["oil", 2]], u: ["count", "besan chilla", "besan chillas"],
      method: ["Whisk besan with water, veg, salt to a thin batter.", "Cook on a hot tawa, 2 min a side."], time: 12 },
    poha: { name: "Poha", ing: [["poha", 50], ["peanut", 10], ["onion", 30], ["peas", 20], ["oil", 5]], u: ["bowl", "plate poha"],
      method: ["Rinse poha, drain.", "Temper mustard, curry leaves, onion, peas, peanuts; add poha, haldi, salt, lemon."], time: 12 },
    upmasoya: { name: "Soya upma", ing: [["rava", 40], ["soya", 15], ["veg", 50], ["oil", 5]], u: ["bowl", "plate soya upma"],
      method: ["Roast rava. Temper, add veg and soaked soya granules.", "Add 2× hot water and rava, stir 3 min."], time: 15 },
    // fasting (vrat): no grains or dal, no onion or garlic, sendha namak instead of regular salt
    sabudanakhichdi: { name: "Sabudana khichdi", ing: [["sabudana", 60], ["potato", 80], ["peanut", 20], ["ghee", 5], ["sendha", 2]], u: ["bowl", "bowl sabudana khichdi"], time: 15,
      method: ["Soak sabudana 4–6 hours until each pearl presses soft; drain well.", "Heat ghee, splutter jeera and green chilli, add diced potato and cook through.", "Add sabudana, crushed roasted peanuts and sendha namak; toss on low heat 3–4 min. Finish with lemon."] },
    kuttucheela: { name: "Kuttu cheela", ing: [["kuttu", 40], ["potato", 30], ["ghee", 3], ["sendha", 1]], u: ["count", "kuttu cheela", "kuttu cheelas"], time: 12,
      method: ["Mix kuttu atta, grated boiled potato, sendha namak and water into a pourable batter.", "Cook on a ghee-brushed tawa, 2 min a side."] },
    kutturoti: { name: "Kuttu roti", ing: [["kuttu", 35], ["potato", 15], ["ghee", 2], ["sendha", 1]], u: ["count", "kuttu roti", "kuttu rotis"], time: 15,
      method: ["Knead kuttu atta with mashed boiled potato, sendha namak and a little water.", "Press or roll between greased sheets and cook on a tawa with a little ghee."] },
    samakrice: { name: "Samak rice", ing: [["samak", 50], ["potato", 40], ["peanut", 10], ["ghee", 4], ["sendha", 2]], u: ["bowl", "bowl samak rice"], time: 20,
      method: ["Rinse samak and soak 15 min.", "Heat ghee, add jeera, potato and peanuts; add samak, 2× water and sendha namak.", "Cook covered 10 min until fluffy."] },
    aloosabzi: { name: "Jeera aloo (vrat)", ing: [["potato", 150], ["ghee", 5], ["sendha", 2]], u: ["bowl", "bowl jeera aloo"], time: 15,
      method: ["Boil, peel and cube the potatoes.", "Splutter jeera in ghee, add potato, sendha namak and black pepper; sauté until golden."] },
    laukisabzi: { name: "Lauki sabzi (vrat)", ing: [["lauki", 200], ["tomato", 30], ["ghee", 5], ["sendha", 2]], u: ["bowl", "bowl lauki sabzi"], time: 20,
      method: ["Peel and cube the lauki.", "Splutter jeera in ghee, add tomato, lauki, sendha namak and a splash of water; cook covered until soft."] },
    shakarkandi: { name: "Shakarkandi chaat", ing: [["sweetpot", 150], ["sendha", 1], ["ghee", 2]], u: ["bowl", "bowl shakarkandi chaat"], time: 20,
      method: ["Boil or roast sweet potato, peel and cube.", "Toss with sendha namak, black pepper, a little ghee and lemon."] },
    vratraita: { name: "Cucumber raita (vrat)", ing: [["curd", 150], ["cucumber", 50], ["sendha", 1]], u: ["bowl", "bowl cucumber raita"], nocook: true,
      method: ["Whisk curd with grated cucumber, sendha namak and roasted jeera."] },
    vratpaneer: { name: "Paneer, ghee-sautéed (vrat)", ing: [["paneerlf", 100], ["ghee", 3], ["sendha", 1]], u: ["g", 100, "paneer cubes sautéed in ghee"], time: 8,
      method: ["Cube the paneer.", "Sauté in ghee with sendha namak and black pepper until lightly golden."] },
    makhanaroast: { name: "Roasted makhana (vrat)", ing: [["makhana", 30], ["ghee", 3], ["sendha", 0.5]], u: ["g", 30, "roasted makhana"], time: 6,
      method: ["Dry-roast makhana on low heat until crisp.", "Toss with a little ghee, sendha namak and black pepper."] },
    makhanakheer: { name: "Makhana kheer (vrat)", ing: [["makhana", 20], ["milk", 250], ["dates", 15]], u: ["bowl", "bowl makhana kheer"], time: 20,
      method: ["Roast makhana, crush coarsely.", "Simmer in milk 10–12 min until creamy; sweeten with chopped dates."] },
    vratpeanuts: { name: "Peanuts (vrat)", ing: [["peanut", 30], ["sendha", 0.5]], u: ["g", 30, "roasted peanuts with sendha namak"], nocook: true },
    rajgiraroti: { name: "Rajgira roti", ing: [["rajgira", 35], ["potato", 20], ["ghee", 2], ["sendha", 1]], u: ["count", "rajgira roti", "rajgira rotis"], time: 15,
      method: ["Knead rajgira atta with mashed boiled potato, sendha namak and warm water into a soft dough.", "Press between greased sheets and cook on a tawa with a little ghee."] },
    singharacheela: { name: "Singhara cheela", ing: [["singhara", 30], ["potato", 30], ["peanut", 8], ["ghee", 3], ["sendha", 1]], u: ["count", "singhara cheela", "singhara cheelas"], time: 12,
      method: ["Mix singhara atta, grated boiled potato, crushed peanuts and sendha namak with water into a batter.", "Cook on a ghee-brushed tawa, 2 min a side."] },
    sabudanavada: { name: "Sabudana vada", ing: [["sabudana", 20], ["potato", 35], ["peanut", 8], ["ghee", 6], ["sendha", 0.7]], u: ["count", "sabudana vada", "sabudana vadas"], time: 25,
      method: ["Soak sabudana 4–6 hours and drain well.", "Mix with mashed boiled potato, crushed peanuts, sendha namak and green chilli; shape into patties.", "Shallow-fry or air-fry in ghee until golden on both sides."] },
    sweetpottikki: { name: "Sweet potato tikki (vrat)", ing: [["sweetpot", 60], ["peanut", 8], ["ghee", 3], ["sendha", 0.5]], u: ["count", "sweet potato tikki", "sweet potato tikkis"], time: 20,
      method: ["Boil and mash the sweet potato with crushed peanuts and sendha namak.", "Shape into tikkis and crisp on a ghee-brushed tawa."] },
    paneertikki: { name: "Paneer & potato tikki (vrat)", ing: [["paneerlf", 40], ["potato", 40], ["ghee", 3], ["sendha", 0.5]], u: ["count", "paneer-potato tikki", "paneer-potato tikkis"], time: 20,
      method: ["Mash boiled potato with grated paneer, sendha namak and black pepper.", "Shape into tikkis and crisp on a ghee-brushed tawa."] },
    fruitchaat: { name: "Fruit chaat (vrat)", ing: [["apple", 80], ["banana", 60], ["pomegranate", 50], ["papaya", 70], ["sendha", 0.5]], u: ["bowl", "bowl fruit chaat"], nocook: true,
      method: ["Cube the fruit and toss with sendha namak, black pepper and lemon."] },
    peanutsalad: { name: "Peanut & cucumber salad (vrat)", ing: [["cucumber", 120], ["peanut", 25], ["sendha", 1]], u: ["bowl", "bowl peanut-cucumber salad"], nocook: true,
      method: ["Dice the cucumber and toss with coarsely crushed roasted peanuts, sendha namak and lemon."] },
    dahialoo: { name: "Dahi aloo (vrat)", ing: [["potato", 120], ["curd", 100], ["ghee", 3], ["sendha", 1]], u: ["bowl", "bowl dahi aloo"], time: 15,
      method: ["Boil, peel and cube the potatoes; sauté briefly in ghee with jeera.", "Fold into whisked curd with sendha namak and black pepper."] },
    bananalassi: { name: "Banana lassi (vrat)", ing: [["curd", 200], ["banana", 80], ["dates", 10]], u: ["bowl", "glass banana lassi"], nocook: true,
      method: ["Blend curd, banana and dates with a splash of cold water."] },
    peanutshake: { name: "Peanut-banana shake (vrat)", ing: [["pb", 20], ["banana", 100], ["dates", 10]], u: ["bowl", "glass peanut-banana shake"], nocook: true,
      method: ["Blend peanut butter, banana and dates with 150 ml cold water."] },
    rajgiraporridge: { name: "Rajgira porridge (vrat)", ing: [["rajgira", 35], ["milk", 200], ["dates", 12]], u: ["bowl", "bowl rajgira porridge"], time: 12,
      method: ["Dry-roast rajgira atta 2 min, whisk into hot milk.", "Stir 5–6 min until thick; sweeten with chopped dates."] },
    sabudanakheer: { name: "Sabudana kheer (vrat)", ing: [["sabudana", 25], ["milk", 250], ["dates", 15]], u: ["bowl", "bowl sabudana kheer"], time: 25,
      method: ["Soak sabudana 2 hours.", "Simmer in milk 12–15 min until translucent and creamy; sweeten with chopped dates."] },
    nutdates: { name: "Almonds & dates (vrat)", ing: [["almond", 20], ["dates", 20]], u: ["g", 40, "almonds and dates"], nocook: true },
    proteinoats: { name: "Overnight protein oats", ing: [["oats", 40], ["milk", 200], ["whey", 30], ["chia", 5], ["banana", 50]], u: ["bowl", "jar overnight protein oats"],
      method: ["Mix oats, milk, whey, chia, banana in a jar.", "Refrigerate overnight."], nocook: true },
    oats: { name: "Overnight oats", ing: [["oats", 40], ["milk", 200], ["chia", 5], ["banana", 50]], u: ["bowl", "jar overnight oats"], method: ["Mix oats, milk, chia, banana; refrigerate overnight."], nocook: true },
    veganoats: { name: "Overnight oats (soy milk)", ing: [["oats", 40], ["soymilk", 200], ["chia", 5], ["banana", 50]], u: ["bowl", "jar overnight oats (soy milk)"], method: ["Mix oats, soy milk, chia, banana; refrigerate overnight."], nocook: true },
    yogurtbowl: { name: "Greek yogurt bowl", ing: [["greek", 200], ["muesli", 30], ["apple", 100]], u: ["bowl", "Greek yogurt bowl (200 g yogurt + muesli + fruit)"], method: ["Layer yogurt, muesli and fruit."], nocook: true },
    paneersandwich: { name: "Paneer sandwich", ing: [["bread", 60], ["paneerlf", 75], ["onion", 15], ["cucumber", 30]], u: ["count", "paneer sandwich", "paneer sandwiches"],
      method: ["Crumble paneer with mint chutney, onion, cucumber; fill 2 slices of bread."], nocook: true },
    pbtoast: { name: "Peanut-butter toast", ing: [["bread", 60], ["pb", 16]], u: ["count", "peanut-butter toast (2 slices)", "peanut-butter toasts"], nocook: true },
    omelette: { name: "Masala omelette", ing: [["egg", 100], ["eggw", 66], ["onion", 20], ["tomato", 20], ["oil", 4]], u: ["fixed", "Masala omelette (2 eggs + 2 whites)"],
      method: ["Whisk eggs with onion, tomato, chilli, salt.", "Cook covered 3 min, fold."], time: 7 },
    eggbhurji: { name: "Egg bhurji", ing: [["egg", 150], ["onion", 30], ["tomato", 30], ["oil", 5]], u: ["fixed", "Egg bhurji (3 eggs)"], method: ["Cook masala 2 min, add eggs, scramble on low 3 min."], time: 8 },
    eggcurry: { name: "Egg curry", ing: [["egg", 100], ["onion", 40], ["tomato", 60], ["oil", 6]], u: ["fixed", "Egg curry (2 eggs)"], method: ["Boil eggs. Cook onion-tomato gravy 10 min, add halved eggs, simmer 3 min."], time: 20 },
    boiledeggs: { name: "Boiled eggs", ing: [["egg", 50]], u: ["count", "boiled egg", "boiled eggs"], method: ["Boil 10–12 min, cool in cold water."], time: 12 },
    chickencurry: { name: "Chicken curry", ing: [["chicken", 150], ["onion", 40], ["tomato", 60], ["curd", 30], ["oil", 5]], u: ["main", "Chicken curry", "chicken breast", 150],
      method: ["Sear chicken 3 min.", "Add onion-tomato masala + curd + ½ cup water; simmer 10 min."], time: 20 },
    chickentikka: { name: "Chicken tikka", ing: [["chicken", 150], ["curd", 40], ["oil", 4]], u: ["main", "Chicken tikka", "chicken breast", 150],
      method: ["Marinate in curd + tikka masala (overnight is best).", "Air-fry 200 °C 12–15 min or pan 4 min a side."], time: 15 },
    grilledchicken: { name: "Lemon-pepper grilled chicken", ing: [["chicken", 150], ["veg", 100], ["oil", 5]], u: ["main", "Grilled chicken + sautéed veg", "chicken breast", 150],
      method: ["Season with lemon, pepper, garlic.", "Pan-grill 5–6 min a side; sauté veg in the same pan."], time: 15 },
    chickenstirfry: { name: "Chicken & veg stir-fry", ing: [["chicken", 150], ["capsicum", 50], ["broccoli", 80], ["oil", 5]], u: ["main", "Chicken & veg stir-fry", "chicken breast", 150],
      method: ["High heat: chicken 5 min, veg 3 min, soy-garlic 1 min."], time: 12 },
    chickenkeema: { name: "Chicken keema matar", ing: [["mince", 150], ["peas", 50], ["onion", 30], ["tomato", 40], ["oil", 5]], u: ["main", "Chicken keema matar", "chicken mince", 150],
      method: ["Brown mince 5 min, add masala and peas, cook 7 min."], time: 15 },
    tandoorichicken: { name: "Tandoori chicken", ing: [["thigh", 200], ["curd", 40], ["oil", 4]], u: ["main", "Tandoori chicken", "chicken thigh", 200],
      method: ["Marinate in curd + tandoori masala.", "Oven 220 °C 20 min or air-fry 15 min."], time: 25 },
    fishcurry: { name: "Fish curry", ing: [["fish", 150], ["onion", 30], ["tomato", 50], ["oil", 6]], u: ["main", "Fish curry", "fish fillet", 150], method: ["Simmer fish in onion-tomato gravy 8 min."], time: 20 },
    fishtikka: { name: "Grilled fish", ing: [["fish", 150], ["curd", 30], ["oil", 4]], u: ["main", "Grilled fish tikka", "fish fillet", 150], method: ["Marinate 15 min, pan-grill 3 min a side."], time: 15 },
    // more recipes: breakfasts
    eggmuffins: { name: "Egg & veg muffins", ing: [["egg", 150], ["spinach", 40], ["capsicum", 25], ["onion", 15], ["oil", 3]], u: ["fixed", "Egg & veg muffins (3 eggs)"], time: 20,
      method: ["Whisk eggs with chopped spinach, capsicum, onion, salt and pepper.", "Pour into an oiled muffin tray and bake 180 °C for 15 min (or steam in a pan, covered, 12 min)."] },
    eggwhiteomelette: { name: "Egg-white veg omelette", ing: [["eggw", 200], ["spinach", 30], ["tomato", 30], ["capsicum", 30], ["oil", 3]], u: ["fixed", "Egg-white omelette (6 whites)"], time: 8,
      method: ["Whisk whites with chopped veg, salt and pepper.", "Cook on a lightly oiled pan 3 min a side."] },
    eggtoast: { name: "Egg bhurji toast", ing: [["egg", 100], ["bread", 60], ["onion", 20], ["tomato", 20], ["oil", 4]], u: ["fixed", "Egg bhurji on toast (2 eggs + 2 slices)"], time: 10,
      method: ["Scramble eggs with onion, tomato, chilli and salt 3 min.", "Toast the bread and pile the bhurji on top."] },
    bananapancakes: { name: "Banana-oat pancakes", ing: [["oats", 40], ["banana", 100], ["egg", 50], ["oil", 3]], u: ["fixed", "Banana-oat pancakes (3 small)"], time: 15,
      method: ["Blend oats, banana and egg to a thick batter.", "Cook small pancakes on a lightly oiled pan, 2 min a side."] },
    chickensandwich: { name: "Grilled chicken sandwich", ing: [["bread", 60], ["chicken", 100], ["cucumber", 30], ["tomato", 30], ["curd", 20], ["oil", 3]], u: ["count", "grilled chicken sandwich", "grilled chicken sandwiches"], time: 15,
      method: ["Season chicken with pepper and lemon; pan-grill 4 min a side, slice.", "Layer on bread with cucumber, tomato and a smear of hung curd; toast 2 min."] },
    masalaoats: { name: "Veg masala oats", ing: [["oats", 45], ["veg", 80], ["tomato", 30], ["onion", 20], ["oil", 4]], u: ["bowl", "bowl masala oats"], time: 12,
      method: ["Sauté onion, tomato and veg with haldi and chilli 4 min.", "Add oats and 1½ cups water; cook 5 min until thick."] },
    quinoaupma: { name: "Quinoa veg upma", ing: [["quinoa", 50], ["veg", 80], ["onion", 20], ["peanut", 10], ["oil", 4]], u: ["bowl", "bowl quinoa upma"], time: 20,
      method: ["Rinse quinoa well.", "Temper mustard, curry leaves, onion and veg; add quinoa and 1¼ cups water, cook covered 12 min."] },
    ravaupma: { name: "Veg rava upma", ing: [["rava", 50], ["veg", 60], ["onion", 20], ["peanut", 8], ["oil", 5]], u: ["bowl", "bowl rava upma"], time: 15,
      method: ["Dry-roast rava 3 min and set aside.", "Temper mustard, curry leaves, onion, veg; add 2 cups hot water, stir in rava and cook covered 3 min."] },
    paneerparatha: { name: "Paneer paratha", ing: [["atta", 60], ["paneerlf", 60], ["onion", 15], ["oil", 6]], u: ["count", "paneer paratha", "paneer parathas"], time: 20,
      method: ["Mix crumbled paneer with onion, salt, chilli and ajwain.", "Stuff into atta dough, roll and cook on a tawa with a little oil until golden."] },
    paneerchilla: { name: "Paneer-stuffed besan chilla", ing: [["besan", 30], ["paneerlf", 30], ["onion", 10], ["oil", 3]], u: ["count", "stuffed besan chilla", "stuffed besan chillas"], time: 15,
      method: ["Make a thin besan batter with water, salt and ajwain.", "Cook a chilla, fill with crumbled paneer and onion, fold."] },
    bananasmoothie: { name: "Banana peanut-butter smoothie", ing: [["banana", 100], ["pb", 15], ["milk", 250]], u: ["bowl", "glass banana peanut-butter smoothie"], nocook: true,
      method: ["Blend everything with a few ice cubes until smooth."] },
    soyasmoothie: { name: "Soy-banana protein smoothie", ing: [["banana", 100], ["soymilk", 300], ["plantp", 30], ["chia", 5]], u: ["bowl", "glass soy-banana protein smoothie"], nocook: true,
      method: ["Blend soy milk, banana, plant protein and chia until smooth."] },
    // mains: veg & vegan
    lentilsoup: { name: "Masoor dal & veg soup", ing: [["masoor", 40], ["veg", 60], ["tomato", 30], ["onion", 15], ["oil", 3]], u: ["bowl", "bowl dal soup"], time: 20,
      method: ["Pressure-cook masoor with veg, tomato and haldi (3 whistles).", "Blend lightly, temper with cumin and garlic."] },
    chanadal: { name: "Chana dal", ing: [["chanadal", 50], ["onion", 30], ["tomato", 40], ["oil", 5]], u: ["bowl", "katori chana dal"], time: 30,
      method: ["Soak chana dal 1 hour; pressure-cook 4 whistles.", "Tadka of cumin, onion, tomato and garam masala; simmer together 5 min."] },
    palakdal: { name: "Palak dal", ing: [["toor", 40], ["spinach", 100], ["onion", 20], ["tomato", 20], ["oil", 4]], u: ["bowl", "bowl palak dal"], time: 25,
      method: ["Pressure-cook toor with haldi (3 whistles).", "Wilt spinach in a tadka of garlic, cumin, onion and tomato; stir in the dal."] },
    rajmaquinoa: { name: "Rajma-quinoa bowl", ing: [["rajma", 40], ["quinoa", 30], ["veg", 60], ["onion", 20], ["oil", 4]], u: ["bowl", "bowl rajma-quinoa"], time: 30,
      method: ["Cook soaked rajma until soft; cook quinoa separately (1:2 water, 12 min).", "Sauté onion and veg, fold in rajma and quinoa with cumin, chilli and lemon."] },
    chickpeasalad: { name: "Chickpea & quinoa salad", ing: [["chickpea", 40], ["quinoa", 30], ["cucumber", 60], ["tomato", 40], ["onion", 20], ["oil", 4]], u: ["bowl", "bowl chickpea-quinoa salad"], time: 15,
      method: ["Use boiled chickpeas and cooked, cooled quinoa.", "Toss with diced cucumber, tomato, onion, lemon, olive/cooking oil, salt and chaat masala."] },
    tofustirfry: { name: "Tofu & veg stir-fry", ing: [["tofu", 150], ["broccoli", 80], ["capsicum", 50], ["carrot", 40], ["oil", 5]], u: ["main", "Tofu & veg stir-fry", "firm tofu", 150], time: 12,
      method: ["Press and cube tofu; sear on high heat 4 min until golden.", "Add veg, soy sauce, garlic and pepper; toss 3 min."] },
    vegpulao: { name: "Veg pulao", ing: [["rice", 60], ["peas", 30], ["veg", 60], ["oil", 5]], u: ["bowl", "plate veg pulao"], time: 25,
      method: ["Temper whole spices in oil; sauté veg and peas.", "Add rinsed rice and 2× water; cook covered 12 min."] },
    soyapulao: { name: "Soya pulao", ing: [["rice", 50], ["soya", 30], ["veg", 50], ["oil", 5]], u: ["bowl", "plate soya pulao"], time: 25,
      method: ["Soak soya chunks in hot water 10 min and squeeze.", "Sauté with whole spices and veg, add rice and 2× water, cook covered 12 min."] },
    paneerroll: { name: "Paneer bhurji roll", ing: [["atta", 40], ["paneerlf", 70], ["onion", 20], ["capsicum", 20], ["oil", 4]], u: ["count", "paneer roll", "paneer rolls"], time: 15,
      method: ["Cook a thin roti.", "Fill with sautéed paneer-onion-capsicum bhurji and a mint chutney; roll tightly."] },
    laukichana: { name: "Lauki chana dal", ing: [["chanadal", 40], ["lauki", 120], ["onion", 20], ["tomato", 30], ["oil", 4]], u: ["bowl", "bowl lauki chana dal"], time: 30,
      method: ["Pressure-cook soaked chana dal with cubed lauki and haldi (3 whistles).", "Finish with a cumin-garlic tadka."] },
    curdrice: { name: "Curd rice", ing: [["rice", 50], ["curd", 150], ["carrot", 20], ["oil", 2]], u: ["bowl", "bowl curd rice"], time: 15,
      method: ["Mash freshly cooked rice with curd and salt.", "Top with a tempering of mustard, curry leaves and green chilli, and grated carrot."] },
    paneerpulao: { name: "Paneer pulao", ing: [["rice", 50], ["paneerlf", 80], ["peas", 30], ["veg", 40], ["oil", 5]], u: ["bowl", "plate paneer pulao"], time: 25,
      method: ["Sauté whole spices, peas and veg; add rinsed rice and 2× water, cook covered 12 min.", "Fold in pan-seared paneer cubes before serving."] },
    paneerkhichdi: { name: "Paneer moong khichdi", ing: [["rice", 30], ["moong", 25], ["paneerlf", 60], ["veg", 40], ["ghee", 3]], u: ["bowl", "bowl paneer khichdi"], time: 25,
      method: ["Pressure-cook rice, moong, veg and haldi with 4× water (3 whistles).", "Stir in sautéed paneer cubes and a little ghee."] },
    paneertikkabowl: { name: "Paneer tikka salad bowl", ing: [["paneerlf", 100], ["cucumber", 60], ["tomato", 40], ["onion", 20], ["capsicum", 30], ["curd", 20]], u: ["bowl", "bowl paneer tikka salad"], time: 15,
      method: ["Marinate paneer in curd and tikka masala 10 min; pan-grill until charred.", "Serve over cucumber, tomato, onion and capsicum with lemon."] },
    // salads & lighter meals
    paneersproutssalad: { name: "Paneer-sprouts salad", ing: [["paneerlf", 75], ["sprouts", 80], ["cucumber", 50], ["tomato", 30]], u: ["bowl", "bowl paneer-sprouts salad"], nocook: true,
      method: ["Cube paneer; toss with sprouts, cucumber, tomato, lemon, pepper and chaat masala."] },
    tofuchaat: { name: "Tofu chaat", ing: [["tofu", 100], ["onion", 20], ["tomato", 30], ["cucumber", 30]], u: ["main", "Tofu chaat", "firm tofu", 100], time: 8,
      method: ["Pan-sear cubed tofu 3 min.", "Toss with onion, tomato, cucumber, lemon and chaat masala."] },
    // egg mains
    eggfriedrice: { name: "Egg fried rice", ing: [["egg", 100], ["rice", 50], ["veg", 80], ["oil", 5]], u: ["bowl", "plate egg fried rice"], time: 15,
      method: ["Use cooled, cooked rice.", "Scramble eggs, push aside; stir-fry veg on high heat, add rice, soy sauce and pepper."] },
    eggsalad: { name: "Egg & cucumber salad", ing: [["egg", 100], ["cucumber", 60], ["tomato", 40], ["onion", 20], ["curd", 30]], u: ["bowl", "bowl egg salad (2 eggs)"], time: 12,
      method: ["Hard-boil, peel and quarter the eggs.", "Toss with cucumber, tomato, onion and a hung-curd, pepper and lemon dressing."] },
    eggroll: { name: "Egg roll", ing: [["atta", 50], ["egg", 100], ["onion", 20], ["capsicum", 20], ["oil", 5]], u: ["count", "egg roll (2 eggs)", "egg rolls (2 eggs each)"], time: 15,
      method: ["Cook a thin roti.", "Pour whisked eggs with onion and capsicum on a pan, lay the roti on top, flip, roll up."] },
    eggspinach: { name: "Spinach egg scramble", ing: [["egg", 100], ["eggw", 100], ["spinach", 60], ["oil", 4]], u: ["fixed", "Spinach egg scramble (2 eggs + 3 whites)"], time: 8,
      method: ["Wilt spinach with garlic 1 min.", "Add whisked eggs and whites, scramble on low heat 3 min."] },
    // non-veg
    chickenpulao: { name: "Chicken pulao", ing: [["chicken", 130], ["rice", 50], ["veg", 60], ["oil", 5]], u: ["bowl", "plate chicken pulao"], time: 30,
      method: ["Sear chicken with whole spices, ginger-garlic and veg.", "Add rinsed rice and 2× water; cook covered 12 min."] },
    chickensalad: { name: "Chicken salad bowl", ing: [["chicken", 130], ["cucumber", 60], ["tomato", 40], ["carrot", 30], ["curd", 20]], u: ["bowl", "bowl chicken salad"], time: 15,
      method: ["Pan-grill pepper-lemon chicken 5 min a side; slice.", "Serve on cucumber, tomato and carrot with a hung-curd dressing."] },
    chickenwrap: { name: "Chicken wrap", ing: [["atta", 50], ["chicken", 100], ["onion", 20], ["capsicum", 20], ["curd", 20], ["oil", 4]], u: ["count", "chicken wrap", "chicken wraps"], time: 20,
      method: ["Stir-fry spiced chicken strips with onion and capsicum.", "Spread curd on a thin roti, fill and roll."] },
    chickensoup: { name: "Chicken & veg soup", ing: [["chicken", 100], ["veg", 100], ["carrot", 30], ["oil", 2]], u: ["bowl", "bowl chicken soup"], time: 25,
      method: ["Simmer chicken pieces 10 min with pepper, ginger and garlic; shred.", "Add veg and carrot and cook 8 min more."] },
    chickensukka: { name: "Chicken sukka", ing: [["thigh", 180], ["onion", 30], ["oil", 6]], u: ["main", "Chicken sukka", "chicken thigh", 180], time: 25,
      method: ["Brown onion; add ginger-garlic, spices and chicken.", "Cook covered until tender, then dry it down, tossing until the masala clings."] },
    chickenkhichdi: { name: "Chicken khichdi", ing: [["rice", 30], ["moong", 25], ["chicken", 100], ["veg", 40], ["oil", 3]], u: ["bowl", "bowl chicken khichdi"], time: 25,
      method: ["Sear chicken with onion and spices in a cooker.", "Add rice, moong, veg and 4× water; cook 3 whistles."] },
    fishfry: { name: "Tawa fish fry", ing: [["fish", 150], ["curd", 20], ["oil", 6]], u: ["main", "Tawa fish fry", "fish fillet", 150], time: 15,
      method: ["Marinate in curd, turmeric, chilli and lemon 10 min.", "Shallow-fry on a hot tawa 3–4 min a side."] },
    fishstew: { name: "Fish & veg stew", ing: [["fish", 150], ["veg", 100], ["tomato", 40], ["oil", 4]], u: ["main", "Fish & veg stew", "fish fillet", 150], time: 20,
      method: ["Simmer tomato, veg and spices 8 min.", "Add fish and cook 6 min, covered, until flaky."] },
    // snacks & shakes
    trailmix: { name: "Nut & date trail mix", ing: [["almond", 12], ["peanut", 12], ["dates", 12], ["makhana", 8]], u: ["g", 44, "trail mix"], nocook: true,
      method: ["Mix almonds, roasted peanuts, chopped dates and roasted makhana."] },
    greekparfait: { name: "Greek yogurt parfait", ing: [["greek", 150], ["apple", 80], ["almond", 10], ["chia", 5]], u: ["bowl", "cup yogurt parfait"], nocook: true,
      method: ["Layer yogurt, chopped apple, crushed almonds and chia."] },
    sproutstikki: { name: "Sprouts tikki", ing: [["sprouts", 80], ["potato", 30], ["besan", 10], ["oil", 4]], u: ["fixed", "Sprouts tikki (2)"], time: 20,
      method: ["Mash sprouts with boiled potato, besan, chaat masala and chilli.", "Shape into 2 tikkis and shallow-fry or air-fry until crisp."] },
    wheylassi: { name: "Protein lassi", ing: [["curd", 100], ["whey", 25]], u: ["bowl", "glass protein lassi"], nocook: true,
      method: ["Blend curd, whey and cold water; add a pinch of roasted jeera."] },
    // snacks & add-ons
    whey: { name: "Whey shake", ing: [["whey", 30]], u: ["count", "scoop whey (in water)", "scoops whey (in water)"], nocook: true },
    plantshake: { name: "Plant protein shake", ing: [["plantp", 30]], u: ["count", "scoop plant protein (in water)", "scoops plant protein"], nocook: true },
    banana: { name: "Banana", ing: [["banana", 120]], u: ["count", "banana", "bananas"], nocook: true },
    apple: { name: "Apple", ing: [["apple", 180]], u: ["count", "apple", "apples"], nocook: true },
    greekcup: { name: "Greek yogurt", ing: [["greek", 150]], u: ["g", 150, "Greek yogurt / hung curd"], nocook: true },
    roastchana: { name: "Roasted chana", ing: [["roastchana", 30]], u: ["g", 30, "roasted chana"], nocook: true },
    chaas: { name: "Chaas", ing: [["curd", 80]], u: ["count", "glass chaas", "glasses chaas"], nocook: true },
    peanuts: { name: "Peanuts", ing: [["peanut", 25]], u: ["g", 25, "roasted peanuts"], nocook: true },
    almonds: { name: "Almonds", ing: [["almond", 14]], u: ["count", "handful almonds (~10)", "handfuls almonds"], nocook: true },
    makhana: { name: "Roasted makhana", ing: [["makhana", 25], ["ghee", 2]], u: ["g", 25, "roasted makhana"], nocook: true },
    milkglass: { name: "Milk", ing: [["milk", 200]], u: ["count", "glass toned milk (200 ml)", "glasses toned milk"], nocook: true },
    soymilkglass: { name: "Soy milk", ing: [["soymilk", 250]], u: ["count", "glass soy milk (250 ml)", "glasses soy milk"], nocook: true },
    paneercubes: { name: "Paneer cubes", ing: [["paneerlf", 75]], u: ["g", 75, "low-fat paneer cubes with chaat masala"], nocook: true },
    dates: { name: "Dates", ing: [["dates", 16]], u: ["count", "pair of dates", "pairs of dates"], nocook: true },
  };

  /** Macros for one unit of a dish (or a free-form recipe {ing:[[id, g]]}), divided by servings. */
  function recipeMacros(r, servings = 1) {
    const t = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }, rank = [];
    r.ing.forEach(([id, g]) => {
      const x = I[id];
      if (!x) return;
      const f = g / 100;
      t.kcal += x[1] * f; t.protein += x[2] * f; t.carbs += x[3] * f; t.fat += x[4] * f; t.fiber += x[5] * f; rank.push(DIET_RANK[x[6]]);
    });
    Object.keys(t).forEach(k => { t[k] = t[k] / servings; });
    t.diet = Object.keys(DIET_RANK).find(d => DIET_RANK[d] === Math.max(0, ...rank));
    return t;
  }
  Object.entries(DISHES).forEach(([id, d]) => { d.id = id; Object.assign(d, { macros: recipeMacros(d) }); d.diet = d.macros.diet; });

  const r5 = v => Math.round(v * 2) / 2, step = (v, s) => Math.max(s, Math.round(v / s) * s);
  /** Rounds a quantity to something you'd actually cook (whole rotis, 25 g of paneer, half katoris). */
  function roundQty(d, q) {
    const u = d.u[0];
    if (u === "count") return Math.max(1, Math.round(q * 2) / 2 >= 1.5 ? Math.round(q) : Math.round(q * 2) / 2);
    if (u === "bowl") return Math.max(0.5, r5(q));
    if (u === "g") return step(q * d.u[1], d.u[1] >= 100 ? 25 : 5) / d.u[1];
    if (u === "main") return step(q * d.u[3], 5 * Math.round(d.u[3] / 20) || 5) / d.u[3];
    return 1;
  }
  const frac = q => (q === 0.5 ? "½" : q % 1 === 0.5 ? `${Math.floor(q)}½` : String(Math.round(q * 100) / 100));
  function describe(d, q) {
    const u = d.u;
    if (u[0] === "count") return `${frac(q)} ${q === 1 || q === 0.5 ? u[1] : u[2]}`;
    if (u[0] === "bowl") return `${frac(q)} ${u[1]}`;
    if (u[0] === "g") return `${Math.round(q * u[1])} g ${u[2]}`;
    if (u[0] === "main") return `${u[1]} (${Math.round(q * u[3])} g ${u[2]})`;
    return u[1];
  }

  // ---------- meal templates: parts = [dishId, qty, role] (role: p = protein, c = carbs, x = fixed) ----------
  // where: home / out · budget: 1 low · 2 moderate · 3 high · whey: needs protein powder · d: diet override for eat-out items
  const T = [
    // fasting (vrat) meals: used only on the days the person fasts
    { s: "B", n: "Sabudana khichdi & peanuts (vrat)", parts: [["sabudanakhichdi", 1, "c"], ["vratpeanuts", 1, "p"]], where: "home", fast: true },
    { s: "B", n: "Sabudana khichdi & milk (vrat)", parts: [["sabudanakhichdi", 1, "c"], ["milkglass", 1, "p"]], where: "home", fast: true },
    { s: "B", n: "Kuttu cheela & curd (vrat)", parts: [["kuttucheela", 2, "c"], ["greekcup", 1, "p"]], where: "home", fast: true },
    { s: "B", n: "Shakarkandi chaat & paneer (vrat)", parts: [["shakarkandi", 1, "c"], ["vratpaneer", 0.7, "p"]], where: "home", fast: true },
    { s: "B", n: "Shakarkandi chaat & peanuts (vrat)", parts: [["shakarkandi", 1, "c"], ["vratpeanuts", 1, "p"]], where: "home", fast: true },
    { s: "M", n: "Kuttu roti, jeera aloo & peanuts (vrat)", parts: [["kutturoti", 2, "c"], ["aloosabzi", 1, "x"], ["vratpeanuts", 1, "p"]], where: "home", fast: true },
    { s: "S", n: "Roasted makhana & fruit (vrat)", parts: [["makhanaroast", 1, "p"], ["apple", 1, "c"]], where: "home", fast: true },
    { s: "B", n: "Makhana kheer & banana (vrat)", parts: [["makhanakheer", 1, "p"], ["banana", 1, "c"]], where: "home", fast: true },
    { s: "M", n: "Kuttu roti, jeera aloo & raita (vrat)", parts: [["kutturoti", 2, "c"], ["aloosabzi", 1, "x"], ["vratraita", 1, "p"]], where: "home", fast: true },
    { s: "M", n: "Samak rice, paneer & raita (vrat)", parts: [["samakrice", 1, "c"], ["vratpaneer", 1, "p"], ["vratraita", 0.7, "x"]], where: "home", fast: true },
    { s: "M", n: "Kuttu roti, lauki sabzi & curd (vrat)", parts: [["kutturoti", 2, "c"], ["laukisabzi", 1, "x"], ["curd", 1.5, "p"]], where: "home", fast: true },
    { s: "M", n: "Sabudana khichdi & paneer (vrat)", parts: [["sabudanakhichdi", 1.2, "c"], ["vratpaneer", 0.8, "p"]], where: "home", fast: true },
    { s: "M", n: "Samak rice, lauki sabzi & peanuts (vrat)", parts: [["samakrice", 1, "c"], ["laukisabzi", 1, "x"], ["vratpeanuts", 1, "p"]], where: "home", fast: true },
    { s: "S", n: "Roasted makhana & milk (vrat)", parts: [["makhanaroast", 1, "c"], ["milkglass", 1, "p"]], where: "home", fast: true },
    { s: "S", n: "Greek yogurt & fruit (vrat)", parts: [["greekcup", 1, "p"], ["apple", 0.6, "c"]], where: "home", fast: true },
    { s: "S", n: "Peanuts & banana (vrat)", parts: [["vratpeanuts", 1, "p"], ["banana", 1, "c"]], where: "home", fast: true },
    { s: "S", n: "Paneer cubes & apple (vrat)", parts: [["vratpaneer", 0.7, "p"], ["apple", 1, "c"]], where: "home", fast: true },
    { s: "B", n: "Fruit chaat & paneer (vrat)", parts: [["fruitchaat", 1, "c"], ["vratpaneer", 0.8, "p"]], where: "home", fast: true },
    { s: "B", n: "Fruit chaat & peanuts (vrat)", parts: [["fruitchaat", 1, "c"], ["vratpeanuts", 1, "p"]], where: "home", fast: true },
    { s: "B", n: "Rajgira porridge & almonds (vrat)", parts: [["rajgiraporridge", 1, "c"], ["nutdates", 0.5, "p"]], where: "home", fast: true },
    { s: "B", n: "Singhara cheela & Greek yogurt (vrat)", parts: [["singharacheela", 2, "c"], ["greekcup", 1, "p"]], where: "home", fast: true },
    { s: "B", n: "Banana lassi & makhana (vrat)", parts: [["bananalassi", 1, "p"], ["makhanaroast", 1, "c"]], where: "home", fast: true },
    { s: "B", n: "Sabudana vada & curd (vrat)", parts: [["sabudanavada", 3, "c"], ["curd", 1.5, "p"]], where: "home", fast: true },
    { s: "B", n: "Sweet potato tikki & peanuts (vrat)", parts: [["sweetpottikki", 2, "c"], ["vratpeanuts", 1, "p"]], where: "home", fast: true },
    { s: "B", n: "Peanut-banana shake & makhana (vrat)", parts: [["peanutshake", 1, "p"], ["makhanaroast", 1, "c"]], where: "home", fast: true },
    { s: "M", n: "Rajgira roti, jeera aloo & curd (vrat)", parts: [["rajgiraroti", 2, "c"], ["aloosabzi", 1, "x"], ["curd", 1.5, "p"]], where: "home", fast: true },
    { s: "M", n: "Rajgira roti, lauki sabzi & peanuts (vrat)", parts: [["rajgiraroti", 2, "c"], ["laukisabzi", 1, "x"], ["vratpeanuts", 1, "p"]], where: "home", fast: true },
    { s: "M", n: "Kuttu roti & dahi aloo (vrat)", parts: [["kutturoti", 2, "c"], ["dahialoo", 1, "p"]], where: "home", fast: true },
    { s: "M", n: "Sabudana vada, jeera aloo & raita (vrat)", parts: [["sabudanavada", 3, "c"], ["aloosabzi", 0.7, "x"], ["vratraita", 1, "p"]], where: "home", fast: true },
    { s: "M", n: "Samak rice, peanut-cucumber salad & paneer (vrat)", parts: [["samakrice", 1, "c"], ["peanutsalad", 1, "x"], ["vratpaneer", 0.8, "p"]], where: "home", fast: true },
    { s: "M", n: "Sweet potato tikki, lauki sabzi & curd (vrat)", parts: [["sweetpottikki", 3, "c"], ["laukisabzi", 1, "x"], ["curd", 1.5, "p"]], where: "home", fast: true },
    { s: "M", n: "Samak rice & paneer-potato tikki (vrat)", parts: [["samakrice", 1, "c"], ["paneertikki", 2, "p"]], where: "home", fast: true },
    { s: "M", n: "Kuttu roti, peanut-cucumber salad & peanuts (vrat)", parts: [["kutturoti", 2, "c"], ["peanutsalad", 1, "x"], ["vratpeanuts", 1, "p"]], where: "home", fast: true },
    { s: "M", n: "Singhara cheela, jeera aloo & raita (vrat)", parts: [["singharacheela", 3, "c"], ["aloosabzi", 0.7, "x"], ["vratraita", 1, "p"]], where: "home", fast: true },
    { s: "M", n: "Singhara cheela, jeera aloo & peanuts (vrat)", parts: [["singharacheela", 3, "c"], ["aloosabzi", 0.7, "x"], ["vratpeanuts", 1, "p"]], where: "home", fast: true },
    { s: "M", n: "Rajgira roti, jeera aloo & peanuts (vrat)", parts: [["rajgiraroti", 2, "c"], ["aloosabzi", 1, "x"], ["vratpeanuts", 1, "p"]], where: "home", fast: true },
    { s: "M", n: "Sabudana vada, lauki sabzi & peanuts (vrat)", parts: [["sabudanavada", 3, "c"], ["laukisabzi", 1, "x"], ["vratpeanuts", 1, "p"]], where: "home", fast: true },
    { s: "M", n: "Samak rice, sweet potato tikki & peanut-cucumber salad (vrat)", parts: [["samakrice", 1, "c"], ["sweetpottikki", 2, "x"], ["peanutsalad", 1, "p"]], where: "home", fast: true },
    { s: "S", n: "Fruit chaat & Greek yogurt (vrat)", parts: [["fruitchaat", 0.8, "c"], ["greekcup", 1, "p"]], where: "home", fast: true },
    { s: "S", n: "Almonds, dates & milk (vrat)", parts: [["nutdates", 0.7, "c"], ["milkglass", 1, "p"]], where: "home", fast: true },
    { s: "S", n: "Almonds & apple (vrat)", parts: [["nutdates", 0.8, "p"], ["apple", 1, "c"]], where: "home", fast: true },
    { s: "S", n: "Sabudana kheer & peanuts (vrat)", parts: [["sabudanakheer", 1, "c"], ["vratpeanuts", 0.5, "p"]], where: "home", fast: true },
    { s: "S", n: "Peanut-banana shake (vrat)", parts: [["peanutshake", 1, "p"], ["apple", 0.5, "c"]], where: "home", fast: true },
    { s: "S", n: "Peanut-cucumber salad & makhana (vrat)", parts: [["peanutsalad", 1, "p"], ["makhanaroast", 1, "c"]], where: "home", fast: true },
    { s: "S", n: "Shakarkandi chaat & curd (vrat)", parts: [["shakarkandi", 0.7, "c"], ["curd", 1, "p"]], where: "home", fast: true },
    { s: "S", n: "Paneer-potato tikki & apple (vrat)", parts: [["paneertikki", 1, "p"], ["apple", 1, "c"]], where: "home", fast: true },
    // breakfast
    { s: "B", n: "Overnight protein oats", parts: [["proteinoats", 1, "x"]], where: "home", whey: true },
    { s: "B", n: "Moong dal chilla + paneer", parts: [["moongchilla", 2, "c"], ["paneercubes", 0.67, "p"], ["curd", 1, "x"]], where: "home" },
    { s: "B", n: "Besan chilla + curd", parts: [["besanchilla", 2, "c"], ["greekcup", 1, "p"]], where: "home" },
    { s: "B", n: "Paneer sandwich + milk", parts: [["paneersandwich", 1, "c"], ["milkglass", 1, "p"]], where: "home" },
    { s: "B", n: "Poha + Greek yogurt", parts: [["poha", 1, "c"], ["greekcup", 1, "p"]], where: "home" },
    { s: "B", n: "Soya upma + curd", parts: [["upmasoya", 1, "c"], ["curd", 1, "p"]], where: "home" },
    { s: "B", n: "Greek yogurt bowl", parts: [["yogurtbowl", 1, "x"]], where: "home", budget: 2 },
    { s: "B", n: "Idli sambar + curd", parts: [["idli", 3, "c"], ["sambar", 1, "x"], ["curd", 1, "p"]], where: "home" },
    { s: "B", n: "Masala omelette + toast", parts: [["omelette", 1, "p"], ["bread", 2, "c"]], where: "home" },
    { s: "B", n: "Egg bhurji + toast", parts: [["eggbhurji", 1, "p"], ["bread", 2, "c"]], where: "home" },
    { s: "B", n: "Tofu bhurji + toast", parts: [["tofubhurji", 1, "p"], ["bread", 2, "c"]], where: "home" },
    { s: "B", n: "Soy-milk oats + peanut butter toast", parts: [["veganoats", 1, "c"], ["pbtoast", 0.5, "p"]], where: "home" },
    { s: "B", n: "Egg muffins + toast", parts: [["eggmuffins", 1, "p"], ["bread", 2, "c"]], where: "home" },
    { s: "B", n: "Egg-white omelette + toast", parts: [["eggwhiteomelette", 1, "p"], ["bread", 2, "c"]], where: "home" },
    { s: "B", n: "Egg bhurji toast + fruit", parts: [["eggtoast", 1, "x"], ["apple", 1, "c"]], where: "home" },
    { s: "B", n: "Spinach egg scramble + toast", parts: [["eggspinach", 1, "p"], ["bread", 2, "c"]], where: "home" },
    { s: "B", n: "Banana-oat pancakes + Greek yogurt", parts: [["bananapancakes", 1, "c"], ["greekcup", 1, "p"]], where: "home" },
    { s: "B", n: "Banana smoothie + boiled eggs", parts: [["bananasmoothie", 1, "c"], ["boiledeggs", 2, "p"]], where: "home" },
    { s: "B", n: "Grilled chicken sandwich + fruit", parts: [["chickensandwich", 1, "p"], ["apple", 1, "c"]], where: "home" },
    { s: "B", n: "Veg masala oats + curd", parts: [["masalaoats", 1, "c"], ["greekcup", 1, "p"]], where: "home" },
    { s: "B", n: "Veg masala oats + tofu bhurji", parts: [["masalaoats", 1, "c"], ["tofubhurji", 0.67, "p"]], where: "home" },
    { s: "B", n: "Quinoa upma + curd", parts: [["quinoaupma", 1, "c"], ["greekcup", 1, "p"]], where: "home" },
    { s: "B", n: "Quinoa upma + soy milk", parts: [["quinoaupma", 1, "c"], ["soymilkglass", 1, "p"]], where: "home" },
    { s: "B", n: "Rava upma + Greek yogurt", parts: [["ravaupma", 1, "c"], ["greekcup", 1, "p"]], where: "home" },
    { s: "B", n: "Paneer paratha + curd", parts: [["paneerparatha", 1, "p"], ["curd", 1, "x"]], where: "home" },
    { s: "B", n: "Paneer-stuffed chilla + curd", parts: [["paneerchilla", 2, "p"], ["curd", 1, "x"]], where: "home" },
    { s: "B", n: "Soy-banana smoothie + peanut-butter toast", parts: [["soyasmoothie", 1, "p"], ["pbtoast", 1, "c"]], where: "home", whey: "plant" },
    { s: "B", n: "Rava upma + tofu bhurji", parts: [["ravaupma", 1, "c"], ["tofubhurji", 0.67, "p"]], where: "home" },
    { s: "B", n: "Quinoa upma + tofu bhurji", parts: [["quinoaupma", 1, "c"], ["tofubhurji", 0.67, "p"]], where: "home" },
    // lunch / dinner (home)
    { s: "M", n: "Paneer bhurji, roti & dal", parts: [["paneerbhurji", 1, "p"], ["roti", 2, "c"], ["dal", 1, "x"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Matar paneer & roti", parts: [["matarpaneer", 1, "p"], ["roti", 2, "c"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Palak paneer & roti", parts: [["palakpaneer", 1, "p"], ["roti", 2, "c"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Paneer tikka, roti & dal", parts: [["paneertikka", 1, "p"], ["roti", 1, "c"], ["dal", 1, "x"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Rajma chawal & curd", parts: [["rajma", 1, "x"], ["rice", 1, "c"], ["curd", 1, "p"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Chole & roti", parts: [["chole", 1, "x"], ["roti", 2, "c"], ["greekcup", 0.67, "p"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Soya chunk curry & roti", parts: [["soyacurry", 1, "p"], ["roti", 2, "c"], ["curd", 1, "x"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Soya keema & roti", parts: [["soyakeema", 1, "p"], ["roti", 2, "c"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Tofu tikka, roti & dal", parts: [["tofutikka", 1, "p"], ["roti", 1, "c"], ["dal", 1, "x"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Palak tofu & roti", parts: [["palaktofu", 1, "p"], ["roti", 2, "c"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Khichdi + soya chaat", parts: [["khichdi", 1, "c"], ["soyachaat", 1.6, "p"], ["curd", 1, "x"]], where: "home" },
    { s: "M", n: "Dal, sabzi, roti & raita", parts: [["dal", 1.5, "x"], ["sabzi", 1, "x"], ["roti", 2, "c"], ["raita", 1, "p"]], where: "home", lowProtein: true },
    { s: "M", n: "Egg curry & roti", parts: [["eggcurry", 1, "p"], ["roti", 2, "c"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Egg bhurji, roti & dal", parts: [["eggbhurji", 1, "p"], ["roti", 1, "c"], ["dal", 1, "x"]], where: "home" },
    { s: "M", n: "Chicken curry, roti & curd", parts: [["chickencurry", 1, "p"], ["roti", 2, "c"], ["curd", 1, "x"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Chicken tikka & roti", parts: [["chickentikka", 1, "p"], ["roti", 2, "c"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Grilled chicken, roti & dal", parts: [["grilledchicken", 1, "p"], ["roti", 1, "c"], ["dal", 1, "x"]], where: "home" },
    { s: "M", n: "Chicken stir-fry & rice", parts: [["chickenstirfry", 1, "p"], ["rice", 1, "c"]], where: "home" },
    { s: "M", n: "Chicken keema & roti", parts: [["chickenkeema", 1, "p"], ["roti", 2, "c"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Tandoori chicken & roti", parts: [["tandoorichicken", 1, "p"], ["roti", 1, "c"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Fish curry & rice", parts: [["fishcurry", 1, "p"], ["rice", 1, "c"], ["salad", 1, "x"]], where: "home", budget: 2 },
    { s: "M", n: "Grilled fish, roti & dal", parts: [["fishtikka", 1, "p"], ["roti", 1, "c"], ["dal", 1, "x"]], where: "home", budget: 2 },
    { s: "M", n: "Paneer roll & lentil soup", parts: [["paneerroll", 1.5, "p"], ["lentilsoup", 1, "x"]], where: "home" },
    { s: "M", n: "Palak dal, roti & paneer cubes", parts: [["palakdal", 1, "x"], ["roti", 2, "c"], ["paneercubes", 1, "p"]], where: "home" },
    { s: "M", n: "Chana dal, roti & Greek yogurt", parts: [["chanadal", 1, "x"], ["roti", 2, "c"], ["greekcup", 1, "p"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Lauki chana dal, roti & paneer", parts: [["laukichana", 1, "x"], ["roti", 2, "c"], ["paneercubes", 1, "p"]], where: "home" },
    { s: "M", n: "Rajma-quinoa bowl & paneer cubes", parts: [["rajmaquinoa", 1, "x"], ["paneercubes", 1, "p"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Rajma-quinoa bowl & tofu chaat", parts: [["rajmaquinoa", 1, "x"], ["tofuchaat", 1, "p"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Tofu stir-fry & rice", parts: [["tofustirfry", 1, "p"], ["rice", 1, "c"]], where: "home" },
    { s: "M", n: "Paneer pulao & raita", parts: [["paneerpulao", 1, "p"], ["raita", 1, "x"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Soya pulao & raita", parts: [["soyapulao", 1, "p"], ["raita", 1, "x"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Soya pulao & sabzi", parts: [["soyapulao", 1, "p"], ["sabzi", 1, "x"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Paneer tikka salad bowl & roti", parts: [["paneertikkabowl", 1, "p"], ["roti", 2, "c"]], where: "home" },
    { s: "M", n: "Paneer moong khichdi & salad", parts: [["paneerkhichdi", 1.5, "p"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Egg fried rice & salad", parts: [["eggfriedrice", 1, "p"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Egg salad, roti & dal", parts: [["eggsalad", 1, "p"], ["roti", 2, "c"], ["dal", 1, "x"]], where: "home" },
    { s: "M", n: "Egg roll & lentil soup", parts: [["eggroll", 1, "p"], ["lentilsoup", 1, "x"]], where: "home" },
    { s: "M", n: "Spinach egg scramble, roti & dal", parts: [["eggspinach", 1, "p"], ["roti", 2, "c"], ["dal", 1, "x"]], where: "home" },
    { s: "M", n: "Chicken pulao & raita", parts: [["chickenpulao", 1, "p"], ["raita", 1, "x"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Chicken salad bowl & roti", parts: [["chickensalad", 1, "p"], ["roti", 2, "c"]], where: "home" },
    { s: "M", n: "Chicken wrap & salad", parts: [["chickenwrap", 1, "p"], ["salad", 1, "x"], ["curd", 1, "x"]], where: "home" },
    { s: "M", n: "Chicken sukka & roti", parts: [["chickensukka", 1, "p"], ["roti", 2, "c"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Chicken khichdi & curd", parts: [["chickenkhichdi", 1.2, "p"], ["curd", 1, "x"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Tawa fish fry, roti & dal", parts: [["fishfry", 1, "p"], ["roti", 1, "c"], ["dal", 1, "x"]], where: "home", budget: 2 },
    { s: "M", n: "Fish & veg stew with rice", parts: [["fishstew", 1, "p"], ["rice", 1, "c"]], where: "home", budget: 2 },
    { s: "M", n: "Chana dal, roti & tofu chaat", parts: [["chanadal", 1, "x"], ["roti", 2, "c"], ["tofuchaat", 1, "p"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Palak dal, roti & tofu bhurji", parts: [["palakdal", 1, "x"], ["roti", 2, "c"], ["tofubhurji", 0.67, "p"]], where: "home" },
    { s: "M", n: "Lauki chana dal, roti & soya chaat", parts: [["laukichana", 1, "x"], ["roti", 2, "c"], ["soyachaat", 1.6, "p"]], where: "home" },
    { s: "M", n: "Veg pulao & soya chaat", parts: [["vegpulao", 1, "c"], ["soyachaat", 1.6, "p"], ["sabzi", 1, "x"]], where: "home" },
    { s: "M", n: "Lentil soup, roti & tofu tikka", parts: [["lentilsoup", 1, "x"], ["roti", 1, "c"], ["tofutikka", 1, "p"]], where: "home" },
    { s: "M", n: "Chickpea-quinoa salad & tofu tikka", parts: [["chickpeasalad", 1, "x"], ["tofutikka", 1, "p"], ["roti", 1, "c"]], where: "home" },
    { s: "M", n: "Rajma chawal & soya chaat", parts: [["rajma", 1, "x"], ["rice", 1, "c"], ["soyachaat", 1.6, "p"], ["salad", 1, "x"]], where: "home" },
    { s: "M", n: "Chole, roti & tofu chaat", parts: [["chole", 1, "x"], ["roti", 2, "c"], ["tofuchaat", 1, "p"]], where: "home" },
    // eat-out (food database items: ["f:Name", servings, role])
    { s: "M", n: "Canteen thali (lighter)", parts: [["f:Roti / phulka", 2, "c"], ["f:Dal tadka / yellow dal", 1, "x"], ["f:Paneer tikka", 0.5, "p"], ["f:Curd / dahi", 1, "x"], ["f:Green salad", 1, "x"]], where: "out" },
    { s: "M", n: "Paneer tikka & tandoori roti (dhaba)", parts: [["f:Paneer tikka", 0.7, "p"], ["f:Tandoori roti", 2, "c"], ["f:Dal tadka / yellow dal", 1, "x"], ["f:Green salad", 1, "x"]], where: "out" },
    { s: "M", n: "Tandoori soya chaap & dal", parts: [["f:Tandoori soya chaap", 1, "p"], ["f:Tandoori roti", 1, "c"], ["f:Dal tadka / yellow dal", 1, "x"]], where: "out" },
    { s: "M", n: "Idli, sambar & omelette (South Indian)", parts: [["f:Idli", 3, "c"], ["f:Sambar", 1, "x"], ["f:Omelette (2 eggs)", 1, "p"]], where: "out" },
    { s: "M", n: "Egg bhurji & pav (egg stall)", parts: [["f:Egg bhurji (3 eggs)", 1, "p"], ["f:Pav", 2, "c"], ["f:Green salad", 1, "x"]], where: "out" },
    { s: "M", n: "Egg curry & roti", parts: [["f:Egg curry (2 eggs)", 1, "p"], ["f:Roti / phulka", 2, "c"], ["f:Green salad", 1, "x"]], where: "out" },
    { s: "M", n: "6-inch paneer sub (no mayo)", parts: [["f:Sub 6-inch paneer tikka", 1, "p"]], where: "out", budget: 2 },
    { s: "M", n: "Paneer burrito bowl (half rice)", parts: [["f:Burrito bowl (paneer)", 0.85, "p"]], where: "out", budget: 2 },
    { s: "M", n: "Chicken tikka & tandoori roti", parts: [["f:Chicken tikka", 1, "p"], ["f:Tandoori roti", 2, "c"], ["f:Green salad", 1, "x"]], where: "out" },
    { s: "M", n: "Tandoori chicken, dal & roti", parts: [["f:Tandoori chicken", 1, "p"], ["f:Tandoori roti", 1, "c"], ["f:Dal tadka / yellow dal", 1, "x"]], where: "out" },
    { s: "M", n: "6-inch chicken sub (no mayo)", parts: [["f:Sub 6-inch chicken", 1, "p"]], where: "out", budget: 2 },
    // snacks
    { s: "S", n: "Greek yogurt & fruit", parts: [["greekcup", 1, "p"], ["apple", 0.6, "c"]], where: "home", budget: 2 },
    { s: "S", n: "Roasted chana & chaas", parts: [["roastchana", 1, "p"], ["chaas", 1, "x"]], where: "any" },
    { s: "S", n: "Sprouts chaat", parts: [["sproutschaat", 1, "p"]], where: "home" },
    { s: "S", n: "Soya chaat", parts: [["soyachaat", 1, "p"]], where: "home" },
    { s: "S", n: "Paneer cubes & fruit", parts: [["paneercubes", 1, "p"], ["apple", 0.5, "c"]], where: "home" },
    { s: "S", n: "Boiled eggs & fruit", parts: [["boiledeggs", 2, "p"], ["apple", 0.5, "c"]], where: "any" },
    { s: "S", n: "Peanuts & fruit", parts: [["peanuts", 1, "p"], ["apple", 0.5, "c"]], where: "any" },
    { s: "S", n: "Roasted makhana & milk", parts: [["makhana", 1, "c"], ["milkglass", 1, "p"]], where: "home" },
    { s: "S", n: "Soy milk & almonds", parts: [["soymilkglass", 1, "p"], ["almonds", 1, "c"]], where: "any" },
    { s: "S", n: "Protein bar", parts: [["f:Yoga Bar 20 g Protein Bar", 1, "p"]], where: "any", budget: 3 },
    { s: "S", n: "Amul high-protein buttermilk", parts: [["f:Amul High Protein Buttermilk", 1, "p"], ["f:Banana", 1, "c"]], where: "any", budget: 2 },
    { s: "S", n: "Sprouts tikki & chaas", parts: [["sproutstikki", 1, "p"], ["chaas", 1, "x"]], where: "home" },
    { s: "S", n: "Tofu chaat", parts: [["tofuchaat", 1, "p"]], where: "home" },
    { s: "S", n: "Paneer-sprouts salad", parts: [["paneersproutssalad", 1, "p"]], where: "home" },
    { s: "S", n: "Greek yogurt parfait", parts: [["greekparfait", 1, "p"]], where: "home", budget: 2 },
    { s: "S", n: "Trail mix & milk", parts: [["trailmix", 1, "c"], ["milkglass", 1, "p"]], where: "any" },
    { s: "S", n: "Egg & cucumber salad", parts: [["eggsalad", 1, "p"]], where: "home" },
    { s: "S", n: "Chicken & veg soup", parts: [["chickensoup", 1, "p"]], where: "home" },
    { s: "S", n: "Banana peanut-butter smoothie", parts: [["bananasmoothie", 1, "p"]], where: "home" },
    { s: "S", n: "Protein lassi", parts: [["wheylassi", 1, "p"]], where: "home", whey: true },
    // post-gym
    { s: "P", n: "Whey shake + banana", parts: [["whey", 1, "p"], ["banana", 1, "c"]], where: "any", whey: true },
    { s: "P", n: "Plant protein + banana", parts: [["plantshake", 1, "p"], ["banana", 1, "c"]], where: "any", whey: "plant" },
    { s: "P", n: "Whey + 2 boiled eggs (egg stall)", parts: [["whey", 1, "p"], ["boiledeggs", 2, "x"]], where: "out", whey: true },
    { s: "P", n: "Greek yogurt + banana", parts: [["greekcup", 1, "p"], ["banana", 1, "c"]], where: "home" },
    { s: "P", n: "Whey in milk", parts: [["whey", 1, "p"], ["milkglass", 1, "x"]], where: "home", whey: true },
    { s: "P", n: "Whey + dates", parts: [["whey", 1, "p"], ["dates", 2, "c"]], where: "any", whey: true },
    { s: "P", n: "Whey + peanut-butter toast", parts: [["whey", 1, "p"], ["pbtoast", 0.5, "c"]], where: "home", whey: true },
    { s: "P", n: "Boiled eggs + banana", parts: [["boiledeggs", 2, "p"], ["banana", 1, "c"]], where: "any" },
    { s: "P", n: "Paneer cubes + banana", parts: [["paneercubes", 1, "p"], ["banana", 1, "c"]], where: "home" },
    { s: "P", n: "Milk + banana + dates", parts: [["milkglass", 1, "p"], ["banana", 1, "c"], ["dates", 1, "x"]], where: "home" },
    { s: "P", n: "Soy milk + banana", parts: [["soymilkglass", 1, "p"], ["banana", 1, "c"]], where: "any" },
  ];

  // Vegan fasting: the same menu cooked in oil instead of ghee (ghee is dairy)
  T.filter(t => t.fast).forEach(t => {
    const cl = id => { const d = DISHES[id]; if (!d || !d.ing.some(x => x[0] === "ghee")) return id; const nid = id + "_v";
      if (!DISHES[nid]) { DISHES[nid] = { ...d, id: nid, ing: d.ing.map(([i, g]) => [i === "ghee" ? "oil" : i, g]), method: (d.method || []).map(s => s.replace(/ghee/g, "oil")) }; DISHES[nid].macros = recipeMacros(DISHES[nid]); DISHES[nid].diet = DISHES[nid].macros.diet; } return nid; };
    const parts = t.parts.map(([id, q, r]) => [cl(id), q, r]);
    if (parts.some((p, i) => p[0] !== t.parts[i][0])) T.push({ ...t, parts, vo: true });
  });
  function partInfo(id, foods) {
    if (id.startsWith("f:")) {
      const f = (foods || []).find(x => x.name === id.slice(2));
      if (!f) return null;
      return { food: f, macros: { kcal: f.kcal, protein: f.protein, carbs: f.carbs || 0, fat: f.fat || 0, fiber: f.fiber || 0, diet: f.diet || "vegan" } };
    }
    const d = DISHES[id];
    return d ? { dish: d, macros: d.macros } : null;
  }
  const dietOk = (itemDiet, diet, where) => {
    const allow = { vegan: 0, veg: 1, egg: 2, eggOutside: where === "out" ? 2 : 1, nonveg: 3 }[diet];
    return DIET_RANK[itemDiet] <= allow;
  };
  function templateDiet(t, foods) { return t.parts.map(p => (partInfo(p[0], foods) || { macros: { diet: "vegan" } }).macros.diet).reduce((a, d) => (DIET_RANK[d] > DIET_RANK[a] ? d : a), "vegan"); }

  /** Macros + human description for a template at given quantities. */
  function buildMeal(t, qtys, foods) {
    const tot = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }, desc = [], recipes = [];
    t.parts.forEach((p, i) => {
      const info = partInfo(p[0], foods), q = qtys[i];
      if (!info) return;
      ["kcal", "protein", "carbs", "fat", "fiber"].forEach(k => { tot[k] += info.macros[k] * q; });
      if (info.dish) { desc.push(describe(info.dish, q)); if (info.dish.method) recipes.push(info.dish.id); }
      else desc.push(q === 1 ? `${info.food.name} (${info.food.serving})` : q === 0.5 ? `Half ${info.food.name.toLowerCase()} (½ of ${info.food.serving})` : `${frac(q)} × ${info.food.name}`);
    });
    Object.keys(tot).forEach(k => { tot[k] = Math.round(tot[k] * (k === "kcal" ? 1 : 10)) / (k === "kcal" ? 1 : 10); });
    return { ...tot, desc: desc.join(" · "), recipes };
  }
  /** Scale protein parts toward the protein goal and carb parts toward the calorie goal, then round to real portions. */
  function fitTemplate(t, kcalGoal, proteinGoal, foods, fast = false) {
    const base = t.parts.map(p => p[1]), q = base.slice();
    const sum = (role, k) => t.parts.reduce((a, p, i) => a + (p[2] === role ? (partInfo(p[0], foods) || { macros: {} }).macros[k] * q[i] || 0 : 0), 0);
    const all = k => t.parts.reduce((a, p, i) => a + ((partInfo(p[0], foods) || { macros: {} }).macros[k] || 0) * q[i], 0);
    const pp = sum("p", "protein");
    if (pp > 0 && proteinGoal > 0) {
      const fp = fast ? Math.min(1.15, Math.max(0.6, 1 + (proteinGoal - all("protein")) / pp)) : Math.min(1.6, Math.max(0.75, 1 + (proteinGoal - all("protein")) / pp));
      t.parts.forEach((p, i) => { if (p[2] === "p") q[i] *= fp; });
    }
    const ck = sum("c", "kcal");
    if (ck > 0) {
      const fc = Math.min(2, Math.max(0.5, 1 + (kcalGoal - all("kcal")) / ck));
      t.parts.forEach((p, i) => { if (p[2] === "c") q[i] *= fc; });
    }
    t.parts.forEach((p, i) => { const info = partInfo(p[0], foods); q[i] = info && info.dish ? roundQty(info.dish, q[i]) : roundFood(info && info.food, q[i]); });
    return { ...buildMeal(t, q, foods), q };
  }

  /** Countable foods (bars, drinks, rotis, fruit) come in whole units; plated dishes in halves. */
  function isCountFood(f) { return !!f && (/bar|drink/.test(f.tags || "") || /^\d+\s*(ml|bar|nut|medium|glass)|^1\b/.test(f.serving)); }
  function roundFood(f, q) { return isCountFood(f) ? Math.max(1, Math.round(q)) : Math.max(0.5, Math.round(q * 2) / 2); }

  /** One real-world portion step for a part (1 roti, 25 g rice, ½ katori, ¼ restaurant serving). */
  function stepOf(id, foods) {
    const info = partInfo(id, foods);
    if (!info || !info.dish) return isCountFood(info && info.food) ? 1 : 0.5;
    const u = info.dish.u;
    return u[0] === "count" ? 1 : u[0] === "bowl" ? 0.5 : u[0] === "g" ? (u[1] >= 100 ? 25 : 5) / u[1] : u[0] === "main" ? 0.25 : 0;
  }
  /** Nudges carb (then side) portions across the day until calories land within ±3.5 % of the target. */
  function balanceDay(items, target, foods, proteinTarget = 0) {
    const dayK = () => items.reduce((a, m) => a + m.kcal, 0), dayP = () => items.reduce((a, m) => a + m.protein, 0);
    for (let iter = 0; iter < 30; iter++) {
      const diff = dayK() - target;
      if (Math.abs(diff) <= target * 0.035) break;
      const dir = diff > 0 ? -1 : 1, opts = [];
      items.forEach(m => m.t.parts.forEach((p, i) => {
        const role = p[2], spareProtein = proteinTarget && dayP() > proteinTarget * 1.08;
        if (!(role === "c" || (dir < 0 && role === "x") || (dir < 0 && role === "p" && spareProtein))) return;
        const st = stepOf(p[0], foods), base = p[1], nq = m.q[i] + dir * st;
        const min = m.t.parts.length === 1 ? base : role === "x" ? Math.max(base * 0.75, 0.5) : Math.min(base, 1) * 0.5;
        if (!st || nq < min - 1e-9 || nq > base * 2.5) return;
        const k = (partInfo(p[0], foods).macros.kcal) * st;
        opts.push({ m, i, nq, k, pref: role === "c" ? 0 : role === "p" ? 1 : 2 });
      }));
      if (!opts.length) break;
      opts.sort((a, b) => a.pref - b.pref || Math.abs(Math.abs(diff) - a.k) - Math.abs(Math.abs(diff) - b.k));
      const o = opts[0];
      o.m.q[o.i] = o.nq;
      Object.assign(o.m, buildMeal(o.m.t, o.m.q, foods));
    }
  }

  /** Candidate templates for a slot given the profile (diet, cooking, budget, protein powder, foods to avoid). */
  function candidates(slot, where, prof, foods, density = 0, fast = false) {
    if (fast) {
      const sl = slot === "P" ? "S" : slot, vegan = prof.diet === "vegan", ok = t => t.fast && t.s === sl && (!t.vo || vegan) && t.parts.every(p => { const info = partInfo(p[0], foods); return info && dietOk(info.macros.diet, prof.diet, "home"); });
      return T.filter(ok);
    }
    const budget = { low: 1, moderate: 2, high: 3 }[prof.budget] || 2, avoid = String(prof.avoid || "").toLowerCase().split(/[,;]+/).map(s => s.trim()).filter(Boolean);
    return T.filter(t => !t.fast && t.s === slot && (t.where === "any" || t.where === where) && (t.budget || 1) <= budget
      && (!t.whey || (t.whey === "plant" ? prof.protein === "plant" : prof.protein === "whey"))
      && t.parts.every(p => { const info = partInfo(p[0], foods); return info && dietOk(info.macros.diet, prof.diet, where); })
      && !(t.lowProtein && density > 0.06)
      && !avoid.some(a => t.n.toLowerCase().includes(a) || t.parts.some(p => p[0].toLowerCase().includes(a))));
  }

  function templateDensity(t, foods) { const m = buildMeal(t, t.parts.map(p => p[1]), foods); return m.protein / Math.max(1, m.kcal); }
  /** Orders candidates so rotation favours protein-dense meals and the person's main protein (chicken/eggs) on most days. */
  function preferTemplates(list, kind, prof, density, foods) {
    if (kind === "P" && prof.protein !== "none") { const w = list.filter(t => t.whey); if (w.length) list = w; }
    if (density > 0.065 && list.length > 2) list = list.slice().sort((a, b) => templateDensity(b, foods) - templateDensity(a, foods)).slice(0, Math.ceil(list.length * 0.6));
    const top = prof.diet === "nonveg" ? "nonveg" : prof.diet === "egg" ? "egg" : null;
    if (kind === "M" && top) {
      const pref = list.filter(t => templateDiet(t, foods) === top);
      if (pref.length) list = pref.concat(pref, list.filter(t => !pref.includes(t)));
    }
    return list;
  }

  /** Meal times from wake time and gym slot. Late gym → main dinner 2 h before, light post-gym meal after. */
  function schedule(prof, gymDay) {
    const gym = prof.gymTime || "evening";
    if (gym === "morning") return [["06:30", "Pre-gym", "P0"], ["08:30", "Breakfast (post-gym)", "B"], ["11:30", "Snack 1", "S"], ["13:30", "Lunch", "L"], ["17:00", "Snack 2", "S"], ["20:00", "Dinner", "D"]]
      .filter(r => gymDay || r[2] !== "P0");
    if (gym === "late") return [["08:30", "Breakfast", "B"], ["11:30", "Snack 1", "S"], ["13:30", "Lunch", "L"], ["17:00", "Snack 2", "S"], [gymDay ? "19:30" : "20:00", "Dinner", "D"], ...(gymDay ? [["23:15", "Post-gym", "P"]] : [])];
    return [["08:00", "Breakfast", "B"], ["11:00", "Snack 1", "S"], ["13:30", "Lunch", "L"], ["17:30", gymDay ? "Pre-gym snack" : "Snack 2", "S"], ["20:30", gymDay ? "Dinner (post-gym)" : "Dinner", "D"]];
  }
  const SHARE = { B: 0.24, L: 0.3, D: 0.26, S: 0.1, P: 0.12, P0: 0.05 };

  /**
   * 7-day meal plan. prof: { diet, cooking, budget, protein ('whey'|'plant'|'none'), avoid, gymTime, gymDays:[...] }
   * targets: { kcal, protein }. Returns { Mon: { meals: [...] }, ... } with macros per meal.
   */
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const STAPLE = new Set(["roti", "rice", "brownrice", "bread", "dal", "salad", "sabzi", "curd", "raita", "greekcup", "milkglass", "soymilkglass", "chaas", "apple", "banana", "dates", "boiledeggs", "paneercubes", "whey", "plantshake", "peanuts", "almonds", "pbtoast"]);
  function generateMealPlan(prof, targets, foods) {
    const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], out = {};
    WEEK.forEach((wd, di) => {
      const gymDay = (prof.gymDays || []).includes(wd), fast = (prof.fastDays || []).includes(wd), sched = schedule(prof, gymDay);
      const shares = sched.map(r => SHARE[r[2]]), total = shares.reduce((a, b) => a + b, 0);
      const density = targets.protein / targets.kcal, used = new Set(), usedDish = new Set(), clash = t => t.parts.some(p => p[2] !== "c" && usedDish.has(p[0]));
      const meals = sched.map(([time, label, slot], si) => {
        const kind = slot === "L" || slot === "D" ? "M" : slot === "P0" ? "S" : slot;
        const where = prof.cooking === "out" && kind === "M" ? "out" : prof.cooking === "mixed" && slot === "L" ? "out"
          : prof.diet === "eggOutside" && slot === "P" ? "out" : "home";
        let list = candidates(kind, fast ? "home" : where, prof, foods, density, fast);
        if (!list.length && !fast) list = candidates(kind, "home", prof, foods, density);
        if (!list.length) return null;
        if (!fast) list = preferTemplates(list, kind, prof, density, foods);
        let stride = si + 3; while (list.length > 1 && gcd(stride, list.length) > 1) stride++; // a stride coprime with the list length cycles every option across the week
        let idx = (di * stride + si * 2 + (slot === "D" ? 3 : 0)) % list.length, t = list[idx];
        for (let tries = 0; (used.has(t.n) || clash(t)) && tries < list.length; tries++) t = list[++idx % list.length];
        used.add(t.n); t.parts.forEach(p => { if (p[2] !== "c" && !STAPLE.has(p[0])) usedDish.add(p[0]); });
        const share = SHARE[slot] / total, m = fitTemplate(t, targets.kcal * share, targets.protein * share, foods, fast);
        return { time, meal: `${label}${where === "out" && !fast ? " (outside)" : ""}`, name: t.n, t, slotKind: kind, where: fast ? "home" : where, ...(fast ? { fast: true } : {}), goalKcal: Math.round(targets.kcal * share), goalProtein: Math.round(targets.protein * share), ...m };
      }).filter(Boolean);
      balanceDay(meals, targets.kcal, foods, targets.protein);
      // Protein safety net: top up the snack with the best protein option if the day falls short.
      const dayP = meals.reduce((a, m) => a + m.protein, 0);
      if (dayP < targets.proteinMin && !fast) { // a fasting day naturally runs lower in protein, so no top-up
        const need = targets.proteinMin - dayP, snack = meals.find(m => /Snack/.test(m.meal)) || meals[meals.length - 1];
        const boost = fast ? (prof.diet === "vegan" ? "vratpeanuts" : "greekcup") : prof.protein === "whey" ? "whey" : prof.protein === "plant" ? "plantshake" : prof.diet === "vegan" ? "soyachaat" : dietOk("egg", prof.diet, "home") ? "boiledeggs" : "greekcup";
        const d = DISHES[boost], qty = roundQty(d, Math.max(1, need / d.macros.protein));
        snack.t = { ...snack.t, parts: snack.t.parts.concat([[boost, qty, "p"]]) }; snack.q = snack.q.concat([qty]);
        Object.assign(snack, buildMeal(snack.t, snack.q, foods));
        balanceDay(meals, targets.kcal, foods, targets.protein);
      }
      meals.forEach(m => { m.parts = m.t.parts.map((p, i) => [p[0], m.q[i]]); delete m.t; delete m.q; });
      out[wd] = { meals };
    });
    return out;
  }

  /** Swap options for a planned meal: other meals for the same slot, scaled to the same calories and protein. */
  function alternatives(prof, targets, meal, foods, count = 5) {
    const density = targets.protein / targets.kcal;
    const sk = meal.slotKind === "P" ? "S" : meal.slotKind;
    let list = meal.fast ? ["B", "M", "S"].flatMap(k => candidates(k, meal.where, prof, foods, density, true)) : candidates(meal.slotKind, meal.where, prof, foods, density);
    if (!list.length && !meal.fast) list = candidates(meal.slotKind, "home", prof, foods, density);
    return list.filter(t => t.n !== meal.name).map(t => {
      const m = fitTemplate(t, meal.goalKcal, meal.goalProtein, foods, !!meal.fast);
      return { name: t.n, desc: m.desc, kcal: m.kcal, protein: m.protein, carbs: m.carbs, fat: m.fat, fiber: m.fiber, recipes: m.recipes,
               parts: t.parts.map((p, i) => [p[0], m.q[i]]), score: Math.abs(m.kcal - meal.goalKcal) / meal.goalKcal + Math.max(0, meal.goalProtein - m.protein) / Math.max(1, meal.goalProtein) + (t.s === sk ? 0 : 0.15) };
    }).filter(a => Math.abs(a.kcal - meal.goalKcal) / meal.goalKcal <= (meal.fast ? 0.45 : 0.3) && a.protein >= meal.goalProtein * (meal.fast ? 0.4 : 0.6))
      .sort((a, b) => a.score - b.score).slice(0, count);
  }
  /** Single foods that suit a fasting (vrat) day: fruit, nuts, makhana, peanuts, milk products. No grains, dal, egg or meat. */
  const FAST_FOOD = /^(Toned milk|Full-cream milk|Curd|Greek yogurt|High-protein yogurt|Hung curd|Raita|Chaas|Sweet lassi|Paneer \(|Roasted makhana|Roasted peanuts|Banana|Apple|Orange|Guava|Papaya|Mango|Watermelon|Pomegranate|Grapes|Chikoo|Pear|Pineapple|Dates|Almonds|Cashews|Walnuts|Mixed nuts|Peanut butter|Coconut water|Sugarcane juice|Kiwi|Strawberries|Muskmelon|Sweet lime|Lychee|Jamun|Epigamia|Amul High Protein (Buttermilk|Lassi))/;
  const fastFoodOk = f => FAST_FOOD.test(f.name);
  /** Search every meal and food for a planned meal's slot. Results are auto-portioned to that meal's calories and protein; a fasting day only offers fasting food. */
  function searchMeals(prof, targets, meal, foods, q, count = 8) {
    const words = String(q || "").toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const fast = !!meal.fast, where = meal.where || "home", density = targets.protein / targets.kcal, hit = s => words.every(w => s.toLowerCase().includes(w));
    const avoid = String(prof.avoid || "").toLowerCase().split(/[,;]+/).map(s => s.trim()).filter(Boolean), seen = new Set(), out = [];
    const score = (kcal, protein) => Math.abs(kcal - meal.goalKcal) / meal.goalKcal + Math.max(0, meal.goalProtein - protein) / Math.max(1, meal.goalProtein);
    ["B", "M", "S", "P"].forEach(kind => candidates(kind, where, prof, foods, density, fast).concat(fast ? [] : candidates(kind, "home", prof, foods, density)).forEach(t => {
      if (seen.has(t.n) || t.n === meal.name || !hit(t.n)) return;
      seen.add(t.n);
      const m = fitTemplate(t, meal.goalKcal, meal.goalProtein, foods, fast);
      out.push({ name: t.n, desc: m.desc, kcal: m.kcal, protein: m.protein, carbs: m.carbs, fat: m.fat, fiber: m.fiber, recipes: m.recipes, parts: t.parts.map((p, i) => [p[0], m.q[i]]), score: score(m.kcal, m.protein) });
    }));
    (foods || []).forEach(f => {
      if (seen.has(f.name) || f.name === meal.name || !hit(`${f.name} ${f.tags || ""}`) || !dietOk(f.diet || "vegan", prof.diet, where) || (fast && !fastFoodOk(f)) || avoid.some(a => f.name.toLowerCase().includes(a))) return;
      seen.add(f.name);
      const qty = Math.min(6, roundFood(f, meal.goalKcal / Math.max(1, f.kcal))), t = { parts: [["f:" + f.name, 1, "c"]] }, m = buildMeal(t, [qty], foods);
      out.push({ name: f.name, desc: m.desc, kcal: m.kcal, protein: m.protein, carbs: m.carbs, fat: m.fat, fiber: m.fiber, recipes: [], parts: [["f:" + f.name, qty]], score: score(m.kcal, m.protein) });
    });
    return out.sort((a, b) => a.score - b.score).slice(0, count);
  }
  /** A hand-built meal from chosen parts [[dishId | "f:food", qty]]: totals, a readable description and the cooked-dish ids. Unknown parts are dropped. */
  function customMeal(parts, foods) {
    const ok = (parts || []).filter(([id, q]) => q > 0 && partInfo(String(id), foods));
    const m = buildMeal({ parts: ok }, ok.map(p => p[1]), foods);
    return { ...m, parts: ok.map(([id, q]) => [id, q]) };
  }
  /** Smallest sensible step when nudging a part's quantity: whole pieces for counted dishes, halves otherwise. */
  const partStep = id => { const d = DISHES[id]; return d && d.u[0] === "count" ? 1 : 0.5; };
  /** Dishes and foods matching a search, for building a meal by hand. Respects diet, avoid list and fasting days. One serving each. */
  /** Foods this person can eat: right diet, not on their avoid list, fasting-friendly on a fasting day. */
  function eatable(prof, foods, fast) {
    const avoid = String((prof && prof.avoid) || "").toLowerCase().split(/[,;]+/).map(s => s.trim()).filter(Boolean);
    return (foods || []).filter(f => dietOk(f.diet || "vegan", prof && prof.diet, "home") && (!fast || fastFoodOk(f)) && !avoid.some(a => f.name.toLowerCase().includes(a)));
  }
  function searchParts(prof, meal, foods, q, count = 8) {
    const words = String(q || "").toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const where = (meal && meal.where) || "home", fast = !!(meal && meal.fast), hit = s => words.every(w => s.toLowerCase().includes(w));
    const avoid = String((prof && prof.avoid) || "").toLowerCase().split(/[,;]+/).map(s => s.trim()).filter(Boolean), diet = prof && prof.diet, out = [];
    Object.values(DISHES).forEach(d => {
      if (!hit(d.name) || !dietOk(d.diet || "vegan", diet, where) || (fast && !FAST_DISHES.has(d.id)) || avoid.some(a => d.name.toLowerCase().includes(a))) return;
      out.push({ id: d.id, name: d.name, sub: describe(d, 1), kcal: Math.round(d.macros.kcal), protein: Math.round(d.macros.protein * 10) / 10, cook: !!(d.method && d.method.length) });
    });
    (foods || []).forEach(f => {
      if (!hit(`${f.name} ${f.tags || ""}`) || !dietOk(f.diet || "vegan", diet, where) || (fast && !fastFoodOk(f)) || avoid.some(a => f.name.toLowerCase().includes(a))) return;
      out.push({ id: "f:" + f.name, name: f.name, sub: f.serving || "1 serving", kcal: Math.round(f.kcal), protein: f.protein, cook: false });
    });
    const rank = r => (r.name.toLowerCase().startsWith(words[0]) ? 0 : 1);
    return out.sort((a, b) => rank(a) - rank(b) || a.name.length - b.name.length).slice(0, count);
  }
  /** Recipe cards for a meal: each cooked dish with ingredients scaled to the planned portion. */
  function mealRecipes(parts) {
    return (parts || []).map(([id, q]) => {
      const d = DISHES[id];
      if (!d || !d.method) return null;
      return { id, name: d.name, portion: describe(d, q), time: d.time, method: d.method, ing: d.ing.map(([iid, g]) => ({ name: I[iid][0], grams: Math.round(g * q) })) };
    }).filter(Boolean);
  }


  // ---------- grocery list ----------
  // How each ingredient is bought: [category, unit, purchase step, grams per unit (count items), label]
  const BUY = {
    paneerlf: ["Protein", "g", 200], paneer: ["Protein", "g", 200], tofu: ["Protein", "g", 200], soya: ["Protein", "g", 100], egg: ["Protein", "eggs", 6, 50, "Eggs"],
    eggw: ["Protein", "eggs", 6, 33, "Eggs"], chicken: ["Protein", "g", 250], thigh: ["Protein", "g", 250], mince: ["Protein", "g", 250], fish: ["Protein", "g", 250],
    milk: ["Dairy", "ml", 500], soymilk: ["Dairy", "ml", 1000], curd: ["Dairy", "g", 400], greek: ["Dairy", "g", 400, 0, "Greek yogurt (or hang 2× curd)"],
    atta: ["Grains & dals", "g", 500], rice: ["Grains & dals", "g", 250], brice: ["Grains & dals", "g", 250], oats: ["Grains & dals", "g", 250], poha: ["Grains & dals", "g", 250],
    rava: ["Grains & dals", "g", 250], besan: ["Grains & dals", "g", 250], quinoa: ["Grains & dals", "g", 250], muesli: ["Grains & dals", "g", 250],
    bread: ["Grains & dals", "slices", 1, 30, "Whole-wheat bread"], idli: ["Grains & dals", "g", 500, 0, "Idli / dosa batter"], moong: ["Grains & dals", "g", 100],
    masoor: ["Grains & dals", "g", 100], toor: ["Grains & dals", "g", 100], chanadal: ["Grains & dals", "g", 100], rajma: ["Grains & dals", "g", 100],
    chickpea: ["Grains & dals", "g", 100], sprouts: ["Grains & dals", "g", 100, 0, "Whole moong (to sprout)"], roastchana: ["Snacks & nuts", "g", 100], makhana: ["Snacks & nuts", "g", 100],
    peanut: ["Snacks & nuts", "g", 100], almond: ["Snacks & nuts", "g", 100], chia: ["Snacks & nuts", "g", 50], pb: ["Snacks & nuts", "g", 100], dates: ["Fruit", "g", 100],
    onion: ["Vegetables", "g", 250], tomato: ["Vegetables", "g", 250], spinach: ["Vegetables", "g", 250], capsicum: ["Vegetables", "g", 250], peas: ["Vegetables", "g", 250],
    potato: ["Vegetables", "g", 250], veg: ["Vegetables", "g", 250, 0, "Mixed vegetables (beans, carrot, cauliflower…)"], cucumber: ["Vegetables", "g", 250],
    carrot: ["Vegetables", "g", 250], broccoli: ["Vegetables", "g", 250], banana: ["Fruit", "pcs", 1, 120, "Bananas"], apple: ["Fruit", "pcs", 1, 180, "Apples (or seasonal fruit)"],
    sabudana: ["Grains & dals", "g", 250, 0, "Sabudana (for vrat)"], kuttu: ["Grains & dals", "g", 250, 0, "Kuttu atta (for vrat)"], samak: ["Grains & dals", "g", 250, 0, "Samak rice (for vrat)"],
    rajgira: ["Grains & dals", "g", 250, 0, "Rajgira atta (for vrat)"], singhara: ["Grains & dals", "g", 250, 0, "Singhara atta (for vrat)"],
    pomegranate: ["Fruit", "g", 250, 0, "Pomegranate"], papaya: ["Fruit", "g", 500, 0, "Papaya"],
    sweetpot: ["Vegetables", "g", 250], lauki: ["Vegetables", "g", 250], sendha: ["Pantry", "g", 100, 0, "Sendha namak (rock salt), for vrat: no regular salt"],
    oil: ["Pantry", "ml", 50], ghee: ["Pantry", "g", 50], sugar: ["Pantry", "g", 100], honey: ["Pantry", "g", 100],
  };
  const SKIP = new Set(["whey", "plantp"]); // supplements are bought separately
  // Rough shop prices in ₹ per kg (per litre for milk, oil). A starting point only: the app scales it by city level and learns the person's real prices.
  const PRICE = {
    atta: 55, rice: 110, brice: 130, oats: 200, poha: 75, rava: 60, besan: 100, bread: 130, quinoa: 550, muesli: 420, idli: 90, moong: 130, masoor: 100, toor: 170,
    chanadal: 100, rajma: 150, chickpea: 130, sprouts: 130, soya: 160, paneerlf: 420, paneer: 380, tofu: 320, milk: 56, soymilk: 130, curd: 90, greek: 260,
    egg: 130, eggw: 200, chicken: 320, thigh: 260, mince: 340, fish: 300, oil: 160, ghee: 650, pb: 380, almond: 850, peanut: 150, chia: 600,
    onion: 40, tomato: 40, spinach: 60, capsicum: 80, peas: 120, potato: 35, veg: 70, cucumber: 40, carrot: 50, broccoli: 130, banana: 60, apple: 180,
    dates: 380, roastchana: 170, makhana: 1000, sabudana: 90, kuttu: 140, samak: 160, sweetpot: 50, rajgira: 180, singhara: 200, pomegranate: 160, papaya: 60, lauki: 40, sendha: 60, sugar: 48, honey: 450,
  };
  /** Cost (₹) of the ingredients actually eaten in a meal. parts: [[dishId | "i:ingredient" | "f:food", qty]]. rate(id) is ₹ per kg. Ready-made foods and supplements aren't priced. */
  function mealCost(parts, rate = id => PRICE[id] || 0) {
    let t = 0;
    (parts || []).forEach(([id, q]) => {
      const sid = String(id);
      if (sid.startsWith("f:")) return;
      if (sid.startsWith("i:")) { const iid = sid.slice(2); if (I[iid] && !SKIP.has(iid)) t += q / 1000 * rate(iid); return; }
      const d = DISHES[id];
      if (d) d.ing.forEach(([iid, g]) => { if (!SKIP.has(iid)) t += g * q / 1000 * rate(iid); });
    });
    return t;
  }
  const CAT_ORDER = ["Protein", "Dairy", "Grains & dals", "Vegetables", "Fruit", "Snacks & nuts", "Packaged", "Pantry"];
  /**
   * Shopping list for meals cooked at home. days: [{ meals: [{ parts: [[id, qty]], where }] }]; people multiplies everything.
   * Returns [{ category, items: [{ key, name, qty, unit, text }] }].
   */
  function groceryList(days, foods, people = 1) {
    const grams = {}, packaged = {};
    days.forEach(d => (d.meals || []).forEach(m => {
      if (m.where === "out") return;
      (m.parts || []).forEach(([id, q]) => {
        if (String(id).startsWith("f:")) { packaged[id.slice(2)] = (packaged[id.slice(2)] || 0) + q * people; return; }
        if (String(id).startsWith("i:")) { const iid = id.slice(2); if (I[iid] && !SKIP.has(iid)) grams[iid] = (grams[iid] || 0) + q * (m.abs ? 1 : people); return; }
        const dish = DISHES[id];
        if (!dish) return;
        dish.ing.forEach(([iid, g]) => { if (!SKIP.has(iid)) grams[iid] = (grams[iid] || 0) + g * q * people; });
      });
    }));
    // whole eggs + egg whites are both bought as eggs
    if (grams.eggw) { grams.egg = (grams.egg || 0) + (grams.eggw / 33) * 50; delete grams.eggw; }
    const items = Object.entries(grams).map(([id, g]) => {
      const [cat, unit, stepQ, per, label] = BUY[id] || ["Pantry", "g", 50], name = label || I[id][0];
      if (unit === "eggs") { const n = Math.ceil(Math.ceil(g / 50) / stepQ) * stepQ; return { key: id, cat, name, qty: n, unit, grams: n * 50, text: `${n} eggs` }; }
      if (unit === "pcs" || unit === "slices") { const n = Math.max(1, Math.ceil(g / per)); return { key: id, cat, name, qty: n, unit, grams: n * per, text: unit === "slices" ? `${n} slices (${Math.ceil(n / 13)} loaf${n > 13 ? "s" : ""})` : `${n}` }; }
      const q = Math.ceil((unit === "ml" && id === "oil" ? g / 0.92 : g) / stepQ) * stepQ;
      const text = unit === "ml" ? (q >= 1000 ? `${(q / 1000).toFixed(q % 1000 ? 1 : 0)} L` : `${q} ml`) : q >= 1000 ? `${(q / 1000).toFixed(q % 1000 ? 2 : 0).replace(/0$/, "")} kg` : `${q} g`;
      return { key: id, cat, name, qty: q, unit, grams: q, text };
    });
    Object.entries(packaged).forEach(([name, q]) => {
      const f = (foods || []).find(x => x.name === name);
      if (!f || !/bar|drink|yogurt|protein/.test(f.tags || "")) return;
      items.push({ key: "f:" + name, cat: "Packaged", name, qty: Math.ceil(q), unit: "pcs", text: `${Math.ceil(q)} × ${f.serving}` });
    });
    return CAT_ORDER.map(category => ({ category, items: items.filter(x => x.cat === category).sort((a, b) => a.name.localeCompare(b.name)) })).filter(g => g.items.length);
  }

  // ---------- meal-prep planner ----------
  const PREP = {
    dal: "dal", sambar: "dal", khichdi: "dal", rajma: "beans", chole: "beans",
    matarpaneer: "masala", palakpaneer: "masala", palaktofu: "masala", soyacurry: "masala", soyakeema: "masala", chickencurry: "masala", chickenkeema: "masala", eggcurry: "masala", fishcurry: "masala",
    paneertikka: "marinate", tofutikka: "marinate", chickentikka: "marinate", tandoorichicken: "marinate", fishtikka: "marinate", grilledchicken: "marinate",
    boiledeggs: "eggs", soyachaat: "soya", upmasoya: "soya", greekcup: "curd", yogurtbowl: "curd", moongchilla: "soak", sproutschaat: "sprout",
    proteinoats: "oats", oats: "oats", veganoats: "oats", roti: "dough",
  };
  const PROTEIN_ING = { paneertikka: "paneerlf", tofutikka: "tofu", chickentikka: "chicken", tandoorichicken: "thigh", fishtikka: "fish", grilledchicken: "chicken" };
  const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const prevDay = wd => WD[(WD.indexOf(wd) + 6) % 7];
  /**
   * Batch-cooking plan. week: { Mon: {meals}, … } (home meals only count); sessions: weekdays for big prep (e.g. ["Sat", "Wed"]).
   * Each session covers the days until the next session. Returns { sessions: [{ day, covers, tasks: [{ key, text, min }] }], nightly: { wd: [text] } }.
   */
  function prepPlan(week, sessions, people = 1) {
    const order = sessions.map(s => WD.indexOf(s)).sort((a, b) => a - b).map(i => WD[i]);
    const coverOf = s => { const i = WD.indexOf(s), nexts = order.map(x => WD.indexOf(x)).filter(x => x !== i); const nxt = nexts.find(x => x > i) ?? (nexts[0] != null ? nexts[0] + 7 : i + 7); const out = []; for (let k = i; k < nxt; k++) out.push(WD[k % 7]); return out; };
    const uses = wd => ((week[wd] || {}).meals || []).filter(m => m.where !== "out").flatMap(m => (m.parts || []).filter(([id]) => DISHES[id]).map(([id, q]) => ({ id, q: q * people, meal: m.meal })));
    const nightly = {};
    const night = (wd, text) => { const p = prevDay(wd); (nightly[p] = nightly[p] || []).includes(text) || nightly[p].push(text); };
    WD.forEach(wd => uses(wd).forEach(({ id, q }) => {
      const k = PREP[id];
      if (k === "oats") night(wd, `Make overnight oats for ${wd} breakfast (${Math.round((DISHES[id].ing.find(x => x[0] === "oats") || [0, 40])[1] * q)} g oats)`);
      if (k === "soak") night(wd, `Soak ${Math.round(DISHES[id].ing[0][1] * q)} g moong dal for ${wd}'s chilla`);
      if (k === "beans") night(wd, `Soak ${Math.round(DISHES[id].ing[0][1] * q)} g ${DISHES[id].name.toLowerCase()} overnight for ${wd}`);
      if (["chickentikka", "tandoorichicken", "fishtikka", "grilledchicken", "chickencurry", "chickenkeema", "fishcurry"].includes(id)) night(wd, `Move ${wd}'s ${/fish/.test(id) ? "fish" : "chicken"} from freezer to fridge`);
    }));
    const out = order.map(day => {
      const covers = coverOf(day), all = covers.flatMap(wd => uses(wd).map(u => ({ ...u, wd }))), tasks = [];
      const sum = (filter, ing) => all.filter(filter).reduce((a, u) => a + (DISHES[u.id].ing.find(x => x[0] === ing) || [0, 0])[1] * u.q, 0);
      const days = list => [...new Set(list.map(u => u.wd))].join(", ");
      const dal = all.filter(u => PREP[u.id] === "dal"), dalG = dal.reduce((a, u) => a + DISHES[u.id].ing.filter(([i]) => ["moong", "toor", "masoor", "chanadal"].includes(i)).reduce((s, [, g]) => s + g, 0) * u.q, 0);
      if (dalG) tasks.push({ key: "dal", text: `Pressure-cook ${Math.round(dalG)} g dal (moong + toor) with haldi & salt for ${days(dal)}. Store in portions, temper fresh.`, min: 20 });
      const beans = all.filter(u => PREP[u.id] === "beans");
      beans.forEach(u => tasks.push({ key: `beans-${u.wd}`, text: `Pressure-cook ${Math.round(DISHES[u.id].ing[0][1] * u.q)} g soaked ${DISHES[u.id].name.toLowerCase()} for ${u.wd} (soak the night before).`, min: 30 }));
      const mas = all.filter(u => PREP[u.id] === "masala" || PREP[u.id] === "beans");
      const on = sum(u => mas.includes(u), "onion"), to = sum(u => mas.includes(u), "tomato");
      if (on + to > 0) tasks.push({ key: "masala", text: `Masala base: ${Math.round(on)} g onion + ${Math.round(to)} g tomato + ginger-garlic, cooked down with spices (keeps 4–5 days). Covers ${mas.length} curr${mas.length > 1 ? "ies" : "y"} (${days(mas)}).`, min: 25 });
      const mar = all.filter(u => PREP[u.id] === "marinate").filter(u => (WD.indexOf(u.wd) - WD.indexOf(day) + 7) % 7 <= 2);
      if (mar.length) { const by = {}; mar.forEach(u => { const k = PROTEIN_ING[u.id]; (by[k] = by[k] || { g: 0, days: [] }).g += DISHES[u.id].ing.find(x => x[0] === k)[1] * u.q; by[k].days.includes(u.wd) || by[k].days.push(u.wd); });
        tasks.push({ key: "marinate", text: `Marinate in curd + spices: ${Object.entries(by).map(([k, v]) => `${Math.round(v.g)} g ${I[k][0].toLowerCase()} (${v.days.join(", ")})`).join(" · ")}. Keep it in the fridge 1–2 days at most; marinate later days the night before.`, min: 10 }); }
      const eggs = Math.ceil(all.filter(u => u.id === "boiledeggs").reduce((a, u) => a + u.q, 0) + all.filter(u => u.id === "eggcurry").reduce((a, u) => a + 2 * u.q, 0));
      if (eggs) tasks.push({ key: "eggs", text: `Boil ${eggs} eggs (10–12 min), keep them unpeeled in the fridge (good for 5 days).`, min: 15 });
      const soyaG = sum(u => PREP[u.id] === "soya" || PREP[u.id] === "masala", "soya");
      if (soyaG) tasks.push({ key: "soya", text: `Boil ${Math.round(soyaG)} g soya chunks 5 min, squeeze dry, refrigerate (3 days).`, min: 10 });
      const g = sum(u => PREP[u.id] === "curd", "greek");
      if (g) tasks.push({ key: "curd", text: `Hang ${Math.round(g * 2 / 100) * 100} g curd in muslin overnight to get ~${Math.round(g / 50) * 50} g Greek yogurt (4 days).`, min: 5 });
      const rotis = all.filter(u => u.id === "roti").reduce((a, u) => a + u.q, 0), firstTwo = covers.slice(0, 2), dough = all.filter(u => u.id === "roti" && firstTwo.includes(u.wd)).reduce((a, u) => a + u.q, 0);
      if (rotis) tasks.push({ key: "dough", text: `Knead dough for ${Math.round(dough)} rotis (${Math.round(dough * 30)} g atta) for ${firstTwo.join(" & ")}. Make fresh dough for later days.`, min: 10 });
      const chop = ["capsicum", "broccoli", "veg", "spinach"].reduce((a, i) => a + sum(() => true, i), 0);
      if (chop) tasks.push({ key: "chop", text: `Wash & chop ~${Math.round(chop / 50) * 50} g veg for cooking (capsicum, beans, broccoli, greens) into boxes. Cut salad veg fresh.`, min: 15 });
      if (all.some(u => u.id === "sproutschaat")) tasks.push({ key: "sprout", text: `Soak whole moong today to sprout for ${days(all.filter(u => u.id === "sproutschaat"))} (sprouts in 1–2 days).`, min: 3 });
      return { day, covers, tasks, minutes: tasks.reduce((a, t) => a + t.min, 0) };
    });
    return { sessions: out, nightly };
  }

  const FAST_DISHES = (() => { const norm = new Set(T.filter(t => !t.fast).flatMap(t => t.parts.map(p => p[0]))); return new Set(T.filter(t => t.fast).flatMap(t => t.parts.map(p => p[0])).filter(id => DISHES[id] && !norm.has(id))); })();
  const api = { FAST_DISHES, PRICE, mealCost, groceryList, prepPlan, alternatives, searchMeals, customMeal, partStep, searchParts, eatable, fastFoodOk, mealRecipes, preferTemplates, templateDensity, balanceDay, stepOf, INGREDIENTS: I, ingredients, DISHES, TEMPLATES: T, recipeMacros, roundQty, describe, buildMeal, fitTemplate, candidates, schedule, generateMealPlan, dietOk };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Nutrition = api;
})(typeof window !== "undefined" ? window : globalThis);

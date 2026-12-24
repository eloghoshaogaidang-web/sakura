<?php

// Menu data from the Sakura Table content pack. Prices are tax-inclusive yen.
// Add a photo path after placing a licensed image in public/images.
return [
    'allergens' => [
        'wheat' => '小麦', 'soy' => '大豆', 'chicken' => '鶏肉',
        'salmon' => '鮭', 'egg' => '卵', 'shrimp' => 'えび',
        'fish' => '魚', 'milk' => '乳',
    ],
    'categories' => [
        'mains' => ['en' => 'Mains & sets', 'ja' => '定食・ご飯・麺'],
        'sides' => ['en' => 'Small dishes', 'ja' => '一品料理'],
        'drinks' => ['en' => 'Desserts & drinks', 'ja' => '甘味・お飲み物'],
    ],
    // Each row contains a name in both languages, a price, and allergen keys.
    'dishes' => [
        ['id' => 'daily-lunch', 'category' => 'mains', 'en' => 'Daily lunch set', 'ja' => '日替わり昼定食', 'price' => 1200, 'allergens' => [], 'ask_staff' => true, 'lunch_only' => true],
        ['id' => 'fried-chicken', 'category' => 'mains', 'en' => 'Fried chicken set', 'ja' => '鶏の唐揚げ定食', 'price' => 1350, 'allergens' => ['wheat', 'soy', 'chicken']],
        ['id' => 'salmon', 'category' => 'mains', 'en' => 'Grilled salmon set', 'ja' => '焼き鮭定食', 'price' => 1450, 'allergens' => ['salmon', 'soy']],
        ['id' => 'oyakodon', 'category' => 'mains', 'en' => 'Chicken and egg rice bowl', 'ja' => '親子丼', 'price' => 1100, 'allergens' => ['egg', 'wheat', 'soy', 'chicken']],
        ['id' => 'tempura-udon', 'category' => 'mains', 'en' => 'Tempura udon', 'ja' => '天ぷらうどん', 'price' => 1300, 'allergens' => ['shrimp', 'wheat', 'egg', 'soy', 'fish']],
        ['id' => 'vegetable-curry', 'category' => 'mains', 'en' => 'Vegetable curry', 'ja' => '野菜カレー', 'price' => 1050, 'allergens' => ['wheat', 'milk', 'soy']],
        ['id' => 'dashimaki', 'category' => 'sides', 'en' => 'Rolled omelette in dashi', 'ja' => 'だし巻き卵', 'price' => 650, 'allergens' => ['egg', 'fish', 'soy']],
        ['id' => 'edamame', 'category' => 'sides', 'en' => 'Salted edamame', 'ja' => '枝豆', 'price' => 400, 'allergens' => ['soy']],
        ['id' => 'tofu', 'category' => 'sides', 'en' => 'Chilled tofu', 'ja' => '冷奴', 'price' => 450, 'allergens' => ['soy', 'fish']],
        ['id' => 'matcha-ice-cream', 'category' => 'drinks', 'en' => 'Matcha ice cream', 'ja' => '抹茶アイス', 'price' => 500, 'allergens' => ['milk', 'egg']],
        ['id' => 'warabi-mochi', 'category' => 'drinks', 'en' => 'Warabi mochi with soybean flour', 'ja' => 'わらび餅', 'price' => 550, 'allergens' => ['soy']],
        ['id' => 'green-tea', 'category' => 'drinks', 'en' => 'Green tea', 'ja' => '緑茶', 'price' => 300, 'allergens' => []],
        ['id' => 'yuzu-soda', 'category' => 'drinks', 'en' => 'Yuzu soda', 'ja' => 'ゆずソーダ', 'price' => 500, 'allergens' => []],
    ],
];

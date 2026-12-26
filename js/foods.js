// Built-in offline food repository: [name, kcal per 100g, protein g per 100g, default serving g, serving label]
const FOOD_DATA = [
  // Protein
  ['Chicken breast, cooked', 165, 31, 150, '1 breast'],
  ['Chicken thigh, cooked', 209, 26, 120, '1 thigh'],
  ['Turkey breast, cooked', 135, 30, 100, '100g'],
  ['Beef mince 5% fat, cooked', 170, 26, 125, '125g'],
  ['Beef steak, sirloin, cooked', 206, 29, 200, '1 steak'],
  ['Pork chop, cooked', 231, 26, 150, '1 chop'],
  ['Bacon rasher, grilled', 287, 24, 25, '1 rasher'],
  ['Ham slice', 107, 18, 15, '1 slice'],
  ['Salmon fillet, cooked', 206, 22, 130, '1 fillet'],
  ['Tuna, canned in water', 116, 26, 112, '1 can drained'],
  ['Cod, cooked', 105, 23, 140, '1 fillet'],
  ['Prawns, cooked', 99, 24, 100, '100g'],
  ['Egg, large', 143, 13, 58, '1 egg'],
  ['Egg whites', 52, 11, 100, '100g'],
  ['Tofu, firm', 144, 17, 100, '100g'],
  ['Whey protein powder', 400, 80, 30, '1 scoop'],

  // Dairy
  ['Milk, semi-skimmed', 47, 3.5, 250, '1 glass'],
  ['Milk, whole', 64, 3.3, 250, '1 glass'],
  ['Milk, skimmed', 35, 3.4, 250, '1 glass'],
  ['Greek yogurt, 0% fat', 57, 10, 170, '1 pot'],
  ['Greek yogurt, full fat', 97, 9, 170, '1 pot'],
  ['Cottage cheese', 98, 11, 100, '100g'],
  ['Cheddar cheese', 403, 25, 30, '1 slice'],
  ['Mozzarella', 280, 22, 30, '30g'],
  ['Butter', 717, 0.9, 10, '1 tsp'],

  // Carbs
  ['White rice, cooked', 130, 2.7, 180, '1 cup'],
  ['Brown rice, cooked', 123, 2.7, 180, '1 cup'],
  ['Pasta, cooked', 158, 5.8, 180, '1 portion'],
  ['Oats, dry', 379, 13, 40, '1 portion'],
  ['Porridge made with water', 71, 2.5, 250, '1 bowl'],
  ['White bread', 265, 9, 40, '1 slice'],
  ['Wholemeal bread', 247, 13, 40, '1 slice'],
  ['Bagel, plain', 250, 10, 90, '1 bagel'],
  ['Tortilla wrap', 310, 8, 60, '1 wrap'],
  ['Potato, boiled', 87, 1.9, 200, '1 medium'],
  ['Sweet potato, baked', 90, 2, 180, '1 medium'],
  ['Chips / fries', 312, 3.4, 150, '1 portion'],
  ['Granola', 471, 10, 45, '1 bowl'],
  ['Cornflakes', 357, 7, 30, '1 bowl'],
  ['Quinoa, cooked', 120, 4.4, 185, '1 cup'],
  ['Couscous, cooked', 112, 3.8, 160, '1 cup'],
  ['Noodles, egg, cooked', 138, 4.5, 200, '1 portion'],
  ['Rice cake', 387, 8, 9, '1 cake'],

  // Fruit
  ['Banana', 89, 1.1, 120, '1 medium'],
  ['Apple', 52, 0.3, 180, '1 medium'],
  ['Orange', 47, 0.9, 150, '1 medium'],
  ['Blueberries', 57, 0.7, 80, '1 handful'],
  ['Strawberries', 32, 0.7, 150, '1 bowl'],
  ['Grapes', 69, 0.7, 80, '1 handful'],
  ['Pineapple', 50, 0.5, 100, '100g'],
  ['Mango', 60, 0.8, 150, '1 cup'],
  ['Avocado', 160, 2, 75, 'half'],
  ['Raisins', 299, 3.1, 30, '1 small box'],

  // Veg
  ['Broccoli', 34, 2.8, 80, '1 portion'],
  ['Spinach', 23, 2.9, 30, '1 handful'],
  ['Carrot', 41, 0.9, 80, '1 medium'],
  ['Peas', 81, 5.4, 80, '1 portion'],
  ['Sweetcorn', 86, 3.3, 80, '1 portion'],
  ['Mixed salad leaves', 17, 1.3, 50, '1 bowl'],
  ['Tomato', 18, 0.9, 85, '1 medium'],
  ['Cucumber', 15, 0.7, 50, '50g'],
  ['Mushrooms', 22, 3.1, 80, '1 portion'],
  ['Onion', 40, 1.1, 80, 'half'],
  ['Baked beans', 81, 4.7, 200, 'half can'],
  ['Chickpeas, canned', 139, 7, 120, 'half can'],
  ['Lentils, cooked', 116, 9, 150, '1 portion'],

  // Fats, nuts, snacks
  ['Peanut butter', 588, 25, 15, '1 tbsp'],
  ['Almonds', 579, 21, 30, '1 handful'],
  ['Mixed nuts', 607, 20, 30, '1 handful'],
  ['Olive oil', 884, 0, 10, '1 tbsp'],
  ['Hummus', 166, 8, 30, '2 tbsp'],
  ['Dark chocolate 70%', 598, 7.8, 20, '2 squares'],
  ['Milk chocolate', 535, 7.7, 45, '1 bar'],
  ['Crisps', 536, 7, 25, '1 bag'],
  ['Protein bar', 360, 33, 60, '1 bar'],
  ['Digestive biscuit', 471, 7, 15, '1 biscuit'],
  ['Ice cream, vanilla', 207, 3.5, 70, '1 scoop'],

  // Drinks
  ['Orange juice', 45, 0.7, 250, '1 glass'],
  ['Cola', 42, 0, 330, '1 can'],
  ['Beer, lager', 43, 0.5, 568, '1 pint'],
  ['Wine, red', 85, 0.1, 175, '1 glass'],
  ['Latte, semi-skimmed', 45, 3, 350, '1 medium'],
  ['Black coffee', 2, 0.3, 250, '1 cup'],

  // Meals
  ['Pizza, cheese', 266, 11, 110, '1 slice'],
  ['Burger, beef with bun', 254, 13, 200, '1 burger'],
  ['Chicken curry with rice', 150, 8, 450, '1 plate'],
  ['Spaghetti bolognese', 132, 7, 400, '1 plate'],
  ['Chicken Caesar salad', 127, 9, 300, '1 bowl'],
  ['Sushi roll', 145, 5, 200, '8 pieces'],
  ['Burrito, chicken', 180, 10, 350, '1 burrito'],
  ['Fish and chips', 230, 10, 450, '1 portion'],
  ['Sandwich, chicken salad', 210, 12, 200, '1 sandwich']
];

const FOODS = FOOD_DATA.map(function (r, i) {
  return { id: 'food-' + i, name: r[0], kcal100: r[1], protein100: r[2], serving: r[3], servingLabel: r[4], source: 'builtin' };
});

export type MenuItem = {
  name: string;
  native?: string;
  price: string;
  description?: string;
  tags?: string[];
  ownerReviewNote?: string;
};

export type MenuSection = {
  id: string;
  label: string;
  nativeLabel?: string;
  note?: string;
  items: MenuItem[];
};

export const menuSections: MenuSection[] = [
  {
    id: "appetizers",
    label: "Appetizers",
    nativeLabel: "پیش‌غذا",
    items: [
      {
        name: "Bolani",
        native: "بولانی",
        price: "$14.99",
        description:
          "Tandoori or fried stuffed flatbread with your choice of chopped leeks, potato, pumpkin and herbs. Served with yogurt and chutney.",
        tags: ["Vegetarian"],
      },
      {
        name: "Manto",
        native: "منتو",
        price: "$12.99",
        description:
          "Dumplings filled with ground beef, onions and seasonings, finished with yogurt and chana dahl sauce.",
      },
      {
        name: "Aushak",
        native: "آشک",
        price: "$12.99",
        description:
          "Dumplings filled with leeks, onions and seasonings, finished with yogurt and chana dahl sauce.",
        tags: ["Vegetarian"],
      },
      {
        name: "Yogurt / Maust",
        native: "ماست تازه",
        price: "$3.99",
        description: "Fresh house-made yogurt, presented in a clay teapot.",
        tags: ["Vegetarian"],
      },
      {
        name: "Uzbek Naan",
        native: "نان ازبیکی",
        price: "$2.50",
        tags: ["Vegetarian"],
      },
    ],
  },
  {
    id: "vegetables-soups-salads",
    label: "Vegetables, soups & salads",
    nativeLabel: "سبزیجات، شوربا و سالاد",
    items: [
      {
        name: "Bodinjon Borani",
        native: "بورانی بادنجان",
        price: "$10.99",
        description:
          "Roasted eggplant topped with garlic yogurt and dry mint, served with white rice.",
        tags: ["Vegetarian"],
      },
      {
        name: "Squash Kado Borani",
        native: "بورانی کدو",
        price: "$10.99",
        description:
          "Roasted squash topped with garlic yogurt and dry mint, served with white rice.",
        tags: ["Vegetarian"],
      },
      {
        name: "Aush",
        native: "آش وطنی",
        price: "$6.99",
        description:
          "Afghan-style noodle and vegetable soup topped with homemade yogurt and your choice of ground beef.",
        ownerReviewNote:
          "Confirm whether ground beef is optional and complete the unfinished wording in the supplied menu.",
      },
      {
        name: "Samosa",
        native: "سمبوسه",
        price: "$3.50",
        description:
          "Pastry filled with potato, chickpeas and herbs, served with yogurt and chutney.",
        tags: ["Vegetarian"],
      },
      {
        name: "Chicken Vegetable Soup",
        native: "سوپ ترکاری و مرغ",
        price: "$4.99",
        description:
          "Stewed chicken breast, carrots, coriander, vinegar, corn flour and chickpeas.",
      },
      {
        name: "Italian Salad",
        native: "سالاد",
        price: "$7.99",
        description:
          "Fresh lettuce and mesclun with tomatoes, pepperoncini, cucumber and Italian dressing.",
        tags: ["Vegetarian"],
      },
      {
        name: "Fruit Salad",
        native: "سالاد میوه",
        price: "$10.99",
        description: "Fresh fruit with special cream and honey.",
        tags: ["Vegetarian"],
      },
      {
        name: "Shoor Nakhud",
        native: "شورنخود",
        price: "$5.99",
        description:
          "Garbanzo beans topped with sliced potatoes and special green sauce.",
        tags: ["Vegetarian"],
      },
      {
        name: "Korma-E-Lobeya",
        native: "قورمه لوبیا",
        price: "$8.99",
        description:
          "Afghan-style red beans cooked with garlic, tomatoes and onions.",
        tags: ["Vegetarian"],
      },
    ],
  },
  {
    id: "kabobs",
    label: "Kabob specialties",
    nativeLabel: "کباب‌های مخصوص",
    note: "Kabobs are served with salad, plain rice and tea, according to the supplied menu.",
    items: [
      {
        name: "Tikka Kabob",
        native: "کباب تکه",
        price: "$17.99",
        description:
          "Charbroiled lamb shish kabob marinated with the house seasoning, served as six skewers with naan.",
        ownerReviewNote:
          "Confirm that one order is six skewers and includes naan; this serving statement is unusual.",
      },
      {
        name: "Combo Kabob Plate",
        native: "کامبو کباب",
        price: "$18.99",
        description:
          "Choose a combination of Chapli, Tikka, Chicken, Lamb Chops or Shami.",
        tags: ["Choose two"],
        ownerReviewNote:
          "Confirm that the customer chooses exactly two kabobs and whether every listed selection is included at this price.",
      },
      {
        name: "Chopan Kabob",
        native: "کباب چوپان",
        price: "$18.99",
        description: "Charbroiled bone-in lamb with the house seasoning.",
      },
      {
        name: "Chainaki",
        native: "چاینکی",
        price: "$18.99",
        description:
          "Traditional lamb stew with meat, fat, onion, tomato, vegetables and spices, cooked in a clay teapot.",
      },
      {
        name: "Lamb Chops",
        native: "کباب شیشلیک",
        price: "$20.99",
        description: "Charbroiled lamb chops with the house seasoning.",
      },
      {
        name: "Shami Kabob",
        native: "کباب شامی / کوبیده",
        price: "$16.99",
        description: "Charbroiled seasoned ground beef.",
      },
      {
        name: "Liver Kabob",
        native: "کباب جگر",
        price: "$19.99",
        description: "Charbroiled lamb liver with the house seasoning.",
      },
      {
        name: "Fish Kabob",
        native: "کباب ماهی",
        price: "$18.99",
        description: "Charbroiled fresh fish with the house seasoning.",
      },
      {
        name: "Chicken Kabob",
        native: "کباب مرغ",
        price: "$14.99",
        description: "Charbroiled marinated chicken breast.",
      },
      {
        name: "Whole Chicken Kabob",
        native: "کباب مرغ کامل / سیجی",
        price: "$25.99",
        description: "Charbroiled whole marinated chicken served with fries.",
      },
      {
        name: "Fried Fish",
        native: "ماهی بریان",
        price: "$18.99",
        description:
          "Afghan- and Pakistani-style fried fish with seasoning and herbs.",
      },
      {
        name: "Chapli Kabob",
        native: "چپلی کباب",
        price: "$16.99",
        description: "Charbroiled seasoned ground beef patties.",
      },
      {
        name: "Quail Kabob",
        native: "کباب بودنه",
        price: "$6.99",
        description:
          "Two grilled patties with mint, cilantro, tomato, onion and house spices, as described on the supplied menu.",
        ownerReviewNote:
          "The name says quail, but the supplied description says ground beef patties. Confirm the correct dish and description.",
      },
      {
        name: "Vegetable Kabob",
        native: "کباب سبزیجات",
        price: "$14.99",
        description:
          "Charbroiled zucchini, yellow squash, mushrooms, onion, tomato and bell pepper.",
        tags: ["Vegetarian"],
      },
      {
        name: "Whole Lamb Kabob",
        native: "کباب گوسفند کامل",
        price: "Ask",
        description: "Arabic-style whole roasted lamb with the house seasoning.",
        tags: ["Advance order"],
        ownerReviewNote:
          "Add the current price, serving size and minimum advance notice.",
      },
      {
        name: "Kunduz Combo Plate",
        native: "مجموعه مخصوص کندز",
        price: "$100",
        description:
          "A large combination of kabobs with rice and salad, described as enough for 4–7 people on the supplied menu.",
        tags: ["For 4–7"],
      },
    ],
  },
  {
    id: "rice",
    label: "Rice specialties",
    nativeLabel: "پلوهای مخصوص",
    note: "Rice specialties are served with Afghan salad, bread and tea, according to the supplied menu.",
    items: [
      {
        name: "Qabili Pallau",
        native: "قابلی پلو با روغن کنجد",
        price: "$18.99",
        description:
          "Basmati rice with carrots, raisins, marinated lamb and sesame oil.",
      },
      {
        name: "Muling Pallau",
        native: "ملینگ پلو",
        price: "$22.99",
        description:
          "Basmati rice with carrots, raisins, sesame oil and a generous whole lamb or beef shank.",
      },
      {
        name: "Pacha Pallau",
        native: "پاچه پلو",
        price: "$18.99",
        description: "Basmati rice with cow foot, carrots and raisins.",
      },
      {
        name: "Uzbek Plov",
        native: "ازبیک پلو",
        price: "$16.99",
        description:
          "Basmati rice with carrots, raisins, chickpeas and marinated lamb.",
      },
      {
        name: "Chicken Biryani",
        native: "بریانی",
        price: "$16.99",
        description:
          "Layers of chicken, rice and aromatics steamed together.",
      },
      {
        name: "Lamb Dashi",
        native: "دوپیازه / داشی",
        price: "$18.99",
        description: "Steamed bone-in lamb with garlic and onion.",
      },
      {
        name: "Lamb / Mutton Shinwari Karahi",
        native: "کرایی شینواری گوشت گوسفند",
        price: "$16.99 / lb",
        description:
          "Bone-in lamb with tomatoes, green peppers, garlic, ginger and cilantro.",
        ownerReviewNote:
          "Confirm the minimum order weight and expected preparation time.",
      },
      {
        name: "Chicken Shinwari Karahi",
        native: "کرایی شینواری گوشت مرغ",
        price: "$14.99 / lb",
        description:
          "Bone-in chicken with tomatoes, green peppers, garlic, ginger and cilantro.",
        ownerReviewNote:
          "Confirm the minimum order weight and expected preparation time.",
      },
    ],
  },
  {
    id: "burgers-wraps",
    label: "Burgers & wraps",
    nativeLabel: "برگر و رپ",
    items: [
      {
        name: "Beef Burger",
        price: "$8.99",
        description:
          "Ground beef, lettuce, cheese, pickles, tomato, onion and white sauce on a toasted bun.",
      },
      {
        name: "Double Beef Burger",
        price: "$10.99",
        description:
          "Double ground beef, lettuce, cheese, pickles, tomato, onion and white sauce on a toasted bun.",
      },
      {
        name: "Cheese Burger",
        price: "$6.99",
        description:
          "Lettuce, cheese, pickles, tomato, onion and white sauce on a toasted bun, served with fries.",
        ownerReviewNote:
          "Confirm the patty or protein; it is missing from the supplied description.",
      },
      {
        name: "Turkish Wrap",
        price: "$11.99",
        description:
          "Your choice of chicken, Shami or lamb kabob with fries, tomato, lettuce, onion and chutney in tandoori bread.",
      },
      {
        name: "Afghan Burger",
        native: "برگر افغانی",
        price: "$8.99",
        description:
          "Fries, sausage, tomato, egg, onion and chutney wrapped in fresh tandoori bread.",
      },
      {
        name: "Buffalo Chicken Wings",
        price: "$7.99",
        description: "Six house hot or crispy wings.",
      },
      { name: "Fries", price: "$3.99", tags: ["Vegetarian"] },
    ],
  },
  {
    id: "dessert",
    label: "Dessert",
    nativeLabel: "شیرینی",
    items: [
      {
        name: "Firni",
        native: "فرنی",
        price: "$3.99",
        description: "Milk pudding topped with ground pistachios.",
      },
      {
        name: "Sheer Yakh",
        native: "شیریخ وطنی",
        price: "$14.99",
        description: "Afghan-style ice cream.",
      },
      {
        name: "Sheer Yakh Jhala",
        native: "شیریخ وطنی",
        price: "$14.99",
        description: "Afghan ice cream with rice noodles over shaved ice in syrup.",
      },
      {
        name: "Baklava",
        native: "بغلاوه ترکی",
        price: "$2.50",
        description: "Turkish sweet pastry with nuts.",
      },
      {
        name: "Culcha",
        native: "کلجه وطنی",
        price: "$1.99",
        description:
          "House cookie with wheat flour, sugar, butter and cardamom, topped with walnut.",
      },
    ],
  },
  {
    id: "drinks",
    label: "Drinks",
    nativeLabel: "نوشیدنی",
    items: [
      {
        name: "Tea",
        native: "چای سبز / سیاه",
        price: "Ask",
        description: "Black tea, green tea or saffron tea.",
        ownerReviewNote: "Add the current price and confirm whether all three teas use one price.",
      },
      {
        name: "Indian Chai",
        native: "شیر چای",
        price: "Ask",
        description: "Milk and black tea with malayee topping.",
        ownerReviewNote: "Add the current price.",
      },
      { name: "Yogurt Drink", price: "$3.99" },
      { name: "Carrot Fresh Juice", price: "$5.99" },
      { name: "Pomegranate Fresh Juice", price: "$9.99" },
      {
        name: "Mango Fresh Juice",
        price: "$10.99",
        description: "Mango smoothie with milk, date, walnut, almond and cream.",
      },
      {
        name: "Banana Fresh Juice",
        price: "$10.99",
        description: "Banana smoothie with milk, date, walnut, almond and cream.",
      },
    ],
  },
];

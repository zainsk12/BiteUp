/**
 * BiteUp Seed Script
 * Run: node seed.js
 * Seeds all 16 restaurants, their menus, and creates sample owner accounts
 */

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const Restaurant = require("./models/Restaurant");
const MenuItem = require("./models/MenuItem");
const Owner = require("./models/Owner");

// City center coordinates (lat, lng)
const CITIES = {
  Nashik:    { lat: 19.9975, lng: 73.7898 },
  Pune:      { lat: 18.5204, lng: 73.8567 },
  Mumbai:    { lat: 19.0760, lng: 72.8777 },
  Bangalore: { lat: 12.9716, lng: 77.5946 },
};

// Slight offset helper so restaurants aren't on the exact same point
const offset = (base, dx, dy) => ({ lat: base.lat + dy, lng: base.lng + dx });

const RESTAURANTS_DATA = [
  {
    name: "Mughal Darbar", city: "Nashik", address: "Gangapur Rd, Nashik",
    cuisine: "Mughlai · Biryani · Kebabs", rating: 4.6, deliveryTime: "25-35", minOrder: 199,
    imageKey: "mughal-darbar", tags: ["Bestseller"], discount: "50% OFF up to ₹100",
    coord: offset(CITIES.Nashik, 0.01, 0.005),
  },
  {
    name: "SM Imperial", city: "Nashik", address: "College Rd, Nashik",
    cuisine: "North Indian · Mughlai", rating: 4.4, deliveryTime: "20-30", minOrder: 149,
    imageKey: "sm-imperial", tags: ["Trending"], discount: "Free Delivery",
    coord: offset(CITIES.Nashik, -0.02, 0.01),
  },
  {
    name: "George Restaurant", city: "Pune", address: "Camp, Pune",
    cuisine: "North Indian · Mughlai", rating: 4.5, deliveryTime: "25-35", minOrder: 199,
    imageKey: "george-restaurant", tags: ["Popular"], discount: "20% OFF",
    coord: offset(CITIES.Pune, 0.01, -0.005),
  },
  {
    name: "Kimling", city: "Pune", address: "FC Rd, Pune",
    cuisine: "Chinese · Asian", rating: 4.3, deliveryTime: "20-30", minOrder: 149,
    imageKey: "kimling", tags: ["Trending"], discount: "Buy 1 Get 1",
    coord: offset(CITIES.Pune, -0.015, 0.012),
  },
  {
    name: "Shalimar", city: "Mumbai", address: "Mohammad Ali Rd, Mumbai",
    cuisine: "Mughlai · Biryani", rating: 4.6, deliveryTime: "30-40", minOrder: 199,
    imageKey: "shalimar", tags: ["Top Rated"], discount: "₹75 OFF above ₹299",
    coord: offset(CITIES.Mumbai, 0.005, 0.008),
  },
  {
    name: "Bombay Canteen", city: "Mumbai", address: "Lower Parel, Mumbai",
    cuisine: "Modern Indian", rating: 4.7, deliveryTime: "30-40", minOrder: 249,
    imageKey: "bombay-canteen", tags: ["Chef Special"], discount: "30% OFF",
    coord: offset(CITIES.Mumbai, -0.01, -0.007),
  },
  {
    name: "Dhamroo", city: "Bangalore", address: "Koramangala, Bangalore",
    cuisine: "South Indian", rating: 4.5, deliveryTime: "20-30", minOrder: 129,
    imageKey: "dhamroo", tags: ["Bestseller"], discount: "Free Delivery",
    coord: offset(CITIES.Bangalore, 0.02, 0.01),
  },
  {
    name: "WhiteField", city: "Bangalore", address: "Whitefield, Bangalore",
    cuisine: "Multi Cuisine", rating: 4.4, deliveryTime: "25-35", minOrder: 179,
    imageKey: "white-field", tags: ["New"], discount: "20% OFF",
    coord: offset(CITIES.Bangalore, -0.015, 0.02),
  },
  {
    name: "Spice Route", city: "Nashik", address: "Mahatma Nagar, Nashik",
    cuisine: "North Indian", rating: 4.3, deliveryTime: "20-30", minOrder: 149,
    imageKey: "spice-route", tags: ["Popular"], discount: "20% OFF",
    coord: offset(CITIES.Nashik, 0.025, -0.01),
  },
  {
    name: "Cake & Cream", city: "Nashik", address: "Sharanpur Rd, Nashik",
    cuisine: "Desserts · Bakery", rating: 4.5, deliveryTime: "15-20", minOrder: 99,
    imageKey: "cake-and-cream", tags: ["Sweet Tooth"], discount: "Buy 1 Get 1",
    coord: offset(CITIES.Nashik, -0.03, -0.015),
  },
  {
    name: "Persian Darbar", city: "Pune", address: "Shivajinagar, Pune",
    cuisine: "Kebabs · Mughlai", rating: 4.4, deliveryTime: "25-35", minOrder: 199,
    imageKey: "persian-darbar", tags: ["Bestseller"], discount: "30% OFF",
    coord: offset(CITIES.Pune, 0.025, 0.01),
  },
  {
    name: "Theobroma", city: "Pune", address: "Baner, Pune",
    cuisine: "Desserts · Bakery", rating: 4.6, deliveryTime: "15-20", minOrder: 149,
    imageKey: "theobroma", tags: ["Trending"], discount: "Free Delivery",
    coord: offset(CITIES.Pune, -0.02, -0.018),
  },
  {
    name: "Bademiya", city: "Mumbai", address: "Colaba, Mumbai",
    cuisine: "Kebabs · Mughlai", rating: 4.6, deliveryTime: "25-35", minOrder: 199,
    imageKey: "bademiya", tags: ["Top Rated"], discount: "₹75 OFF above ₹299",
    coord: offset(CITIES.Mumbai, 0.02, -0.015),
  },
  {
    name: "Naturals Ice Cream", city: "Mumbai", address: "Juhu, Mumbai",
    cuisine: "Desserts · Ice Cream", rating: 4.7, deliveryTime: "15-20", minOrder: 129,
    imageKey: "naturals-ice-cream", tags: ["Sweet Tooth"], discount: "20% OFF",
    coord: offset(CITIES.Mumbai, -0.025, 0.012),
  },
  {
    name: "Mainland China", city: "Bangalore", address: "Indiranagar, Bangalore",
    cuisine: "Chinese", rating: 4.5, deliveryTime: "20-30", minOrder: 179,
    imageKey: "mainland-china", tags: ["Trending"], discount: "Buy 1 Get 1",
    coord: offset(CITIES.Bangalore, 0.03, -0.01),
  },
  {
    name: "Third Wave Coffee", city: "Bangalore", address: "HSR Layout, Bangalore",
    cuisine: "Drinks · Cafe", rating: 4.4, deliveryTime: "15-20", minOrder: 99,
    imageKey: "third-wave-coffee", tags: ["New"], discount: "Free Delivery",
    coord: offset(CITIES.Bangalore, -0.025, -0.015),
  },
];

// Menu items per restaurant (indexed by imageKey for convenience)
const MENUS = {
  "mughal-darbar": [
    { category: "Starters", name: "Chicken Tikka", desc: "Char grilled chicken tikka", price: 259, imageKey: "chicken-tikka", isVeg: false, isBestseller: true },
    { category: "Starters", name: "Seekh Kebab", desc: "Minced lamb kebabs", price: 249, imageKey: "seekh-kebab", isVeg: false },
    { category: "Starters", name: "Paneer Tikka", desc: "Grilled paneer cubes", price: 219, imageKey: "paneer-tikka", isVeg: true },
    { category: "Curries", name: "Butter Chicken", desc: "Creamy butter chicken", price: 299, imageKey: "butter-chicken", isVeg: false },
    { category: "Curries", name: "Chicken Korma", desc: "Mild Mughlai chicken curry", price: 279, imageKey: "chicken-korma", isVeg: false },
    { category: "Curries", name: "Mutton Rogan Josh", desc: "Slow cooked mutton curry", price: 349, imageKey: "rogan-josh", isVeg: false },
    { category: "Curries", name: "Paneer Butter Masala", desc: "Paneer in creamy gravy", price: 229, imageKey: "paneer-butter-masala", isVeg: true },
    { category: "Curries", name: "Dal Makhani", desc: "Slow cooked black lentils", price: 199, imageKey: "dal-makhani", isVeg: true },
    { category: "Breads", name: "Tandoori Roti", desc: "Whole wheat tandoor roti", price: 35, imageKey: "tandoori-roti", isVeg: true },
    { category: "Breads", name: "Butter Naan", desc: "Soft butter naan", price: 55, imageKey: "butter-naan", isVeg: true },
    { category: "Rice", name: "Chicken Biryani", desc: "Fragrant chicken biryani", price: 299, imageKey: "chicken-biryani", isVeg: false, isBestseller: true },
    { category: "Rice", name: "Mutton Biryani", desc: "Slow-cooked mutton dum biryani", price: 349, imageKey: "mutton-biryani", isVeg: false },
  ],
  "sm-imperial": [
    { category: "Starters", name: "Chicken Tikka", desc: "Tandoor grilled chicken", price: 239, imageKey: "chicken-tikka", isVeg: false, isBestseller: true },
    { category: "Starters", name: "Malai Chicken Kebab", desc: "Creamy marinated kebabs", price: 249, imageKey: "malai-chicken-kebab", isVeg: false },
    { category: "Starters", name: "Veg Seekh Kebab", desc: "Spiced mixed vegetable kebabs", price: 189, imageKey: "veg-seekh-kebab", isVeg: true },
    { category: "Curries", name: "Butter Chicken", desc: "Classic butter chicken", price: 279, imageKey: "butter-chicken", isVeg: false },
    { category: "Curries", name: "Paneer Lababdar", desc: "Rich paneer gravy", price: 219, imageKey: "paneer-lababdar", isVeg: true },
    { category: "Curries", name: "Mutton Curry", desc: "Home-style mutton curry", price: 309, imageKey: "mutton-curry", isVeg: false },
    { category: "Rice & Breads", name: "Veg Biryani", desc: "Aromatic vegetable biryani", price: 229, imageKey: "veg-biryani", isVeg: true },
    { category: "Rice & Breads", name: "Garlic Naan", desc: "Crispy garlic naan", price: 65, imageKey: "garlic-naan", isVeg: true },
    { category: "Rice & Breads", name: "Rumali Roti", desc: "Thin handkerchief bread", price: 45, imageKey: "rumali-roti", isVeg: true },
  ],
  "george-restaurant": [
    { category: "Starters", name: "Chicken Tikka", desc: "Char grilled chicken tikka", price: 269, imageKey: "chicken-tikka", isVeg: false, isBestseller: true },
    { category: "Starters", name: "Ch Tandoori", desc: "Half tandoori chicken", price: 299, imageKey: "ch-tandoori", isVeg: false },
    { category: "Starters", name: "Paneer Tikka", desc: "Grilled paneer cubes", price: 219, imageKey: "paneer-tikka", isVeg: true },
    { category: "Curries", name: "Butter Chicken", desc: "Rich tomato butter chicken", price: 299, imageKey: "butter-chicken", isVeg: false },
    { category: "Curries", name: "Chicken Biryani", desc: "Dum style biryani", price: 289, imageKey: "chicken-biryani", isVeg: false },
    { category: "Curries", name: "Dal Makhani", desc: "Slow cooked black lentils", price: 199, imageKey: "dal-makhani", isVeg: true },
    { category: "Breads", name: "Butter Naan", desc: "Soft butter naan", price: 55, imageKey: "butter-naan", isVeg: true },
    { category: "Breads", name: "Tandoori Roti", desc: "Whole wheat roti", price: 35, imageKey: "tandoori-roti", isVeg: true },
  ],
  "kimling": [
    { category: "Starters", name: "Veg Spring Rolls", desc: "Crispy vegetable rolls", price: 179, imageKey: "veg-spring-rolls", isVeg: true },
    { category: "Starters", name: "Chicken Lollipop", desc: "Crispy chicken lollipop", price: 229, imageKey: "chicken-lollipop", isVeg: false },
    { category: "Starters", name: "Chilli Paneer", desc: "Spicy paneer cubes", price: 199, imageKey: "chilli-paneer", isVeg: true },
    { category: "Starters", name: "Butter Garlic Prawns", desc: "Succulent prawns", price: 299, imageKey: "butter-garlic-prawns", isVeg: false },
    { category: "Noodles & Rice", name: "Veg Hakka Noodles", desc: "Classic veg noodles", price: 189, imageKey: "veg-hakka-noodles", isVeg: true },
    { category: "Noodles & Rice", name: "Chicken Hakka Noodles", desc: "Chicken tossed noodles", price: 219, imageKey: "ch-hakka-noodles", isVeg: false },
    { category: "Noodles & Rice", name: "Schezwan Noodles", desc: "Spicy schezwan noodles", price: 209, imageKey: "schezwan-noodles", isVeg: true },
    { category: "Noodles & Rice", name: "Egg Fried Rice", desc: "Classic egg fried rice", price: 199, imageKey: "egg-fried-rice", isVeg: false },
    { category: "Noodles & Rice", name: "Schezwan Fried Rice", desc: "Spicy schezwan rice", price: 209, imageKey: "schezwan-fried-rice", isVeg: true },
    { category: "Gravies", name: "Chicken Manchurian", desc: "Chicken balls in gravy", price: 229, imageKey: "chicken-manchurian", isVeg: false },
    { category: "Gravies", name: "Chilli Chicken", desc: "Spicy chilli chicken", price: 249, imageKey: "chilli-chicken", isVeg: false, isBestseller: true },
    { category: "Gravies", name: "Veg Manchurian", desc: "Veg balls in spicy sauce", price: 199, imageKey: "veg-manchurian", isVeg: true },
  ],
  "shalimar": [
    { category: "Starters", name: "Seekh Kebab", desc: "Minced lamb seekh kebabs", price: 269, imageKey: "seekh-kebab", isVeg: false, isBestseller: true },
    { category: "Starters", name: "Chicken Tikka", desc: "Marinated grilled chicken", price: 259, imageKey: "chicken-tikka", isVeg: false },
    { category: "Starters", name: "Malai Chicken Kebab", desc: "Creamy chicken kebabs", price: 279, imageKey: "malai-chicken-kebab", isVeg: false },
    { category: "Biryani", name: "Mutton Biryani", desc: "Lucknowi dum biryani", price: 379, imageKey: "mutton-biryani", isVeg: false, isBestseller: true },
    { category: "Biryani", name: "Chicken Biryani", desc: "Fragrant dum biryani", price: 299, imageKey: "chicken-biryani", isVeg: false },
    { category: "Biryani", name: "Egg Biryani", desc: "Spiced egg biryani", price: 249, imageKey: "egg-biryani", isVeg: false },
    { category: "Curries", name: "Mutton Rogan Josh", desc: "Kashmiri mutton curry", price: 369, imageKey: "rogan-josh", isVeg: false },
    { category: "Curries", name: "Butter Chicken", desc: "Classic Mumbai style", price: 289, imageKey: "butter-chicken", isVeg: false },
    { category: "Breads", name: "Butter Naan", desc: "Soft leavened naan", price: 55, imageKey: "butter-naan", isVeg: true },
    { category: "Breads", name: "Rumali Roti", desc: "Thin handkerchief bread", price: 45, imageKey: "rumali-roti", isVeg: true },
  ],
  "bombay-canteen": [
    { category: "Small Plates", name: "Chicken Tikka", desc: "Smoked artisan chicken tikka", price: 349, imageKey: "chicken-tikka", isVeg: false, isBestseller: true },
    { category: "Small Plates", name: "Paneer Tikka", desc: "Charcoal grilled paneer", price: 299, imageKey: "paneer-tikka", isVeg: true },
    { category: "Mains", name: "Butter Chicken", desc: "Modern butter chicken", price: 399, imageKey: "butter-chicken", isVeg: false },
    { category: "Mains", name: "Paneer Butter Masala", desc: "House special paneer", price: 349, imageKey: "paneer-butter-masala", isVeg: true },
    { category: "Mains", name: "Dal Makhani", desc: "72 hour cooked dal", price: 299, imageKey: "dal-makhani", isVeg: true, isBestseller: true },
    { category: "Rice & Bread", name: "Chicken Pulao", desc: "Aromatic chicken pulao", price: 329, imageKey: "ch-pulao", isVeg: false },
    { category: "Rice & Bread", name: "Garlic Naan", desc: "House baked garlic naan", price: 79, imageKey: "garlic-naan", isVeg: true },
  ],
  "dhamroo": [
    { category: "Breakfast", name: "Masala Dosa", desc: "Crispy dosa with potato", price: 99, imageKey: "masala-dosa", isVeg: true, isBestseller: true },
    { category: "Breakfast", name: "Plain Dosa", desc: "Crispy plain dosa", price: 79, imageKey: "plain-dosa", isVeg: true },
    { category: "Breakfast", name: "Idli Sambar", desc: "Soft idlis with sambar", price: 89, imageKey: "idli-sambar", isVeg: true },
    { category: "Breakfast", name: "Medu Vada", desc: "Crispy urad dal vada", price: 79, imageKey: "medu-vada", isVeg: true },
    { category: "Rice Meals", name: "Sambar Rice", desc: "Comforting sambar rice", price: 129, imageKey: "sambar-rice", isVeg: true },
    { category: "Rice Meals", name: "Curd Rice", desc: "Cooling curd rice", price: 109, imageKey: "curd-rice", isVeg: true },
    { category: "Rice Meals", name: "Lemon Rice", desc: "Tangy lemon rice", price: 119, imageKey: "lemon-rice", isVeg: true, isBestseller: true },
  ],
  "white-field": [
    { category: "Starters", name: "Chicken Tikka", desc: "House special chicken tikka", price: 249, imageKey: "chicken-tikka", isVeg: false },
    { category: "Starters", name: "Chilli Paneer", desc: "Indo-Chinese chilli paneer", price: 189, imageKey: "chilli-paneer", isVeg: true },
    { category: "Chinese", name: "Veg Hakka Noodles", desc: "Classic veg noodles", price: 179, imageKey: "veg-hakka-noodles", isVeg: true },
    { category: "Chinese", name: "Chicken Fried Rice", desc: "Wok tossed chicken rice", price: 199, imageKey: "ch-fried-rice", isVeg: false },
    { category: "Indian", name: "Butter Chicken", desc: "Rich butter chicken", price: 279, imageKey: "butter-chicken", isVeg: false, isBestseller: true },
    { category: "Indian", name: "Dal Makhani", desc: "Slow cooked black dal", price: 199, imageKey: "dal-makhani", isVeg: true },
    { category: "Indian", name: "Chicken Biryani", desc: "Dum biryani", price: 259, imageKey: "chicken-biryani", isVeg: false },
  ],
  "spice-route": [
    { category: "Starters", name: "Chicken Tikka", desc: "Tandoor grilled tikka", price: 239, imageKey: "chicken-tikka", isVeg: false },
    { category: "Starters", name: "Seekh Kebab", desc: "Minced lamb kebabs", price: 229, imageKey: "seekh-kebab", isVeg: false, isBestseller: true },
    { category: "Starters", name: "Paneer Tikka", desc: "Grilled paneer", price: 199, imageKey: "paneer-tikka", isVeg: true },
    { category: "Curries", name: "Butter Chicken", desc: "Creamy butter chicken", price: 269, imageKey: "butter-chicken", isVeg: false },
    { category: "Curries", name: "Paneer Butter Masala", desc: "Rich paneer gravy", price: 229, imageKey: "paneer-butter-masala", isVeg: true },
    { category: "Rice", name: "Chicken Biryani", desc: "Fragrant biryani", price: 269, imageKey: "chicken-biryani", isVeg: false, isBestseller: true },
    { category: "Rice", name: "Veg Biryani", desc: "Aromatic veg biryani", price: 219, imageKey: "veg-biryani", isVeg: true },
    { category: "Breads", name: "Butter Naan", desc: "Soft naan", price: 55, imageKey: "butter-naan", isVeg: true },
  ],
  "cake-and-cream": [
    { category: "Cakes", name: "Chocolate Truffle Cake", desc: "Rich chocolate truffle", price: 399, imageKey: "chocolate-truffle-cake", isVeg: true, isBestseller: true },
    { category: "Cakes", name: "Red Velvet Cake", desc: "Classic red velvet", price: 379, imageKey: "red-velvet-cake", isVeg: true },
    { category: "Cakes", name: "Black Forest Cake", desc: "Cherry chocolate cake", price: 349, imageKey: "black-forest", isVeg: true },
    { category: "Cakes", name: "Blueberry Cheesecake", desc: "NY style cheesecake", price: 349, imageKey: "blueberry-cheesecake", isVeg: true },
    { category: "Pastries", name: "Chocolate Pastry", desc: "Layered chocolate pastry", price: 89, imageKey: "chocolate-pastry", isVeg: true },
    { category: "Pastries", name: "Strawberry Pastry", desc: "Fresh strawberry pastry", price: 89, imageKey: "strawberry-pastry", isVeg: true },
    { category: "Pastries", name: "Vanilla Pastry", desc: "Classic vanilla", price: 79, imageKey: "vanilla-pastry", isVeg: true },
    { category: "Brownies", name: "Fudge Brownie", desc: "Dense fudgy brownie", price: 99, imageKey: "fudge-brownie", isVeg: true, isBestseller: true },
    { category: "Brownies", name: "Walnut Brownie", desc: "Brownie with walnuts", price: 109, imageKey: "walnut-brownie", isVeg: true },
    { category: "Muffins", name: "Chocolate Muffin", desc: "Moist chocolate muffin", price: 79, imageKey: "chocolate-muffin", isVeg: true },
    { category: "Muffins", name: "Cupcake", desc: "Frosted vanilla cupcake", price: 69, imageKey: "cupcake", isVeg: true },
  ],
  "persian-darbar": [
    { category: "Kebabs", name: "Seekh Kebab", desc: "Charcoal grilled kebabs", price: 269, imageKey: "seekh-kebab", isVeg: false, isBestseller: true },
    { category: "Kebabs", name: "Chicken Tikka", desc: "Tender tikka morsels", price: 249, imageKey: "chicken-tikka", isVeg: false },
    { category: "Kebabs", name: "Chicken Seekh Kebab", desc: "Minced chicken kebab", price: 239, imageKey: "ch-seekh-kebab", isVeg: false },
    { category: "Rolls", name: "Chicken Kebab Roll", desc: "Kebab wrapped in rumali", price: 149, imageKey: "ch-kebab-roll", isVeg: false, isBestseller: true },
    { category: "Rolls", name: "Paneer Roll", desc: "Spiced paneer roll", price: 129, imageKey: "paneer-roll", isVeg: true },
    { category: "Curries", name: "Butter Chicken", desc: "House style butter chicken", price: 289, imageKey: "butter-chicken", isVeg: false },
    { category: "Curries", name: "Paneer Butter Masala", desc: "Creamy paneer curry", price: 239, imageKey: "paneer-butter-masala", isVeg: true },
    { category: "Biryani", name: "Mutton Biryani", desc: "Fragrant mutton dum biryani", price: 349, imageKey: "mutton-biryani", isVeg: false },
    { category: "Biryani", name: "Chicken Biryani", desc: "Classic dum biryani", price: 289, imageKey: "chicken-biryani", isVeg: false },
  ],
  "theobroma": [
    { category: "Cakes", name: "Chocolate Mousse Cake", desc: "Airy chocolate mousse", price: 449, imageKey: "chocolate-mousse-cake", isVeg: true, isBestseller: true },
    { category: "Cakes", name: "Caramel Brownie Cake", desc: "Salted caramel brownie", price: 419, imageKey: "caramel-brownie", isVeg: true },
    { category: "Cakes", name: "Dark Chocolate Brownie Cake", desc: "Intense dark chocolate", price: 399, imageKey: "dark-chocolate-brownie", isVeg: true },
    { category: "Cheesecakes", name: "Blueberry Cheesecake", desc: "Creamy NY cheesecake", price: 429, imageKey: "blueberry-cheesecake", isVeg: true, isBestseller: true },
    { category: "Cheesecakes", name: "Cheesecake Slice", desc: "Classic plain cheesecake", price: 329, imageKey: "cheesecake", isVeg: true },
    { category: "Brownies & Muffins", name: "Dark Chocolate Brownie", desc: "Fudgy single serve", price: 119, imageKey: "dark-chocolate-brownie", isVeg: true },
    { category: "Brownies & Muffins", name: "Chocolate Muffin", desc: "Giant chocolate chip", price: 99, imageKey: "chocolate-muffin", isVeg: true },
    { category: "Cafe Bites", name: "Croissant", desc: "Buttery flaky croissant", price: 129, imageKey: "croissant", isVeg: true },
    { category: "Cafe Bites", name: "Garlic Bread", desc: "Herb garlic bread", price: 99, imageKey: "garlic-bread", isVeg: true },
  ],
  "bademiya": [
    { category: "Kebabs", name: "Seekh Kebab", desc: "Famous Colaba seekh kebab", price: 249, imageKey: "seekh-kebab", isVeg: false, isBestseller: true },
    { category: "Kebabs", name: "Chicken Tikka", desc: "Classic tikka skewers", price: 239, imageKey: "chicken-tikka", isVeg: false },
    { category: "Kebabs", name: "Malai Chicken Kebab", desc: "Creamy tender kebabs", price: 269, imageKey: "malai-chicken-kebab", isVeg: false },
    { category: "Rolls", name: "Double Egg Roll", desc: "Street style egg roll", price: 99, imageKey: "double-egg-roll", isVeg: false, isBestseller: true },
    { category: "Rolls", name: "Egg Roll", desc: "Classic egg roll", price: 79, imageKey: "egg-roll", isVeg: false },
    { category: "Rolls", name: "Mutton Seekh Roll", desc: "Seekh kebab in roomali", price: 149, imageKey: "muton-seekh-roll", isVeg: false },
    { category: "Curries", name: "Mutton Curry", desc: "Street style mutton", price: 299, imageKey: "mutton-curry", isVeg: false },
    { category: "Biryani", name: "Mutton Biryani", desc: "Fragrant mutton biryani", price: 329, imageKey: "mutton-biryani", isVeg: false },
    { category: "Biryani", name: "Chicken Biryani", desc: "Classic dum biryani", price: 279, imageKey: "chicken-biryani", isVeg: false },
  ],
  "naturals-ice-cream": [
    { category: "Ice Cream", name: "Sitaphal Ice Cream", desc: "Custard apple flavour", price: 149, imageKey: "sitaphal-ice", isVeg: true, isBestseller: true },
    { category: "Ice Cream", name: "Mango Ice Cream", desc: "Alphonso mango flavour", price: 139, imageKey: "mango-ice", isVeg: true },
    { category: "Ice Cream", name: "Anjeer Ice Cream", desc: "Fig flavoured ice cream", price: 149, imageKey: "anjeer-ice", isVeg: true },
    { category: "Ice Cream", name: "Tender Coconut Ice Cream", desc: "Fresh coconut flavour", price: 159, imageKey: "tender-coconut-ice", isVeg: true },
    { category: "Ice Cream", name: "Chocolate Ice Cream", desc: "Rich chocolate", price: 129, imageKey: "chocolate-ice", isVeg: true },
    { category: "Ice Cream", name: "Strawberry Ice Cream", desc: "Fresh strawberry", price: 129, imageKey: "strawberry-ice", isVeg: true },
    { category: "Ice Cream", name: "Vanilla Ice Cream", desc: "Classic Madagascar vanilla", price: 119, imageKey: "vanilla-ice", isVeg: true },
    { category: "Ice Cream", name: "Pista Ice Cream", desc: "Premium pistachio", price: 159, imageKey: "pista-ice", isVeg: true, isBestseller: true },
    { category: "Ice Cream", name: "Blackcurrant Ice Cream", desc: "Tangy blackcurrant", price: 139, imageKey: "blackcurrant-ice", isVeg: true },
    { category: "Sundaes", name: "Chocolate Sundae", desc: "Chocolate with hot fudge", price: 199, imageKey: "chocolate-sundae", isVeg: true },
    { category: "Sundaes", name: "Strawberry Sundae", desc: "Strawberry with sauce", price: 189, imageKey: "strawbeery-sundae", isVeg: true },
    { category: "Sundaes", name: "Caramel Sundae", desc: "Caramel drizzle sundae", price: 199, imageKey: "caramel-sundae", isVeg: true },
  ],
  "mainland-china": [
    { category: "Starters", name: "Chicken Lollipop", desc: "Crispy chicken lollipop", price: 249, imageKey: "chicken-lollipop", isVeg: false, isBestseller: true },
    { category: "Starters", name: "Veg Spring Rolls", desc: "Golden spring rolls", price: 189, imageKey: "veg-spring-rolls", isVeg: true },
    { category: "Starters", name: "Chilli Paneer", desc: "Crispy paneer tossed", price: 209, imageKey: "chilli-paneer", isVeg: true },
    { category: "Starters", name: "Butter Garlic Prawns", desc: "Sautéed in butter garlic", price: 329, imageKey: "butter-garlic-prawns", isVeg: false },
    { category: "Noodles", name: "Veg Hakka Noodles", desc: "Stir fried noodles", price: 199, imageKey: "veg-hakka-noodles", isVeg: true },
    { category: "Noodles", name: "Chicken Hakka Noodles", desc: "Wok tossed chicken noodles", price: 229, imageKey: "ch-hakka-noodles", isVeg: false },
    { category: "Noodles", name: "Schezwan Noodles", desc: "Fiery schezwan noodles", price: 219, imageKey: "schezwan-noodles", isVeg: true },
    { category: "Rice", name: "Egg Fried Rice", desc: "Classic egg fried rice", price: 209, imageKey: "egg-fried-rice", isVeg: false },
    { category: "Rice", name: "Schezwan Fried Rice", desc: "Spicy schezwan rice", price: 219, imageKey: "schezwan-fried-rice", isVeg: true },
    { category: "Gravies", name: "Chilli Chicken", desc: "Iconic chilli chicken", price: 259, imageKey: "chilli-chicken", isVeg: false, isBestseller: true },
    { category: "Gravies", name: "Chicken Manchurian", desc: "Manchurian sauce chicken", price: 249, imageKey: "chicken-manchurian", isVeg: false },
  ],
  "third-wave-coffee": [
    { category: "Coffee", name: "Americano", desc: "Smooth black coffee", price: 149, imageKey: "americano", isVeg: true },
    { category: "Coffee", name: "Cappuccino", desc: "Espresso with foam", price: 169, imageKey: "cappuccino", isVeg: true },
    { category: "Coffee", name: "Latte", desc: "Smooth espresso latte", price: 179, imageKey: "latte", isVeg: true, isBestseller: true },
    { category: "Coffee", name: "Cold Brew", desc: "12hr cold brewed coffee", price: 199, imageKey: "cold-brew", isVeg: true },
    { category: "Coffee", name: "Iced Latte", desc: "Refreshing iced latte", price: 189, imageKey: "iced-latte", isVeg: true },
    { category: "Coffee", name: "Mocha Frappe", desc: "Chocolate mocha frappe", price: 219, imageKey: "mocha-frappe", isVeg: true },
    { category: "Tea", name: "Filter Coffee", desc: "South Indian filter coffee", price: 99, imageKey: "filter-coffee", isVeg: true, isBestseller: true },
    { category: "Tea", name: "Tea", desc: "Classic masala chai", price: 79, imageKey: "tea", isVeg: true },
    { category: "Bites", name: "Croissant", desc: "Flaky butter croissant", price: 149, imageKey: "croissant", isVeg: true },
    { category: "Bites", name: "Veg Sandwich", desc: "Grilled veg sandwich", price: 129, imageKey: "veg-sandwich", isVeg: true },
    { category: "Bites", name: "Garlic Bread", desc: "Toasted garlic bread", price: 99, imageKey: "garlic-bread", isVeg: true },
    { category: "Milkshakes", name: "Chocolate Milkshake", desc: "Thick chocolate shake", price: 199, imageKey: "chocolate-milkshake", isVeg: true },
    { category: "Milkshakes", name: "Strawberry Milkshake", desc: "Fresh strawberry shake", price: 189, imageKey: "strawberry-milkshake", isVeg: true },
    { category: "Milkshakes", name: "Vanilla Milkshake", desc: "Classic vanilla shake", price: 179, imageKey: "vanilla-milkshake", isVeg: true },
  ],
};

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected to MongoDB");

  // Clear old data
  await Promise.all([
    Restaurant.deleteMany({}),
    MenuItem.deleteMany({}),
    Owner.deleteMany({}),
  ]);
  console.log("🗑️  Cleared old data");

  const hashed = await bcrypt.hash("Owner@1234", 12);

  for (const r of RESTAURANTS_DATA) {
    // Create restaurant
    const restaurant = await Restaurant.create({
      name: r.name,
      city: r.city,
      address: r.address,
      cuisine: r.cuisine,
      rating: r.rating,
      deliveryTime: r.deliveryTime,
      minOrder: r.minOrder,
      imageKey: r.imageKey,
      tags: r.tags,
      discount: r.discount,
      isOpen: true,
      location: {
        type: "Point",
        coordinates: [r.coord.lng, r.coord.lat],
      },
    });

    // Create owner
    const ownerEmail = r.imageKey + "@biteup.demo";
    const owner = await Owner.create({
      name: r.name + " Owner",
      email: ownerEmail,
      password: hashed,
      phone: "9000000000",
      restaurant: restaurant._id,
    });

    restaurant.owner = owner._id;
    await restaurant.save();

    // Insert menu items
    const menuItems = MENUS[r.imageKey] || [];
    const itemDocs = menuItems.map((item) => ({
      restaurant: restaurant._id,
      category: item.category,
      name: item.name,
      description: item.desc,
      price: item.price,
      imageKey: item.imageKey,
      isVeg: item.isVeg || false,
      isBestseller: item.isBestseller || false,
      isAvailable: true,
    }));

    if (itemDocs.length) await MenuItem.insertMany(itemDocs);

    console.log(`✅ Seeded: ${r.name} (${r.city}) | ${itemDocs.length} items | owner: ${ownerEmail}`);
  }

  console.log("\n🎉 Seed complete!");
  console.log("📋 All owner passwords: Owner@1234");
  console.log("📋 Owner email format: <imageKey>@biteup.demo  e.g. mughal-darbar@biteup.demo");
  mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  mongoose.disconnect();
});

const mongoose = require('mongoose');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI;

const ProductSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  image: String
});
const Product = mongoose.model('Product', ProductSchema);

const products = [
  { name: 'Aurora Headphones', price: 79.99, description: 'Wireless noise-cancelling headphones', image: '/images/headphones.jpg' },
  { name: 'Nimbus Chair', price: 129.50, description: 'Ergonomic gaming chair', image: '/images/chair.jpg' },
  { name: 'Flux Water Bottle', price: 19.99, description: 'Insulated stainless steel bottle', image: '/images/bottle.jpg' },
  { name: 'Luma Desk Lamp', price: 39.95, description: 'Touch-dim LED desk lamp', image: '/images/lamp.jpg' },
  { name: 'Pulse Smartwatch', price: 149.00, description: 'Fitness tracker & notifications', image: '/images/watch.jpg' },
  { name: 'Orbit Backpack', price: 59.90, description: 'Water-resistant laptop backpack', image: '/images/backpack.jpg' }
];

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('Seeding products');
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log('Seeded',products.length,'products');
    process.exit(0);
  }).catch(err => {
    console.error(err);
    process.exit(1);
  });
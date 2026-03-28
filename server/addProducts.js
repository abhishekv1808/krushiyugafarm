require('dotenv').config();
const mongoose = require('mongoose');
const cloudinary = require('./config/cloudinary');
const Product = require('./models/Product');

const productsToAdd = [
  {
    name: '6 Piece Egg Box',
    description: 'Premium organic country eggs in a 6-piece branded box.',
    price: 90,
    weight: '6 pieces',
    category: 'Eggs',
    stock: 100,
    inStock: true,
    imagePath: 'C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\25232327-44fd-4510-babd-95f98b1c0d0f\\egg_box_6_piece_1774244296708.png'
  },
  {
    name: '12 Piece Egg Box',
    description: 'Fresh farm country eggs in a 12-piece branded carton.',
    price: 180,
    weight: '12 pieces',
    category: 'Eggs',
    stock: 100,
    inStock: true,
    imagePath: 'C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\25232327-44fd-4510-babd-95f98b1c0d0f\\egg_box_12_piece_1774244313519.png'
  },
  {
    name: '25 Piece Egg Box',
    description: 'Sustainable and organic farm country eggs in a 25-piece tray.',
    price: 360,
    weight: '25 pieces',
    category: 'Eggs',
    stock: 50,
    inStock: true,
    imagePath: 'C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\25232327-44fd-4510-babd-95f98b1c0d0f\\egg_box_25_piece_1774244331832.png'
  },
  {
    name: 'Country Hen',
    description: 'Healthy free-range Country Hen wandering in a lush green farm setting.',
    price: 800,
    weight: '1 bird',
    category: 'Chicken',
    stock: 20,
    inStock: true,
    imagePath: 'C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\25232327-44fd-4510-babd-95f98b1c0d0f\\country_hen_1774244349906.png'
  },
  {
    name: 'Country Chicken (Hunja)',
    description: 'Magnificent, robust Country Chicken (Hunja/Rooster) with vibrant feathers.',
    price: 1000,
    weight: '1 bird',
    category: 'Chicken',
    stock: 15,
    inStock: true,
    imagePath: 'C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\25232327-44fd-4510-babd-95f98b1c0d0f\\country_chicken_hunja_1774244368772.png'
  }
];

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('MongoDB connected');

  for (const item of productsToAdd) {
    console.log(`Uploading image for ${item.name}...`);
    try {
      const result = await cloudinary.uploader.upload(item.imagePath, {
        folder: 'krushiyuga/products',
        transformation: [
          { width: 800, height: 800, crop: 'limit' },
          { quality: 'auto', fetch_format: 'auto' }
        ]
      });

      console.log(`Creating product ${item.name}...`);
      const product = new Product({
        name: item.name,
        description: item.description,
        price: item.price,
        weight: item.weight,
        category: item.category,
        imageUrl: result.secure_url,
        stock: item.stock,
        inStock: item.inStock
      });
      await product.save();
      console.log(`${item.name} added successfully!`);
    } catch (err) {
      console.error(`Error processing ${item.name}:`, err)
    }
  }

  console.log('All done!');
  mongoose.disconnect();
}).catch(err => console.error(err));

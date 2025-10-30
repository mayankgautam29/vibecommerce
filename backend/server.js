const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(morgan('dev'));
app.use(bodyParser.json());

app.use(express.static(path.join(__dirname, 'public')));
const PORT = process.env.PORT;
const MONGO_URI = process.env.MONGO_URI;

const ProductSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  image: String
});

const CartItemSchema =new mongoose.Schema({
  product:{type:mongoose.Schema.Types.ObjectId,ref:'Product' },
  qty:Number,
  createdAt: {type:Date,default:Date.now }
});

const ReceiptSchema=new mongoose.Schema({
  items: [{product:Object,qty:Number }],
  total: Number,
  name: String,
  email: String,
  createdAt: {type:Date,default:Date.now }
});

const Product = mongoose.model('Product',ProductSchema);
const CartItem = mongoose.model('CartItem',CartItemSchema);
const Receipt = mongoose.model('Receipt',ReceiptSchema);

mongoose.connect(MONGO_URI,{useNewUrlParser:true,useUnifiedTopology:true})
  .then(()=>console.log('Mongo connected'))
  .catch(err=>console.error('error connecting to database', err));

app.get('/api/products',async(req,res)=>{
  try {
    const products = await Product.find({});
    const mapped = products.map(p => {
      let img = p.image;
      img = img.replace(/^\/?images\//, '');
      const fullUrl = `${req.protocol}://${req.get('host')}/images/${img}`;
      return { ...p.toObject(), image: fullUrl };
    });

    res.json(mapped);
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Server error while fetching products' });
  }
});
app.get('/api/cart', async (req, res) => {
  const items = await CartItem.find({}).populate('product');
  const total = items.reduce((s, it) =>s+(it.product.price*it.qty),0);
  res.json({ items, total });
});
app.post('/api/cart',async(req,res) => {
  const { productId, qty } = req.body;
  if (!productId || !qty) return res.status(400).json({error:'productId and qty required'});
  const existing=await CartItem.findOne({product:productId });
  if (existing){
    existing.qty+=qty;
    await existing.save();
    return res.json(existing);
  }
  const item = new CartItem({ product: productId, qty });
  await item.save();
  res.json(await item.populate('product'));
});
app.delete('/api/cart/:id',async(req,res)=>{
  const id=req.params.id;
  await CartItem.findByIdAndDelete(id);
  res.json({success:true});
});

app.post('/api/checkout',async(req, res) => {
  const { cartItems, name, email } = req.body;
  if (!Array.isArray(cartItems)) return res.status(400).json({ error: 'array required' });
  const populated=[];
  let total=0;
  for (const it of cartItems) {
    const prod=await Product.findById(it.productId);
    if (!prod) continue;
    populated.push({product:{id:prod._id,name:prod.name,price:prod.price},qty:it.qty});
    total+=prod.price*it.qty;
  }
  const receipt = new Receipt({items:populated,total,name,email});
  await receipt.save();
  await CartItem.deleteMany({});
  res.json({ receipt: {id: receipt._id,total:receipt.total,createdAt:receipt.createdAt } });
});

app.get('/', (req, res) => res.send('Backend running'));
app.listen(PORT, ()=> console.log('Server running on', PORT));

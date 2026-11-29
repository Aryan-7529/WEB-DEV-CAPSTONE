import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { connectDB, disconnectDB } from '../config/db.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { User } from '../models/User.js';

export async function seedDatabase({ reset = true } = {}) {
  if (reset) {
    await Promise.all([
      Review.deleteMany({}),
      Order.deleteMany({}),
      Product.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const admin = await User.create({
    name: 'Aryan Kamal Baghel',
    email: 'admin@cartverse.in',
    password: 'Password@123',
    role: 'admin',
    phone: '+91 9876543210',
    address: {
      street: '101 Tech Park Avenue',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      country: 'India',
    },
  });

  const sellerTech = await User.create({
    name: 'Rohan Sharma',
    email: 'seller.tech@cartverse.in',
    password: 'Password@123',
    role: 'seller',
    phone: '+91 9811122233',
    sellerProfile: {
      storeName: 'NovaTech Electronics',
      storeDescription: 'Precision gadgets, wireless audio, and developer peripherals.',
      gstNumber: '29ABCDE1234F1Z5',
      isApproved: true,
    },
  });

  const sellerLiving = await User.create({
    name: 'Meera Nair',
    email: 'seller.living@cartverse.in',
    password: 'Password@123',
    role: 'seller',
    phone: '+91 9822233344',
    sellerProfile: {
      storeName: 'Artisan Studio & Co.',
      storeDescription: 'Minimalist home decor, everyday fashion, and curated books.',
      gstNumber: '27XYZAB5678G1Z9',
      isApproved: true,
    },
  });

  const sellerVertex = await User.create({
    name: 'Siddharth Rao',
    email: 'seller.vertex@cartverse.in',
    password: 'Password@123',
    role: 'seller',
    phone: '+91 9844455566',
    sellerProfile: {
      storeName: 'Vertex Lifestyle & Gear',
      storeDescription: 'Everyday carry accessories, fitness equipment, and technical literature.',
      gstNumber: '07LMNOP4321H1Z8',
      isApproved: true,
    },
  });

  const sellerPending = await User.create({
    name: 'Vikram Patel',
    email: 'seller.pending@cartverse.in',
    password: 'Password@123',
    role: 'seller',
    phone: '+91 9833344455',
    sellerProfile: {
      storeName: 'Peak Athletics',
      storeDescription: 'Performance sportswear and training gear.',
      gstNumber: '24PQRST9999K1Z2',
      isApproved: false,
    },
  });

  const customerOne = await User.create({
    name: 'Ananya Verma',
    email: 'customer@cartverse.in',
    password: 'Password@123',
    role: 'customer',
    phone: '+91 9900112233',
    address: {
      street: '42 Indiranagar 12th Main',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560038',
      country: 'India',
    },
  });

  const customerTwo = await User.create({
    name: 'Kabir Mehta',
    email: 'kabir@cartverse.in',
    password: 'Password@123',
    role: 'customer',
    phone: '+91 9911223344',
    address: {
      street: '18 Hauz Khas Enclave',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110016',
      country: 'India',
    },
  });

  const catalog = [
    // --- Electronics (3 items) ---
    {
      name: 'AeroPods Pro ANC Wireless Earbuds',
      description: 'Active noise cancelling wireless earbuds with 36-hour battery case, spatial audio, and IPX5 sweat resistance.',
      price: 4999,
      compareAtPrice: 6999,
      category: 'Electronics',
      stock: 28,
      imageUrl: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&fit=crop&w=800&q=80',
      seller: sellerTech._id,
    },
    {
      name: 'KeyCraft 75% Mechanical Keyboard',
      description: 'Hot-swappable wireless mechanical keyboard with tactile switches, aluminum frame, and dual-mode Bluetooth + USB-C.',
      price: 6499,
      compareAtPrice: 7999,
      category: 'Electronics',
      stock: 15,
      imageUrl: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80',
      seller: sellerTech._id,
    },
    {
      name: 'ChronoFit AMOLED Smartwatch',
      description: '1.43-inch AMOLED display smartwatch with GPS tracking, heart-rate & SpO2 monitoring, and 10-day battery life.',
      price: 5499,
      compareAtPrice: 7499,
      category: 'Electronics',
      stock: 20,
      imageUrl: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80',
      seller: sellerTech._id,
    },

    // --- Fashion (3 items) ---
    {
      name: 'Merino Knit Oversized Everyday Crewneck',
      description: 'Breathable fine-gauge cotton-merino blend sweater tailored for all-season comfort and layering.',
      price: 2499,
      compareAtPrice: 3299,
      category: 'Fashion',
      stock: 19,
      imageUrl: 'https://images.unsplash.com/photo-1574201635302-388dd92a4c3f?auto=format&fit=crop&w=800&q=80',
      seller: sellerLiving._id,
    },
    {
      name: 'Apex Urban Faux-Leather Moto Jacket',
      description: 'Structured matte-finish biker jacket with quilted shoulder panels, satin lining, and brushed metal zippers.',
      price: 4999,
      compareAtPrice: 6499,
      category: 'Fashion',
      stock: 11,
      imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
      seller: sellerLiving._id,
    },
    {
      name: 'CloudFleece Heavyweight Pullover Hoodie',
      description: '420 GSM organic cotton French terry hoodie with double-lined hood and kangaroo pocket.',
      price: 2299,
      compareAtPrice: 2999,
      category: 'Fashion',
      stock: 27,
      imageUrl: 'https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?auto=format&fit=crop&w=800&q=80',
      seller: sellerLiving._id,
    },

    // --- Home & Living (3 items) ---
    {
      name: 'Nordic Ceramic Pour-Over Coffee Set',
      description: 'Hand-glazed matte stoneware dripper and carafe engineered for clean, aromatic specialty coffee brewing.',
      price: 1899,
      compareAtPrice: 2499,
      category: 'Home & Living',
      stock: 32,
      imageUrl: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=800&q=80',
      seller: sellerLiving._id,
    },
    {
      name: 'Terra Bamboo Desk Organizer & Wireless Charger',
      description: 'Sustainable bamboo desktop tray with integrated 15W Qi fast wireless charging pad.',
      price: 1799,
      compareAtPrice: 2299,
      category: 'Home & Living',
      stock: 3,
      imageUrl: 'https://images.unsplash.com/photo-1644463589256-02679b9c0767?auto=format&fit=crop&w=800&q=80',
      seller: sellerTech._id,
    },
    {
      name: 'Scandi Oak Accent Lounge Chair',
      description: 'Solid ash-wood frame armchair upholstered in stain-resistant boucle fabric for living rooms or reading nooks.',
      price: 11999,
      compareAtPrice: 14999,
      category: 'Home & Living',
      stock: 5,
      imageUrl: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=800&q=80',
      seller: sellerLiving._id,
    },

    // --- Books (3 items) ---
    {
      name: 'Designing Data-Intensive Systems Handbook',
      description: 'Hardcover architecture guide covering distributed databases, caching, event streams, and scalable backend design.',
      price: 1499,
      compareAtPrice: 1999,
      category: 'Books',
      stock: 40,
      imageUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=800&q=80',
      seller: sellerLiving._id,
    },
    {
      name: 'Modern Full-Stack TypeScript & React Patterns',
      description: 'Practical engineering playbook on component architecture, state machines, API contracts, and performance.',
      price: 1199,
      compareAtPrice: 1599,
      category: 'Books',
      stock: 34,
      imageUrl: 'https://images.unsplash.com/photo-1628258334105-2a0b3d6efee1?auto=format&fit=crop&w=800&q=80',
      seller: sellerVertex._id,
    },
    {
      name: 'Clean API Design & Microservices Blueprint',
      description: 'Hands-on manual on REST conventions, idempotency, rate limiting, JWT security, and observability.',
      price: 1299,
      compareAtPrice: 1699,
      category: 'Books',
      stock: 29,
      imageUrl: 'https://images.unsplash.com/photo-1620275765334-4ed948bb4502?auto=format&fit=crop&w=800&q=80',
      seller: sellerVertex._id,
    },

    // --- Accessories (3 items) ---
    {
      name: 'Lumina USB-C Desk Monitor Light Bar',
      description: 'Asymmetric optical design illuminates your desk without screen glare. Stepless dimming and color temperature dial.',
      price: 2299,
      compareAtPrice: 2999,
      category: 'Accessories',
      stock: 4,
      imageUrl: 'https://images.unsplash.com/photo-1519219788971-8d9797e0928e?auto=format&fit=crop&w=800&q=80',
      seller: sellerTech._id,
    },
    {
      name: 'Urban Commuter Waxed Canvas Backpack',
      description: 'Water-resistant 22L commuter backpack with padded 16-inch laptop sleeve and hidden passport pocket.',
      price: 3499,
      compareAtPrice: 4499,
      category: 'Accessories',
      stock: 14,
      imageUrl: 'https://images.unsplash.com/photo-1602845860431-35374f24f48d?auto=format&fit=crop&w=800&q=80',
      seller: sellerLiving._id,
    },
    {
      name: 'HideCraft Slim RFID Bifold Leather Wallet',
      description: 'Full-grain vegetable-tanned leather wallet with quick-draw card slot and RFID shielding lining.',
      price: 1499,
      compareAtPrice: 1999,
      category: 'Accessories',
      stock: 38,
      imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80',
      seller: sellerVertex._id,
    },

    // --- Sports (3 items) ---
    {
      name: 'Stride Carbon Running Shoes',
      description: 'Lightweight engineered mesh running shoes with responsive foam cushioning for daily tempo runs.',
      price: 4299,
      compareAtPrice: 5599,
      category: 'Sports',
      stock: 12,
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      seller: sellerLiving._id,
    },
    {
      name: 'ZenGrip 6mm Natural Cork & Rubber Yoga Mat',
      description: 'High-density anti-slip cork surface yoga mat with alignment markings and cotton carry strap.',
      price: 2199,
      compareAtPrice: 2899,
      category: 'Sports',
      stock: 27,
      imageUrl: 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=800&q=80',
      seller: sellerVertex._id,
    },
    {
      name: 'IronCore Hex Neoprene Dumbbell Pair (2x5kg)',
      description: 'Cast-iron hex dumbbells coated in non-slip matte neoprene to prevent floor scuffs and rolling.',
      price: 2499,
      compareAtPrice: 3199,
      category: 'Sports',
      stock: 18,
      imageUrl: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?auto=format&fit=crop&w=800&q=80',
      seller: sellerVertex._id,
    },
  ];

  const products = await Product.create(catalog);

  // Seed initial reviews
  await Review.create([
    {
      product: products[0]._id,
      customer: customerOne._id,
      rating: 5,
      comment: 'Crystal clear ANC and super comfortable for long coding sessions.',
    },
    {
      product: products[0]._id,
      customer: customerTwo._id,
      rating: 4,
      comment: 'Great battery backup and fast multipoint pairing.',
    },
    {
      product: products[6]._id,
      customer: customerOne._id,
      rating: 5,
      comment: 'Beautiful stoneware finish and makes a great morning pour-over.',
    },
  ]);

  // Seed a sample multi-vendor order
  const orderSubtotal = products[0].price + products[6].price;
  await Order.create({
    orderNumber: 'ORD-1001',
    customer: customerOne._id,
    items: [
      {
        product: products[0]._id,
        seller: sellerTech._id,
        name: products[0].name,
        price: products[0].price,
        quantity: 1,
        imageUrl: products[0].imageUrl,
        itemStatus: 'Shipped',
      },
      {
        product: products[6]._id,
        seller: sellerLiving._id,
        name: products[6].name,
        price: products[6].price,
        quantity: 1,
        imageUrl: products[6].imageUrl,
        itemStatus: 'Confirmed',
      },
    ],
    shippingAddress: {
      fullName: customerOne.name,
      street: customerOne.address.street,
      city: customerOne.address.city,
      state: customerOne.address.state,
      postalCode: customerOne.address.postalCode,
      country: 'India',
      phone: customerOne.phone,
    },
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    subtotal: orderSubtotal,
    shippingFee: 0,
    totalAmount: orderSubtotal,
    status: 'Shipped',
  });

  return {
    admin,
    sellerTech,
    sellerLiving,
    sellerVertex,
    sellerPending,
    customerOne,
    customerTwo,
    products,
  };
}

export async function seedDatabaseIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers === 0) {
    await seedDatabase({ reset: false });
    console.log('Seeded initial CartVerse demo dataset.');
  }
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  connectDB()
    .then(() => seedDatabase({ reset: true }))
    .then(() => {
      console.log('Database seeded successfully.');
      return disconnectDB();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

const express = require('express');
const { nanoid } = require('nanoid');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const port = 3000;

const BASE_URL = `http://localhost:${port}`;

// настройка хранилища для загружаемых файлов
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/images';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // генерация уникального имени с помощью nanoid, времени и расширения
    const uniqueName = `${Date.now()}-${nanoid(6)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

// проверка типа файла
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase(),
  );
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: fileFilter,
});

app.use('/uploads', express.static('uploads'));
app.use('/images', express.static('public/images'));

const makeAbsolutePhotoUrl = (photoPath) => {
  if (!photoPath) return `${BASE_URL}/images/placeholder.svg`;
  if (photoPath.startsWith('http')) return photoPath;
  if (photoPath.startsWith('/')) return `${BASE_URL}${photoPath}`;
  return `${BASE_URL}/${photoPath}`;
};

const processProducts = (products) => {
  return products.map((product) => ({
    ...product,
    photo: makeAbsolutePhotoUrl(product.photo),
  }));
};

const processProduct = (product) => {
  if (!product) return null;
  return {
    ...product,
    photo: makeAbsolutePhotoUrl(product.photo),
  };
};

let products = [
  {
    id: nanoid(6),
    name: 'Floral Maxi Dress',
    category: 'Dresses',
    description: 'Beautiful floral print maxi dress with adjustable straps',
    price: 127,
    stock: 15,
    photo: '/images/floral_maxi_dress.webp',
  },
  {
    id: nanoid(6),
    name: 'Classic White Blouse',
    category: 'Tops',
    description: 'Elegant silk-blend blouse with button front',
    price: 47,
    stock: 20,
    photo: '/images/classic_white_blouse.webp',
  },
  {
    id: nanoid(6),
    name: 'High-Waist Jeans',
    category: 'Bottoms',
    description: 'Comfortable stretch denim high-waist jeans',
    price: 77,
    stock: 12,
    photo: '/images/high_waist_jeans.webp',
  },
  {
    id: nanoid(6),
    name: 'Leather Jacket',
    category: 'Outerwear',
    description: 'Faux leather biker jacket with silver zippers',
    price: 137,
    stock: 8,
    photo: '/images/leather_jacket.webp',
  },
  {
    id: nanoid(6),
    name: 'Knit Cardigan',
    category: 'Outerwear',
    description: 'Soft oversized knit cardigan, perfect for layering',
    price: 57,
    stock: 18,
    photo: '/images/knit_cardigan.webp',
  },
  {
    id: nanoid(6),
    name: 'Pleated Midi Skirt',
    category: 'Bottoms',
    description: 'Elegant pleated midi skirt in classic black',
    price: 67,
    stock: 14,
    photo: '/images/pleated_midi_skirt.webp',
  },
  {
    id: nanoid(6),
    name: 'Cashmere Sweater',
    category: 'Tops',
    description: 'Luxuriously soft cashmere crewneck sweater',
    price: 97,
    stock: 7,
    photo: '/images/cashmere_sweater.jpg',
  },
  {
    id: nanoid(6),
    name: 'Summer Sundress',
    category: 'Dresses',
    description: 'Light and airy sundress with floral pattern',
    price: 167,
    stock: 22,
    photo: '/images/summer_sundress.jpg',
  },
  {
    id: nanoid(6),
    name: 'Yoga Leggings',
    category: 'Activewear',
    description: 'High-waist moisture-wicking yoga leggings',
    price: 47,
    stock: 25,
    photo: '/images/yoga_leggings.jpg',
  },
  {
    id: nanoid(6),
    name: 'Silk Scarf',
    category: 'Accessories',
    description: 'Hand-rolled edge silk scarf with geometric print',
    price: 47,
    stock: 30,
    photo: '/images/silk_scarf.jpg',
  },
  {
    id: nanoid(6),
    name: 'Wool Coat',
    category: 'Outerwear',
    description: 'Classic double-breasted wool blend coat',
    price: 197,
    stock: 5,
    photo: '/images/wool_coat.webp',
  },
  {
    id: nanoid(6),
    name: 'Leather Handbag',
    category: 'Accessories',
    description: 'Genuine leather shoulder bag with gold hardware',
    price: 147,
    stock: 6,
    photo: '/images/leather_handbag.jpg',
  },
];

app.use(express.json());
app.use(cors({ origin: 'http://localhost:5173' }));

// логирование запросов
app.use((req, res, next) => {
  res.on('finish', () => {
    console.log(
      `[${new Date().toISOString()}] [${req.method}] ${res.statusCode} ${req.path}`,
    );
  });
  next();
});

// поиск товара
function findProductOr404(id, res) {
  const product = products.find((p) => p.id === id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return null;
  }
  return product;
}

app.post('/api/upload', upload.single('photo'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileUrl = `${BASE_URL}/uploads/images/${req.file.filename}`;
    res.json({
      url: fileUrl,
      filename: req.file.filename,
      message: 'File uploaded successfully',
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

app.post('/api/products', (req, res) => {
  const { name, category, description, price, stock, photo } = req.body;
  if (
    !name ||
    !category ||
    !description ||
    price === undefined ||
    stock === undefined
  ) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const newProduct = {
    id: nanoid(6),
    name: name?.trim(),
    category: category?.trim(),
    description: description?.trim(),
    price: Number(price),
    stock: Number(stock),
    photo: photo || '/images/placeholder.svg',
  };

  products.push(newProduct);
  res.status(201).json(processProduct(newProduct));
});

app.get('/api/products', (req, res) => {
  res.json(processProducts(products));
});

app.get('/api/products/:id', (req, res) => {
  const product = findProductOr404(req.params.id, res);
  if (product) {
    res.json(processProduct(product));
  }
});

app.patch('/api/products/:id', (req, res) => {
  const product = findProductOr404(req.params.id, res);
  if (!product) return;

  const { name, category, description, price, stock, photo } = req.body;

  if (name !== undefined) product.name = name.trim();
  if (category !== undefined) product.category = category.trim();
  if (description !== undefined) product.description = description.trim();
  if (price !== undefined) product.price = Number(price);
  if (stock !== undefined) product.stock = Number(stock);
  if (photo !== undefined) product.photo = photo;

  res.json(processProduct(product));
});

app.delete('/api/products/:id', (req, res) => {
  const exists = products.some((p) => p.id === req.params.id);
  if (!exists) return res.status(404).json({ error: 'Product not found' });

  products = products.filter((p) => p.id !== req.params.id);
  res.status(204).send();
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);

  if (err.message === 'Only image files are allowed') {
    return res.status(400).json({ error: err.message });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File too large. Max 5MB' });
  }

  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`Server running on ${BASE_URL}`);
});

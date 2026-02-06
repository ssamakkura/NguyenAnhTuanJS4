var express = require('express');
var router = express.Router();
let { data } = require('../utils/data');
let slugify = require('slugify');
let { IncrementalId } = require('../utils/IncrementalIdHandler');

// Database categories
let categories = [
  {
    "id": 7,
    "name": "Clothes",
    "slug": "clothes",
    "image": "https://i.imgur.com/QkIa5tT.jpeg",
    "creationAt": "2026-02-05T16:51:34.000Z",
    "updatedAt": "2026-02-05T16:51:34.000Z"
  },
  {
    "id": 8,
    "name": "Electronics",
    "slug": "electronics",
    "image": "https://i.imgur.com/ZANVnHE.jpeg",
    "creationAt": "2026-02-05T16:51:35.000Z",
    "updatedAt": "2026-02-05T16:51:35.000Z"
  },
  {
    "id": 9,
    "name": "Furniture",
    "slug": "furniture",
    "image": "https://i.imgur.com/Qphac99.jpeg",
    "creationAt": "2026-02-05T16:51:36.000Z",
    "updatedAt": "2026-02-05T16:51:36.000Z"
  },
  {
    "id": 10,
    "name": "Shoes",
    "slug": "shoes",
    "image": "https://i.imgur.com/qNOjJje.jpeg",
    "creationAt": "2026-02-05T16:51:36.000Z",
    "updatedAt": "2026-02-05T16:51:36.000Z"
  },
  {
    "id": 11,
    "name": "Miscellaneous",
    "slug": "miscellaneous",
    "image": "https://i.imgur.com/BG8J0Fj.jpg",
    "creationAt": "2026-02-05T16:51:37.000Z",
    "updatedAt": "2026-02-05T16:51:37.000Z"
  },
  {
    "id": 13,
    "name": "gargantilla",
    "slug": "gargantilla",
    "image": "https://firebasestorage.googleapis.com/v0/b/pruebasalejandro-597ed.firebasestorage.app/o/gargantilla.jpg?alt=media&token=6bbf8234-5112-4ca8-b130-5e49ed1f3140",
    "creationAt": "2026-02-05T21:09:36.000Z",
    "updatedAt": "2026-02-05T21:09:36.000Z"
  },
  {
    "id": 15,
    "name": "category_B",
    "slug": "category-b",
    "image": "https://pravatar.cc/",
    "creationAt": "2026-02-05T22:04:27.000Z",
    "updatedAt": "2026-02-05T22:04:27.000Z"
  },
  {
    "id": 16,
    "name": "string",
    "slug": "string",
    "image": "https://pravatar.cc/",
    "creationAt": "2026-02-05T22:04:28.000Z",
    "updatedAt": "2026-02-05T22:04:28.000Z"
  },
  {
    "id": 17,
    "name": "Anillos",
    "slug": "anillos",
    "image": "https://firebasestorage.googleapis.com/v0/b/pruebasalejandro-597ed.firebasestorage.app/o/Anillos.jpg?alt=media&token=b7de8064-d4eb-4680-a4e2-ad917838c6c8",
    "creationAt": "2026-02-06T02:40:20.000Z",
    "updatedAt": "2026-02-06T02:40:20.000Z"
  },
  {
    "id": 18,
    "name": "Testing Category",
    "slug": "testing-category",
    "image": "https://placeimg.com/640/480/any",
    "creationAt": "2026-02-06T06:04:54.000Z",
    "updatedAt": "2026-02-06T06:04:54.000Z"
  }
];

// GET all categories with name query filter
router.get('/', function (req, res) {
  let { name } = req.query;
  
  let result = categories.filter(category => {
    return category.name.toLowerCase().includes((name || '').toLowerCase());
  });
  
  res.status(200).json(result);
});

// GET category by ID
router.get('/id/:id', function (req, res) {
  let result = categories.find(category => category.id == req.params.id);
  
  if (result) {
    res.status(200).json(result);
  } else {
    res.status(404).json({ message: "Category ID not found" });
  }
});

// GET category by slug
router.get('/slug/:slug', function (req, res) {
  let result = categories.find(category => category.slug === req.params.slug);
  
  if (result) {
    res.status(200).json(result);
  } else {
    res.status(404).json({ message: "Category slug not found" });
  }
});

// CREATE new category
router.post('/', function (req, res) {
  const { name, image } = req.body;
  
  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }
  
  if (categories.some(cat => cat.name.toLowerCase() === name.toLowerCase())) {
    return res.status(400).json({ message: "Category already exists" });
  }
  
  let newCategory = {
    id: IncrementalId(categories),
    name: name,
    slug: slugify(name, { replacement: '-', lower: true, locale: 'vi' }),
    image: image || '',
    creationAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  categories.push(newCategory);
  res.status(201).json(newCategory);
});

// UPDATE category by ID
router.put('/:id', function (req, res) {
  const { name, image } = req.body;
  let categoryIndex = categories.findIndex(cat => cat.id == req.params.id);
  
  if (categoryIndex === -1) {
    return res.status(404).json({ message: "Category ID not found" });
  }
  
  if (name) {
    if (categories.some((cat, idx) => idx !== categoryIndex && cat.name.toLowerCase() === name.toLowerCase())) {
      return res.status(400).json({ message: "Category name already exists" });
    }
    categories[categoryIndex].name = name;
    categories[categoryIndex].slug = slugify(name, { replacement: '-', lower: true, locale: 'vi' });
  }
  
  if (image !== undefined) {
    categories[categoryIndex].image = image;
  }
  
  categories[categoryIndex].updatedAt = new Date().toISOString();
  
  res.status(200).json(categories[categoryIndex]);
});

// GET all products by category ID
router.get('/:id/products', function (req, res) {
  let category = categories.find(cat => cat.id == req.params.id);
  
  if (!category) {
    return res.status(404).json({ message: "Category ID not found" });
  }
  
  let products = data.filter(product => product.category.id == req.params.id);
  
  res.status(200).json(products);
});

// DELETE category by ID
router.delete('/:id', function (req, res) {
  let categoryIndex = categories.findIndex(cat => cat.id == req.params.id);
  
  if (categoryIndex === -1) {
    return res.status(404).json({ message: "Category ID not found" });
  }
  
  let deletedCategory = categories.splice(categoryIndex, 1);
  
  res.status(200).json({ 
    message: "Category deleted successfully",
    deletedCategory: deletedCategory[0]
  });
});

module.exports = router;

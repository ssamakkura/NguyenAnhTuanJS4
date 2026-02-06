var express = require('express');
var router = express.Router();
let { data } = require('../utils/data');
let slugify = require('slugify');
let { IncrementalId } = require('../utils/IncrementalIdHandler');

router.get('/', function (req, res) {
  let { title, maxPrice, minPrice, category } = req.query;
  
  let limitMax = maxPrice ? parseFloat(maxPrice) : 1e6;
  let limitMin = minPrice ? parseFloat(minPrice) : 0;

  let result = data.filter(e => {
    return !e.isDeleted &&
      e.title.toLowerCase().includes((title || '').toLowerCase()) &&
      e.price >= limitMin &&
      e.price <= limitMax &&
      e.category.name.toLowerCase().includes((category || '').toLowerCase());
  });
  res.json(result);
});

router.get('/:id', function (req, res) {
  let result = data.find(e => !e.isDeleted && e.id == req.params.id);
  if (result) {
    res.status(200).json(result);
  } else {
    res.status(404).json({ message: "ID NOT FOUND" });
  }
});

router.post('/', function (req, res) {
  const { title, price, description, categoryId, images } = req.body;
  
  let newObj = {
    id: IncrementalId(data),
    title: title,
    slug: slugify(title, { replacement: '-', lower: true, locale: 'vi' }),
    price: price,
    description: description,
    category: categoryId, 
    images: images,
    isDeleted: false,
    creationAt: new Date(),
    updatedAt: new Date()
  };

  data.push(newObj); 
  res.status(201).json(newObj);
});

router.put('/:id', function (req, res) {
  let index = data.findIndex(e => e.id == req.params.id);
  
  if (index !== -1) {
    let body = req.body;

    for (let key in body) {
      data[index][key] = body[key];
    }
    
    if (body.title) {
      data[index].slug = slugify(body.title, { replacement: '-', lower: true, locale: 'vi' });
    }
    
    data[index].updatedAt = new Date();
    res.json(data[index]);
  } else {
    res.status(404).json({ message: "ID NOT FOUND" });
  }
});

router.delete('/:id', function (req, res) {
  let item = data.find(e => e.id == req.params.id);
  if (item) {
    item.isDeleted = true;
    item.updatedAt = new Date();
    res.json({ message: "Deleted successfully", id: req.params.id });
  } else {
    res.status(404).json({ message: "ID NOT FOUND" });
  }
});

module.exports = router;
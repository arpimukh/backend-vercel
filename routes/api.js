import express from 'express';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Sample data for demo
let items = [
  { id: '1', title: 'First Item', description: 'This is the first item', createdAt: new Date().toISOString() },
  { id: '2', title: 'Second Item', description: 'This is the second item', createdAt: new Date().toISOString() },
];

// GET /api/items - Get all items (public)
router.get('/items', (req, res) => {
  res.json({
    success: true,
    data: items
  });
});

// GET /api/items/:id - Get single item (public)
router.get('/items/:id', (req, res) => {
  const item = items.find(i => i.id === req.params.id);
  
  if (!item) {
    return res.status(404).json({
      success: false,
      message: 'Item not found'
    });
  }

  res.json({
    success: true,
    data: item
  });
});

// POST /api/items - Create item (protected)
router.post('/items', authenticateToken, (req, res) => {
  const { title, description } = req.body;

  if (!title) {
    return res.status(400).json({
      success: false,
      message: 'Title is required'
    });
  }

  const newItem = {
    id: Date.now().toString(),
    title,
    description: description || '',
    createdBy: req.user.id,
    createdAt: new Date().toISOString()
  };

  items.push(newItem);

  res.status(201).json({
    success: true,
    message: 'Item created successfully',
    data: newItem
  });
});

// PUT /api/items/:id - Update item (protected)
router.put('/items/:id', authenticateToken, (req, res) => {
  const { title, description } = req.body;
  const itemIndex = items.findIndex(i => i.id === req.params.id);

  if (itemIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Item not found'
    });
  }

  items[itemIndex] = {
    ...items[itemIndex],
    title: title || items[itemIndex].title,
    description: description !== undefined ? description : items[itemIndex].description,
    updatedAt: new Date().toISOString()
  };

  res.json({
    success: true,
    message: 'Item updated successfully',
    data: items[itemIndex]
  });
});

// DELETE /api/items/:id - Delete item (protected)
router.delete('/items/:id', authenticateToken, (req, res) => {
  const itemIndex = items.findIndex(i => i.id === req.params.id);

  if (itemIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Item not found'
    });
  }

  const deletedItem = items.splice(itemIndex, 1)[0];

  res.json({
    success: true,
    message: 'Item deleted successfully',
    data: deletedItem
  });
});

// GET /api/health - Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

export default router;

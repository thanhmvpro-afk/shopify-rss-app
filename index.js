// index.js
require('dotenv').config();
const express = require('express');
const app = express();
const port = process.env.PORT || 3000;
const { generateProductRSS } = require('./rssGenerator');

// Home route
app.get('/', (req, res) => {
  res.send(`
    <h1>🛍️ Shopify RSS Feed Generator</h1>
    <p>Use the endpoint <code>/rss/products</code> to get the product RSS feed.</p>
    <p>Example: <a href="/rss/products">/rss/products</a></p>
  `);
});

// Product RSS endpoint
app.get('/rss/products', async (req, res) => {
  try {
    const xml = await generateProductRSS();
    res.set('Content-Type', 'application/rss+xml');
    res.send(xml);
  } catch (error) {
    console.error('❌ Failed to generate RSS:', error.message);
    res.status(500).send('Failed to generate RSS feed.');
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).send('🔍 Route not found.');
});

// Start server
app.listen(port, () => {
  console.log(`✅ Server is running at http://localhost:${port}`);
});

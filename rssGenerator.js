// rssGenerator.js
require('dotenv').config();
const axios = require('axios');
const { XMLBuilder } = require('fast-xml-parser');

const generateProductRSS = async () => {
  const storeDomain = process.env.SHOPIFY_STORE_DOMAIN;
  const accessToken = process.env.SHOPIFY_ACCESS_TOKEN;

  if (!storeDomain || !accessToken) {
    throw new Error('SHOPIFY_STORE_DOMAIN hoặc SHOPIFY_ACCESS_TOKEN chưa được cấu hình trong .env');
  }

  const apiUrl = `https://${storeDomain}/admin/api/2024-01/products.json`;

  try {
    const response = await axios.get(apiUrl, {
      headers: {
        'X-Shopify-Access-Token': accessToken,
        'Content-Type': 'application/json',
      },
      params: {
        limit: 50,
        published_status: 'published',
      },
    });

    const products = response.data.products;

    if (!Array.isArray(products)) {
      throw new Error('products không phải là một mảng hợp lệ');
    }

    const items = products.map((product) => ({
      title: product.title,
      link: `https://${storeDomain}/products/${product.handle}`,
      guid: product.id,
      description: product.body_html || '',
      pubDate: new Date(product.published_at).toUTCString(),
      'media:content': {
        '@_url': product.image?.src || '',
        '@_medium': 'image',
      },
    }));

    const rssObject = {
      rss: {
        '@_version': '2.0',
        '@_xmlns:media': 'http://search.yahoo.com/mrss/',
        channel: {
          title: `Shopify Products – ${storeDomain}`,
          link: `https://${storeDomain}`,
          description: 'Danh sách sản phẩm mới nhất từ cửa hàng Shopify',
          language: 'en-us',
          lastBuildDate: new Date().toUTCString(),
          item: items,
        },
      },
    };

    const builder = new XMLBuilder({ ignoreAttributes: false, format: true });
    const xml = builder.build(rssObject);
    return xml;

  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu sản phẩm:', error.message);
    throw error;
  }
};

module.exports = { generateProductRSS };

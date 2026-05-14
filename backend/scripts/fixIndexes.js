const mongoose = require('mongoose');
require('dotenv').config();

async function fix() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-blog');
    console.log('✅ Connected to MongoDB');

    const collection = mongoose.connection.db.collection('users');
    const indexes    = await collection.indexes();

    console.log('Found indexes:', indexes.map(i => i.name));

    for (const idx of indexes) {
      if (idx.name === '_id_') continue;
      await collection.dropIndex(idx.name);
      console.log('🗑  Dropped:', idx.name);
    }

    console.log('✅ Done. Restart backend now.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

fix();
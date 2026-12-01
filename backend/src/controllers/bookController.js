const db = require('../config/db');

exports.getAllBooks = async (req, res) => {
  try {
    const [books] = await db.query('SELECT * FROM books ORDER BY book_id DESC');
    res.json(books);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch books' });
  }
};
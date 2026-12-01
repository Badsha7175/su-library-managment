const db = require('../config/db');

// ১. বই ইস্যু করা (Issue Book)
exports.issueBook = async (req, res) => {
  const { user_id, book_id, return_days = 14 } = req.body;

  try {
    // বই স্টকে আছে কি না যাচাই
    const [books] = await db.query('SELECT available_copies, title FROM books WHERE book_id = ?', [book_id]);
    if (books.length === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }

    if (books[0].available_copies < 1) {
      return res.status(400).json({ error: 'No copies available for this book right now' });
    }

    // ইউজার ইতিমধ্যে ৩টি বই ধার নিয়েছে কি না চেক (SU পলিসি)
    const [activeBorrows] = await db.query(
      "SELECT COUNT(*) AS count FROM borrow_records WHERE user_id = ? AND status = 'ISSUED'",
      [user_id]
    );

    if (activeBorrows[0].count >= 3) {
      return res.status(400).json({ error: 'Borrow limit reached. Maximum 3 books allowed at a time.' });
    }

    // ডিউ ডেট নির্ধারণ (ডিফল্ট ১৪ দিন)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + parseInt(return_days));

    // রেকর্ড ইনসার্ট করা
    const [borrowResult] = await db.query(
      `INSERT INTO borrow_records (user_id, book_id, issue_date, due_date, status)
       VALUES (?, ?, CURDATE(), ?, 'ISSUED')`,
      [user_id, book_id, dueDate]
    );

    // বইয়ের স্টকে অ্যাভেইল্যাবল কপি ১ কমানো
    await db.query(
      'UPDATE books SET available_copies = available_copies - 1 WHERE book_id = ?',
      [book_id]
    );

    res.status(201).json({
      message: 'Book issued successfully',
      borrowId: borrowResult.insertId,
      dueDate: dueDate.toISOString().split('T')[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to issue book' });
  }
};

// ২. বই ফেরত নেওয়া ও জরিমানা হিসাব করা (Return Book)
exports.returnBook = async (req, res) => {
  const { borrow_id } = req.params;

  try {
    const [records] = await db.query(
      'SELECT * FROM borrow_records WHERE borrow_id = ?',
      [borrow_id]
    );

    if (records.length === 0) {
      return res.status(404).json({ error: 'Borrow record not found' });
    }

    const record = records[0];
    if (record.status === 'RETURNED') {
      return res.status(400).json({ error: 'This book has already been returned' });
    }

    // লেইট ফাইন হিসাব: ডিউ ডেট পার হলে প্রতিদিন ১০ টাকা
    const today = new Date();
    const dueDate = new Date(record.due_date);
    let fineAmount = 0;

    if (today > dueDate) {
      const diffTime = Math.abs(today - dueDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      fineAmount = diffDays * 10.0; // 10 BDT per day
    }

    // রেকর্ড আপডেট
    await db.query(
      `UPDATE borrow_records 
       SET return_date = CURDATE(), status = 'RETURNED', fine_amount = ? 
       WHERE borrow_id = ?`,
      [fineAmount, borrow_id]
    );

    // বইয়ের অ্যাভেইল্যাবল কপি ১ বাড়ানো
    await db.query(
      'UPDATE books SET available_copies = available_copies + 1 WHERE book_id = ?',
      [record.book_id]
    );

    res.json({
      message: 'Book returned successfully',
      fineAmount,
      isOverdue: fineAmount > 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to return book' });
  }
};

// ৩. ইউজারের বর্তমান ধার নেওয়া বইয়ের তালিকা দেখা
exports.getUserBorrows = async (req, res) => {
  const { user_id } = req.params;

  try {
    const [history] = await db.query(
      `SELECT br.*, b.title, b.author, b.isbn, b.shelf_location
       FROM borrow_records br
       JOIN books b ON br.book_id = b.book_id
       WHERE br.user_id = ?
       ORDER BY br.borrow_id DESC`,
      [user_id]
    );

    res.json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch user borrow records' });
  }
};
const express = require('express');
const router = express.Router();
const borrowController = require('../controllers/borrowController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// বই ইস্যু করা (Admin/Librarian)
router.post('/issue', verifyToken, authorizeRoles('Admin'), borrowController.issueBook);

// বই রিটার্ন করা (Admin/Librarian)
router.put('/return/:borrow_id', verifyToken, authorizeRoles('Admin'), borrowController.returnBook);

// স্টুডেন্ট নিজের বা এডমিন যেকোনো ইউজারের রেকর্ড দেখতে পারবে
router.get('/user/:user_id', verifyToken, borrowController.getUserBorrows);

module.exports = router;
const Book = require('../models/Book');

const bookController = {
  // List books with filters
  getAllBooks: async (req, res) => {
    try {
      const { department, professor, search } = req.query;
      let query = {};

      if (department) query.department = department;
      if (professor) query.professor = new RegExp(professor, 'i');
      if (search) {
        query.$or = [
          { title: new RegExp(search, 'i') },
          { subject: new RegExp(search, 'i') }
        ];
      }

      const books = await Book.find(query).sort({ createdAt: -1 });
      res.render('books/list', { title: '도서 목록', books, query: req.query });
    } catch (err) {
      console.error(err);
      res.status(500).send('도서 목록을 불러오는 도중 오류가 발생했습니다.');
    }
  },

  // Render registration form
  renderNewForm: (req, res) => {
    res.render('books/new', { title: '도서 등록' });
  },

  // Create new book
  createBook: async (req, res) => {
    try {
      const { 
        title, author, department, subject, professor, price, 
        description, writingMarks, hasName, damage, type, deposit, period 
      } = req.body;

      const images = req.files ? req.files.map(file => {
        const base64Image = file.buffer.toString('base64');
        return `data:${file.mimetype};base64,${base64Image}`;
      }) : [];

      const newBook = new Book({
        title, author, department, subject, professor, price, description,
        images,
        condition: {
          writingMarks,
          hasName: hasName === 'true',
          damage
        },
        type,
        rentalOptions: type === '대여' ? { deposit, period } : {},
        seller: req.user._id
      });

      await newBook.save();
      res.redirect('/books');
    } catch (err) {
      console.error(err);
      res.status(500).send('도서 등록 도중 오류가 발생했습니다.');
    }
  },

  // Get book details
  getBookDetail: async (req, res) => {
    try {
      const book = await Book.findById(req.params.id).populate('seller', 'name department mannerScoreSum mannerScoreCount');
      if (!book) return res.status(404).send('도서를 찾을 수 없습니다.');
      res.render('books/detail', { title: book.title, book });
    } catch (err) {
      console.error(err);
      res.status(500).send('도서 정보를 불러오는 도중 오류가 발생했습니다.');
    }
  },

  // Update book status
  updateStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      const book = await Book.findById(req.params.id);
      if (!book) return res.status(404).send('도서를 찾을 수 없습니다.');
      
      // Check if user is the seller
      if (book.seller.toString() !== req.user._id.toString()) {
        return res.status(403).send('상태를 변경할 권한이 없습니다.');
      }

      book.status = status;
      await book.save();
      res.redirect('/books');
    } catch (err) {
      console.error(err);
      res.status(500).send('상태 변경 도중 오류가 발생했습니다.');
    }
  }
};

module.exports = bookController;

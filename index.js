var express = require('express');
var app = express();
var cors = require('cors');
var bodyParser = require('body-parser');
var mongoose = require('mongoose');

app.use(cors({optionsSuccessStatus: 200}));
app.use(express.static('public'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/booktradingclub');

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', function() {
  console.log('Connected to MongoDB');
});

// Define schemas
const userSchema = new mongoose.Schema({
  fullName: String,
  city: String,
  state: String,
  books: [{ title: String, description: String }]
});

const tradeSchema = new mongoose.Schema({
  proposer: String,
  proposedBook: String,
  receiver: String,
  status: String
});

const User = mongoose.model('User', userSchema);
const Trade = mongoose.model('Trade', tradeSchema);

// Routes
app.get("/", function (req, res) {
  res.sendFile(__dirname + '/views/index.html');
});

// View all books
app.get("/api/books", async (req, res) => {
  const users = await User.find();
  const books = users.flatMap(user => user.books.map(book => ({ ...book, user: user.fullName })));
  res.json(books);
});

// Add a new book
app.post("/api/books", async (req, res) => {
  const { fullName, title, description } = req.body;
  const user = await User.findOne({ fullName });
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  user.books.push({ title, description });
  await user.save();
  res.json({ message: "Book added successfully" });
});

// Update user settings
app.put("/api/users/:fullName", async (req, res) => {
  const { fullName } = req.params;
  const { city, state } = req.body;
  const user = await User.findOneAndUpdate({ fullName }, { city, state }, { new: true });
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json(user);
});

// Propose a trade
app.post("/api/trades", async (req, res) => {
  const { proposer, proposedBook, receiver } = req.body;
  const trade = new Trade({ proposer, proposedBook, receiver, status: "pending" });
  await trade.save();
  res.json({ message: "Trade proposed successfully" });
});

// Accept or reject a trade
app.put("/api/trades/:id", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const trade = await Trade.findByIdAndUpdate(id, { status }, { new: true });
  if (!trade) {
    return res.status(404).json({ error: "Trade not found" });
  }
  res.json(trade);
});

// Start the server
var listener = app.listen(process.env.PORT || 3000, function () {
  console.log('Your app is listening on port ' + listener.address().port);
});
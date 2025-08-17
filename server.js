const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcrypt');

// Initialize the app
const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/yachtDB', { 
    useNewUrlParser: true, 
    useUnifiedTopology: true 
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Define User Schema and Model
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});
const User = mongoose.model('User', userSchema);

// Define Booking Schema and Model
const bookingSchema = new mongoose.Schema({
    yachtName: String,
    fullName: String,
    email: String,
    contactNumber: String,
    bookingDate: String,
    duration: Number,
    additionalRequests: String
});
const Booking = mongoose.model('Booking', bookingSchema);

// Define Contact Schema and Model
const contactSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true }
});
const Contact = mongoose.model('Contact', contactSchema);

// Define Order Schema and Model
const orderSchema = new mongoose.Schema({
    name: String,
    email: String,
    phone: String,
    yachtModel: String,
    address: String,
});
const Order = mongoose.model('Order', orderSchema);

// API Endpoint to handle login
app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and Password are required' });
    }

    try {
        const user = await User.findOne({ username });

        if (!user) {
            return res.status(404).json({ error: "You don't have an account. Please sign up." });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Incorrect password.' });
        }

        res.status(200).json({ message: 'Login successful!' });
    } catch (err) {
        res.status(500).json({ error: 'An error occurred while logging in.' });
    }
});

// API Endpoint to handle signup
app.post('/signup', async (req, res) => {
    const { name, email, username, password, confirmPassword } = req.body;

    if (!name || !email || !username || !password || !confirmPassword) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    if (password !== confirmPassword) {
        return res.status(400).json({ error: 'Passwords do not match.' });
    }

    try {
        const existingUser = await User.findOne({ 
            $or: [{ username }, { email }] 
        });

        if (existingUser) {
            if (existingUser.username === username) {
                return res.status(400).json({ error: 'Username already exists.' });
            }
            if (existingUser.email === email) {
                return res.status(400).json({ error: 'Email already registered.' });
            }
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            username,
            password: hashedPassword
        });

        await newUser.save();
        res.status(201).json({ message: 'Signup successful! You can now log in.' });
    } catch (err) {
        console.error('Signup error:', err);
        res.status(500).json({ error: 'An error occurred during signup.' });
    }
});

// API Endpoint to handle yacht booking form submission
app.post('/api/book', async (req, res) => {
    try {
        const bookingData = req.body;
        const booking = new Booking(bookingData);
        await booking.save();
        res.status(201).send({ message: 'Booking saved successfully!' });
    } catch (error) {
        res.status(500).send({ error: 'Failed to save booking.' });
    }
});

// API Endpoint to handle contact form submission
app.post('/api/contact', async (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    try {
        console.log('Received contact data:', { name, email, message });

        const newContact = new Contact({
            name,
            email,
            message
        });

        await newContact.save();

        res.status(200).json({ message: 'Contact message sent successfully!' });
    } catch (err) {
        console.error('Error saving contact message:', err);
        res.status(500).json({ error: 'Failed to send contact message.' });
    }
});

// API Endpoint to handle yacht purchase form submission
app.post('/submit-order', async (req, res) => {
    try {
        const newOrder = new Order(req.body);
        await newOrder.save();
        res.status(201).json({ message: 'Order saved successfully!' });
    } catch (error) {
        console.error('Error saving order:', error);
        res.status(500).json({ message: 'Failed to save order.' });
    }
});

// Start the server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

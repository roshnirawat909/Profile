const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const userModel = require('./models/user'); // Ensure this path is correct

const app = express();

// --- DATABASE CONNECTION ---
mongoose.connect('mongodb://localhost:27017/crudApp')
    .then(() => {
        console.log('Connected to MongoDB');
    })
    .catch((err) => {
        console.error('Database connection error:', err);
        // Ensure the app doesn't run if the DB connection fails
        process.exit(1);
    });

// --- MIDDLEWARE ---
app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// --- ROUTES ---

// GET route to show the user creation form (assuming it's 'index.ejs')
app.get('/', (req, res) => {
    res.render('index');
});

// POST route to create a new user
app.post('/create', async (req, res) => {
    try {
        const { name, email, imageUrl } = req.body;
        await userModel.create({
            name,
            email,
            imageUrl
        });
        res.redirect('/read');
    } catch (error) {
        console.error("Error creating user:", error);
        res.status(500).send("Error creating user.");
    }
});

// GET route to display all users
app.get('/read', async (req, res) => {
    try {
        const users = await userModel.find({});
        res.render('read', { users });
    } catch (error) {
        console.error("Failed to fetch users:", error);
        res.status(500).send("Error fetching users from the database.");
    }
});

// --- NEW ROUTES FOR EDIT AND DELETE ---

// GET route to show the edit form for a specific user
app.get('/edit/:id', async (req, res) => {
    try {
        const user = await userModel.findOne({ _id: req.params.id });
        if (!user) {
            return res.status(404).send("User not found.");
        }
        res.render('edit', { user });
    } catch (error) {
        console.error("Error fetching user for edit:", error);
        res.status(500).send("Error fetching user.");
    }
});

// POST route to update a user's data
app.post('/update/:id', async (req, res) => {
    try {
        const { name, email, imageUrl } = req.body;
        await userModel.findOneAndUpdate(
            { _id: req.params.id },
            { name, email, imageUrl },
            { new: true } // This option returns the updated document
        );
        res.redirect('/read');
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).send("Error updating user.");
    }
});

// GET route to delete a user
app.get('/delete/:id', async (req, res) => {
    try {
        await userModel.findOneAndDelete({ _id: req.params.id });
        res.redirect('/read');
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).send("Error deleting user.");
    }
});


// --- START SERVER ---
app.listen(3000, () => {
    console.log('Server is running on port 3000');
});


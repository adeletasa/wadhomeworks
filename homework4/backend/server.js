require('dotenv').config();
const express = require('express');
const pool = require('./database');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const port = process.env.PORT || 3000;

const app = express();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(cookieParser());

//The express.json() function is a built-in middleware function in Express. 
//It parses incoming requests with JSON payloads and is based on body-parser.
app.use(express.json());

//"async and await make promises easier to write"
// async makes a function return a Promise
// The keyword async before a function makes the function return a promise.
// Syntax:  "async(req, res) => {}"
// await makes a function wait for a Promise
// The await keyword can only be used inside an async function.
// The await keyword makes the function pause the execution and wait for a resolved promise before it continues
// Syntax:  "async(req, res) => {let value = await promise}"


// Authentication & JWT

// Check if the JWT secret is configured
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
}

// Create a JWT and store it in a cookie
function createToken(res, userId) {
    const token = jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );

    res.cookie('jwt', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 3600000
    });
}

// JWT authentication middleware
function authenticateToken(req, res, next) {
    const token = req.cookies.jwt;

    if (!token) {
        return res.status(401).json({ error: "Not authenticated" });
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (err) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}

// Register a new user
app.post('/api/signup', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== 'string' || !email.trim() ||
            typeof password !== 'string' || !password ||
            Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({ error: "Invalid email or password" });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check if the user already exists
        const existingUser = await pool.query(
            "SELECT * FROM usertable WHERE email = $1",
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({ error: "User already exists" });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save the user in the database
        const newUser = await pool.query(
            "INSERT INTO usertable(email, password) VALUES ($1, $2) RETURNING id",
            [normalizedEmail, hashedPassword]
        );

        // Create a JWT
        createToken(res, newUser.rows[0].id);

        res.status(201).json({ message: "User registered successfully" });

    } catch (err) {
        console.error(err.message);

        if (err.code === '23505') {
            return res.status(409).json({ error: "User already exists" });
        }

        res.status(500).json({ error: "Registration failed" });
    }
});

// Log in an existing user
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== 'string' || !email.trim() ||
            typeof password !== 'string' || !password ||
            Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({ error: "Invalid email or password" });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find the user in the database
        const result = await pool.query(
            "SELECT * FROM usertable WHERE email = $1",
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        const user = result.rows[0];

        // Compare the password with the stored hash
        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        // Create a JWT
        createToken(res, user.id);

        res.json({ message: "Login successful" });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Login failed" });
    }
});

// Check if the user is authenticated
app.get('/api/auth', authenticateToken, (req, res) => {
    res.json({
        authenticated: true,
        userId: req.user.id
    });
});

// Log out the user
app.post('/api/logout', (req, res) => {
    res.clearCookie('jwt', {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
    });

    res.json({ message: "Logout successful" });
});

// Protect all post routes
app.use('/api/posts', authenticateToken);


// Task 1
app.post('/api/posts', async (req, res) => {
    try {
        console.log("a post request has arrived");
        const post = req.body;

        if (typeof post.body !== 'string' || !post.body.trim() || post.body.length > 200) {
            return res.status(400).json({ error: "Invalid post body" });
        }

        const newpost = await pool.query(
            "INSERT INTO posttable(body) VALUES ($1) RETURNING *",
            [post.body]
        );

        res.json(newpost.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to add post" });
    }
});


// Task 2
app.get('/api/posts', async (req, res) => {
    try {
        console.log("get posts request has arrived");

        const posts = await pool.query(
            "SELECT * FROM posttable ORDER BY created_at DESC"
        );

        res.json(posts.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to fetch posts" });
    }
});



// Task 3
app.get('/api/posts/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const posts = await pool.query(
            "SELECT * FROM posttable WHERE id = $1",
            [id]
        );

        if (posts.rows.length === 0) {
            return res.status(404).json({ error: "Post not found" });
        }

        res.json(posts.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to fetch post" });
    }
});


// Task 4
app.put('/api/posts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const post = req.body;
        console.log("update request has arrived");

        if (typeof post.body !== 'string' || !post.body.trim() || post.body.length > 200) {
            return res.status(400).json({ error: "Invalid post body" });
        }

        const updatepost = await pool.query(
            "UPDATE posttable SET body = $2 WHERE id = $1 RETURNING *",
            [id, post.body]
        );

        if (updatepost.rows.length === 0) {
            return res.status(404).json({ error: "Post not found" });
        }

        res.json(updatepost.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to update post" });
    }
});


// Task 5
app.delete('/api/posts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        //const post = req.body; // we do not need a body for a delete request
        console.log("delete a post request has arrived");

        const deletepost = await pool.query(
            "DELETE FROM posttable WHERE id = $1 RETURNING *",
            [id]
        );

        if (deletepost.rows.length === 0) {
            return res.status(404).json({ error: "Post not found" });
        }

        res.json(deletepost.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to delete post" });
    }
});


// Delete all posts
app.delete('/api/posts', async (req, res) => {
    try {
        console.log("delete all posts request has arrived");

        await pool.query("DELETE FROM posttable");

        res.json({ message: "All posts deleted successfully" });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Failed to delete posts" });
    }
});


app.listen(port, () => {
    console.log("Server is listening to port " + port)
});
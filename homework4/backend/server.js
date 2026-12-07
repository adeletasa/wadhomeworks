const express = require('express');
const pool = require('./database');
const cors = require('cors')
const port = process.env.PORT || 3000;

const app = express();

app.use(cors());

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


/* 
// Task 4
app.put('/api/posts/:id', async(req, res) => {
    try {
        const { id } = req.params;
        const post = req.body;
        console.log("update request has arrived");
        const updatepost = await pool.query(
            "UPDATE posttable SET (title, body, urllink) = ($2, $3, $4) WHERE id = $1", [id, post.title, post.body, post.urllink]
        );
        res.json(updatepost);
    } catch (err) {
        console.error(err.message);
    }
});
 */

/* 
// Task 5
app.delete('/api/posts/:id', async(req, res) => {
    try {
        const { id } = req.params;
        //const post = req.body; // we do not need a body for a delete request
        console.log("delete a post request has arrived");
        const deletepost = await pool.query(
            "DELETE FROM posttable WHERE id = $1", [id]
        );
        res.json(deletepost);
    } catch (err) {
        console.error(err.message);
    }
}); 
*/

app.listen(port, () => {
    console.log("Server is listening to port " + port)
});
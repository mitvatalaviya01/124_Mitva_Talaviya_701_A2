const express = require("express");
const session = require("express-session");
const RedisStore = require("connect-redis")(session);  // ✅ Correct for v6
const redis = require("redis-mock"); // Using redis-mock to avoid real Redis
const bodyParser = require("body-parser");
const path = require("path");

const app = express();

// Use redis-mock directly
const redisClient = redis.createClient();

// Create Redis session store using redis-mock
const redisStore = new RedisStore({ client: redisClient });


// const redisClient = redis.createClient({ legacyMode: true });
// redisClient.connect().catch(console.error);

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Session middleware
app.use(
  session({
    store: redisStore,
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 600000 }
  })
);

// Dummy user
const USER = { username: "admin", password: "1234" };

// Routes
app.get("/", (req, res) => {
  if (req.session.user) {
    res.send(`<h2>Welcome, ${req.session.user.username}!</h2><a href='/logout'>Logout</a>`);
  } else {
    res.render("login");
  }
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === USER.username && password === USER.password) {
    req.session.user = { username };
    return res.redirect("/");
  }
  res.send("<h3>Invalid credentials. <a href='/'>Try again</a></h3>");
});

app.get("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.send("Error logging out");
    }

    // Clear cookie
    res.clearCookie("connect.sid");  // IMPORTANT LINE
    res.redirect("/");
  });
});

// Server listen
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));

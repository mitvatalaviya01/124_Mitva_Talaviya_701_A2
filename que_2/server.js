const express = require("express");
const session = require("express-session");
const FileStore = require("session-file-store")(session);
const bodyParser = require("body-parser");
const path = require("path");

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(
  session({
    store: new FileStore({}),
    secret: "mysecret",
    resave: false,
    saveUninitialized: false,
  })
);

// ✅ Set EJS as view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname));

// Home (Login Page)
app.get("/", (req, res) => {
  if (req.session.username) {
    res.redirect("/welcome");
  } else {
    res.render("login", { errors: {}, data: {} });
  }
});

// Login Handling
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const errors = {};
  const data = { username };

  // Validation
  if (!username) errors.username = "Username is required";
  else if (username.length < 3)
    errors.username = "Username must be at least 3 characters";

  if (!password) errors.password = "Password is required";
  else if (password.length < 3)
    errors.password = "Password must be at least 3 characters";

  if (Object.keys(errors).length > 0) {
    return res.render("login", { errors, data });
  }

  // Authentication
  if (username === "admin" && password === "111") {
    req.session.username = username;
    res.redirect("/welcome");
  } else {
    errors.invalid = "Invalid username or password";
    res.render("login", { errors, data });
  }
});

// Welcome Page
app.get("/welcome", (req, res) => {
  if (req.session.username) {
    res.render("welcome", { username: req.session.username });
  } else {
    res.redirect("/");
  }
});

// Logout
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.redirect("/");
  });
});

app.listen(8000, () => {
  console.log("Server running at http://localhost:8000");
});

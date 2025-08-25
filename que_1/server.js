const express = require("express");
const multer = require("multer");
const bodyparser = require("body-parser");
const path = require("path");
const fs = require("fs");

const app = express();

// Template engine
app.set("view engine", "ejs");
app.use(express.static("uploads"));
app.use(bodyparser.urlencoded({ extended: true }));

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({ storage });

// Routes
app.get("/", (req, res) => {
  res.render("form", { errors: {}, data: {} });
});

app.post(
  "/submit",
  upload.fields([
    { name: "profilePic", maxCount: 1 },
    { name: "otherPics", maxCount: 3 },
  ]),
  (req, res) => {
    const { username, password, confirmPassword, email, gender, hobbies } =
      req.body;
    const errors = {};

    if (!username) errors.username = "Username Required";
    if (!password) errors.password = "Password Required";
    if (password !== confirmPassword)
      errors.confirmPassword = "Passwords do not match";
    if (!email || !email.includes("@")) errors.email = "Valid Email Required";
    if (!gender) errors.gender = "Select gender";
    if (!hobbies) errors.hobbies = "Select at least one hobby";
    if (!req.files["profilePic"]) errors.profilePic = "Profile pic required";

    if (Object.keys(errors).length > 0) {
      return res.render("form", { errors, data: req.body });
    }

    // Generate file for download
    const userData = `
    Username: ${username}
    Email: ${email}
    Gender: ${gender}
    Hobbies: ${Array.isArray(hobbies) ? hobbies.join(", ") : hobbies}
    Profile Pic: ${req.files["profilePic"][0].filename}
    Other Pics: ${
      req.files["otherPics"]
        ? req.files["otherPics"].map((f) => f.filename).join(", ")
        : "None"
    }
    `;

    const filePath = `uploads/${username}_data.txt`;
    fs.writeFileSync(filePath, userData);

    res.render("success", {
      data: req.body,
      profilePic: req.files["profilePic"][0].filename,
      otherPics: req.files["otherPics"]
        ? req.files["otherPics"].map((f) => f.filename)
        : [],
      downloadFile: filePath,
    });
  }
);

// File download route
app.get("/download/:filename", (req, res) => {
  const filePath = path.join(__dirname, "uploads", req.params.filename);
  res.download(filePath);
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));

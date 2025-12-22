const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const User = require("./models/user.js");
const AyushData = require("./models/ayushData.js");
const session = require("express-session");
const sampledata = require("./init/ayushData");
const user = require("./models/user.js");


main().then(() => {console.log("connection successful")})
  .catch(err => console.log(err));

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/SehatSathi");
}


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "/public")));

app.use(session({
  secret: "mysecretkey",   // change to a strong secret
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // set true if using https
}));

app.use((req, res, next) => {
    res.locals.currUser = req.user;  
    next();
});


app.get("/user" ,(req,res) =>{
    res.render("./library/index.ejs");
});
app.get("/user/register",(req,res) =>{
   if (req.session.user) {
    return res.render("./library/main.ejs", { user: req.session.user });
  }
    res.render("./library/register.ejs");
});

app.post("/user", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.send("User already registered!");
    }

    // Hash password
    // const hashedPassword = await bcrypt.hash(password, 10);

    // Save new user
    const newUser = new User({
      name,
      email,
      password,
    });
     
    await newUser.save();
      req.session.user = { name, email };
      res.redirect("/main"); 
     } catch (err) {
    console.log(err);
  }
});

app.get("/user/login", (req, res) => {
  res.render("./library/login.ejs");
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.send("No user found with this email");

    
    if (password !== user.password) return res.send("Invalid credentials");

   /* const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.send("Invalid credentials");*/

    // Save session
    req.session.user = { name: user.name, email: user.email };
    res.redirect("/main");
  } catch (err) {
    console.log(err);
    res.send("Error logging in.");
  }
});

// Main page
app.get("/main", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login"); // force login if not registered/logged in
  }
  res.render("./library/main.ejs", { user: req.session.user });
});

// Logout
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/user");
});



app.get("/ayushLibrary", async (req, res) => {
  try {
    const ayushData = await AyushData.find({});
    res.render("./ayushlib/ayushLib.ejs", { sampledata: ayushData, user: req.session.user });
  } catch (err) {
    console.log(err);
    res.send("Error loading ayush library");
  }
});


app.get("/ayushLibrary/add", (req, res) => {
  res.render("./ayushlib/addAyush.ejs", {user: req.session.user});
});

// Add new Ayush Data - POST route
app.post("/ayushLibrary", async (req, res) => {
    
    
    const newAyushData = new AyushData(req.body.remedi);
    
    await newAyushData.save();
    res.redirect("/ayushLibrary");
  }
);

app.listen(3000, () => {
    console.log("server is listening to port 3000")
});

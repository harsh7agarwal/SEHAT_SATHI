const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const User = require("./models/user.js");
const session = require("express-session");


main().then(() => {console.log("connection successful")})
  .catch(err => console.log(err));

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/SehatSathi");
}


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(express.json());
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

// Health check
app.get("/api/health", (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// Symptom analysis API
app.post("/api/symptom-analyze", (req, res) => {
  try {
    const { message, age, gender, durationDays } = req.body || {};
    const text = (message || "").toLowerCase();

    const findings = [];
    const careSteps = [];
    const urgencyFlags = [];

    const has = (kw) => text.includes(kw);

    // Simple rules (non-diagnostic, informational only)
    if (has("fever") || has("temperature") || has("pyrexia")) {
      findings.push("Fever");
      careSteps.push("Hydrate well (oral rehydration, soups)");
      careSteps.push("Paracetamol 500 mg as needed for fever (if not allergic)");
      if (durationDays >= 3) urgencyFlags.push("Fever >3 days — consult a clinician");
    }

    if (has("cough")) {
      findings.push("Cough");
      careSteps.push("Warm fluids, honey-ginger tea, steam inhalation");
      if (has("breath") || has("shortness")) {
        urgencyFlags.push("Shortness of breath — seek urgent care");
      }
    }

    if (has("cold") || has("runny nose") || has("sneezing")) {
      findings.push("Upper respiratory symptoms");
      careSteps.push("Rest, nasal saline irrigation, avoid cold beverages");
    }

    if (has("headache")) {
      findings.push("Headache");
      careSteps.push("Hydration, adequate sleep, limit screen time");
      if (has("stiff neck") || has("confusion") || has("vomit")) {
        urgencyFlags.push("Severe headache with red flags — urgent evaluation");
      }
    }

    if (has("diarrhea") || has("loose motion")) {
      findings.push("Diarrhea");
      careSteps.push("ORS after each loose stool, light diet (rice/banana)");
      if (durationDays >= 2) urgencyFlags.push("Persistent diarrhea — consider stool test/consultation");
    }

    if (has("chest pain")) {
      findings.push("Chest pain");
      urgencyFlags.push("Chest pain can be serious — seek immediate medical care");
    }

    if (has("rash")) {
      findings.push("Skin rash");
      careSteps.push("Keep area clean and dry; avoid new cosmetics/detergents");
    }

    if (findings.length === 0) {
      careSteps.push("Please describe symptoms (e.g., fever, cough, duration, meds tried)");
    }

    const response = {
      summary: findings.length ? `Possible issues noted: ${findings.join(", ")}` : "Thanks. I need a bit more detail to guide self-care.",
      care: careSteps,
      caution: urgencyFlags,
      disclaimer: "This is not a diagnosis. For emergencies or worrying symptoms, contact a qualified doctor immediately.",
    };

    return res.json(response);
  } catch (e) {
    return res.status(500).json({ error: "Unable to analyze right now" });
  }
});

app.listen(3000, () => {
    console.log("server is listening to port 3000")
});

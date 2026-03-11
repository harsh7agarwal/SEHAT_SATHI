const mongoose = require("mongoose");
const AyushData = require("../models/ayushData.js");
const sampledata = require("./ayushData.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/SehatSathi";

main().then(() => {
    console.log("connected to DB");
}).catch((err) => {
    console.log(err);
});


async function main() {
    await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    await AyushData.deleteMany({});
    await AyushData.insertMany(sampledata.data);
    console.log("data was initialized");
};

initDB();



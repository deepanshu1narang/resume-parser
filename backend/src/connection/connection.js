const mongoose = require('mongoose');

async function connectToDB(url) {
    if(!url)
        throw new Error("url not present");

    try{
        await mongoose.connect(url);

        console.log("connected to DB");
    }
    catch (err) {
        console.log(`connection not estabilished: ${err}`);
    }

}

module.exports = connectToDB;
const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: [true, "username already taken"],
        required: true
    },

    email: {
        type: String,
        unique: [true, "Acount already exists on this email address"],
        required: true
    },

    password: {
        type: String,
        required: true
    },

    name: {
        type: String,
        required: true
    },

    age: {
        type: Number,
        required: false
    }
}, { timestamps: true });

// users ka dada "users" name ki collection me save ho rha hai following UserSchema
const UserModel = mongoose.model("user", UserSchema);

module.exports = UserModel;

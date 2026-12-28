const mongoose = require("mongoose");

const artworkSchema = new mongoose.Schema({

    artworkName: {
        type: String,
        required: true
    },

    image: {
        type: String,
        required: true
    },

    theme: {
        type: String
    },

    description: {
        type: String
    },

    materialsUsed: {
        type: [String]
    },

    artType: {
        type: String
    },

    dateCreated: {
        type: Date
    },

    timeTaken: {
        type: String
    },

    mood: {
        type: String
    },

    inspiration: {
        type: String
    },

    difficulty: {
        type: String
    },

    personalNotes: {
        type: String
    },

    isFavorite: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

module.exports = mongoose.model("Artwork", artworkSchema);
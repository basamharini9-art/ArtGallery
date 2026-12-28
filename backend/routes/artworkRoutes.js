const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const Artwork = require("../models/Artwork");

// Image storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },

    filename: (req, file, cb) => {
        const uniqueName = Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const ext = path.extname(file.originalname).toLowerCase();
        const valid = allowedTypes.test(ext);

        if (valid && file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed!"));
        }
    }
});

// Add new artwork with image
router.post("/", upload.single("image"), async (req, res) => {
    try {
    console.log("Uploaded file:", req.file);

    const artwork = new Artwork({
        ...req.body,
        image: req.file ? "/uploads/" + req.file.filename : ""
    });

        await artwork.save();

        res.status(201).json({
            message: "Artwork added successfully!",
            artwork
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all artworks
router.get("/", async (req, res) => {
    try {
        const artworks = await Artwork.find().sort({ createdAt: -1 });
        res.json(artworks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get artwork by ID
router.get("/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid artwork ID" });
        }

        const artwork = await Artwork.findById(req.params.id);

        if (!artwork) {
            return res.status(404).json({ message: "Artwork not found" });
        }

        res.json(artwork);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update artwork
router.put("/:id", upload.single("image"), async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid artwork ID" });
        }

        const updateData = { ...req.body };

        if (req.file) {
            updateData.image = "/uploads/" + req.file.filename;
        }

        const artwork = await Artwork.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!artwork) {
            return res.status(404).json({ message: "Artwork not found" });
        }

        res.json({
            message: "Artwork updated successfully!",
            artwork
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete artwork
router.delete("/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid artwork ID" });
        }

        const artwork = await Artwork.findByIdAndDelete(req.params.id);

        if (!artwork) {
            return res.status(404).json({ message: "Artwork not found" });
        }

        res.json({ message: "Artwork deleted successfully!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add or remove favourite
router.patch("/:id/favorite", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid artwork ID" });
        }

        const artwork = await Artwork.findById(req.params.id);

        if (!artwork) {
            return res.status(404).json({ message: "Artwork not found" });
        }

        artwork.isFavorite = !artwork.isFavorite;
        await artwork.save();

        res.json({
            message: "Favourite status updated!",
            artwork
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
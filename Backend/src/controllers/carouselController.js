const path = require('path');
const fs = require('fs');
const prisma = require('../../prisma/client');

// Upload slides controller
const uploadSlide = async (req, res) => {
    try {
        const slides = JSON.parse(req.body.slides);
        const files = req.files;

        if (!slides || !files || slides.length !== 3 || files.length !== 3) {
            return res.status(400).json({ message: "Please provide exactly 3 slides with images" });
        }

        // Retrieve existing images
        const existingSlides = await prisma.carouseltable.findMany();
        
        // Store old image paths
        const oldImagePaths = existingSlides.map(slide => path.join(__dirname, '../../', slide.image));

        // Delete all records first
        await prisma.carouseltable.deleteMany();

        // Insert new slides
        const newSlides = await prisma.$transaction(
            slides.map((slide, index) =>
                prisma.carouseltable.create({
                    data: {
                        title: slide.title,
                        description: slide.description,
                        image: `/uploads/images/${files[index].filename}`
                    }
                })
            )
        );

        // Delete old images from server
        oldImagePaths.forEach(imagePath => {
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        });

        res.status(201).json({ message: "Slides uploaded successfully" });
    } catch (error) {
        console.error("Upload Server Error: ", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Get slides controller
const getSlides = async (req, res) => {
    try {
        const slides = await prisma.carouseltable.findMany({
            orderBy: { id: 'desc' },
            take: 3
        });
        res.status(200).json(slides);
    } catch (error) {
        console.error("Fetch Error: ", error);
        res.status(500).json({ message: "Error fetching slides" });
    }
};

module.exports = {
    uploadSlide,
    getSlides
};
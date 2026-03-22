const prisma = require('../../prisma/client');

// Add sponsors controller
const addSponsors = async (req, res) => {
    try {
        // First, clear existing sponsors
        await prisma.sponsors.deleteMany();
    
        const names = Array.isArray(req.body.name) ? req.body.name : [req.body.name];
        const websites = Array.isArray(req.body.website) ? req.body.website : [req.body.website];
        const files = req.files || [];
    
        // Ensure each sponsor gets the correct logo
        const newSponsors = await prisma.$transaction(
            names.map((name, index) =>
                prisma.sponsors.create({
                    data: {
                        name,
                        logo: files[index] ? `/uploads/logos/${files[index].filename}` : null,
                        website: websites[index]
                    }
                })
            )
        );
    
        res.status(201).json({ 
            message: "Sponsors added successfully",
            count: newSponsors.length 
        });
    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Get sponsors controller
const getSponsors = async (req, res) => {
    try {
        const sponsors = await prisma.sponsors.findMany({
            orderBy: { id: 'asc' }
        });
        res.status(200).json(sponsors);
    } catch (error) {
        console.error("Fetch Error:", error);
        res.status(500).json({ message: "Error fetching sponsors" });
    }
};

module.exports = {
    addSponsors,
    getSponsors
};
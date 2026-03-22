const path = require('path');
const fs = require('fs');
const prisma = require('../../prisma/client');

// Upload event image controller
const uploadEventImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No image file provided" });
        }
        
        const imagePath = `/uploads/images/${req.file.filename}`;
        res.json({ imagePath });
    } catch (error) {
        console.error("Upload Error:", error);
        res.status(500).json({ message: "Error uploading image" });
    }
};

// Update events controller
const updateEvents = async (req, res) => {
    try {
        const { events } = req.body;

        // First, clear existing events
        await prisma.events.deleteMany();
        
        const newEvents = await prisma.$transaction(
            events.map(event => 
                prisma.events.create({
                    data: {
                        title: event.title,
                        date: new Date(event.date),
                        location: event.location,
                        participants: event.participants,
                        prize_pool: event.prize_pool,
                        entry_fee: event.entry_fee,
                        categories: event.categories,
                        about: event.about,
                        image: event.image,
                        rules_guidelines: event.rules_guidelines,
                        registration_start: event.registration_start ? new Date(event.registration_start) : null,
                        registration_end: event.registration_end ? new Date(event.registration_end) : null,
                        event_start: event.event_start ? new Date(event.event_start) : null,
                        event_end: event.event_end ? new Date(event.event_end) : null
                    }
                })
            )
        );
        
        res.status(200).json({ 
            message: "Events updated successfully",
            count: newEvents.length 
        });
    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Get events controller
const getEvents = async (req, res) => {
    try {
        const events = await prisma.events.findMany({
            orderBy: { id: 'asc' }
        });
        res.status(200).json(events);
    } catch (error) {
        console.error("Fetch Error:", error);
        res.status(500).json({ message: "Error fetching events" });
    }
};

// Get single event controller
const getEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const event = await prisma.events.findUnique({ where: { id: parseInt(id) } });
        
        if (!event) {
            return res.status(404).json({ message: "Event not found" });
        }
        
        res.status(200).json(event);
    } catch (error) {
        console.error("Fetch Error:", error);
        res.status(500).json({ message: "Error fetching event" });
    }
};

// Delete event controller
const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Get the event image path before deleting
        const event = await prisma.events.findUnique({ where: { id: parseInt(id) }, select: { image: true } });

        // Delete the event from database
        await prisma.events.delete({ where: { id: parseInt(id) } });

        // If the event had an uploaded image, delete it from the uploads folder
        if (event && event.image && event.image.startsWith('/uploads/')) {
            const imagePath = path.join(__dirname, '../../', event.image);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        res.status(200).json({ message: "Event deleted successfully" });
    } catch (error) {
        console.error("Delete Error:", error);
        res.status(500).json({ message: "Error deleting event" });
    }
};

module.exports = {
    uploadEventImage,
    updateEvents,
    getEvents,
    getEvent,
    deleteEvent
};
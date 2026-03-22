const prisma = require('../../prisma/client');
const { sendEmail } = require('../config/email');
const emailTemplates = require('../utils/emailTemplates');

// Register for event controller
const registerEvent = async (req, res) => {
    try {
        const {
            teamName,
            leaderName,
            leaderEmail,
            leaderPhone,
            members,
            category,
            projectName,
            projectDescription,
            githubRepo,
            linkedinProfile
        } = req.body;

        // Get the file path if a file was uploaded
        const projectProposalPath = req.file ? `/uploads/proposals/${req.file.filename}` : null;

        // Get event name from category if possible
        let eventName = category;
        try {
            const event = await prisma.events.findFirst({
                where: { categories: { contains: category } },
                select: { title: true }
            });
            if (event) eventName = event.title;
        } catch (error) {
            console.error("Error fetching event name:", error);
        }

        // Insert into database
        const newRegistration = await prisma.eventdata.create({
            data: {
                team_name: teamName,
                team_leader_name: leaderName,
                team_leader_email: leaderEmail,
                team_leader_phone: leaderPhone,
                members,
                category,
                project_name: projectName,
                project_description: projectDescription,
                github: githubRepo,
                linkedin: linkedinProfile,
                project_proposal: projectProposalPath
            }
        });
        
        // Send event registration confirmation email
        await sendEmail(
            leaderEmail,
            `Event Registration Confirmation: ${eventName}`,
            emailTemplates.eventRegistration(leaderName, eventName)
        );
        
        res.status(201).json({ 
            message: 'Registration successful',
            id: newRegistration.id
        });
    } catch (error) {
        console.error('Server error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Get all event registrations controller
const getRegistrations = async (req, res) => {
    try {
        const registrations = await prisma.eventdata.findMany();
        res.status(200).json(registrations);
    } catch (error) {
        console.error('Database error:', error);
        res.status(500).json({ error: 'Failed to fetch registrations' });
    }
};

module.exports = {
    registerEvent,
    getRegistrations
};
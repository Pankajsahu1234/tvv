const prisma = require('../../prisma/client');
const { sendEmail } = require('../config/email');
const emailTemplates = require('../utils/emailTemplates');

// Join us controller
const joinUs = async (req, res) => {
    try {
        const {
            fullName,
            email,
            phone,
            collegeName,
            courseStream,
            yearOfStudy,
            skills,
            interests,
            motivation,
            githubUrl,
            linkedinUrl,
            websiteUrl,
            teamPreferences,
        } = req.body;

        // Check if the record already exists
        const existing = await prisma.join_us.findFirst({
            where: {
                OR: [{ email }, { phone }]
            }
        });
        
        if (existing) {
            return res.status(400).json({ error: "User with this email or phone already exists." });
        }
        
        await prisma.join_us.create({
            data: {
                full_name: fullName,
                email,
                phone,
                college_name: collegeName,
                course_stream: courseStream,
                year_of_study: yearOfStudy,
                skills: skills, // Assuming JSON
                interests: interests, // Assuming JSON
                motivation,
                github_url: githubUrl,
                linkedin_url: linkedinUrl,
                website_url: websiteUrl,
                team_preferences: teamPreferences // Assuming JSON
            }
        });
        
        // Send join us confirmation email
        await sendEmail(
            email,
            "Thank You for Your Interest in Joining Us!",
            emailTemplates.joinUs(fullName)
        );
        
        res.status(200).json({ message: "Data saved successfully." });
    } catch (error) {
        console.error("Error inserting data:", error);
        res.status(500).json({ error: "Failed to save data to the database." });
    }
};

// Get join us data controller
const getJoinUsData = async (req, res) => {
    try {
        const data = await prisma.join_us.findMany();
        res.status(200).json(data);
    } catch (error) {
        console.error("Error fetching data:", error);
        res.status(500).json({ error: "Failed to fetch data from join_us table" });
    }
};

module.exports = {
    joinUs,
    getJoinUsData
};
const imagekit = require('../config/imagekit');
const multer = require('multer');
const path = require('path');

// Multer memory storage for temporary file handling
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedTypes = {
        'image': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
        'video': ['.mp4', '.avi', '.mov', '.mkv'],
        'document': ['.pdf', '.doc', '.docx', '.ppt', '.pptx'],
        'all': []
    };

    const ext = path.extname(file.originalname).toLowerCase();
    const category = req.body.category || 'all';

    if (category === 'all' || allowedTypes[category]?.length === 0 || allowedTypes[category]?.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid file type for category ${category}. Allowed: ${allowedTypes[category]?.join(', ')}`));
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB max file size
    }
});

// Upload single file to ImageKit
const uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file provided'
            });
        }

        const { folder = 'uploads', fileName } = req.body;

        // Upload to ImageKit
        const result = await imagekit.upload({
            file: req.file.buffer,
            fileName: fileName || req.file.originalname,
            folder: folder,
            useUniqueFileName: true,
            tags: [folder, req.body.category || 'general']
        });

        res.status(200).json({
            success: true,
            message: 'File uploaded successfully',
            data: {
                fileId: result.fileId,
                fileName: result.name,
                filePath: result.filePath,
                url: result.url,
                thumbnailUrl: result.thumbnailUrl,
                fileType: result.fileType,
                size: result.size
            }
        });

    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload file',
            error: error.message
        });
    }
};

// Upload multiple files to ImageKit
const uploadMultipleFiles = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files provided'
            });
        }

        const { folder = 'uploads' } = req.body;
        const uploadPromises = req.files.map(file =>
            imagekit.upload({
                file: file.buffer,
                fileName: file.originalname,
                folder: folder,
                useUniqueFileName: true,
                tags: [folder, req.body.category || 'general']
            })
        );

        const results = await Promise.all(uploadPromises);

        const uploadedFiles = results.map(result => ({
            fileId: result.fileId,
            fileName: result.name,
            filePath: result.filePath,
            url: result.url,
            thumbnailUrl: result.thumbnailUrl,
            fileType: result.fileType,
            size: result.size
        }));

        res.status(200).json({
            success: true,
            message: 'Files uploaded successfully',
            data: uploadedFiles
        });

    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload files',
            error: error.message
        });
    }
};

// Delete file from ImageKit
const deleteFile = async (req, res) => {
    try {
        const { fileId } = req.params;

        if (!fileId) {
            return res.status(400).json({
                success: false,
                message: 'File ID is required'
            });
        }

        await imagekit.deleteFile(fileId);

        res.status(200).json({
            success: true,
            message: 'File deleted successfully'
        });

    } catch (error) {
        console.error('Delete Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete file',
            error: error.message
        });
    }
};

// Get ImageKit authentication parameters for frontend
const getAuthParams = async (req, res) => {
    try {
        const authenticationParameters = imagekit.getAuthenticationParameters();
        
        res.status(200).json({
            success: true,
            data: authenticationParameters
        });

    } catch (error) {
        console.error('Auth Params Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get authentication parameters',
            error: error.message
        });
    }
};

module.exports = {
    upload,
    uploadFile,
    uploadMultipleFiles,
    deleteFile,
    getAuthParams
};

const express = require('express');
const router = express.Router();
const { upload, uploadFile, uploadMultipleFiles, deleteFile, getAuthParams } = require('../controllers/uploadController');

// Upload single file
router.post('/upload', upload.single('file'), uploadFile);

// Upload multiple files
router.post('/upload-multiple', upload.array('files', 10), uploadMultipleFiles);

// Delete file
router.delete('/delete/:fileId', deleteFile);

// Get ImageKit auth params for frontend direct upload
router.get('/auth', getAuthParams);

module.exports = router;

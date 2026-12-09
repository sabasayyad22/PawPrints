const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const MedicalRecord = require('../models/MedicalRecord');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const Pet = require('../models/Pet');

const uploadDir = path.join(__dirname, '../uploads/medical');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + path.extname(file.originalname).toLowerCase())
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (req, file, cb) => (file.mimetype === 'application/pdf' || ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) ? cb(null, true) : cb(new Error('Unexpected file type')) });

router.get('/:petId', auth, async (req, res) => {
  try {
    const pet = await Pet.findOne({ _id: req.params.petId, owner: req.user.id });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    const records = await MedicalRecord.find({ pet: req.params.petId, user: req.user.id }).sort({ date: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, upload.single('file'), async (req, res) => {
  try {
    const pet = await Pet.findOne({ _id: req.body.pet, owner: req.user.id });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    const recordData = { ...req.body, date: req.body.date || undefined, user: req.user.id };
    if (req.file) recordData.fileUrl = `/private/medical/${req.file.filename}`;
    const record = new MedicalRecord(recordData);
    await record.save();
    res.status(201).json(record);
  } catch (err) {
    res.status(err.message === 'Unexpected file type' || err.code === 'LIMIT_FILE_SIZE' ? 400 : 500).json({ message: err.message });
  }
});


router.get('/file/:id', auth, async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ _id: req.params.id, user: req.user.id });
    if (!record || !record.fileUrl) return res.status(404).json({ message: 'File not found' });
    const filename = path.basename(record.fileUrl);
    const filePath = path.join(uploadDir, filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'Stored file is unavailable' });
    return res.sendFile(filePath);
  } catch (err) {
    return res.status(500).json({ message: 'Unable to retrieve file' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const record = await MedicalRecord.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!record) return res.status(404).json({ message: 'Record not found' });
    if (record.fileUrl) { const stored = path.join(uploadDir, path.basename(record.fileUrl)); if (fs.existsSync(stored)) fs.unlinkSync(stored); }
    res.json({ message: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

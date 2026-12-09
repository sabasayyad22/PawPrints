const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Pet = require('../models/Pet');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const Vaccination = require('../models/Vaccination');
const Diagnosis = require('../models/Diagnosis');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');

const uploadDir = path.join(__dirname, '../uploads/pets');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + path.extname(file.originalname).toLowerCase())
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype) ? cb(null, true) : cb(new Error('Unexpected file type')) });

// Get all pets for user
router.get('/', auth, async (req, res) => {
  try {
    const pets = await Pet.find({ owner: req.user.id });
    res.json(pets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add pet
router.post('/', auth, upload.single('photo'), async (req, res) => {
  try {
    const petData = { ...req.body, owner: req.user.id };
    if (req.file) petData.photo = `/uploads/pets/${req.file.filename}`;
    const pet = new Pet(petData);
    await pet.save();
    res.status(201).json(pet);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update pet
router.put('/:id', auth, upload.single('photo'), async (req, res) => {
  try {
    const updateData = { ...req.body };
    delete updateData.owner;
    delete updateData._id;
    if (req.file) updateData.photo = `/uploads/pets/${req.file.filename}`;
    const pet = await Pet.findOneAndUpdate({ _id: req.params.id, owner: req.user.id }, updateData, { new: true });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    res.json(pet);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete pet
router.delete('/:id', auth, async (req, res) => {
  try {
    const pet = await Pet.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    const records = await MedicalRecord.find({ pet: pet._id, user: req.user.id });
    records.forEach(record => { if (record.fileUrl) { const file = path.join(__dirname, '../uploads/medical', path.basename(record.fileUrl)); if (fs.existsSync(file)) fs.unlinkSync(file); } });
    if (pet.photo) { const photo = path.join(uploadDir, path.basename(pet.photo)); if (fs.existsSync(photo)) fs.unlinkSync(photo); }
    await Promise.all([
      Vaccination.deleteMany({ pet: pet._id, user: req.user.id }),
      Diagnosis.deleteMany({ pet: pet._id, user: req.user.id }),
      Appointment.deleteMany({ pet: pet._id, user: req.user.id }),
      MedicalRecord.deleteMany({ pet: pet._id, user: req.user.id })
    ]);
    res.json({ message: 'Pet and related health records deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

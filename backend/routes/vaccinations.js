const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Vaccination = require('../models/Vaccination');
const Pet = require('../models/Pet');

router.get('/:petId', auth, async (req, res) => {
  try {
    const vaccinations = await Vaccination.find({ pet: req.params.petId, user: req.user.id }).sort({ nextDueDate: 1 });
    res.json(vaccinations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const pet = await Pet.findOne({ _id: req.body.pet, owner: req.user.id });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    const vaccination = new Vaccination({ pet: pet._id, vaccineName: req.body.vaccineName, dateAdministered: req.body.dateAdministered || undefined, nextDueDate: req.body.nextDueDate || undefined, veterinarian: req.body.veterinarian, notes: req.body.notes, user: req.user.id });
    await vaccination.save();
    res.status(201).json(vaccination);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const allowed = ['vaccineName', 'dateAdministered', 'nextDueDate', 'veterinarian', 'notes'];
    const updates = Object.fromEntries(allowed.filter(key => req.body[key] !== undefined).map(key => [key, req.body[key]]));
    const vaccination = await Vaccination.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, updates, { new: true, runValidators: true });
    if (!vaccination) return res.status(404).json({ message: 'Vaccination record not found' });
    res.json(vaccination);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const vaccination = await Vaccination.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!vaccination) return res.status(404).json({ message: 'Vaccination record not found' });
    res.json({ message: 'Vaccination record deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get upcoming reminders (next 30 days)
router.get('/reminders/upcoming', auth, async (req, res) => {
  try {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    const reminders = await Vaccination.find({
      user: req.user.id,
      nextDueDate: { $lte: thirtyDaysFromNow }
    }).populate('pet', 'name');
    res.json(reminders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

const express = require('express');
const { nanoid } = require('nanoid');
const Resume  = require('../models/Resume');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// ── Public: get by shareId (no auth) ─────────────────────────────────────
// IMPORTANT: This must be defined BEFORE /:id routes to avoid conflicts
router.get('/share/:shareId', async (req, res) => {
  try {
    const resume = await Resume.findOne({
      shareId:      req.params.shareId,
      shareEnabled: true,
    });
    if (!resume) return res.status(404).json({ message: 'Resume not found or sharing disabled.' });
    res.json({ resume });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// All routes below require auth
router.use(verifyToken);

// GET /api/resumes — list user's resumes
router.get('/', async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id })
      .select('-versions -data')  // lean list, no heavy fields
      .sort({ updatedAt: -1 });
    res.json({ resumes });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/resumes — create new resume
router.post('/', async (req, res) => {
  try {
    const { title, data, template, color } = req.body;
    const resume = await Resume.create({
      userId: req.user.id,
      title:  title || 'Untitled Resume',
      data:   data  || {},
      template,
      color,
    });
    res.status(201).json({ resume });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/resumes/:id — get one full resume
router.get('/:id', async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found.' });
    res.json({ resume });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT /api/resumes/:id — update resume + push version snapshot
router.put('/:id', async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found.' });

    const { title, data, template, color } = req.body;

    // Push current data as a version snapshot before overwriting
    if (resume.data && Object.keys(resume.data).length > 0) {
      resume.versions.push({ data: resume.data, savedAt: new Date() });
      // Keep only last 5 versions
      if (resume.versions.length > 5) {
        resume.versions = resume.versions.slice(-5);
      }
    }

    if (title    !== undefined) resume.title    = title;
    if (data     !== undefined) resume.data     = data;
    if (template !== undefined) resume.template = template;
    if (color    !== undefined) resume.color    = color;

    await resume.save();
    res.json({ resume });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/resumes/:id
router.delete('/:id', async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found.' });
    res.json({ message: 'Resume deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/resumes/:id/duplicate
router.post('/:id/duplicate', async (req, res) => {
  try {
    const original = await Resume.findOne({ _id: req.params.id, userId: req.user.id });
    if (!original) return res.status(404).json({ message: 'Resume not found.' });

    const copy = await Resume.create({
      userId:   req.user.id,
      title:    `${original.title} (Copy)`,
      data:     original.data,
      template: original.template,
      color:    original.color,
    });
    res.status(201).json({ resume: copy });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/resumes/:id/share — toggle sharing, return shareId
router.post('/:id/share', async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found.' });

    if (!resume.shareEnabled) {
      // Enable sharing — generate shareId if needed
      if (!resume.shareId) resume.shareId = nanoid(10);
      resume.shareEnabled = true;
    } else {
      resume.shareEnabled = false;
    }

    await resume.save();
    res.json({ shareEnabled: resume.shareEnabled, shareId: resume.shareId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/resumes/:id/versions — list version history
router.get('/:id/versions', async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user.id })
      .select('versions');
    if (!resume) return res.status(404).json({ message: 'Resume not found.' });
    res.json({ versions: resume.versions });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;

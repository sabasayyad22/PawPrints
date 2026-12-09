const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ForumPost = require('../models/ForumPost');

router.get('/', async (req, res) => {
  try {
    const posts = await ForumPost.find().populate('author', 'name').populate('comments.author', 'name').sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const content = String(req.body.content || '').trim();
    if (!title || title.length > 140 || !content || content.length > 5000) return res.status(400).json({ message: 'Enter a title and content within the allowed length' });
    const post = new ForumPost({ title, content, category: req.body.category, author: req.user.id });
    await post.save();
    await post.populate('author', 'name');
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/comment', auth, async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const content = String(req.body.content || '').trim();
    if (!content || content.length > 1000) return res.status(400).json({ message: 'Comment must be between 1 and 1000 characters' });
    post.comments.push({ author: req.user.id, content });
    await post.save();
    await post.populate('author', 'name');
    await post.populate('comments.author', 'name');
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const alreadyLiked = post.likes.some(id => id.equals(req.user.id));
    if (!alreadyLiked) post.likes.push(req.user.id);
    else post.likes = post.likes.filter(id => !id.equals(req.user.id));
    await post.save();
    res.json({ likes: post.likes.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await ForumPost.findOneAndDelete({ _id: req.params.id, author: req.user.id });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

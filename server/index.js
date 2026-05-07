const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const POSTS_FILE = path.join(__dirname, 'data', 'posts.json');

app.use(cors());
app.use(express.json());
app.use('/admin', express.static(path.join(__dirname, 'public')));

async function readPosts() {
  try {
    const data = await fs.readFile(POSTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writePosts(posts) {
  await fs.writeFile(POSTS_FILE, JSON.stringify(posts, null, 2));
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// Public: list published posts (publishDate <= now)
app.get('/api/posts', async (req, res) => {
  const posts = await readPosts();
  const now = new Date().toISOString();
  const published = posts
    .filter(p => p.publishDate <= now)
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate));
  res.json(published);
});

// Public: get single published post by slug
app.get('/api/posts/:slug', async (req, res) => {
  const posts = await readPosts();
  const now = new Date().toISOString();
  const post = posts.find(p => p.slug === req.params.slug && p.publishDate <= now);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json(post);
});

// Admin: list all posts including scheduled
app.get('/api/admin/posts', async (req, res) => {
  const posts = await readPosts();
  res.json(posts.sort((a, b) => b.publishDate.localeCompare(a.publishDate)));
});

// Admin: create post
app.post('/api/admin/posts', async (req, res) => {
  const { title, slug, excerpt, content, publishDate } = req.body;
  if (!title || !content || !publishDate) {
    return res.status(400).json({ error: 'title, content, and publishDate are required' });
  }
  const posts = await readPosts();
  const finalSlug = slug || slugify(title);
  if (posts.find(p => p.slug === finalSlug)) {
    return res.status(409).json({ error: 'A post with this slug already exists' });
  }
  const now = new Date().toISOString();
  const post = {
    id: uuidv4(),
    title,
    slug: finalSlug,
    excerpt: excerpt || '',
    content,
    publishDate,
    createdAt: now,
    updatedAt: now
  };
  posts.push(post);
  await writePosts(posts);
  res.status(201).json(post);
});

// Admin: update post
app.put('/api/admin/posts/:id', async (req, res) => {
  const posts = await readPosts();
  const index = posts.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Post not found' });
  const { title, slug, excerpt, content, publishDate } = req.body;
  const newSlug = slug || posts[index].slug;
  if (newSlug !== posts[index].slug && posts.find(p => p.slug === newSlug && p.id !== req.params.id)) {
    return res.status(409).json({ error: 'A post with this slug already exists' });
  }
  posts[index] = {
    ...posts[index],
    title: title ?? posts[index].title,
    slug: newSlug,
    excerpt: excerpt ?? posts[index].excerpt,
    content: content ?? posts[index].content,
    publishDate: publishDate ?? posts[index].publishDate,
    updatedAt: new Date().toISOString()
  };
  await writePosts(posts);
  res.json(posts[index]);
});

// Admin: delete post
app.delete('/api/admin/posts/:id', async (req, res) => {
  const posts = await readPosts();
  const index = posts.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Post not found' });
  posts.splice(index, 1);
  await writePosts(posts);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Blog CMS running at http://localhost:${PORT}`);
  console.log(`Admin panel at   http://localhost:${PORT}/admin`);
});

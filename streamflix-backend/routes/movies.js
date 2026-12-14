import { Router } from 'express';
import requireAuth from '../middleware/auth.js';

const router = Router();
const CATEGORIES = new Set(['top_rated', 'upcoming', 'popular', 'now_playing']);

// The TMDB token stays on the server; the browser never sees it
async function tmdb(path, res, next) {
  try {
    const r = await fetch(`https://api.themoviedb.org/3${path}`, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
      },
    });
    if (!r.ok) {
      return res
        .status(r.status === 404 ? 404 : 502)
        .json({ message: 'Could not fetch movie data' });
    }
    res.json(await r.json());
  } catch (err) {
    next(err);
  }
}

router.use(requireAuth);

router.get('/category/:category', (req, res, next) => {
  const { category } = req.params;
  if (!CATEGORIES.has(category)) return res.status(400).json({ message: 'Invalid category' });
  tmdb(`/movie/${category}?language=en-US&page=1`, res, next);
});

router.get('/:id/videos', (req, res, next) => {
  const { id } = req.params;
  if (!/^\d+$/.test(id)) return res.status(400).json({ message: 'Invalid movie id' });
  tmdb(`/movie/${id}/videos?language=en-US`, res, next);
});

export default router;

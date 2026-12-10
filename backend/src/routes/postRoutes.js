import { Router } from 'express';
import { uploadImage } from '../middleware/upload.js';
import { validatePost } from '../middleware/validatePost.js';
import {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
} from '../controllers/postController.js';

const router = Router();

router.get('/', getPosts);
router.get('/:id', getPost);
router.post('/', uploadImage, validatePost({ requireImage: true }), createPost);
router.put('/:id', uploadImage, validatePost({ requireImage: false }), updatePost);
router.delete('/:id', deletePost);

export default router;

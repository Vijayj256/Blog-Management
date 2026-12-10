import { useNavigate } from 'react-router-dom';
import { createPost } from '../api/posts.js';
import PostForm from '../components/PostForm.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function CreatePost() {
  const navigate = useNavigate();
  const notify = useToast();

  async function handleSubmit(values) {
    const post = await createPost(values);
    notify('Post published');
    navigate(`/posts/${post.id}`);
  }

  return (
    <section className="page-narrow">
      <p className="eyebrow">New post</p>
      <h1 className="page-title">Write a new post</h1>
      <PostForm onSubmit={handleSubmit} submitLabel="Publish post" cancelTo="/" />
    </section>
  );
}

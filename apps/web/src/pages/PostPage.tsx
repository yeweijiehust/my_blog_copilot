import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { apiClient } from "../lib/apiClient";

function PostPage() {
  const { slug } = useParams();

  const {
    data: post,
    isLoading,
    isError
  } = useQuery({
    queryKey: ["post", slug],
    queryFn: () => apiClient.getPost(slug ?? ""),
    enabled: Boolean(slug)
  });

  if (!slug) {
    return (
      <section className="card">
        <p>No slug provided.</p>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="card">
        <p>Loading post…</p>
      </section>
    );
  }

  if (isError || !post) {
    return (
      <section className="card">
        <p>We couldn&apos;t find that post.</p>
        <Link to="/">Return home</Link>
      </section>
    );
  }

  return (
    <article className="card post-detail">
      <div className="post-meta">
        <span className={`status-pill ${post.status}`}>
          {post.status === "published" ? "Published" : "Draft"}
        </span>
        {post.publishedAt && (
          <time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleString()}</time>
        )}
      </div>
      <h1>{post.title}</h1>
      <div className="tag-list">
        {post.tags.map((tag) => (
          <span key={tag} className="tag">
            #{tag}
          </span>
        ))}
      </div>
      <div className="post-content">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
      </div>
      <footer className="post-footer">
        <Link to="/">← Back to posts</Link>
      </footer>
    </article>
  );
}

export default PostPage;

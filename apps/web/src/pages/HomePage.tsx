import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { apiClient, PostSummary, SiteSettings } from "../lib/apiClient";

function HomePage() {
  const { data: health, isLoading: isHealthLoading, isError: healthError } = useQuery<{
    status: string;
    timestamp: string;
  }>({
    queryKey: ["health"],
    queryFn: apiClient.health,
    refetchInterval: 30_000
  });

  const {
    data: posts,
    isLoading: postsLoading,
    isError: postsError
  } = useQuery<PostSummary[]>({
    queryKey: ["posts"],
    queryFn: () => apiClient.listPosts()
  });

  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ["settings"],
    queryFn: apiClient.getSettings
  });

  return (
    <section className="card">
      <header className="page-header">
        <div>
          <p className="eyebrow">Welcome back 👋</p>
          <h1>{settings?.siteTitle ?? "Personal Blog"}</h1>
          {settings?.tagline && <p className="tagline">{settings.tagline}</p>}
        </div>
        <div className="status-box">
          <span>API status</span>
          {isHealthLoading && <strong>Checking…</strong>}
          {healthError && <strong className="status-badge danger">Offline</strong>}
          {health && (
            <strong className="status-badge success">
              {health.status} @ {new Date(health.timestamp).toLocaleTimeString()}
            </strong>
          )}
        </div>
      </header>

      <div className="post-list">
        {postsLoading && <p>Loading posts…</p>}
        {postsError && <p>Unable to load posts. Ensure the API server is running.</p>}
        {!postsLoading && !postsError && posts && posts.length === 0 && (
          <p>No posts yet. Use the Admin view to create your first draft.</p>
        )}
        {!postsLoading &&
          !postsError &&
          posts?.map((post) => (
            <article key={post.id} className="post-card">
              <div className="post-meta">
                <span className={`status-pill ${post.status}`}>
                  {post.status === "published" ? "Published" : "Draft"}
                </span>
                {post.publishedAt && (
                  <time dateTime={post.publishedAt}>
                    {new Date(post.publishedAt).toLocaleDateString()}
                  </time>
                )}
              </div>
              <h2>
                <Link to={`/posts/${post.slug}`}>{post.title}</Link>
              </h2>
              {post.summary && <p>{post.summary}</p>}
              <div className="tag-list">
                {post.tags.map((tag) => (
                  <span key={tag} className="tag">
                    #{tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
      </div>
    </section>
  );
}

export default HomePage;

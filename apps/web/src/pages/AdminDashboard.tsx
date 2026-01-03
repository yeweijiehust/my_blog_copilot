import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { apiClient, PostDetail, PostSummary, SiteSettings } from "../lib/apiClient";
import { auth } from "../lib/auth";

const DRAFT_STORAGE_KEY = "blog_admin_draft";

type PostFormState = {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  tags: string;
  status: "draft" | "published";
  coverImage: string;
  content: string;
};

type PostPayload = {
  title: string;
  slug?: string;
  summary?: string;
  status: "draft" | "published";
  coverImage?: string;
  content: string;
  tags: string[];
};

type SettingsFormState = {
  siteTitle: string;
  tagline: string;
  bioMarkdown: string;
  twitter: string;
  github: string;
};

const initialFormState: PostFormState = {
  title: "",
  slug: "",
  summary: "",
  tags: "",
  status: "draft",
  coverImage: "",
  content: ""
};

const initialSettingsState: SettingsFormState = {
  siteTitle: "",
  tagline: "",
  bioMarkdown: "",
  twitter: "",
  github: ""
};

const getStorage = () => {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage;
};

function AdminDashboard() {
  const queryClient = useQueryClient();
  const [formState, setFormState] = useState<PostFormState>(initialFormState);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isAuthed, setIsAuthed] = useState(auth.isAuthenticated());
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [settingsState, setSettingsState] = useState<SettingsFormState>(initialSettingsState);
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);

  const { data: posts, isLoading: postsLoading } = useQuery<PostSummary[]>({
    queryKey: ["posts"],
    queryFn: () => apiClient.listPosts(),
    enabled: isAuthed
  });

  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ["settings"],
    queryFn: apiClient.getSettings,
    enabled: isAuthed
  });

  const stats = useMemo(() => {
    const total = posts?.length ?? 0;
    const published = posts?.filter((post) => post.status === "published").length ?? 0;
    const drafts = total - published;
    return { total, published, drafts };
  }, [posts]);

  useEffect(() => {
    if (settings) {
      setSettingsState({
        siteTitle: settings.siteTitle,
        tagline: settings.tagline ?? "",
        bioMarkdown: settings.bioMarkdown ?? "",
        twitter: settings.twitter ?? "",
        github: settings.github ?? ""
      });
    }
  }, [settings]);

  useEffect(() => {
    if (!isAuthed) return;
    const stored = getStorage()?.getItem(DRAFT_STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as PostFormState;
        setFormState({ ...initialFormState, ...parsed });
      } catch {
        // ignore parse errors
      }
    }
  }, [isAuthed]);

  useEffect(() => {
    if (!isAuthed) return;
    const timeout = window.setTimeout(() => {
      getStorage()?.setItem(DRAFT_STORAGE_KEY, JSON.stringify(formState));
    }, 600);

    return () => window.clearTimeout(timeout);
  }, [formState, isAuthed]);

  const loginMutation = useMutation({
    mutationFn: (pwd: string) => apiClient.login(pwd),
    onSuccess: ({ token }) => {
      auth.setToken(token);
      setIsAuthed(true);
      setPassword("");
      setLoginError(null);
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: () => {
      setLoginError("密码不正确，请再试一次。");
    }
  });

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }: { id?: string; payload: PostPayload }) => {
      if (id) {
        return apiClient.updatePost(id, payload);
      }
      return apiClient.createPost(payload);
    },
    onSuccess: (post: PostDetail) => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      setFormState({
        id: post.id,
        title: post.title,
        slug: post.slug,
        summary: post.summary ?? "",
        tags: post.tags.join(", "),
        status: post.status,
        coverImage: post.coverImage ?? "",
        content: post.content
      });
      setUploadMessage("内容已保存。");
      setTimeout(() => setUploadMessage(null), 2500);
    }
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => apiClient.uploadMedia(file),
    onSuccess: (response) => {
      setFormState((prev) => ({ ...prev, coverImage: response.url }));
      setUploadMessage("上传成功，图片已填入封面地址。");
      setTimeout(() => setUploadMessage(null), 2500);
    },
    onError: () => {
      setUploadMessage("上传失败，请重试。");
      setTimeout(() => setUploadMessage(null), 3000);
    }
  });

  const normalizeSettingsPayload = (state: SettingsFormState): SiteSettings => ({
    siteTitle: state.siteTitle,
    tagline: state.tagline || undefined,
    bioMarkdown: state.bioMarkdown || undefined,
    twitter: state.twitter || undefined,
    github: state.github || undefined
  });

  const settingsMutation = useMutation({
    mutationFn: () => apiClient.updateSettings(normalizeSettingsPayload(settingsState)),
    onSuccess: (data) => {
      setSettingsState({
        siteTitle: data.siteTitle,
        tagline: data.tagline ?? "",
        bioMarkdown: data.bioMarkdown ?? "",
        twitter: data.twitter ?? "",
        github: data.github ?? ""
      });
      setSettingsMessage("站点设置已保存。");
      setTimeout(() => setSettingsMessage(null), 2500);
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
    onError: () => {
      setSettingsMessage("保存失败，请稍后重试。");
      setTimeout(() => setSettingsMessage(null), 3000);
    }
  });

  const loadPost = async (post: PostSummary) => {
    const detail = await apiClient.getPost(post.slug);
    setFormState({
      id: detail.id,
      title: detail.title,
      slug: detail.slug,
      summary: detail.summary ?? "",
      tags: detail.tags.join(", "),
      status: detail.status,
      coverImage: detail.coverImage ?? "",
      content: detail.content
    });
  };

  const clearDraft = () => {
    getStorage()?.removeItem(DRAFT_STORAGE_KEY);
  };

  const resetForm = () => {
    clearDraft();
    setFormState(initialFormState);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const tags = formState.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const payload: PostPayload = {
      title: formState.title,
      slug: formState.slug || undefined,
      summary: formState.summary || undefined,
      status: formState.status,
      coverImage: formState.coverImage || undefined,
      content: formState.content,
      tags
    };

    saveMutation.mutate({ id: formState.id, payload });
  };

  const handleLogout = () => {
    auth.clearToken();
    setIsAuthed(false);
    resetForm();
    setSettingsState(initialSettingsState);
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) {
      uploadMutation.mutate(event.target.files[0]);
    }
  };

  const handleSettingsSubmit = (event: FormEvent) => {
    event.preventDefault();
    settingsMutation.mutate();
  };

  if (!isAuthed) {
    return (
      <section className="card admin-card">
        <header className="page-header">
          <div>
            <p className="eyebrow">Admin</p>
            <h1>登录后台</h1>
            <p>输入 `.env` 中配置的密码即可获取本地令牌。</p>
          </div>
        </header>
        <form
          className="form-grid"
          onSubmit={(event) => {
            event.preventDefault();
            loginMutation.mutate(password);
          }}
        >
          <label>
            管理密码
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="请输入 ADMIN_PASSWORD"
            />
          </label>
          {loginError && <p className="form-error">{loginError}</p>}
          <button type="submit" className="primary-btn" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? "登录中…" : "登录"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="card admin-card">
      <header className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>写作工作台</h1>
          <p>创建草稿、发布文章、上传封面图，全都在本地完成。</p>
        </div>
        <div className="admin-actions-bar">
          <Link to="/" className="ghost-link">
            查看前台 →
          </Link>
          <button type="button" className="ghost-link" onClick={handleLogout}>
            退出登录
          </button>
        </div>
      </header>

      {postsLoading && <p>正在读取文章列表…</p>}

      {!postsLoading && posts && (
        <div className="stats-grid">
          <div className="stat-card">
            <strong>{stats.total}</strong>
            <span>全部文章</span>
          </div>
          <div className="stat-card">
            <strong>{stats.published}</strong>
            <span>已发布</span>
          </div>
          <div className="stat-card">
            <strong>{stats.drafts}</strong>
            <span>草稿</span>
          </div>
        </div>
      )}

      <div className="admin-layout">
        <aside className="post-sidebar">
          <div className="sidebar-header">
            <h2>文章列表</h2>
            <button type="button" className="ghost-link" onClick={resetForm}>
              新建草稿
            </button>
          </div>
          <div className="sidebar-list">
            {posts &&
              posts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  className={`sidebar-item ${formState.id === post.id ? "active" : ""}`}
                  onClick={() => loadPost(post)}
                >
                  <span>{post.title}</span>
                  <small>{post.status === "published" ? "已发布" : "草稿"}</small>
                </button>
              ))}
          </div>
        </aside>

        <div className="editor-panel">
          {uploadMessage && <div className="notice">{uploadMessage}</div>}
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              标题
              <input
                value={formState.title}
                onChange={(event) => setFormState({ ...formState, title: event.target.value })}
                required
              />
            </label>

            <label>
              Slug
              <input
                value={formState.slug}
                onChange={(event) => setFormState({ ...formState, slug: event.target.value })}
                placeholder="自动根据标题生成，可覆盖"
              />
            </label>

            <label>
              摘要
              <textarea
                rows={2}
                value={formState.summary}
                onChange={(event) => setFormState({ ...formState, summary: event.target.value })}
              />
            </label>

            <label>
              标签（用逗号分隔）
              <input
                value={formState.tags}
                onChange={(event) => setFormState({ ...formState, tags: event.target.value })}
                placeholder="fastify,react,local-first"
              />
            </label>

            <label>
              状态
              <select
                value={formState.status}
                onChange={(event) =>
                  setFormState({ ...formState, status: event.target.value as PostFormState["status"] })
                }
              >
                <option value="draft">草稿</option>
                <option value="published">发布</option>
              </select>
            </label>

            <label>
              封面图 URL
              <input
                value={formState.coverImage}
                onChange={(event) => setFormState({ ...formState, coverImage: event.target.value })}
                placeholder="/media/example.png"
              />
            </label>

            <label className="upload-input">
              上传本地图片
              <input type="file" accept="image/*" onChange={onFileChange} disabled={uploadMutation.isPending} />
            </label>

            <label>
              正文（Markdown）
              <textarea
                rows={10}
                value={formState.content}
                onChange={(event) => setFormState({ ...formState, content: event.target.value })}
                required
              />
            </label>

            <div className="form-actions">
              <button type="submit" className="primary-btn" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "保存中…" : formState.id ? "更新文章" : "创建文章"}
              </button>
            </div>
          </form>
        </div>

        <div className="preview-panel">
          <h2>实时预览</h2>
          <article className="preview-card">
            <h3>{formState.title || "新文章标题"}</h3>
            <p className="preview-meta">
              {formState.tags
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean)
                .map((tag) => `#${tag}`)
                .join(" ")}
            </p>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {formState.content || "在左侧输入 Markdown 文本即可看到预览。"}
            </ReactMarkdown>
          </article>
        </div>
      </div>

      <div className="settings-panel">
        <div className="settings-header">
          <div>
            <h2>站点设置</h2>
            <p className="tagline">修改博客标题、简介和社交链接。</p>
          </div>
          {settingsMessage && <div className="notice">{settingsMessage}</div>}
        </div>
        <form className="form-grid" onSubmit={handleSettingsSubmit}>
          <label>
            站点标题
            <input
              value={settingsState.siteTitle}
              onChange={(event) => setSettingsState({ ...settingsState, siteTitle: event.target.value })}
              required
            />
          </label>
          <label>
            标语
            <input
              value={settingsState.tagline}
              onChange={(event) => setSettingsState({ ...settingsState, tagline: event.target.value })}
            />
          </label>
          <label>
            作者简介（Markdown）
            <textarea
              rows={4}
              value={settingsState.bioMarkdown}
              onChange={(event) => setSettingsState({ ...settingsState, bioMarkdown: event.target.value })}
            />
          </label>
          <label>
            Twitter
            <input
              value={settingsState.twitter}
              onChange={(event) => setSettingsState({ ...settingsState, twitter: event.target.value })}
            />
          </label>
          <label>
            GitHub
            <input
              value={settingsState.github}
              onChange={(event) => setSettingsState({ ...settingsState, github: event.target.value })}
            />
          </label>
          <div className="form-actions">
            <button type="submit" className="primary-btn" disabled={settingsMutation.isPending}>
              {settingsMutation.isPending ? "保存中…" : "保存设置"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default AdminDashboard;

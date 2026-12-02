
import { useEffect, useState } from "react";
import {
  Users,
  Send,
  RefreshCw,
  MapPin,
  MessageCircle,
  Sprout,
  HelpCircle,
  Lightbulb,
  LoaderCircle,
  Leaf,
  Heart,
  Trash2
} from "lucide-react";
import "./FarmerCommunity.css";

const COMMUNITY_API = "http://localhost:5000/api/community";

function FarmerCommunity({ farmer }) {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("General Discussion");
  const [commentDrafts, setCommentDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyPost, setBusyPost] = useState("");

  const farmerName = farmer?.name || "Farmer";
  const farmerVillage = farmer?.village || "Not specified";
  const farmerId = farmer?._id || farmer?.id;

  // Get saved login token
  const getToken = () => {
    return sessionStorage.getItem("agrosmartToken");
  };

  // Common authenticated API request
  const apiRequest = async (url, options = {}) => {
    const token = getToken();

    if (!token) {
      throw new Error("Your login session is missing. Please log in again.");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {})
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || "Something went wrong. Please try again."
      );
    }

    return data;
  };

  // Load all community posts
  const loadPosts = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(`${COMMUNITY_API}/posts`);

      setPosts(Array.isArray(data.posts) ? data.posts : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  // Publish a new post
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!content.trim() || content.trim().length < 5) {
      setMessage("Please enter at least 5 characters.");
      return;
    }

    if (content.length > 1500) {
      setMessage("Your post cannot exceed 1500 characters.");
      return;
    }

    setPosting(true);
    setMessage("");
    setError("");

    try {
      await apiRequest(`${COMMUNITY_API}/posts`, {
        method: "POST",
        body: JSON.stringify({
          content: content.trim(),
          village: farmerVillage,
          category
        })
      });

      setContent("");
      setMessage("Your post has been published successfully!");

      await loadPosts();
    } catch (err) {
      setError(err.message);
    } finally {
      setPosting(false);
    }
  };

  // Like or unlike a post
  const handleLike = async (postId) => {
    setBusyPost(postId);
    setError("");

    try {
      const data = await apiRequest(
        `${COMMUNITY_API}/posts/${postId}/like`,
        { method: "POST" }
      );

      setPosts((previous) =>
        previous.map((post) =>
          post._id === postId
            ? {
                ...post,
                likes: data.likes
              }
            : post
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyPost("");
    }
  };

  // Add a comment
  const handleComment = async (event, postId) => {
    event.preventDefault();

    const commentText = commentDrafts[postId]?.trim();

    if (!commentText) return;

    setBusyPost(postId);
    setError("");

    try {
      const data = await apiRequest(
        `${COMMUNITY_API}/posts/${postId}/comments`,
        {
          method: "POST",
          body: JSON.stringify({
            text: commentText
          })
        }
      );

      setPosts((previous) =>
        previous.map((post) =>
          post._id === postId
            ? {
                ...post,
                comments: data.comments || post.comments
              }
            : post
        )
      );

      setCommentDrafts((previous) => ({
        ...previous,
        [postId]: ""
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyPost("");
    }
  };

  // Delete your own post
  const handleDelete = async (postId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this post?"
    );

    if (!confirmed) return;

    setBusyPost(postId);
    setError("");

    try {
      await apiRequest(`${COMMUNITY_API}/posts/${postId}`, {
        method: "DELETE"
      });

      setPosts((previous) =>
        previous.filter((post) => post._id !== postId)
      );

      setMessage("Your post has been deleted.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyPost("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Recently";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Recently";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const getCategoryIcon = (postCategory) => {
    if (postCategory === "Ask a Question") {
      return <HelpCircle size={15} />;
    }

    if (postCategory === "Farming Tip") {
      return <Lightbulb size={15} />;
    }

    if (postCategory === "Crop Problem") {
      return <Sprout size={15} />;
    }

    return <MessageCircle size={15} />;
  };

  const isMyPost = (post) => {
    const ownerId = post.farmerId?._id || post.farmerId;

    return (
      farmerId &&
      ownerId &&
      String(ownerId) === String(farmerId)
    );
  };

  const getLikeCount = (likes) => {
    if (Array.isArray(likes)) return likes.length;
    if (typeof likes === "number") return likes;
    return 0;
  };

  return (
    <div className="farmer-community">

      {/* HERO */}
      <div className="community-hero">
        <div className="community-hero-content">
          <span className="community-eyebrow">
            <Leaf size={15} />
            AGROSMART FARMER NETWORK
          </span>

          <h1>Farmer Community</h1>

          <p>
            Connect with fellow farmers, share your farming
            experiences, ask questions and learn together.
          </p>

          <div className="community-hero-stats">
            <div>
              <Users size={19} />
              <span>Farmers helping farmers</span>
            </div>

            <div>
              <Sprout size={19} />
              <span>Grow knowledge together</span>
            </div>
          </div>
        </div>

        <div className="community-hero-icon">
          <Sprout size={90} strokeWidth={1.2} />
        </div>
      </div>

      <div className="community-layout">

        {/* CREATE POST */}
        <section className="community-create-card">
          <div className="community-section-heading">
            <div className="community-heading-icon">
              <Send size={20} />
            </div>

            <div>
              <h2>Share with the Community</h2>
              <p>
                Ask a question or share your farming experience.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="community-user-info">
              <div className="community-avatar">
                {farmerName.charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{farmerName}</strong>
                <span>{farmerVillage}</span>
              </div>
            </div>

            <label htmlFor="community-category">
              Select post category
            </label>

            <select
              id="community-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option>General Discussion</option>
              <option>Ask a Question</option>
              <option>Crop Problem</option>
              <option>Farming Tip</option>
              <option>Success Story</option>
              <option>Organic Farming</option>
            </select>

            <label htmlFor="community-content">
              Your message
            </label>

            <textarea
              id="community-content"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Share your farming question, experience or suggestion..."
              rows={5}
              maxLength={1500}
            />

            <div className="community-form-footer">
              <span>{content.length}/1500 characters</span>

              <button
                type="submit"
                disabled={posting || !content.trim()}
              >
                {posting ? (
                  <>
                    <LoaderCircle
                      className="community-spin"
                      size={17}
                    />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    Publish Post
                  </>
                )}
              </button>
            </div>
          </form>

          {message && (
            <div className="community-success-message">
              {message}
            </div>
          )}

          {error && (
            <div className="community-error-message">
              {error}
            </div>
          )}
        </section>

        {/* COMMUNITY FEED */}
        <section className="community-feed">
          <div className="community-feed-heading">
            <div>
              <h2>Community Discussions</h2>
              <p>See what other farmers are sharing.</p>
            </div>

            <button
              type="button"
              className="community-refresh-button"
              onClick={loadPosts}
              disabled={loading}
            >
              <RefreshCw
                size={18}
                className={loading ? "community-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="community-empty-state">
              <LoaderCircle
                size={35}
                className="community-spin"
              />
              <h3>Loading community posts...</h3>
              <p>Please wait while we load the discussions.</p>
            </div>
          ) : error && posts.length === 0 ? (
            <div className="community-empty-state community-load-error">
              <Users size={38} />

              <h3>Unable to load community</h3>

              <p>{error}</p>

              <button type="button" onClick={loadPosts}>
                Try Again
              </button>
            </div>
          ) : posts.length === 0 ? (
            <div className="community-empty-state">
              <div className="community-empty-icon">
                <Sprout size={42} />
              </div>

              <h3>Be the first to start a discussion!</h3>

              <p>
                No posts have been shared yet. Publish your first
                farming question, tip or experience.
              </p>
            </div>
          ) : (
            <div className="community-post-list">
              {posts.map((post) => (
                <article
                  className="community-post-card"
                  key={post._id}
                >
                  <div className="community-post-top">
                    <div className="community-post-author">
                      <div className="community-avatar">
                        {(post.farmerName || "F")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>
                        <strong>
                          {post.farmerName || "Farmer"}
                        </strong>

                        <span>
                          <MapPin size={13} />
                          {post.village || "Location not provided"}
                        </span>
                      </div>
                    </div>

                    <span className="community-post-date">
                      {formatDate(post.createdAt)}
                    </span>
                  </div>

                  <div className="community-post-category">
                    {getCategoryIcon(post.category)}
                    {post.category || "General Discussion"}
                  </div>

                  <p className="community-post-content">
                    {post.content}
                  </p>

                  {/* POST ACTIONS */}
                  <div className="community-post-actions">
                    <button
                      type="button"
                      onClick={() => handleLike(post._id)}
                      disabled={busyPost === post._id}
                    >
                      <Heart size={17} />
                      Like ({getLikeCount(post.likes)})
                    </button>

                    <span>
                      <MessageCircle size={17} />
                      {(post.comments || []).length} Comments
                    </span>

                    {isMyPost(post) && (
                      <button
                        type="button"
                        className="community-delete-button"
                        onClick={() => handleDelete(post._id)}
                        disabled={busyPost === post._id}
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    )}
                  </div>

                  {/* COMMENTS */}
                  {(post.comments || []).length > 0 && (
                    <div className="community-comments">
                      {post.comments.map((comment, index) => (
                        <div
                          className="community-comment"
                          key={comment._id || index}
                        >
                          <strong>
                            {comment.farmerName || "Farmer"}
                          </strong>

                          <p>{comment.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* ADD COMMENT */}
                  <form
                    className="community-comment-form"
                    onSubmit={(event) =>
                      handleComment(event, post._id)
                    }
                  >
                    <input
                      type="text"
                      placeholder="Write a comment..."
                      value={commentDrafts[post._id] || ""}
                      onChange={(event) =>
                        setCommentDrafts((previous) => ({
                          ...previous,
                          [post._id]: event.target.value
                        }))
                      }
                    />

                    <button
                      type="submit"
                      disabled={
                        busyPost === post._id ||
                        !commentDrafts[post._id]?.trim()
                      }
                    >
                      <Send size={16} />
                      Comment
                    </button>
                  </form>
                </article>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}

export default FarmerCommunity;

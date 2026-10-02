import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DOMPurify from "dompurify";
import "../styles/CommentPage.css";
import API_BASE_URL from "../config";

export default function CommentPage({ apiKey, userNickname }) {
    const { id } = useParams(); // ID commento dall'URL
    const navigate = useNavigate();
    const internalNavigation = useRef(false);

    const [comment, setComment] = useState(null);
    const [loading, setLoading] = useState(false);
    const [issubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    // --- GESTIONE CATEGORIE ---
    const [categories, setCategories] = useState([]);
    const [category, setCategory] = useState("");
    const [isCustomCategory, setIsCustomCategory] = useState(false);
    const [customCategoryInput, setCustomCategoryInput] = useState("");

    // Carica le categorie aggiornate dal backend (default + custom create dagli utenti)
    const fetchCategories = async () => {
        if (!apiKey) return;
        try {
            const res = await fetch(`${API_BASE_URL}/api/comments/categories`, {
                headers: { "x-api-key": apiKey }
            });
            if (res.ok) {
                const data = await res.json();
                // Gestisce sia il formato array semplice sia l'oggetto { categories: [...] }
                const list = Array.isArray(data) ? data : data.categories || [];
                setCategories(list);
            }
        } catch (err) {
            console.error("Errore nel caricamento delle categorie:", err);
        }
    };

    useEffect(() => {
        if (apiKey) {
            fetchCategories();
        }
    }, [apiKey]);

    const resetCategorySelection = () => {
        setCategory("");
        setIsCustomCategory(false);
        setCustomCategoryInput("");
    };

    const formatComment = (doc) => {
        if (!doc) return null;
        return {
            comment_id: doc.comment_id,
            comment_content: doc.comment_content,
            is_from_author: doc.is_from_author,
            DOI: doc.doi_article,
            titolo_articolo: doc.title_article,
            autori_articolo: doc.authors_article,
            rivista_articolo: doc.journal_article,
            url_articolo: doc.url_article,
            classifications: doc.classifications || []
        };
    };

    const fetchComment = async () => {
        if (!apiKey) return;
        setLoading(true);
        setError("");
        resetCategorySelection();

        try {
            let url;
            if (id) {
                url = `${API_BASE_URL}/api/comments/article/${id}`;
            } else {
                url = `${API_BASE_URL}/api/comments/random/1`;
            }

            const res = await fetch(url, { headers: { "x-api-key": apiKey } });
            if (!res.ok) throw new Error(`Loading error: ${res.status}`);
            const data = await res.json();
            const newComment = id ? data : data[0];
            setComment(formatComment(newComment));

            if (!id && newComment) {
                internalNavigation.current = true;
                navigate(`/comment/${newComment.comment_id}`, { replace: true });
            }

        } catch (err) {
            console.error(err);
            setError("Error while loading the comment.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!apiKey) return;
        if (internalNavigation.current) {
            internalNavigation.current = false;
            return;
        }
        fetchComment();
    }, [apiKey, id]);

    const handleSelectCategory = (cat) => {
        setIsCustomCategory(false);
        setCategory(cat);
    };

    const handleSelectCustomMode = () => {
        setIsCustomCategory(true);
        setCategory("");
    };

    const handleClassify = async () => {
        const selectedCategory = isCustomCategory ? customCategoryInput.trim() : category;

        if (!selectedCategory || !comment?.comment_id) {
            alert("Select or enter a category before submitting.");
            return;
        }

        const payload = {
            category: selectedCategory,
            user: userNickname
        };

        setIsSubmitting(true);
        try {
            const res = await fetch(
                `${API_BASE_URL}/api/comments/classify/${comment.comment_id}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-api-key": apiKey
                    },
                    body: JSON.stringify(payload)
                }
            );
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || `Server error ${res.status}`);
            }

            // Se è stata inserita una nuova categoria, ricarica l'elenco globale
            if (isCustomCategory) {
                await fetchCategories();
            }

            fetchNextComment();
        } catch (err) {
            console.error(err);
            alert(`Error: ${err.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const fetchNextComment = async () => {
        if (!apiKey) return;
        setLoading(true);
        setError("");
        resetCategorySelection();

        try {
            const res = await fetch(
                `${API_BASE_URL}/api/comments/random/1`,
                { headers: { "x-api-key": apiKey } }
            );
            if (!res.ok) throw new Error(`Loading error: ${res.status}`);
            const data = await res.json();
            const nextComment = data[0];
            if (nextComment) {
                const formatted = formatComment(nextComment);
                setComment(formatted);
                navigate(`/comment/${formatted.comment_id}`, { replace: false });
            }
        } catch (err) {
            console.error(err);
            setError("Error while loading the next comment.");
        } finally {
            setLoading(false);
        }
    };

    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    return (
        <div className="comment-page-container">
            <div className="blob b-light-1"></div>
            <div className="blob b-light-2"></div>
            <div className="blob b-light-3"></div>

            <div className="comment-main-card" onClick={() => setIsUserMenuOpen(false)}>
                {loading ? (
                    <div className="status-msg">
                        <div className="spinner"></div>
                        <p>Searching for a comment...</p>
                    </div>
                ) : error ? (
                    <div className="status-msg error">
                        <p>{error}</p>
                        <button onClick={fetchComment} className="retry-btn">
                            Retry
                        </button>
                    </div>
                ) : comment ? (
                    <>
                        <div className="card-header">
                            <div className="header-top">
                                <div className="badge main-badge">PubPeer Analysis</div>
                                <div
                                    className={`badge author-badge ${comment.is_from_author ? "is-author" : "is-peer"}`}
                                >
                                    {comment.is_from_author ? "🖋️ Author" : "🔍 User (Not Author)"}
                                </div>
                            </div>
                            <h2>Classify the comment</h2>
                        </div>

                        <div
                            className={`comment-content-box ${comment.is_from_author ? "author-style" : ""}`}
                            dangerouslySetInnerHTML={{
                                __html: DOMPurify.sanitize(comment.comment_content, {
                                    ADD_ATTR: ["target"]
                                })
                            }}
                        />

                        <div className="article-meta">
                            <p>
                                <strong>Title:</strong>{" "}
                                <a href={comment.url_articolo} target="_blank" rel="noopener noreferrer">
                                    {comment.titolo_articolo}
                                </a>
                            </p>
                            <p>
                                <strong>Authors:</strong> {comment.autori_articolo}
                            </p>
                            <p>
                                <strong>Journal:</strong> {comment.rivista_articolo}
                            </p>
                            <p>
                                <strong>DOI:</strong>{" "}
                                <a
                                    href={`https://doi.org/${comment.DOI}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {comment.DOI}
                                </a>{" "}
                                |{" "}
                                <a
                                    href={`https://pubpeer.com/search?q=${comment.DOI}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    PubPeer
                                </a>
                            </p>
                        </div>

                        <div className="classification-area">
                            <label>Choose the most appropriate category or create a new one:</label>
                            
                            <div className="category-grid">
                                {categories.map((cat) => (
                                    <button
                                        key={cat}
                                        className={`category-btn ${!isCustomCategory && category === cat ? "active" : ""}`}
                                        onClick={() => handleSelectCategory(cat)}
                                    >
                                        {cat}
                                    </button>
                                ))}

                                <button
                                    className={`category-btn custom-btn ${isCustomCategory ? "active" : ""}`}
                                    onClick={handleSelectCustomMode}
                                >
                                    ➕ Custom category...
                                </button>
                            </div>

                            {isCustomCategory && (
                                <div className="custom-category-input-container">
                                    <input
                                        type="text"
                                        className="custom-category-input"
                                        placeholder="Enter new category name..."
                                        value={customCategoryInput}
                                        onChange={(e) => setCustomCategoryInput(e.target.value)}
                                        maxLength={40}
                                        autoFocus
                                    />
                                </div>
                            )}

                            <div className="action-buttons">
                                <button
                                    className="next-btn"
                                    onClick={fetchNextComment}
                                    disabled={issubmitting}
                                >
                                    Skip / Next
                                </button>
                                <button
                                    className="submit-classification"
                                    disabled={(!category && !customCategoryInput.trim()) || issubmitting}
                                    onClick={handleClassify}
                                >
                                    {issubmitting ? "Submitting..." : "Confirm and Submit"}
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <p>No comment found.</p>
                )}
            </div>
        </div>
    );
}
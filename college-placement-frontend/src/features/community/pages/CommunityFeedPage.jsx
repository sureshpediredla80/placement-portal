import { useEffect, useState } from "react";
import { generatePath, Link as RouterLink } from "react-router-dom";
import {
  Alert, Avatar, Box, Button, Card, CardContent, Chip, Grid,
  Dialog, DialogActions, DialogContent, DialogTitle, IconButton,
  LinearProgress, Stack, TextField, Typography
} from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import CommentOutlinedIcon from "@mui/icons-material/CommentOutlined";
import KeyboardArrowUpRoundedIcon from "@mui/icons-material/KeyboardArrowUpRounded";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ReportOutlinedIcon from "@mui/icons-material/ReportOutlined";
import { ENV } from "../../../config/env";
import AuthenticatedMedia from "../../../components/common/AuthenticatedMedia";
import AnimatedStateIcon from "../../../components/motion/AnimatedStateIcon";
import SpringButton from "../../../components/motion/SpringButton";
import { useAuthContext } from "../../../hooks/useAuthContext";
import { ROUTES } from "../../../constants/routes";
import StudentPageHeader from "../../students/components/StudentPageHeader";
import {
  addPostComment, createCommunityPost, deleteCommunityPost,
  getCommunityFeed, getPostComments, likeCommunityPost,
  unlikeCommunityPost, uploadCommunityMedia, updateCommunityPost,
  updatePostComment, deletePostComment, reportCommunityContent,
  getMediaStorageStatus
} from "../api/communityApi";

const CommunityFeedPage = () => {
  const { user } = useAuthContext();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [feedPage, setFeedPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("GENERAL");
  const [mediaKeys, setMediaKeys] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [expandedComments, setExpandedComments] = useState({});
  const [comments, setComments] = useState({});
  const [commentPages, setCommentPages] = useState({});
  const [loadingComments, setLoadingComments] = useState({});
  const [commentText, setCommentText] = useState({});
  const [editingPostId, setEditingPostId] = useState(null);
  const [editPostContent, setEditPostContent] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editCommentContent, setEditCommentContent] = useState("");
  const [storageStatus, setStorageStatus] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);
  const [reportReason, setReportReason] = useState("");
  const [reportError, setReportError] = useState("");
  const [reporting, setReporting] = useState(false);
  const [notice, setNotice] = useState("");

  const load = async (page = 0, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError("");
    try {
      const data = await getCommunityFeed(page, 20);
      const pagePosts = data.content || [];
      setPosts((current) => {
        if (!append) return pagePosts;
        const existingIds = new Set(current.map((post) => post.id));
        return [...current, ...pagePosts.filter((post) => !existingIds.has(post.id))];
      });
      setFeedPage(page);
      setHasMore(data.last === false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to load the community feed.");
    } finally {
      if (append) setLoadingMore(false);
      else setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(async () => {
      await load();
      try {
        setStorageStatus(await getMediaStorageStatus());
      } catch (err) {
        setStorageStatus(null);
        setError(err.response?.data?.message || "Unable to check media storage status.");
      }
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const handleMedia = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const result = await uploadCommunityMedia(file);
      setMediaKeys((current) => [...current, result.mediaKey].slice(0, 4));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to upload media.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleCreate = async () => {
    if (!content.trim()) return;
    try {
      await createCommunityPost({ content, category, visibility: "PUBLIC", mediaKeys });
      setContent("");
      setCategory("GENERAL");
      setMediaKeys([]);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to publish this post.");
    }
  };

  const handleLike = async (post) => {
    try {
      const updated = post.likedByViewer
        ? await unlikeCommunityPost(post.id)
        : await likeCommunityPost(post.id);
      setPosts((current) => current.map((item) => item.id === post.id ? updated : item));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update this reaction.");
    }
  };

  const loadComments = async (postId, page = 0, append = false) => {
    setLoadingComments((current) => ({ ...current, [postId]: true }));
    try {
      const data = await getPostComments(postId, page, 20);
      setComments((current) => ({
        ...current,
        [postId]: append ? [...(current[postId] || []), ...(data.content || [])] : data.content || [],
      }));
      setCommentPages((current) => ({
        ...current,
        [postId]: { page, hasMore: data.last === false },
      }));
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load comments.");
      return false;
    } finally {
      setLoadingComments((current) => ({ ...current, [postId]: false }));
    }
  };

  const toggleComments = async (postId) => {
    if (expandedComments[postId]) {
      setExpandedComments((current) => ({ ...current, [postId]: false }));
      return;
    }
    setExpandedComments((current) => ({ ...current, [postId]: true }));
    if (comments[postId] === undefined) await loadComments(postId);
  };

  const submitComment = async (postId) => {
    const value = commentText[postId]?.trim();
    if (!value) return;
    try {
      const comment = await addPostComment(postId, value);
      setComments((current) => ({ ...current, [postId]: [...(current[postId] || []), comment] }));
      setCommentText((current) => ({ ...current, [postId]: "" }));
      setPosts((current) => current.map((post) => (
        post.id === postId ? { ...post, commentCount: post.commentCount + 1 } : post
      )));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add your comment.");
    }
  };

  const removePost = async (postId) => {
    try {
      await deleteCommunityPost(postId);
      setPosts((current) => current.filter((post) => post.id !== postId));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete this post.");
    }
  };

  const startPostEdit = (post) => {
    setEditingPostId(post.id);
    setEditPostContent(post.content);
  };

  const savePostEdit = async (post) => {
    if (!editPostContent.trim()) return;
    try {
      const updated = await updateCommunityPost(post.id, {
        content: editPostContent,
        category: post.category,
        visibility: post.visibility,
        mediaKeys: [],
      });
      setPosts((current) => current.map((item) => item.id === post.id ? updated : item));
      setEditingPostId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update this post.");
    }
  };

  const saveCommentEdit = async (postId, commentId) => {
    if (!editCommentContent.trim()) return;
    try {
      const updated = await updatePostComment(commentId, editCommentContent);
      setComments((current) => ({
        ...current,
        [postId]: (current[postId] || []).map((item) => item.id === commentId ? updated : item),
      }));
      setEditingCommentId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update this comment.");
    }
  };

  const removeComment = async (postId, commentId) => {
    try {
      await deletePostComment(commentId);
      setComments((current) => ({
        ...current,
        [postId]: (current[postId] || []).filter((item) => item.id !== commentId),
      }));
      setPosts((current) => current.map((post) => (
        post.id === postId ? { ...post, commentCount: Math.max(0, post.commentCount - 1) } : post
      )));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete this comment.");
    }
  };

  const openReportDialog = (targetType, targetId) => {
    setReportTarget({ targetType, targetId });
    setReportReason("");
    setReportError("");
  };

  const submitReport = async () => {
    if (!reportTarget || !reportReason.trim()) return;
    setReporting(true);
    try {
      await reportCommunityContent({
        ...reportTarget,
        reason: reportReason.trim(),
        details: "",
      });
      setError("");
      setReportError("");
      setNotice("Report sent to the campus moderation team.");
      setReportTarget(null);
      setReportReason("");
    } catch (err) {
      setReportError(err.response?.data?.message || "Unable to submit the report.");
    } finally {
      setReporting(false);
    }
  };

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="ANITS COMMUNITY"
        title="Campus activity"
        subtitle="Share achievements, projects and placement milestones."
      />
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice("")}>{notice}</Alert>}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 2 }} sx={{ display: { xs: "none", lg: "block" } }}>
          <Card className="anits-card">
            <CardContent>
              <Avatar sx={{ width: 64, height: 64, bgcolor: "primary.main", mb: 1.5 }}>
                {(user?.name || user?.username || "S")?.[0]}
              </Avatar>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                {user?.name || user?.username || "ANITS Student"}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Professional student
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card className="anits-card" sx={{ mb: 2.5 }}>
            <CardContent>
              <TextField
                fullWidth
                multiline
                minRows={3}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Share a project update, achievement or learning milestone..."
                inputProps={{ maxLength: 3000 }}
                helperText={`${content.length}/3000 characters`}
              />
              <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1} sx={{ mt: 1.5 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Button
                    component="label"
                    variant="outlined"
                    startIcon={<ImageOutlinedIcon />}
                    disabled={uploading || mediaKeys.length >= 4}
                  >
                    {uploading ? "Uploading..." : mediaKeys.length >= 4 ? "Image limit reached" : "Add image"}
                    <input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={handleMedia} />
                  </Button>
                  <TextField
                    select
                    size="small"
                    label="Category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    SelectProps={{ native: true }}
                    sx={{ minWidth: 150 }}
                  >
                    {["GENERAL","ACHIEVEMENT","PROJECT","CERTIFICATION","INTERNSHIP","PLACEMENT","LEARNING"].map((value) => (
                      <option key={value} value={value}>{value}</option>
                    ))}
                  </TextField>
                </Stack>
                <SpringButton variant="contained" disabled={!content.trim() || uploading} onClick={handleCreate}>
                  Publish
                </SpringButton>
              </Stack>
              {mediaKeys.length > 0 && (
                <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                  {mediaKeys.map((key) => <Chip key={key} label="Image attached" onDelete={() => setMediaKeys((current) => current.filter((item) => item !== key))} />)}
                </Stack>
              )}
            </CardContent>
          </Card>

          {loading ? <LinearProgress sx={{ my: 3 }} /> : posts.length === 0 && !error ? (
            <Card className="anits-card">
              <CardContent>
                <Typography color="text.secondary">No community posts are available yet.</Typography>
              </CardContent>
            </Card>
          ) : (
            <>
            <Box className="anits-stagger">
            {posts.map((post) => (
            <Card className="anits-card" sx={{ mb: 2 }} key={post.id}>
              <CardContent>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <AuthenticatedMedia src={post.authorPhotoUrl}>
                    {(imageUrl) => <Avatar src={imageUrl} alt={post.authorName}>{post.authorName?.[0]}</Avatar>}
                  </AuthenticatedMedia>
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      component={RouterLink}
                      to={generatePath(ROUTES.STUDENT_PUBLIC_PROFILE, { studentId: post.authorStudentId })}
                      variant="subtitle1"
                      sx={{ fontWeight: 800, color: "text.primary", textDecoration: "none" }}
                    >
                      {post.authorName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">{post.authorHeadline || "ANITS student"} • {new Date(post.createdAt).toLocaleString()}</Typography>
                  </Box>
                  {!post.ownedByViewer && (
                    <IconButton aria-label="Report post" onClick={() => openReportDialog("POST", post.id)}>
                      <ReportOutlinedIcon />
                    </IconButton>
                  )}
                  {post.ownedByViewer && (
                    <Stack direction="row">
                      <IconButton aria-label="Edit post" onClick={() => startPostEdit(post)}>
                        <EditOutlinedIcon />
                      </IconButton>
                      <IconButton aria-label="Delete post" onClick={() => removePost(post.id)}>
                        <DeleteOutlineIcon />
                      </IconButton>
                    </Stack>
                  )}
                </Stack>
                {editingPostId === post.id ? (
                  <Stack spacing={1} sx={{ mt: 2 }}>
                    <TextField
                      fullWidth
                      multiline
                      minRows={3}
                      value={editPostContent}
                      onChange={(event) => setEditPostContent(event.target.value)}
                    />
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button size="small" onClick={() => setEditingPostId(null)}>Cancel</Button>
                      <Button size="small" variant="contained" onClick={() => savePostEdit(post)}>Save</Button>
                    </Stack>
                  </Stack>
                ) : (
                  <Typography variant="body1" sx={{ mt: 2, whiteSpace: "pre-wrap" }}>{post.content}</Typography>
                )}
                {post.media?.length > 0 && (
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
                    {post.media.map((media) => (
                      <AuthenticatedMedia key={media.id} src={`${ENV.API_BASE_URL}${media.mediaUrl}`}>
                        {(imageUrl) => (
                          <Box
                            component="img"
                            src={imageUrl}
                            alt={media.fileName || "Community post image"}
                            sx={{
                              width: { xs: "100%", sm: 220 },
                              height: 180,
                              objectFit: "cover",
                              borderRadius: 2,
                              border: "1px solid",
                              borderColor: "divider",
                            }}
                          />
                        )}
                      </AuthenticatedMedia>
                    ))}
                  </Stack>
                )}
                <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                  <Button
                    size="small"
                    startIcon={
                      <AnimatedStateIcon
                        state={post.likedByViewer ? "liked" : "unliked"}
                        icon={post.likedByViewer ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                      />
                    }
                    color={post.likedByViewer ? "error" : "primary"}
                    aria-pressed={Boolean(post.likedByViewer)}
                    aria-label={`${post.likedByViewer ? "Unlike" : "Like"} post, ${post.likeCount} likes`}
                    onClick={() => handleLike(post)}
                  >
                    {post.likeCount} Likes
                  </Button>
                  <Button
                    size="small"
                    startIcon={
                      <AnimatedStateIcon
                        state={expandedComments[post.id] ? "expanded" : "collapsed"}
                        icon={expandedComments[post.id] ? <KeyboardArrowUpRoundedIcon /> : <CommentOutlinedIcon />}
                      />
                    }
                    aria-expanded={Boolean(expandedComments[post.id])}
                    onClick={() => toggleComments(post.id)}
                  >
                    {post.commentCount} Comments
                  </Button>
                </Stack>
                {expandedComments[post.id] && (
                  <Box sx={{ mt: 1.5, borderTop: "1px solid", borderColor: "divider", pt: 1.5 }}>
                    {loadingComments[post.id] ? (
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Loading comments...
                      </Typography>
                    ) : comments[post.id]?.length === 0 ? (
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        No comments yet. Start the conversation.
                      </Typography>
                    ) : null}
                    {(comments[post.id] || []).map((comment) => (
                      <Box key={comment.id} sx={{ mb: 1.25 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="caption" sx={{ fontWeight: 800 }}>{comment.authorName}</Typography>
                            {editingCommentId === comment.id ? (
                              <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                                <TextField
                                  fullWidth
                                  size="small"
                                  value={editCommentContent}
                                  onChange={(event) => setEditCommentContent(event.target.value)}
                                />
                                <Button size="small" onClick={() => setEditingCommentId(null)}>Cancel</Button>
                                <Button size="small" variant="contained" onClick={() => saveCommentEdit(post.id, comment.id)}>Save</Button>
                              </Stack>
                            ) : (
                              <Typography variant="body2">{comment.content}</Typography>
                            )}
                          </Box>
                          {comment.ownedByViewer && editingCommentId !== comment.id && (
                            <Stack direction="row">
                              <IconButton
                                size="small"
                                aria-label="Edit comment"
                                onClick={() => {
                                  setEditingCommentId(comment.id);
                                  setEditCommentContent(comment.content);
                                }}
                              >
                                <EditOutlinedIcon fontSize="small" />
                              </IconButton>
                              <IconButton size="small" aria-label="Delete comment" onClick={() => removeComment(post.id, comment.id)}>
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Stack>
                          )}
                          {!comment.ownedByViewer && (
                            <IconButton
                              size="small"
                              aria-label="Report comment"
                              onClick={() => openReportDialog("COMMENT", comment.id)}
                            >
                              <ReportOutlinedIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Stack>
                      </Box>
                    ))}
                    <Stack direction="row" spacing={1}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Write a comment"
                        value={commentText[post.id] || ""}
                        inputProps={{ maxLength: 1000, "aria-label": "Write a comment" }}
                        onChange={(event) => setCommentText((current) => ({ ...current, [post.id]: event.target.value }))}
                      />
                      <Button
                        variant="outlined"
                        disabled={!commentText[post.id]?.trim() || commentText[post.id].length > 1000}
                        onClick={() => submitComment(post.id)}
                      >
                        Send
                      </Button>
                    </Stack>
                    {commentPages[post.id]?.hasMore && (
                      <Button
                        size="small"
                        sx={{ mt: 1 }}
                        disabled={loadingComments[post.id]}
                        onClick={() => loadComments(post.id, commentPages[post.id].page + 1, true)}
                      >
                        {loadingComments[post.id] ? "Loading comments..." : "Load more comments"}
                      </Button>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>
            ))}
            </Box>
            {!loading && hasMore && (
              <Stack alignItems="center" sx={{ py: 1.5 }}>
                {loadingMore ? (
                  <LinearProgress sx={{ width: "100%" }} />
                ) : (
                  <Button variant="outlined" onClick={() => load(feedPage + 1, true)}>
                    Load more posts
                  </Button>
                )}
              </Stack>
            )}
            </>
          )}
        </Grid>
        <Grid size={{ xs: 12, lg: 3 }}>
          <Card className="anits-card">
            <CardContent>
              <Typography variant="h6">Community guidelines</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Share constructive professional updates. Keep student information private and report inappropriate content.
              </Typography>
              {storageStatus && (
                <Chip
                  sx={{ mt: 1.5 }}
                  size="small"
                  label={storageStatus.configured ? "Cloudinary media active" : "Cloudinary not configured; uploads disabled"}
                  color={storageStatus.configured ? "success" : "warning"}
                  variant="outlined"
                  title={storageStatus.quotaNotice}
                />
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Dialog
        open={Boolean(reportTarget)}
        onClose={() => !reporting && setReportTarget(null)}
        fullWidth
        maxWidth="sm"
        aria-labelledby="community-report-title"
      >
        <DialogTitle id="community-report-title">Report community content</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Tell the campus moderation team why this content should be reviewed.
          </Typography>
          {reportError && <Alert severity="error" sx={{ mb: 1.5 }}>{reportError}</Alert>}
          <TextField
            autoFocus
            fullWidth
            required
            multiline
            minRows={3}
            label="Reason"
            value={reportReason}
            inputProps={{ maxLength: 80 }}
            helperText={`${reportReason.length}/80 characters`}
            onChange={(event) => setReportReason(event.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReportTarget(null)} disabled={reporting}>Cancel</Button>
          <Button onClick={submitReport} disabled={reporting || !reportReason.trim()} variant="contained">
            {reporting ? "Submitting..." : "Submit report"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CommunityFeedPage;

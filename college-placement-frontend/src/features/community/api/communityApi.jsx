import axiosInstance from "../../../services/axiosInstance";

export const getCommunityFeed = (page = 0, size = 10) =>
  axiosInstance.get("/api/community/posts", { params: { page, size } }).then((res) => res.data);

export const getStudentPosts = (studentId, page = 0, size = 10) =>
  axiosInstance.get(`/api/community/students/${studentId}/posts`, { params: { page, size } }).then((res) => res.data);

export const createCommunityPost = (payload) =>
  axiosInstance.post("/api/community/posts", payload).then((res) => res.data);

export const updateCommunityPost = (postId, payload) =>
  axiosInstance.put(`/api/community/posts/${postId}`, payload).then((res) => res.data);

export const deleteCommunityPost = (postId) =>
  axiosInstance.delete(`/api/community/posts/${postId}`);

export const likeCommunityPost = (postId) =>
  axiosInstance.post(`/api/community/posts/${postId}/like`).then((res) => res.data);

export const unlikeCommunityPost = (postId) =>
  axiosInstance.delete(`/api/community/posts/${postId}/like`).then((res) => res.data);

export const getPostComments = (postId, page = 0, size = 20) =>
  axiosInstance.get(`/api/community/posts/${postId}/comments`, { params: { page, size } }).then((res) => res.data);

export const addPostComment = (postId, content) =>
  axiosInstance.post(`/api/community/posts/${postId}/comments`, { content }).then((res) => res.data);

export const updatePostComment = (commentId, content) =>
  axiosInstance.put(`/api/community/comments/${commentId}`, { content }).then((res) => res.data);

export const deletePostComment = (commentId) =>
  axiosInstance.delete(`/api/community/comments/${commentId}`);

export const uploadCommunityMedia = (file) => {
  const form = new FormData();
  form.append("file", file);
  return axiosInstance.post("/api/community/media/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then((res) => res.data);
};

export const getPublicStudentProfile = (studentId) =>
  axiosInstance.get(`/api/community/students/${studentId}/profile`).then((res) => res.data);

export const discoverStudents = (params = {}) =>
  axiosInstance.get("/api/community/students/discover", { params }).then((res) => res.data);

export const getMyAchievements = (page = 0, size = 12) =>
  axiosInstance.get("/api/community/students/me/achievements", { params: { page, size } }).then((res) => res.data);

export const getPublicAchievements = (studentId, page = 0, size = 12) =>
  axiosInstance.get(`/api/community/students/${studentId}/achievements`, { params: { page, size } }).then((res) => res.data);

export const createAchievement = (payload) =>
  axiosInstance.post("/api/community/students/me/achievements", payload).then((res) => res.data);

export const uploadAchievementImage = (file) => {
  const form = new FormData();
  form.append("file", file);
  return axiosInstance.post("/api/community/students/me/achievements/media", form, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then((res) => res.data);
};

export const updateAchievement = (achievementId, payload) =>
  axiosInstance.put(`/api/community/students/me/achievements/${achievementId}`, payload).then((res) => res.data);

export const deleteAchievement = (achievementId) =>
  axiosInstance.delete(`/api/community/students/me/achievements/${achievementId}`);

export const sendConnectionRequest = (studentId) =>
  axiosInstance.post(`/api/community/connections/requests/${studentId}`).then((res) => res.data);

export const getIncomingRequests = (page = 0, size = 12) =>
  axiosInstance.get("/api/community/connections/requests/incoming", { params: { page, size } }).then((res) => res.data);

export const getOutgoingRequests = (page = 0, size = 12) =>
  axiosInstance.get("/api/community/connections/requests/outgoing", { params: { page, size } }).then((res) => res.data);

export const acceptConnectionRequest = (requestId) =>
  axiosInstance.put(`/api/community/connections/requests/${requestId}/accept`).then((res) => res.data);

export const rejectConnectionRequest = (requestId) =>
  axiosInstance.put(`/api/community/connections/requests/${requestId}/reject`).then((res) => res.data);

export const cancelConnectionRequest = (requestId) =>
  axiosInstance.delete(`/api/community/connections/requests/${requestId}`);

export const getConnections = (page = 0, size = 12) =>
  axiosInstance.get("/api/community/connections", { params: { page, size } }).then((res) => res.data);

export const removeConnection = (connectionId) =>
  axiosInstance.delete(`/api/community/connections/${connectionId}`);

export const getConnectionStatus = (studentId) =>
  axiosInstance.get(`/api/community/connections/status/${studentId}`).then((res) => res.data);

export const reportCommunityContent = (payload) =>
  axiosInstance.post("/api/community/reports", payload).then((res) => res.data);

export const getMediaStorageStatus = () =>
  axiosInstance.get("/api/community/media/storage-status").then((res) => res.data);

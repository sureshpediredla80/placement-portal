import axiosInstance from "../../../services/axiosInstance";

export const updateProfile = async (data) => {
    const response = await axiosInstance.put(
        "/api/students/me",
        data
    );

    return response.data;
};

export const uploadProfilePhoto = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await axiosInstance.post(
        "/api/students/me/profile-photo",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
};

export const uploadProfileCover = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await axiosInstance.post(
        "/api/students/me/cover-photo",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
};
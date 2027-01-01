import axiosInstance from "../../../services/axiosInstance";

export const createCertificate = async (payload) => {
    const response = await axiosInstance.post(
        "/api/certificates",
        payload
    );

    return response.data;
};

export const uploadCertificateMedia = async (file, onProgress) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await axiosInstance.post("/api/certificates/media", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (event) => {
            if (event.total) onProgress?.(Math.round((event.loaded * 100) / event.total));
        },
    });
    return response.data;
};
export const getMyCertificates = async (
    page = 0,
    size = 9
) => {

    const response = await axiosInstance.get(
        "/api/certificates/my",
        {
            params: {
                page,
                size,
                sort: "id,DESC",
            },
        }
    );

    return response.data;
};
export const deleteCertificate = async (
    certificateId
) => {
    await axiosInstance.delete(
        `/api/certificates/${certificateId}`
    );
};

import { useCallback, useEffect, useState } from "react";
import { getNews } from "../api/newsApi";

const useNews = (
    page,
    size
) => {

    const [news, setNews] =
        useState([]);

    const [loading, setLoading] =
        useState(true);
    const [error, setError] =
        useState("");

    const fetchNews = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const data = await getNews(page, size);
            if (!Array.isArray(data?.content)) {
                throw new Error("The notice-board response was not in the expected format.");
            }
            setNews(data.content);
        } catch (fetchError) {
            console.error(fetchError);
            setError(
                fetchError.response?.data?.message ||
                    fetchError.message ||
                    "Unable to load campus notices."
            );
        } finally {
            setLoading(false);
        }
    }, [page, size]);

    useEffect(() => {
        const timeoutId = window.setTimeout(fetchNews, 0);
        return () => window.clearTimeout(timeoutId);
    }, [fetchNews]);

    return {
        news,
        loading,
        error,
        fetchNews,
    };
};

export default useNews;
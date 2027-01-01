import { useEffect, useState } from "react";
import axiosInstance from "../../services/axiosInstance";
import { ENV } from "../../config/env";

const AuthenticatedMedia = ({ src, children }) => {
  const [resolvedSrc, setResolvedSrc] = useState("");

  useEffect(() => {
    if (!src) {
      setResolvedSrc("");
      return undefined;
    }
    const apiUrl = src.startsWith("/api/")
      ? `${ENV.API_BASE_URL}${src}`
      : src;
    const isApiMedia = src.startsWith("/api/")
      || (ENV.API_BASE_URL && apiUrl.startsWith(ENV.API_BASE_URL));

    if (!isApiMedia) {
      setResolvedSrc(apiUrl);
      return undefined;
    }

    let active = true;
    let objectUrl;
    setResolvedSrc("");
    axiosInstance.get(apiUrl, { responseType: "blob" })
      .then(({ data }) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(data);
        setResolvedSrc(objectUrl);
      })
      .catch(() => {
        if (active) setResolvedSrc("");
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  return children(resolvedSrc || undefined);
};

export default AuthenticatedMedia;

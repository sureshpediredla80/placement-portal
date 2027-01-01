import { useEffect, useState } from "react";
import axiosInstance from "../../services/axiosInstance";

const AuthenticatedAttachmentMedia = ({ src, children }) => {
  const [mediaState, setMediaState] = useState({ src: "", url: "", error: "" });

  useEffect(() => {
    if (!src) return undefined;

    const controller = new AbortController();
    let objectUrl;
    let active = true;

    axiosInstance.get(src, {
      responseType: "blob",
      signal: controller.signal,
    }).then(({ data }) => {
      if (!active) return;
      objectUrl = URL.createObjectURL(data);
      setMediaState({ src, url: objectUrl, error: "" });
    }).catch((error) => {
      if (active && error.code !== "ERR_CANCELED") {
        setMediaState({
          src,
          url: "",
          error: "This attachment could not be loaded. Please try again later.",
        });
      }
    });

    return () => {
      active = false;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  const stateMatchesSource = mediaState.src === src;
  return children({
    url: stateMatchesSource ? mediaState.url : "",
    loading: Boolean(src) && !stateMatchesSource,
    error: stateMatchesSource ? mediaState.error : "",
  });
};

export default AuthenticatedAttachmentMedia;

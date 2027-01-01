import { Box } from "@mui/material";
import NoticeBoardFeed from "../components/NoticeBoardFeed";
import useNews from "../hooks/useNews";
import StudentPageHeader from "../../students/components/StudentPageHeader";

const StudentNewsPages = () => {
  const { news, loading, error } = useNews(0, 50);

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="CAMPUS COMMUNICATIONS"
        title="Campus Notice Board"
        subtitle="Verified placement updates, campus events, and important student notices."
        chips={[{ label: `${news.length} official notices`, color: "primary" }]}
      />
      <NoticeBoardFeed news={news} loading={loading} error={error} />
    </Box>
  );
};

export default StudentNewsPages;

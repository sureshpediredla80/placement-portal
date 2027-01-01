import { useMemo, useState } from "react";
import { Box, Chip, LinearProgress, Stack } from "@mui/material";
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import useNews from "../hooks/useNews";
import NewsCard from "../components/NewsCard";
import AppSearch from "../../../components/common/AppSearch";
import AppEmptyState from "../../../components/common/AppEmptyState";
import StudentPageHeader from "../../students/components/StudentPageHeader";

const StudentNewsPages = () => {
  const { news, loading } = useNews(0, 50);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");

  const categories = useMemo(() => {
    const values = [...new Set(news.map((item) => item.category).filter(Boolean))];
    return ["ALL", ...values];
  }, [news]);

  const filteredNews = news.filter((item) => {
    const matchesCategory = category === "ALL" || item.category === category;
    const needle = search.trim().toLowerCase();
    const matchesSearch = !needle || `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(needle);
    return matchesCategory && matchesSearch;
  });

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="CAMPUS ANNOUNCEMENTS"
        title="Digital notice board"
        subtitle="Campus updates, placement notices and official announcements."
        chips={[{ label: `${news.length} announcements` }]}
      />
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={1.5}
        sx={{ mb: 2.5 }}
      >
        <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
          {categories.map((item) => (
            <Chip
              key={item}
              label={item}
              clickable
              color={category === item ? "primary" : "default"}
              variant={category === item ? "filled" : "outlined"}
              onClick={() => setCategory(item)}
            />
          ))}
        </Stack>
        <AppSearch value={search} onChange={setSearch} placeholder="Search notices" sx={{ width: { xs: "100%", sm: 300 } }} />
      </Stack>

      {loading ? (
        <LinearProgress sx={{ my: 3, borderRadius: 99 }} />
      ) : filteredNews.length === 0 ? (
        <AppEmptyState icon={<CampaignOutlinedIcon sx={{ fontSize: 56, color: "primary.main" }} />} message="No announcements match this view." />
      ) : (
        <Box sx={{ maxWidth: 980, mx: "auto" }}>
          {filteredNews.map((item) => (
            <NewsCard key={item.id} news={item} />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default StudentNewsPages;

import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Grid,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AppEmptyState from "../../../components/common/AppEmptyState";
import NewsCard from "./NewsCard";

const NoticeBoardFeed = ({
  news,
  loading,
  error,
  onDelete,
}) => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");

  const categories = useMemo(
    () => [...new Set(news.map((item) => item.category).filter(Boolean))],
    [news]
  );

  const filteredNews = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return news.filter((item) => {
      const matchesCategory = category === "ALL" || item.category === category;
      const searchableText = [
        item.title,
        item.description,
        item.category,
        item.createdBy?.fullName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesCategory && (!needle || searchableText.includes(needle));
    });
  }, [news, search, category]);

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        alignItems={{ xs: "stretch", md: "center" }}
        justifyContent="space-between"
        spacing={1.5}
        sx={{
          mb: 2,
          p: { xs: 1.5, sm: 2 },
          border: "1px solid",
          borderColor: "divider",
          borderRadius: "22px 10px 22px 10px",
          bgcolor: "background.paper",
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <ArticleOutlinedIcon color="primary" />
          <Box>
            <Typography variant="subtitle2" fontWeight={800}>Notice archive</Typography>
            <Typography variant="caption" color="text.secondary">
              Showing {filteredNews.length} of {news.length} published notices
            </Typography>
          </Box>
        </Stack>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          sx={{ width: { xs: "100%", md: "auto" } }}
        >
          <TextField
            size="small"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search notices"
            aria-label="Search notices"
            sx={{ width: { xs: "100%", sm: 250 } }}
            InputProps={{
              startAdornment: (
                <SearchRoundedIcon fontSize="small" sx={{ mr: 1, color: "text.secondary" }} />
              ),
            }}
          />
          <TextField
            select
            size="small"
            label="Category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            sx={{ minWidth: { xs: "100%", sm: 190 } }}
          >
            <MenuItem value="ALL">All categories</MenuItem>
            {categories.map((item) => (
              <MenuItem key={item} value={item}>{item}</MenuItem>
            ))}
          </TextField>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}
      {loading && <LinearProgress sx={{ mb: 2.5, borderRadius: 99 }} />}

      {!loading && !error && filteredNews.length === 0 ? (
        <AppEmptyState
          icon={<ArticleOutlinedIcon sx={{ fontSize: 56, color: "primary.main" }} />}
          message={
            news.length === 0
              ? "There are no official notices published yet."
              : "No notices match your search or category."
          }
        />
      ) : filteredNews.length > 0 ? (
        <Grid container spacing={2.25}>
          {filteredNews.map((item) => (
            <Grid size={{ xs: 12, lg: 6 }} key={item.id}>
              <NewsCard news={item} onDelete={onDelete} />
            </Grid>
          ))}
        </Grid>
      ) : null}
    </Box>
  );
};

export default NoticeBoardFeed;

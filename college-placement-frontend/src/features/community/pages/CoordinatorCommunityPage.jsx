import { useEffect, useState } from "react";
import { Alert, Avatar, Box, Card, CardContent, Grid, LinearProgress, Stack, Typography } from "@mui/material";
import CoordinatorPageHeader from "../../coordinators/components/CoordinatorPageHeader";
import AuthenticatedMedia from "../../../components/common/AuthenticatedMedia";
import { discoverStudents, getCommunityFeed } from "../api/communityApi";

const CoordinatorCommunityPage = () => {
  const [posts, setPosts] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const [feed, discovery] = await Promise.all([
          getCommunityFeed(0, 20),
          discoverStudents({ page: 0, size: 6 }),
        ]);
        if (active) {
          setPosts(feed.content || []);
          setStudents(discovery.content || []);
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || err.message || "Unable to load campus community.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  return (
    <Box className="anits-page">
      <CoordinatorPageHeader
        eyebrow="CAMPUS COMMUNITY"
        title="Community overview"
        subtitle="Review public student activity and discover public professional profiles."
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading ? <LinearProgress /> : (
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 8 }}>
            {posts.length === 0 ? (
              <Card className="anits-card"><CardContent><Typography color="text.secondary">No public community posts are available.</Typography></CardContent></Card>
            ) : posts.map((post) => (
              <Card className="anits-card" sx={{ mb: 2 }} key={post.id}>
                <CardContent>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar src={post.authorPhotoUrl || undefined}>{post.authorName?.[0]}</Avatar>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>{post.authorName}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {post.authorHeadline || "ANITS student"} • {new Date(post.createdAt).toLocaleString()}
                      </Typography>
                    </Box>
                  </Stack>
                  <Typography variant="body1" sx={{ mt: 2, whiteSpace: "pre-wrap" }}>{post.content}</Typography>
                </CardContent>
              </Card>
            ))}
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card className="anits-card">
              <CardContent>
                <Typography variant="h6" sx={{ mb: 1.5 }}>Public student discovery</Typography>
                {students.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">No public student profiles found.</Typography>
                ) : students.map((student) => (
                  <Stack key={student.id} direction="row" spacing={1.25} alignItems="center" sx={{ py: 1, borderTop: "1px solid", borderColor: "divider" }}>
                    <AuthenticatedMedia src={student.profilePhotoUrl}>
                      {(imageUrl) => <Avatar src={imageUrl}>{student.fullName?.[0]}</Avatar>}
                    </AuthenticatedMedia>
                    <Box>
                      <Typography variant="subtitle2">{student.fullName}</Typography>
                      <Typography variant="caption" color="text.secondary">{student.branch?.name || "ANITS"} • Year {student.year}</Typography>
                    </Box>
                  </Stack>
                ))}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default CoordinatorCommunityPage;

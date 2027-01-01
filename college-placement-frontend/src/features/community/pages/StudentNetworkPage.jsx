import { useCallback, useEffect, useState } from "react";
import { generatePath, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Alert, Box, Button, Card, CardContent, Chip, Grid,
  LinearProgress, Stack, Tab, Tabs, TextField, Typography
} from "@mui/material";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import HourglassTopRoundedIcon from "@mui/icons-material/HourglassTopRounded";
import StudentPageHeader from "../../students/components/StudentPageHeader";
import AuthenticatedMedia from "../../../components/common/AuthenticatedMedia";
import DirectionAwareCard from "../../../components/motion/DirectionAwareCard";
import AnimatedStateIcon from "../../../components/motion/AnimatedStateIcon";
import MotionAvatar from "../../../components/motion/MotionAvatar";
import SpringButton from "../../../components/motion/SpringButton";
import { getBranches } from "../../branches/api/branchApi";
import { ROUTES } from "../../../constants/routes";
import {
  acceptConnectionRequest, discoverStudents, getConnections, getIncomingRequests,
  getOutgoingRequests, rejectConnectionRequest, removeConnection,
  sendConnectionRequest, cancelConnectionRequest, getConnectionStatus
} from "../api/communityApi";

const MotionTypography = motion.create(Typography);

const StudentNetworkPage = () => {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState("");
  const [branchId, setBranchId] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [branches, setBranches] = useState([]);
  const [students, setStudents] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statuses, setStatuses] = useState({});
  const [pendingAction, setPendingAction] = useState("");
  const [branchError, setBranchError] = useState("");

  const loadDiscover = useCallback(async (
    name = "",
    selectedBranchId = branchId,
    selectedGraduationYear = graduationYear
  ) => {
    const numericGraduationYear = selectedGraduationYear ? Number(selectedGraduationYear) : undefined;
    if (numericGraduationYear !== undefined
      && (!Number.isInteger(numericGraduationYear) || numericGraduationYear < 1900 || numericGraduationYear > 2200)) {
      setError("Enter a valid graduation year between 1900 and 2200.");
      return;
    }
    setLoading(true);
    setError("");
    setStatuses({});
    try {
      const data = await discoverStudents({
        name,
        branchId: selectedBranchId || undefined,
        graduationYear: numericGraduationYear,
        page: 0,
        size: 30,
      });
      const discovered = data.content || [];
      setStudents(discovered);
      const statusEntries = await Promise.all(
        discovered.map(async (student) => {
          try {
            return [student.id, await getConnectionStatus(student.id)];
          } catch (err) {
            return [student.id, { status: "UNAVAILABLE", error: err }];
          }
        })
      );
      setStatuses(Object.fromEntries(statusEntries));
      if (statusEntries.some(([, status]) => status.status === "UNAVAILABLE")) {
        setError("Some connection statuses could not be loaded. Refresh before sending requests.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to discover students.");
    } finally {
      setLoading(false);
    }
  }, [branchId, graduationYear]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [incomingData, outgoingData, connectionsData] = await Promise.all([
        getIncomingRequests(0, 30),
        getOutgoingRequests(0, 30),
        getConnections(0, 30),
      ]);
      setIncoming(incomingData.content || []);
      setOutgoing(outgoingData.content || []);
      setConnections(connectionsData.content || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load networking information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => tab === 0 ? loadDiscover(search) : loadAll(),
      tab === 0 ? 300 : 0
    );
    return () => window.clearTimeout(timeoutId);
  }, [tab, search, branchId, graduationYear, loadDiscover, loadAll]);

  useEffect(() => {
    let active = true;
    getBranches()
      .then((data) => {
        if (active) setBranches(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setBranchError(err.response?.data?.message || "Unable to load branch filters.");
      });
    return () => {
      active = false;
    };
  }, []);

  const runAction = async (key, fallbackMessage, action) => {
    setPendingAction(key);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.response?.data?.message || fallbackMessage);
    } finally {
      setPendingAction("");
    }
  };

  const sendRequest = (studentId) => runAction(
    `send:${studentId}`,
    "Unable to send the connection request.",
    async () => {
      await sendConnectionRequest(studentId);
      await loadDiscover(search);
    }
  );

  const accept = (requestId) => runAction(
    `accept:${requestId}`,
    "Unable to accept the connection request.",
    async () => {
      await acceptConnectionRequest(requestId);
      await loadAll();
    }
  );

  const reject = (requestId) => runAction(
    `reject:${requestId}`,
    "Unable to reject the connection request.",
    async () => {
      await rejectConnectionRequest(requestId);
      await loadAll();
    }
  );

  const cancel = (requestId) => runAction(
    `cancel:${requestId}`,
    "Unable to cancel the connection request.",
    async () => {
      await cancelConnectionRequest(requestId);
      await loadAll();
    }
  );

  const remove = (connectionId) => runAction(
    `remove:${connectionId}`,
    "Unable to remove this connection.",
    async () => {
      await removeConnection(connectionId);
      await loadAll();
    }
  );

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="CAMPUS NETWORK"
        title="People & connections"
        subtitle="Discover peers and manage professional connection requests."
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {branchError && <Alert severity="error" sx={{ mb: 2 }}>{branchError}</Alert>}
      <Tabs
        value={tab}
        onChange={(_, value) => setTab(value)}
        sx={{ mb: 2.5, borderBottom: "1px solid", borderColor: "divider" }}
      >
        <Tab label="Discover" />
        <Tab label="Requests" />
        <Tab label="My connections" />
      </Tabs>
      {loading && <LinearProgress sx={{ mb: 2 }} />}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: reducedMotion ? 0 : 7 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reducedMotion ? 0 : -3 }}
          transition={{ duration: reducedMotion ? 0.08 : 0.14, ease: "easeOut" }}
        >
      {tab === 0 && (
        <>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 2 }}>
            <TextField
              fullWidth
              size="small"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search students by name"
            />
            <TextField
              select
              size="small"
              label="Branch"
              value={branchId}
              onChange={(event) => setBranchId(event.target.value)}
              SelectProps={{ native: true }}
              sx={{ minWidth: { sm: 180 } }}
            >
              <option value="">All branches</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>{branch.name}</option>
              ))}
            </TextField>
            <TextField
              size="small"
              type="number"
              label="Graduation year"
              value={graduationYear}
              onChange={(event) => setGraduationYear(event.target.value)}
              slotProps={{ htmlInput: { min: 1900, max: 2200 } }}
              sx={{ minWidth: { sm: 150 } }}
            />
            <Button variant="contained" onClick={() => loadDiscover(search, branchId, graduationYear)}>Search</Button>
          </Stack>
          <Grid container spacing={2} className="anits-stagger">
            {students.map((student) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={student.id}>
                <DirectionAwareCard className="anits-card" sx={{ height: "100%" }}>
                  <CardContent>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <AuthenticatedMedia src={student.profilePhotoUrl}>
                        {(imageUrl) => (
                          <MotionAvatar
                            src={imageUrl}
                            alt={student.fullName}
                            layoutId={`student-avatar-${student.id}`}
                          >
                            {student.fullName?.[0]}
                          </MotionAvatar>
                        )}
                      </AuthenticatedMedia>
                      <Box sx={{ minWidth: 0 }}>
                        <MotionTypography
                          component="button"
                          type="button"
                          variant="subtitle1"
                          noWrap
                          layoutId={`student-name-${student.id}`}
                          onClick={() => navigate(generatePath(ROUTES.STUDENT_PUBLIC_PROFILE, { studentId: student.id }))}
                          sx={{
                            display: "block",
                            p: 0,
                            border: 0,
                            background: "none",
                            color: "text.primary",
                            fontWeight: 800,
                            textAlign: "left",
                            cursor: "pointer",
                          }}
                        >
                          {student.fullName}
                        </MotionTypography>
                        <Typography variant="caption" color="text.secondary">
                          {student.branch?.name || "ANITS"} • Academic year {student.year}
                          {student.graduationYear ? ` • Class of ${student.graduationYear}` : ""}
                        </Typography>
                      </Box>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                      {student.professionalHeadline || "ANITS student"}
                    </Typography>
                    <SpringButton
                      fullWidth
                      variant="outlined"
                      startIcon={
                        <AnimatedStateIcon
                          state={statuses[student.id]?.status || "CHECKING"}
                          icon={statuses[student.id]?.status === "CONNECTED"
                            ? <CheckCircleOutlineRoundedIcon />
                            : statuses[student.id]?.status === "REQUEST_SENT"
                              ? <HourglassTopRoundedIcon />
                              : <PersonAddAlt1OutlinedIcon />}
                        />
                      }
                      disabled={
                        loading
                        || Boolean(pendingAction)
                        || statuses[student.id]?.status !== "NONE"
                      }
                      sx={{ mt: 2 }}
                      onClick={() => sendRequest(student.id)}
                    >
                      {!statuses[student.id]
                        ? "Checking status..."
                        : statuses[student.id].status === "UNAVAILABLE"
                          ? "Status unavailable"
                          : statuses[student.id].status === "CONNECTED"
                            ? "Connected"
                            : statuses[student.id].status === "REQUEST_SENT"
                              ? "Request sent"
                              : statuses[student.id].status === "REQUEST_RECEIVED"
                                ? "Request received"
                                : "Connect"}
                    </SpringButton>
                  </CardContent>
                </DirectionAwareCard>
              </Grid>
            ))}
            {!loading && students.length === 0 && (
              <Grid size={{ xs: 12 }}>
                <Typography color="text.secondary">No students found for this search.</Typography>
              </Grid>
            )}
          </Grid>
        </>
      )}

      {tab === 1 && (
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 6 }} className="anits-stagger">
            <Typography variant="h6" sx={{ mb: 1.5 }}>Incoming</Typography>
            {incoming.map((request) => (
              <Card className="anits-card" sx={{ mb: 1.5 }} key={request.id}>
                <CardContent>
                  <Typography
                    component="button"
                    type="button"
                    onClick={() => navigate(generatePath(ROUTES.STUDENT_PUBLIC_PROFILE, { studentId: request.senderStudentId }))}
                    sx={{ p: 0, border: 0, background: "none", color: "text.primary", fontWeight: 800, cursor: "pointer" }}
                  >
                    {request.senderName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">{request.senderHeadline || "ANITS student"}</Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                    <SpringButton
                      size="small"
                      variant="contained"
                      disabled={Boolean(pendingAction)}
                      onClick={() => accept(request.id)}
                    >
                      Accept
                    </SpringButton>
                    <SpringButton
                      size="small"
                      variant="outlined"
                      disabled={Boolean(pendingAction)}
                      onClick={() => reject(request.id)}
                    >
                      Reject
                    </SpringButton>
                  </Stack>
                </CardContent>
              </Card>
            ))}
            {!loading && incoming.length === 0 && (
              <Typography color="text.secondary">No incoming requests.</Typography>
            )}
          </Grid>
          <Grid size={{ xs: 12, md: 6 }} className="anits-stagger">
            <Typography variant="h6" sx={{ mb: 1.5 }}>Sent</Typography>
            {outgoing.map((request) => (
              <Card className="anits-card" sx={{ mb: 1.5 }} key={request.id}>
                <CardContent>
                  <Typography
                    component="button"
                    type="button"
                    onClick={() => navigate(generatePath(ROUTES.STUDENT_PUBLIC_PROFILE, { studentId: request.receiverStudentId }))}
                    sx={{ p: 0, border: 0, background: "none", color: "text.primary", fontWeight: 800, cursor: "pointer" }}
                  >
                    {request.receiverName}
                  </Typography>
                  <Chip size="small" label="Pending" sx={{ mt: 1 }} />
                  <SpringButton
                    size="small"
                    color="error"
                    disabled={Boolean(pendingAction)}
                    sx={{ display: "block", mt: 1 }}
                    onClick={() => cancel(request.id)}
                  >
                    Cancel request
                  </SpringButton>
                </CardContent>
              </Card>
            ))}
            {!loading && outgoing.length === 0 && (
              <Typography color="text.secondary">No outgoing requests.</Typography>
            )}
          </Grid>
        </Grid>
      )}

      {tab === 2 && (
        <Grid container spacing={2} className="anits-stagger">
          {connections.map((connection) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={connection.id}>
              <DirectionAwareCard className="anits-card">
                <CardContent>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <AuthenticatedMedia src={connection.photoUrl}>
                      {(imageUrl) => (
                        <MotionAvatar
                          src={imageUrl}
                          alt={connection.fullName}
                          layoutId={`student-avatar-${connection.studentId}`}
                        >
                          {connection.fullName?.[0]}
                        </MotionAvatar>
                      )}
                    </AuthenticatedMedia>
                    <Box>
                      <MotionTypography
                        component="button"
                        type="button"
                        layoutId={`student-name-${connection.studentId}`}
                        onClick={() => navigate(generatePath(ROUTES.STUDENT_PUBLIC_PROFILE, { studentId: connection.studentId }))}
                        sx={{ p: 0, border: 0, background: "none", color: "text.primary", fontWeight: 800, cursor: "pointer" }}
                      >
                        {connection.fullName}
                      </MotionTypography>
                      <Typography variant="caption" color="text.secondary">
                        {connection.headline || [
                          connection.branchName || "ANITS",
                          connection.year ? `Academic year ${connection.year}` : null,
                          connection.graduationYear ? `Class of ${connection.graduationYear}` : null,
                        ].filter(Boolean).join(" • ")}
                      </Typography>
                    </Box>
                  </Stack>
                  <SpringButton
                    fullWidth
                    size="small"
                    color="error"
                    variant="outlined"
                    sx={{ mt: 2 }}
                    disabled={Boolean(pendingAction)}
                    onClick={() => remove(connection.id)}
                  >
                    Remove
                  </SpringButton>
                </CardContent>
              </DirectionAwareCard>
            </Grid>
          ))}
          {!loading && connections.length === 0 && (
            <Grid size={{ xs: 12 }}>
              <Typography color="text.secondary">You have no connections yet.</Typography>
            </Grid>
          )}
        </Grid>
      )}
        </motion.div>
      </AnimatePresence>
    </Box>
  );
};

export default StudentNetworkPage;

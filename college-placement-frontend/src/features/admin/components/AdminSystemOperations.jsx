import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Avatar,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Stack,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import HowToRegOutlinedIcon from "@mui/icons-material/HowToRegOutlined";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import PersonOffOutlinedIcon from "@mui/icons-material/PersonOffOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import AppSnackbar from "../../../components/common/AppSnackbar";
import { ROUTES } from "../../../constants/routes";
import {
  activateGraduates,
  deactivateGraduatedStudents,
  getBranches,
} from "../api/adminApi";
import BulkUploadDialog from "./BulkUploadDialog";
import BulkUploadResultDialog from "./BulkUploadResultDialog";
import ConfirmationDialog from "./ConfirmationDialog";
import DeactivateGraduatedDialog from "./DeactivateGraduatedDialog";
import PromoteStudentsDialog from "./PromoteStudentsDialog";
import CreateUserDialog from "../forms/CreateUserDialog";

const OperationCard = ({ icon, title, description, onClick, color = "primary" }) => (
  <Card
    variant="outlined"
    sx={{
      height: "100%",
      borderRadius: 2.5,
      borderColor: "divider",
      transition: "border-color 180ms ease, transform 180ms ease, box-shadow 180ms ease",
      "&:hover": {
        borderColor: `${color}.main`,
        transform: "translateY(-2px)",
        boxShadow: "0 10px 24px rgba(16, 24, 40, 0.08)",
      },
    }}
  >
    <CardActionArea onClick={onClick} sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.25 }}>
        <Stack direction="row" alignItems="center" spacing={1.75}>
          <Avatar
            sx={{
              width: 44,
              height: 44,
              flexShrink: 0,
              bgcolor: "action.hover",
              color: `${color}.main`,
              border: "1px solid",
              borderColor: `${color}.light`,
            }}
          >
            {icon}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography fontWeight={750}>{title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35, lineHeight: 1.5 }}>
              {description}
            </Typography>
          </Box>
          <ArrowForwardRoundedIcon color="action" fontSize="small" />
        </Stack>
      </CardContent>
    </CardActionArea>
  </Card>
);

const OperationGroup = ({ title, description, operations }) => (
  <Box component="section">
    <Stack spacing={0.4} sx={{ mb: 1.5 }}>
      <Typography variant="h6" fontWeight={750}>{title}</Typography>
      <Typography variant="body2" color="text.secondary">{description}</Typography>
    </Stack>
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 290px), 1fr))",
        gap: 1.5,
      }}
    >
      {operations.map((operation) => (
        <OperationCard key={operation.title} {...operation} />
      ))}
    </Box>
  </Box>
);

const AdminSystemOperations = () => {
  const navigate = useNavigate();
  const [branches, setBranches] = useState([]);
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [promoteOpen, setPromoteOpen] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [activateOpen, setActivateOpen] = useState(false);
  const [activatingGraduates, setActivatingGraduates] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [resultDialogOpen, setResultDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showSnackbar = useCallback((message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  }, []);

  useEffect(() => {
    let active = true;

    const loadBranches = async () => {
      try {
        const data = await getBranches();
        if (active) setBranches(data || []);
      } catch (error) {
        if (active) {
          showSnackbar(
            error?.response?.data?.message || "Unable to load branches for user creation.",
            "error"
          );
        }
      }
    };

    loadBranches();
    return () => {
      active = false;
    };
  }, [showSnackbar]);

  const handleDeactivateGraduates = async () => {
    try {
      const message = await deactivateGraduatedStudents();
      showSnackbar(message, "success");
    } catch (error) {
      showSnackbar(
        error?.response?.data?.message || "Failed to deactivate students.",
        "error"
      );
    } finally {
      setDeactivateOpen(false);
    }
  };

  const handleActivateGraduates = async () => {
    try {
      setActivatingGraduates(true);
      await activateGraduates();
      showSnackbar("Graduates activated successfully.", "success");
    } catch (error) {
      showSnackbar(
        error?.response?.data?.message || "Activation failed.",
        "error"
      );
    } finally {
      setActivatingGraduates(false);
    }
  };

  const groups = [
    {
      title: "Account administration",
      description: "Create accounts individually or import a student roster.",
      operations: [
        {
          icon: <PersonAddAlt1OutlinedIcon />,
          title: "Add user",
          description: "Create a student, placement coordinator, or admin account.",
          onClick: () => setCreateUserOpen(true),
        },
        {
          icon: <UploadFileOutlinedIcon />,
          title: "Bulk user import",
          description: "Upload an Excel file to create users in batches.",
          onClick: () => setBulkUploadOpen(true),
        },
      ],
    },
    {
      title: "Academic lifecycle",
      description: "Run existing student progression and graduation actions.",
      operations: [
        {
          icon: <SchoolOutlinedIcon />,
          title: "Promote students",
          description: "Promote eligible students to the next academic year.",
          onClick: () => setPromoteOpen(true),
        },
        {
          icon: <PersonOffOutlinedIcon />,
          title: "Deactivate graduates",
          description: "Deactivate accounts for students who have graduated.",
          color: "error",
          onClick: () => setDeactivateOpen(true),
        },
        {
          icon: <HowToRegOutlinedIcon />,
          title: "Activate graduates",
          description: "Reactivate graduated student accounts when required.",
          color: "success",
          onClick: () => setActivateOpen(true),
        },
      ],
    },
    {
      title: "Security and audit",
      description: "Review the system’s available request-blocking audit records.",
      operations: [
        {
          icon: <SecurityOutlinedIcon />,
          title: "Rate-limit audit",
          description: "Inspect blocked requests, client identifiers, and endpoints.",
          onClick: () => navigate(ROUTES.ADMIN_RATE_LIMIT_AUDIT),
        },
      ],
    },
  ];

  return (
    <>
      <Stack spacing={3}>
        {groups.map((group) => (
          <OperationGroup key={group.title} {...group} />
        ))}
      </Stack>

      <CreateUserDialog
        open={createUserOpen}
        onClose={() => setCreateUserOpen(false)}
        branches={branches}
        showSnackbar={showSnackbar}
      />
      <BulkUploadDialog
        open={bulkUploadOpen}
        onClose={() => setBulkUploadOpen(false)}
        showSnackbar={showSnackbar}
        setUploadResult={setUploadResult}
        setResultDialogOpen={setResultDialogOpen}
      />
      <BulkUploadResultDialog
        open={resultDialogOpen}
        onClose={() => setResultDialogOpen(false)}
        result={uploadResult}
      />
      <PromoteStudentsDialog
        open={promoteOpen}
        onClose={() => setPromoteOpen(false)}
        showSnackbar={showSnackbar}
      />
      <DeactivateGraduatedDialog
        open={deactivateOpen}
        onClose={() => setDeactivateOpen(false)}
        onConfirm={handleDeactivateGraduates}
      />
      <ConfirmationDialog
        open={activateOpen}
        title="Activate Graduates"
        message="Are you sure you want to activate all graduated students?"
        confirmText="Activate"
        loading={activatingGraduates}
        onCancel={() => setActivateOpen(false)}
        onConfirm={() => {
          setActivateOpen(false);
          handleActivateGraduates();
        }}
      />
      <AppSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
      />
    </>
  );
};

export default AdminSystemOperations;

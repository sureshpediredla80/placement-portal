import { Box, CardContent, Chip, Stack, Typography } from "@mui/material";
import WorkOutlineIcon from "@mui/icons-material/WorkOutlineOutlined";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useNavigate } from "react-router-dom";
import DirectionAwareCard from "../../../components/motion/DirectionAwareCard";
import MotionAvatar from "../../../components/motion/MotionAvatar";
import SpringButton from "../../../components/motion/SpringButton";
import { formatCompanyPackage } from "../formatCompanyPackage";

const CompanyCard = ({ company, status = "ACTIVE" }) => {
  const navigate = useNavigate();
  const packageLpa = formatCompanyPackage(company);
  const deadlineDate = company.applyDeadline ? new Date(company.applyDeadline) : null;
  const deadline = deadlineDate && !Number.isNaN(deadlineDate.getTime())
    ? deadlineDate.toLocaleDateString()
    : "No deadline";
  const expired = status === "EXPIRED";

  return (
    <DirectionAwareCard
      className="anits-card"
      sx={{
        height: "100%",
        cursor: "pointer",
        overflow: "hidden",
        borderRadius: "30px 12px 30px 12px",
        border: "1px solid rgba(8,123,109,.09)",
        "&:hover .company-arrow": { transform: "translateX(3px)" },
      }}
      onClick={() => navigate(`/student/companies/${company.id}`)}
    >
      <Box
        sx={{
          height: 6,
          background: expired
            ? "linear-gradient(90deg, #9e9e9e, #d0d0d0)"
            : "linear-gradient(90deg, #07584f, #18a18c)",
        }}
      />
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack direction="row" justifyContent="space-between" spacing={1.5} alignItems="flex-start">
          <MotionAvatar
            variant="rounded"
            layoutId={`company-avatar-${company.id}`}
            sx={{
              width: 54,
              height: 54,
              bgcolor: "primary.main",
              fontWeight: 800,
              borderRadius: "20px 7px 20px 7px",
              boxShadow: "0 8px 18px rgba(8,123,109,.2)",
            }}
          >
            {company.companyName?.[0]?.toUpperCase() || "C"}
          </MotionAvatar>
          <Chip
            size="small"
            label={expired ? "Expired" : status === "ELIGIBLE" ? "Eligible" : "Active"}
            color={expired ? "default" : status === "ELIGIBLE" ? "success" : "primary"}
            variant={expired ? "outlined" : "filled"}
          />
        </Stack>

        <Typography variant="h6" sx={{ mt: 2, pr: 1, fontSize: "1.08rem" }}>
          {company.companyName}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {company.roleOffered || "Role not specified"}
        </Typography>

        <Box
          sx={{
            mt: 2.25,
            px: 1.75,
            py: 1.5,
            borderRadius: "18px 7px 18px 7px",
            bgcolor: "rgba(8,123,109,.065)",
            borderLeft: "3px solid",
            borderColor: expired ? "grey.400" : "primary.main",
          }}
        >
          <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.2 }}>
            PACKAGE RANGE
          </Typography>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <CurrencyRupeeIcon color="success" fontSize="small" />
            <Typography variant="h5" sx={{ fontWeight: 850, letterSpacing: "-.03em" }}>
              {packageLpa}
            </Typography>
          </Stack>
        </Box>

        <Stack spacing={1} sx={{ mt: 2.5 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <WorkOutlineIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {company.branchEligibility || company.eligibility || "Eligibility details on profile"}
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1}>
            <EventOutlinedIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">Deadline: {deadline}</Typography>
          </Stack>
        </Stack>

        <SpringButton
          variant="contained"
          fullWidth
          endIcon={<ArrowForwardIcon className="company-arrow" sx={{ transition: "transform 180ms ease" }} />}
          onClick={(event) => {
            event.stopPropagation();
            navigate(`/student/companies/${company.id}`);
          }}
          sx={{ mt: 2.5 }}
          disabled={expired}
        >
          {expired ? "Drive closed" : "View opportunity"}
        </SpringButton>
      </CardContent>
    </DirectionAwareCard>
  );
};

export default CompanyCard;

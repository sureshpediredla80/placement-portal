import { Avatar, Box, Button, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import WorkOutlineIcon from "@mui/icons-material/WorkOutlineOutlined";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useNavigate } from "react-router-dom";

const CompanyCard = ({ company, status = "ACTIVE" }) => {
  const navigate = useNavigate();
  const packageLpa = company.packageOffered ? `${(company.packageOffered / 100000).toFixed(1)} LPA` : "Package N/A";
  const deadline = company.applyDeadline ? new Date(company.applyDeadline).toLocaleDateString() : "No deadline";
  const expired = status === "EXPIRED";

  return (
    <Card
      className="anits-card"
      sx={{
        height: "100%",
        cursor: "pointer",
        overflow: "hidden",
        "&:hover .company-arrow": { transform: "translateX(3px)" },
      }}
      onClick={() => navigate(`/student/companies/${company.id}`)}
    >
      <Box sx={{ height: 4, bgcolor: expired ? "grey.400" : "primary.main" }} />
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack direction="row" justifyContent="space-between" spacing={1.5} alignItems="flex-start">
          <Avatar variant="rounded" sx={{ width: 48, height: 48, bgcolor: "primary.main", fontWeight: 800, borderRadius: 2.5 }}>
            {company.companyName?.[0]?.toUpperCase() || "C"}
          </Avatar>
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

        <Stack spacing={1} sx={{ mt: 2.5 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <CurrencyRupeeIcon fontSize="small" color="success" />
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{packageLpa}</Typography>
          </Stack>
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

        <Button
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
        </Button>
      </CardContent>
    </Card>
  );
};

export default CompanyCard;

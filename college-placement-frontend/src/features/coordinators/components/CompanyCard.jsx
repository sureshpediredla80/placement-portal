import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import BusinessCenterOutlinedIcon from "@mui/icons-material/BusinessCenterOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import CurrencyRupeeOutlinedIcon from "@mui/icons-material/CurrencyRupeeOutlined";
import { useNavigate } from "react-router-dom";
import { formatCompanyPackage } from "../../companies/formatCompanyPackage";

const CompanyCard = ({ company }) => {
  const navigate = useNavigate();
  const packageLpa = formatCompanyPackage(company);
  const deadlineDate = company.applyDeadline ? new Date(company.applyDeadline) : null;
  const deadline = deadlineDate && !Number.isNaN(deadlineDate.getTime())
    ? deadlineDate.toLocaleDateString()
    : "Not announced";

  return (
    <Card
      className="anits-card"
      sx={{
        height: "100%",
        overflow: "hidden",
        borderRadius: "30px 12px 30px 12px",
        border: "1px solid rgba(8,123,109,.09)",
        transition: "transform 220ms ease, box-shadow 220ms ease",
        "&:hover": {
          transform: "translateY(-5px)",
          boxShadow: "0 18px 38px rgba(7,82,73,.13)",
        },
      }}
    >
      <Box sx={{ height: 6, background: "linear-gradient(90deg, #07584f, #18a18c)" }} />
      <CardContent sx={{ p: { xs: 2.25, sm: 2.75 } }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1.5}>
          <Avatar
            variant="rounded"
            sx={{
              width: 54,
              height: 54,
              borderRadius: "20px 7px 20px 7px",
              bgcolor: "primary.main",
              fontWeight: 850,
              boxShadow: "0 8px 18px rgba(8,123,109,.2)",
            }}
          >
            {company.companyName?.[0]?.toUpperCase() || "C"}
          </Avatar>
          <Chip size="small" label="Placement drive" color="primary" variant="outlined" />
        </Stack>

        <Typography variant="h6" component="h2" sx={{ mt: 2, fontWeight: 780, lineHeight: 1.25 }}>
          {company.companyName || "Company"}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {company.roleOffered || "Role details not specified"}
        </Typography>

        <Box
          sx={{
            mt: 2.25,
            px: 1.75,
            py: 1.5,
            borderRadius: "18px 7px 18px 7px",
            bgcolor: "rgba(8,123,109,.065)",
            borderLeft: "3px solid",
            borderColor: "primary.main",
          }}
        >
          <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.2 }}>
            PACKAGE RANGE
          </Typography>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <CurrencyRupeeOutlinedIcon color="success" fontSize="small" />
            <Typography variant="h5" sx={{ fontWeight: 850, letterSpacing: "-.03em" }}>
              {packageLpa}
            </Typography>
          </Stack>
        </Box>

        <Stack spacing={1.25} sx={{ mt: 2 }}>
          <Stack direction="row" spacing={1} alignItems="flex-start">
            <BusinessCenterOutlinedIcon fontSize="small" color="action" sx={{ mt: 0.2 }} />
            <Typography variant="body2" color="text.secondary">
              {company.branchEligibility || company.eligibility || "Eligibility details on company profile"}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <CalendarMonthOutlinedIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">Apply by {deadline}</Typography>
          </Stack>
        </Stack>

        <Button
          variant="contained"
          fullWidth
          endIcon={<ArrowForwardRoundedIcon />}
          onClick={() => navigate(`/coordinator/companies/${company.id}`)}
          sx={{ mt: 2.25, borderRadius: 99, fontWeight: 750, py: 1.1 }}
        >
          Review drive
        </Button>
      </CardContent>
    </Card>
  );
};

export default CompanyCard;

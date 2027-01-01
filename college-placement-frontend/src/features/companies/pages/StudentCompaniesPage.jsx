import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Alert,
  Box,
  Grid,
  LinearProgress,
  Menu,
  MenuItem,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
} from "@mui/material";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import { getActiveCompanies, getEligibleCompanies, getExpiredCompanies, searchCompanies } from "../api/companyApi";
import CompanyCard from "../components/CompanyCard";
import AppSearch from "../../../components/common/AppSearch";
import AppPagination from "../../../components/common/AppPagination";
import AppEmptyState from "../../../components/common/AppEmptyState";
import StudentPageHeader from "../../students/components/StudentPageHeader";

const StudentCompaniesPage = () => {
  const [filter, setFilter] = useState("active");
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchType, setSearchType] = useState("company");
  const [anchorEl, setAnchorEl] = useState(null);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(6);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchText), 400);
    return () => clearTimeout(timer);
  }, [searchText]);


  useEffect(() => {
    let active = true;
    const fetchCompanies = async () => {
      setLoading(true);
      setError("");
      try {
        let response;
        if (debouncedSearch.trim()) {
          response = await searchCompanies(
            searchType === "company" ? { companyName: debouncedSearch } : { roleOffered: debouncedSearch },
            page,
            size
          );
        } else if (filter === "eligible") {
          response = await getEligibleCompanies(page, size);
        } else if (filter === "expired") {
          response = await getExpiredCompanies(page, size);
        } else {
          response = await getActiveCompanies(page, size);
        }
        if (active) {
          setCompanies(response.content || []);
          setTotalPages(response.totalPages || 0);
          setTotalElements(response.totalElements || 0);
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || err.message || "Failed to load company drives.");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchCompanies();
    return () => { active = false; };
  }, [filter, debouncedSearch, searchType, page, size]);

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="PLACEMENT OPPORTUNITIES"
        title="Company drives"
        subtitle="Discover active recruitment opportunities and understand where you are eligible."
        chips={[{ label: `${totalElements} results` }]}
      />

      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
        spacing={1.5}
        sx={{ mb: 2.5 }}
      >
        <ToggleButtonGroup
          exclusive
          value={filter}
          onChange={(event, value) => {
            if (value) {
              setFilter(value);
              setPage(0);
            }
          }}
          sx={{ width: { xs: "100%", md: "auto" }, "& .MuiToggleButtonGroup-grouped": { flex: { xs: 1, md: "none" } } }}
        >
          <ToggleButton value="eligible">Eligible</ToggleButton>
          <ToggleButton value="active">Active</ToggleButton>
          <ToggleButton value="expired">Expired</ToggleButton>
        </ToggleButtonGroup>
        <Stack direction="row" spacing={1} sx={{ width: { xs: "100%", md: "auto" } }}>
          <AppSearch
            value={searchText}
            onChange={(value) => {
              setSearchText(value);
              setPage(0);
            }}
            placeholder={searchType === "company" ? "Search company" : "Search role"}
            sx={{ flex: 1, width: { xs: "100%", md: 300 } }}
          />
          <IconButton
            aria-label="Choose search field"
            onClick={(event) => setAnchorEl(event.currentTarget)}
            sx={{ border: "1px solid", borderColor: "divider", bgcolor: "background.paper" }}
          >
            <TuneOutlinedIcon />
          </IconButton>
        </Stack>
      </Stack>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        <MenuItem selected={searchType === "company"} onClick={() => { setSearchType("company"); setPage(0); setAnchorEl(null); }}>Search by company</MenuItem>
        <MenuItem selected={searchType === "role"} onClick={() => { setSearchType("role"); setPage(0); setAnchorEl(null); }}>Search by role</MenuItem>
      </Menu>

      <motion.div layout transition={{ type: "spring", stiffness: 360, damping: 36 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {loading ? (
          <LinearProgress sx={{ mb: 2, borderRadius: 99 }} />
        ) : companies.length === 0 ? (
          <AppEmptyState
            message={debouncedSearch ? "No company drives match your search." : "No company drives are available for this view."}
          />
        ) : (
          <Grid container spacing={2} className="anits-stagger">
            {companies.map((company) => (
              <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={company.id}>
                <CompanyCard company={company} status={filter === "eligible" ? "ELIGIBLE" : filter === "expired" ? "EXPIRED" : "ACTIVE"} />
              </Grid>
            ))}
          </Grid>
        )}
      </motion.div>
      <AppPagination
        page={page + 1}
        totalPages={totalPages}
        totalElements={totalElements}
        size={size}
        onPageChange={(newPage) => setPage(newPage - 1)}
        onSizeChange={(newSize) => { setSize(newSize); setPage(0); }}
      />
    </Box>
  );
};

export default StudentCompaniesPage;

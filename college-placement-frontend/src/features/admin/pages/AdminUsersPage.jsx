import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Divider,
  IconButton,
  InputBase,
  Menu,
  MenuItem,
  Paper,
  Typography,
} from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import SearchIcon from "@mui/icons-material/Search";
import AdminPageHeader from "../components/AdminPageHeader";
import UsersTable from "../components/UsersTable";
import {
  activateUser,
  deactivateUser,
  getUsersByRole,
  searchUsersByRole,
} from "../api/adminApi";

const AdminUsersPage = () => {
  const [role, setRole] = useState("ROLE_STUDENT");
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [search, setSearch] = useState("");
  const [anchorEl, setAnchorEl] = useState(null);

  const loadUsers = useCallback(async () => {
    try {
      const data = search.trim()
        ? await searchUsersByRole(role, search, page, rowsPerPage)
        : await getUsersByRole(role, page, rowsPerPage);

      setUsers(data.content);
      setTotalElements(data.totalElements);
    } catch (error) {
      console.error(error);
    }
  }, [page, role, rowsPerPage, search]);

  useEffect(() => {
    const timer = setTimeout(loadUsers, search.trim() ? 500 : 0);
    return () => clearTimeout(timer);
  }, [loadUsers, search]);

  const handleStatusToggle = async (user) => {
    try {
      const updatedUser = user.isActive
        ? await deactivateUser(user.id)
        : await activateUser(user.id);

      setUsers((currentUsers) =>
        currentUsers.map((currentUser) =>
          currentUser.id === user.id ? updatedUser : currentUser
        )
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setPage(0);
    setAnchorEl(null);
  };

  return (
    <Box className="anits-page">
      <AdminPageHeader
        eyebrow="USER ADMINISTRATION"
        title="User management"
        subtitle="Manage role-based accounts and account status."
      />

      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Users</Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          mb: 4,
        }}
      >
        <Paper
          component="form"
          onSubmit={(event) => event.preventDefault()}
          sx={{
            p: "4px 10px",
            display: "flex",
            alignItems: "center",
            width: 650,
            height: 60,
            maxWidth: "100%",
            borderRadius: "40px",
            boxShadow: 3,
          }}
        >
          <IconButton type="submit" aria-label="Search users" sx={{ p: "10px" }}>
            <SearchIcon />
          </IconButton>
          <InputBase
            sx={{ ml: 1, flex: 1, fontSize: "1rem" }}
            placeholder="Search User"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
          />
          <Divider sx={{ height: 28, m: 0.5 }} orientation="vertical" />
          <IconButton
            aria-label="Filter users by role"
            onClick={(event) => setAnchorEl(event.currentTarget)}
            sx={{ p: "10px" }}
          >
            <FilterListIcon />
          </IconButton>
        </Paper>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
        >
          <MenuItem onClick={() => handleRoleChange("ROLE_STUDENT")}>Students</MenuItem>
          <MenuItem onClick={() => handleRoleChange("ROLE_COORDINATOR")}>
            Placement Coordinators
          </MenuItem>
          <MenuItem onClick={() => handleRoleChange("ROLE_ADMIN")}>Admins</MenuItem>
        </Menu>
      </Box>

      <UsersTable
        users={users}
        page={page}
        rowsPerPage={rowsPerPage}
        totalElements={totalElements}
        onPageChange={setPage}
        onRowsPerPageChange={(value) => {
          setRowsPerPage(value);
          setPage(0);
        }}
        onStatusToggle={handleStatusToggle}
      />
    </Box>
  );
};

export default AdminUsersPage;

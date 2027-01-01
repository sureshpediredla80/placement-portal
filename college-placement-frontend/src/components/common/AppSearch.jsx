import { useId } from "react";
import { InputAdornment, TextField, IconButton } from "@mui/material";
import { Search, Clear } from "@mui/icons-material";

/**
 * AppSearch — debounced search input.
 *
 * @param {string}   value       - controlled value
 * @param {Function} onChange    - called with new string value
 * @param {string}   placeholder
 * @param {string}   size        - "small" | "medium"
 */
const AppSearch = ({
  value,
  onChange,
  placeholder = "Search...",
  size = "small",
  sx = {},
}) => {
  const searchId = useId();
  return (
    <TextField
      id={searchId}
      value={value}
      type="search"
      inputProps={{ "aria-label": placeholder }}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      size={size}
      sx={{
        minWidth: { xs: "100%", sm: 240 },
        "& .MuiOutlinedInput-root": {
          bgcolor: "rgba(255,255,255,.92)",
          borderRadius: 2.5,
        },
        ...sx,
      }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <Search fontSize="small" color="action" />
          </InputAdornment>
        ),
        endAdornment: value ? (
          <InputAdornment position="end">
            <IconButton size="small" aria-label="Clear search" onClick={() => onChange("")}>
              <Clear fontSize="small" />
            </IconButton>
          </InputAdornment>
        ) : null,
      }}
    />
  );
};

export default AppSearch;

import { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  LinearProgress,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import SentimentSatisfiedAltIcon from "@mui/icons-material/SentimentSatisfiedAlt";
import SentimentVeryDissatisfiedIcon from "@mui/icons-material/SentimentVeryDissatisfied";
import SentimentNeutralIcon from "@mui/icons-material/SentimentNeutral";
import usePersistentState from "../lib/usePersistentState";

const VERDICTS = {
  positive: {
    label: "إيجابية",
    color: "success",
    Icon: SentimentSatisfiedAltIcon,
  },
  negative: {
    label: "سلبية",
    color: "error",
    Icon: SentimentVeryDissatisfiedIcon,
  },
  neutral: { label: "محايدة", color: "warning", Icon: SentimentNeutralIcon },
};

const PAGINATION_LABELS = {
  first: "الصفحة الأولى",
  last: "الصفحة الأخيرة",
  next: "الصفحة التالية",
  previous: "الصفحة السابقة",
};

const formatDate = (iso) =>
  new Date(iso).toLocaleString("ar-u-nu-latn", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export default function HistoryPage() {
  const [history, setHistory] = usePersistentState("history", []);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [confirm, setConfirm] = useState({ type: "all", item: null });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [message, setMessage] = useState("");

  const counts = useMemo(() => {
    const c = { positive: 0, negative: 0, neutral: 0 };
    history.forEach((h) => {
      c[h.verdict] += 1;
    });
    return c;
  }, [history]);

  const filtered = useMemo(
    () => history.filter((h) => filter === "all" || h.verdict === filter),
    [history, filter],
  );

  const lastPage = Math.max(0, Math.ceil(filtered.length / rowsPerPage) - 1);
  const currentPage = Math.min(page, lastPage);
  const visible = filtered.slice(
    currentPage * rowsPerPage,
    (currentPage + 1) * rowsPerPage,
  );

  const askDeleteOne = (item) => {
    setConfirm({ type: "one", item });
    setConfirmOpen(true);
  };

  const askDeleteAll = () => {
    setConfirm({ type: "all", item: null });
    setConfirmOpen(true);
  };

  const handleConfirm = () => {
    if (confirm.type === "one") {
      setHistory((prev) => prev.filter((h) => h.id !== confirm.item.id));
      setMessage("تم حذف المراجعة من السجل.");
    } else {
      setHistory([]);
      setFilter("all");
      setMessage("تم مسح السجل بالكامل.");
    }
    setConfirmOpen(false);
  };

  const isAll = confirm.type === "all";
  const previewText = confirm.item?.text || "";

  return (
    <Box>
      <Box
        sx={{
          color: "#fff",
          pt: { xs: 5, md: 8 },
          pb: { xs: 14, md: 16 },
          background: "linear-gradient(135deg, #0D47A1 0%, #1976D2 100%)",
        }}
      >
        <Container maxWidth={false} sx={{ px: { xs: 2, md: 5 } }}>
          <Typography
            component="h1"
            sx={{ fontSize: { xs: 30, md: 42 }, fontWeight: 800, mb: 1.5 }}
          >
            سجل التحليلات
          </Typography>
          <Typography sx={{ fontSize: { xs: 16, md: 18 }, opacity: 0.9 }}>
            جميع المراجعات التي حلّلتها من صفحة التحليل الفردي، محفوظة على جهازك
            فقط (آخر 100 مراجعة).
          </Typography>
        </Container>
      </Box>

      <Container maxWidth={false} sx={{ mt: -9, pb: 8, px: { xs: 2, md: 5 } }}>
        {history.length === 0 ? (
          <Paper
            variant="outlined"
            sx={{ p: { xs: 2.5, md: 4 }, borderColor: "divider" }}
          >
            <Alert
              severity="info"
              action={
                <Button
                  color="inherit"
                  size="small"
                  component={RouterLink}
                  to="/"
                >
                  فتح صفحة التحليل
                </Button>
              }
            >
              السجل فارغ. حلّل مراجعة من صفحة التحليل لتظهر هنا.
            </Alert>
          </Paper>
        ) : (
          <Paper
            variant="outlined"
            sx={{ borderColor: "divider", overflow: "hidden" }}
          >
            <Box
              sx={{
                p: 2.5,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
              }}
            >
              <ToggleButtonGroup
                exclusive
                size="small"
                color="primary"
                value={filter}
                onChange={(_, value) => {
                  if (value) {
                    setFilter(value);
                    setPage(0);
                  }
                }}
              >
                <ToggleButton value="all">الكل ({history.length})</ToggleButton>
                <ToggleButton value="positive">
                  إيجابية ({counts.positive})
                </ToggleButton>
                <ToggleButton value="negative">
                  سلبية ({counts.negative})
                </ToggleButton>
                <ToggleButton value="neutral">
                  محايدة ({counts.neutral})
                </ToggleButton>
              </ToggleButtonGroup>

              <Button
                color="error"
                variant="outlined"
                startIcon={<DeleteForeverIcon />}
                onClick={askDeleteAll}
              >
                مسح السجل
              </Button>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "action.hover" }}>
                    <TableCell sx={{ width: 190, fontWeight: 700 }}>
                      التاريخ
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>المراجعة</TableCell>
                    <TableCell sx={{ width: 150, fontWeight: 700 }}>
                      النتيجة
                    </TableCell>
                    <TableCell sx={{ width: 160, fontWeight: 700 }}>
                      نسبة الإيجابية
                    </TableCell>
                    <TableCell sx={{ width: 70 }} />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visible.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                        <Typography color="text.secondary">
                          لا توجد نتائج مطابقة.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    visible.map((h) => {
                      const v = VERDICTS[h.verdict];
                      return (
                        <TableRow key={h.id} hover>
                          <TableCell sx={{ color: "text.secondary" }}>
                            {formatDate(h.date)}
                          </TableCell>
                          <TableCell sx={{ fontSize: 16 }}>{h.text}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              variant="outlined"
                              color={v.color}
                              icon={<v.Icon />}
                              label={v.label}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={700}>
                              {Math.round(h.p * 100)}%
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={h.p * 100}
                              color={v.color}
                              sx={{ height: 6, borderRadius: 3, mt: 0.5 }}
                            />
                          </TableCell>
                          <TableCell>
                            <Tooltip title="حذف">
                              <IconButton
                                aria-label="حذف"
                                onClick={() => askDeleteOne(h)}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              component="div"
              count={filtered.length}
              page={currentPage}
              onPageChange={(_, p) => setPage(p)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
              labelRowsPerPage="عدد الصفوف:"
              labelDisplayedRows={({ from, to, count }) =>
                `${from}–${to} من ${count}`
              }
              getItemAriaLabel={(type) => PAGINATION_LABELS[type]}
            />
          </Paper>
        )}
      </Container>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {isAll ? "مسح السجل" : "حذف المراجعة"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {isAll
              ? "سيتم حذف جميع المراجعات المحفوظة في السجل نهائياً. هل أنت متأكد؟"
              : "هل أنت متأكد من حذف هذه المراجعة من السجل؟"}
          </DialogContentText>
          {!isAll && (
            <Typography
              sx={{
                mt: 2,
                p: 1.5,
                borderRadius: 2,
                bgcolor: "action.hover",
                fontSize: 15,
              }}
            >
              {previewText.length > 120
                ? `${previewText.slice(0, 120)}…`
                : previewText}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 , display:"flex", justifyContent:"space-between"}}>
          <Button color="error" variant="contained" onClick={handleConfirm}>
            {isAll ? "مسح السجل" : "حذف"}
          </Button>
          <Button color="inherit" onClick={() => setConfirmOpen(false)}>
            إلغاء
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(message)}
        autoHideDuration={3000}
        onClose={() => setMessage("")}
        message={message}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </Box>
  );
}

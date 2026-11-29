import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Chip, Alert, Pagination, Button, Avatar,
  Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, alpha, Stack, Divider, Container
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import WaterIcon from '@mui/icons-material/WaterDrop';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import ThumbUpAltOutlinedIcon from '@mui/icons-material/ThumbUpAltOutlined';
import axios from 'axios';

interface OrderItem {
  _id: string;
  quantity: number;
  productType?: 'normal' | 'cold';
  notes?: string;
  status: 'placed' | 'accepted' | 'rejected' | 'delivered' | 'cancelled' | 'completed';
  createdAt: string;
  pricePerCan?: number;
  totalAmount?: number;
  supplier?: { _id: string; businessName?: string; name?: string;[key: string]: any };
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ReactElement }> = {
  placed: { label: 'Placed', color: '#60a5fa', bg: 'rgba(96,165,250,0.08)', icon: <HourglassEmptyIcon sx={{ fontSize: 16 }} /> },
  accepted: { label: 'Accepted', color: '#34d399', bg: 'rgba(52,211,153,0.08)', icon: <ThumbUpAltOutlinedIcon sx={{ fontSize: 16 }} /> },
  delivered: { label: 'Delivered', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', icon: <LocalShippingIcon sx={{ fontSize: 16 }} /> },
  completed: { label: 'Completed', color: '#22c55e', bg: 'rgba(34,197,94,0.08)', icon: <CheckCircleOutlineIcon sx={{ fontSize: 16 }} /> },
  cancelled: { label: 'Cancelled', color: '#f87171', bg: 'rgba(248,113,113,0.08)', icon: <CancelOutlinedIcon sx={{ fontSize: 16 }} /> },
  rejected: { label: 'Rejected', color: '#f87171', bg: 'rgba(248,113,113,0.08)', icon: <CancelOutlinedIcon sx={{ fontSize: 16 }} /> },
};

const CustomerOrders: React.FC = () => {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);

  const fetchOrders = async (p = 1) => {
    try {
      const res = await axios.get(`/api/orders/customer?page=${p}&limit=10`);
      setOrders(res.data.orders);
      setTotalPages(res.data.totalPages || 1);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to load orders');
    }
  };

  const confirmReceived = async (orderId: string) => {
    try {
      await axios.post(`/api/orders/customer/${orderId}/confirm`);
      await fetchOrders(page);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to confirm receipt');
    }
  };

  const cancelOrder = async (orderId: string) => {
    try {
      if (!window.confirm('Cancel this order?')) return;
      await axios.post(`/api/orders/customer/${orderId}/cancel`);
      await fetchOrders(page);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to cancel order');
    }
  };

  useEffect(() => {
    fetchOrders(page);
    const interval = setInterval(() => fetchOrders(page), 15000);
    return () => clearInterval(interval);
  }, [page]);

  return (
    <Box sx={{ minHeight: '100vh', width: '100%', bgcolor: '#080C18' }}>

      {/* ── TOP BAR ── */}
      <Box sx={{ backdropFilter: 'blur(24px)', bgcolor: 'rgba(8,12,24,0.9)', borderBottom: '1px solid rgba(0,229,255,0.08)', position: 'sticky', top: 0, zIndex: 100 }}>
        <Container maxWidth="xl">
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <IconButton component={RouterLink} to="/customer" size="small"
                sx={{ color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 2, '&:hover': { color: '#00E5FF', borderColor: 'rgba(0,229,255,0.3)' } }}>
                <ArrowBackIcon fontSize="small" />
              </IconButton>
              <Box>
                <Typography fontWeight={900} sx={{ color: '#fff', lineHeight: 1.1, fontSize: '1rem' }}>My Orders</Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)' }}>Track your deliveries</Typography>
              </Box>
            </Box>
            <Chip label={`${orders.length} orders`} size="small"
              sx={{ bgcolor: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.72rem', height: 24 }} />
          </Box>
        </Container>
      </Box>

      {/* ── CONTENT ── */}
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2, bgcolor: 'rgba(239,68,68,0.08)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
            {error}
          </Alert>
        )}

        {orders.length === 0 && !error ? (
          <Box sx={{ textAlign: 'center', py: 16 }}>
            <WaterIcon sx={{ fontSize: 56, color: 'rgba(255,255,255,0.08)', mb: 2 }} />
            <Typography color="rgba(255,255,255,0.2)" fontWeight={700} variant="h6">No orders yet</Typography>
            <Typography color="rgba(255,255,255,0.15)" variant="body2" sx={{ mt: 1, mb: 3 }}>Place your first water delivery order</Typography>
            <Button variant="contained" component={RouterLink} to="/customer"
              sx={{ background: 'linear-gradient(90deg, #00E5FF, #0080FF)', color: '#fff', textTransform: 'none', fontWeight: 700, borderRadius: 2.5, boxShadow: '0 8px 24px rgba(0,229,255,0.2)' }}>
              Browse Suppliers
            </Button>
          </Box>
        ) : (
          <Stack spacing={2}>
            {orders.map((order) => {
              const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.placed;
              const isCold = order.productType === 'cold';

              return (
                <Box
                  key={order._id}
                  onClick={() => setSelectedOrder(order)}
                  sx={{
                    display: 'flex', cursor: 'pointer', borderRadius: 3,
                    border: '1px solid rgba(255,255,255,0.06)',
                    bgcolor: 'rgba(255,255,255,0.02)',
                    overflow: 'hidden',
                    transition: 'all 0.25s',
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.04)',
                      border: `1px solid ${alpha(cfg.color, 0.3)}`,
                      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                      transform: 'translateX(4px)',
                    }
                  }}
                >
                  {/* Colored left status bar */}
                  <Box sx={{ width: 4, flexShrink: 0, bgcolor: cfg.color, boxShadow: `0 0 12px ${cfg.color}` }} />

                  {/* Content */}
                  <Box sx={{ flex: 1, p: { xs: 2, md: 3 }, display: 'flex', alignItems: 'center', gap: { xs: 2, md: 3 }, flexWrap: 'wrap' }}>
                    {/* Icon + title */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
                      <Avatar sx={{
                        width: 48, height: 48,
                        bgcolor: isCold ? alpha('#B200FF', 0.15) : alpha('#00E5FF', 0.12),
                        color: isCold ? '#E0B3FF' : '#00E5FF',
                        border: `1.5px solid ${isCold ? alpha('#B200FF', 0.3) : alpha('#00E5FF', 0.25)}`,
                        flexShrink: 0,
                      }}>
                        {isCold ? <AcUnitIcon sx={{ fontSize: 22 }} /> : <WaterIcon sx={{ fontSize: 22 }} />}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.3 }}>
                          <Typography fontWeight={800} sx={{ color: '#fff', fontSize: '0.95rem' }}>
                            {order.quantity} can{order.quantity !== 1 ? 's' : ''}
                          </Typography>
                          <Chip label={isCold ? 'Cold' : 'Normal'} size="small"
                            sx={{
                              height: 18, fontSize: '0.6rem', fontWeight: 800,
                              bgcolor: isCold ? alpha('#B200FF', 0.1) : alpha('#00E5FF', 0.08),
                              color: isCold ? '#E0B3FF' : '#00E5FF',
                            }} />
                        </Box>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)' }}>
                          {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          {' · '}
                          {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Price per can */}
                    {order.pricePerCan && (
                      <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', display: 'block' }}>Price</Typography>
                        <Typography fontWeight={800} sx={{ color: '#fff', fontSize: '0.9rem' }}>₹{order.pricePerCan}/can</Typography>
                      </Box>
                    )}

                    {/* Total */}
                    {order.totalAmount !== undefined && (
                      <Box>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', display: 'block' }}>Total</Typography>
                        <Typography fontWeight={900} sx={{ color: '#00E5FF', fontSize: '1rem' }}>₹{order.totalAmount}</Typography>
                      </Box>
                    )}

                    {/* Order ID */}
                    <Box sx={{ display: { xs: 'none', md: 'block' }, ml: 'auto' }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.2)', fontFamily: 'monospace', fontSize: '0.7rem' }}>
                        #{order._id.slice(-8).toUpperCase()}
                      </Typography>
                    </Box>

                    {/* Status chip */}
                    <Chip
                      icon={React.cloneElement(cfg.icon, { sx: { fontSize: '14px !important', color: `${cfg.color} !important` } })}
                      label={cfg.label}
                      size="small"
                      sx={{
                        bgcolor: cfg.bg, color: cfg.color,
                        border: `1px solid ${alpha(cfg.color, 0.3)}`,
                        fontWeight: 700, fontSize: '0.75rem', height: 28,
                        ml: { xs: 0, md: 'auto' }
                      }}
                    />
                  </Box>
                </Box>
              );
            })}
          </Stack>
        )}

        {totalPages > 1 && (
          <Box mt={5} display="flex" justifyContent="center">
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, p) => { setPage(p); fetchOrders(p); }}
              sx={{
                '& .MuiPaginationItem-root': {
                  color: 'rgba(255,255,255,0.4)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  '&.Mui-selected': {
                    bgcolor: alpha('#00E5FF', 0.15),
                    color: '#00E5FF',
                    borderColor: alpha('#00E5FF', 0.3),
                  }
                }
              }}
            />
          </Box>
        )}
      </Container>

      {/* ── DETAIL DIALOG ── */}
      <Dialog
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        maxWidth="sm" fullWidth
        PaperProps={{
          sx: {
            bgcolor: '#0D1220',
            border: '1px solid rgba(0,229,255,0.12)',
            borderRadius: 4,
            boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
          }
        }}
      >
        {selectedOrder && (() => {
          const cfg = STATUS_CONFIG[selectedOrder.status] || STATUS_CONFIG.placed;
          const isCold = selectedOrder.productType === 'cold';
          const rows = [
            { label: 'Product', value: isCold ? 'Cold Water' : 'Normal Water', highlight: false, accent: isCold ? '#E0B3FF' : '#00E5FF' },
            { label: 'Quantity', value: `${selectedOrder.quantity} can${selectedOrder.quantity !== 1 ? 's' : ''}` },
            ...(selectedOrder.pricePerCan !== undefined ? [{ label: 'Price/can', value: `₹${selectedOrder.pricePerCan.toFixed(2)}` }] : []),
            ...(selectedOrder.totalAmount !== undefined ? [{ label: 'Total', value: `₹${selectedOrder.totalAmount}`, highlight: true }] : []),
            { label: 'Placed on', value: new Date(selectedOrder.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) },
          ];
          return (
            <>
              <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', pb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: isCold ? alpha('#B200FF', 0.15) : alpha('#00E5FF', 0.12), color: isCold ? '#E0B3FF' : '#00E5FF' }}>
                    {isCold ? <AcUnitIcon sx={{ fontSize: 20 }} /> : <WaterIcon sx={{ fontSize: 20 }} />}
                  </Avatar>
                  <Box>
                    <Typography fontWeight={900} sx={{ color: '#fff', lineHeight: 1.1, fontSize: '1rem' }}>Order Details</Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace' }}>
                      #{selectedOrder._id.slice(-8).toUpperCase()}
                    </Typography>
                  </Box>
                </Box>
                <IconButton onClick={() => setSelectedOrder(null)} size="small"
                  sx={{ color: 'rgba(255,255,255,0.4)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.06)' } }}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </DialogTitle>

              <DialogContent sx={{ mt: 2 }}>
                {/* Status banner */}
                <Box sx={{ p: 2, borderRadius: 2.5, bgcolor: cfg.bg, border: `1px solid ${alpha(cfg.color, 0.2)}`, display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                  {React.cloneElement(cfg.icon, { sx: { fontSize: 20, color: cfg.color } })}
                  <Box>
                    <Typography variant="caption" sx={{ color: alpha(cfg.color, 0.7), fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: 1 }}>Status</Typography>
                    <Typography fontWeight={900} sx={{ color: cfg.color, lineHeight: 1 }}>{cfg.label}</Typography>
                  </Box>
                </Box>

                {/* Details */}
                <Stack spacing={0} sx={{ bgcolor: 'rgba(255,255,255,0.02)', borderRadius: 2.5, border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                  {rows.map((row: any, i) => (
                    <Box key={i}>
                      {i > 0 && <Divider sx={{ borderColor: 'rgba(255,255,255,0.04)' }} />}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 2.5, py: 1.8 }}>
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>{row.label}</Typography>
                        <Typography variant="body2" fontWeight={800} sx={{ color: row.accent || (row.highlight ? '#00E5FF' : '#fff') }}>{row.value}</Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>

                {selectedOrder.notes && (
                  <Box sx={{ mt: 2.5, p: 2.5, bgcolor: 'rgba(255,255,255,0.02)', borderRadius: 2.5, border: '1px solid rgba(255,255,255,0.05)' }}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, display: 'block', mb: 0.8 }}>Notes</Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontStyle: 'italic', fontSize: '0.9rem' }}>"{selectedOrder.notes}"</Typography>
                  </Box>
                )}
              </DialogContent>

              <DialogActions sx={{ p: 3, pt: 2, borderTop: '1px solid rgba(255,255,255,0.06)', gap: 1 }}>
                {['placed', 'accepted'].includes(selectedOrder.status) && (
                  <Button variant="outlined" color="error"
                    onClick={() => { cancelOrder(selectedOrder._id); setSelectedOrder(null); }}
                    sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2, borderColor: 'rgba(248,113,113,0.3)', color: '#f87171', '&:hover': { bgcolor: 'rgba(248,113,113,0.05)', borderColor: '#f87171' } }}>
                    Cancel Order
                  </Button>
                )}
                {selectedOrder.status === 'delivered' && (
                  <Button variant="contained"
                    onClick={() => { confirmReceived(selectedOrder._id); setSelectedOrder(null); }}
                    sx={{ textTransform: 'none', fontWeight: 800, borderRadius: 2, background: 'linear-gradient(90deg, #22c55e, #16a34a)', boxShadow: '0 8px 20px rgba(34,197,94,0.25)' }}>
                    ✓ Confirm Received
                  </Button>
                )}
                <Button onClick={() => setSelectedOrder(null)}
                  sx={{ textTransform: 'none', color: 'rgba(255,255,255,0.4)', fontWeight: 600, ml: 'auto', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.05)' } }}>
                  Close
                </Button>
              </DialogActions>
            </>
          );
        })()}
      </Dialog>
    </Box>
  );
};

export default CustomerOrders;

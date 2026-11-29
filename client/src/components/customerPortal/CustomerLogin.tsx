import React, { useEffect, useState } from 'react';
import {
  Box, Button, Container, TextField, Typography,
  Alert, CircularProgress, InputAdornment
} from '@mui/material';
import { useCustomerAuth } from '../../contexts/CustomerAuthContext.tsx';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import WaterIcon from '@mui/icons-material/WaterDrop';
import PhoneIcon from '@mui/icons-material/Phone';
import LockIcon from '@mui/icons-material/Lock';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import StarIcon from '@mui/icons-material/Star';
import ShieldIcon from '@mui/icons-material/Shield';

const inputSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2.5, color: '#fff',
    '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
    '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.4)' },
    '&.Mui-focused fieldset': { borderColor: '#00E5FF', borderWidth: 1.5 },
  },
  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.4)' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#00E5FF' },
  '& input': { color: '#fff', fontSize: '1rem' },
};

const FEATURES = [
  { icon: <LocalShippingIcon sx={{ fontSize: 18 }} />, label: 'Fast delivery in Kudachi' },
  { icon: <StarIcon sx={{ fontSize: 18 }} />, label: 'Multiple verified suppliers' },
  { icon: <ShieldIcon sx={{ fontSize: 18 }} />, label: 'Secure PIN-based login' },
];

const CustomerLogin: React.FC = () => {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { login, isAuthenticated } = useCustomerAuth();
  const navigate = useNavigate();

  useEffect(() => { if (isAuthenticated) navigate('/customer'); }, [isAuthenticated, navigate]);
  useEffect(() => { const t = setTimeout(() => setMounted(true), 30); return () => clearTimeout(t); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(phone, pin);
      navigate('/customer');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh', width: '100%', bgcolor: '#080C18',
      backgroundImage: 'radial-gradient(circle at 25% 30%, rgba(0,229,255,0.07) 0%, transparent 50%), radial-gradient(circle at 75% 70%, rgba(178,0,255,0.07) 0%, transparent 50%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <Container maxWidth="lg">
        <Box sx={{
          display: 'flex', borderRadius: 5, overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.5)',
          flexDirection: { xs: 'column', md: 'row' },
          minHeight: { md: 560 },
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'none' : 'translateY(16px)',
          transition: 'all 0.4s cubic-bezier(0.2,0.8,0.2,1)',
        }}>

          {/* ── LEFT BRANDING PANEL ── */}
          <Box sx={{
            flex: '0 0 380px',
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start',
            p: 7, position: 'relative', overflow: 'hidden',
            background: 'linear-gradient(160deg, #001a3d 0%, #080C18 60%, #0d001f 100%)',
            borderRight: '1px solid rgba(0,229,255,0.08)',
          }}>
            {/* Glow blobs */}
            <Box sx={{ position: 'absolute', top: -80, right: -80, width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,229,255,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <Box sx={{ position: 'absolute', bottom: -60, left: -60, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(178,0,255,0.10) 0%, transparent 70%)', pointerEvents: 'none' }} />

            {/* Logo */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 6 }}>
              <Box sx={{ width: 42, height: 42, borderRadius: 2.5, background: 'linear-gradient(135deg, #00E5FF, #0080FF)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(0,229,255,0.35)' }}>
                <WaterIcon sx={{ color: '#fff', fontSize: 22 }} />
              </Box>
              <Typography fontWeight={900} sx={{ color: '#fff', fontSize: '1.2rem', letterSpacing: '-0.02em' }}>
                Aqua<span style={{ color: '#00E5FF' }}>Market</span>
              </Typography>
            </Box>

            <Typography variant="h4" fontWeight={900} sx={{ color: '#fff', lineHeight: 1.2, mb: 2 }}>
              Pure water,<br />delivered fast.
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)', lineHeight: 1.8, mb: 5 }}>
              Sign in to order from trusted suppliers in Kudachi — at the best prices.
            </Typography>

            {/* Feature pills */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {FEATURES.map((f, i) => (
                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <Box sx={{ color: '#00E5FF' }}>{f.icon}</Box>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.55)', fontWeight: 500 }}>{f.label}</Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* ── RIGHT FORM PANEL ── */}
          <Box sx={{ flex: 1, p: { xs: 4, md: 7 }, bgcolor: 'rgba(13,18,32,0.98)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>

            {/* Mobile logo */}
            <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1.5, mb: 5 }}>
              <Box sx={{ width: 36, height: 36, borderRadius: 2, background: 'linear-gradient(135deg, #00E5FF, #0080FF)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <WaterIcon sx={{ color: '#fff', fontSize: 18 }} />
              </Box>
              <Typography fontWeight={900} sx={{ color: '#fff', fontSize: '1.1rem' }}>Aqua<span style={{ color: '#00E5FF' }}>Market</span></Typography>
            </Box>

            <Box sx={{ mb: 5 }}>
              <Typography variant="h5" fontWeight={900} sx={{ color: '#fff', mb: 0.5 }}>Welcome back 👋</Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.35)' }}>
                Sign in with your phone number and PIN
              </Typography>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 3, bgcolor: 'rgba(239,68,68,0.08)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 2.5 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField
                fullWidth label="Phone Number" required autoFocus
                value={phone} onChange={e => setPhone(e.target.value)} disabled={loading}
                InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon sx={{ color: 'rgba(255,255,255,0.25)', fontSize: 20 }} /></InputAdornment> }}
                sx={inputSx}
              />
              <TextField
                fullWidth label="PIN" type="password" required
                value={pin} onChange={e => setPin(e.target.value)} disabled={loading}
                inputProps={{ maxLength: 6 }}
                InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon sx={{ color: 'rgba(255,255,255,0.25)', fontSize: 20 }} /></InputAdornment> }}
                sx={inputSx}
              />

              <Button type="submit" fullWidth disabled={loading} variant="contained"
                sx={{
                  mt: 1, py: 1.7, borderRadius: 3, fontWeight: 900, fontSize: '1rem', textTransform: 'none',
                  background: 'linear-gradient(90deg, #00E5FF, #0080FF)',
                  boxShadow: '0 12px 32px rgba(0,229,255,0.25)',
                  '&:hover': { boxShadow: '0 16px 40px rgba(0,229,255,0.4)' },
                  '&:disabled': { opacity: 0.6 },
                }}>
                {loading ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : 'Sign In →'}
              </Button>

              <Button component={RouterLink} to="/customer/register" fullWidth variant="outlined"
                sx={{
                  py: 1.5, borderRadius: 3, fontWeight: 700, fontSize: '0.9rem', textTransform: 'none',
                  borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)',
                  '&:hover': { borderColor: 'rgba(0,229,255,0.3)', color: '#00E5FF', bgcolor: 'rgba(0,229,255,0.04)' },
                }}>
                New customer? Create account
              </Button>

              <Box sx={{ textAlign: 'center', pt: 1 }}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.2)' }}>
                  Are you a supplier?{' '}
                  <RouterLink to="/login" style={{ color: '#E0B3FF', fontWeight: 700, textDecoration: 'none' }}>
                    Supplier Login →
                  </RouterLink>
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default CustomerLogin;

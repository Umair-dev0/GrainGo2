import React, { useState, useEffect } from 'react';
import {
    Box, Button, Container, TextField, Typography, Alert,
    CircularProgress, FormControl, InputLabel, Select, MenuItem,
    Grid, InputAdornment, Chip
} from '@mui/material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PhoneIcon from '@mui/icons-material/Phone';
import HomeIcon from '@mui/icons-material/Home';
import WaterIcon from '@mui/icons-material/WaterDrop';
import LockIcon from '@mui/icons-material/Lock';
import axios from 'axios';

const KUDACHI_CENTER = { lat: 16.6278, lng: 74.8488 };
const MAX_DISTANCE_KM = 6;

function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function deg2rad(deg: number): number { return deg * (Math.PI / 180); }

const inputSx = {
    '& .MuiOutlinedInput-root': {
        bgcolor: 'rgba(255,255,255,0.04)', borderRadius: 2.5, color: '#fff',
        '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
        '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.35)' },
        '&.Mui-focused fieldset': { borderColor: '#00E5FF', borderWidth: 1.5 },
    },
    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.4)' },
    '& .MuiInputLabel-root.Mui-focused': { color: '#00E5FF' },
    '& input': { color: '#fff' },
    '& textarea': { color: '#fff' },
};

const CustomerRegister: React.FC = () => {
    const [formData, setFormData] = useState({
        name: '', phone: '', pin: '', confirmPin: '',
        address: '', customerType: 'home',
    });
    const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [locationStatus, setLocationStatus] = useState<'idle' | 'locating' | 'success' | 'error'>('idle');
    const [locationError, setLocationError] = useState('');
    const [manualCoords, setManualCoords] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [mounted, setMounted] = useState(false);
    const navigate = useNavigate();

    useEffect(() => { const t = setTimeout(() => setMounted(true), 30); return () => clearTimeout(t); }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLocationClick = () => {
        setLocationStatus('locating');
        setLocationError('');
        if (!navigator.geolocation) { setLocationStatus('error'); setLocationError('Geolocation not supported'); return; }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude: lat, longitude: lng } = pos.coords;
                const distance = getDistanceFromLatLonInKm(KUDACHI_CENTER.lat, KUDACHI_CENTER.lng, lat, lng);
                if (distance > MAX_DISTANCE_KM) {
                    setLocationStatus('error');
                    setLocationError(`You are ${distance.toFixed(1)} km from Kudachi. Max ${MAX_DISTANCE_KM} km allowed.`);
                    setLocation(null);
                } else { setLocation({ lat, lng }); setLocationStatus('success'); }
            },
            () => { setLocationStatus('error'); setLocationError('Unable to get location. Enable location services.'); }
        );
    };

    const handleManualValidate = () => {
        const parts = manualCoords.split(',').map(p => p.trim());
        if (parts.length !== 2) return;
        const lat = parseFloat(parts[0]); const lng = parseFloat(parts[1]);
        if (isNaN(lat) || isNaN(lng)) return;
        const distance = getDistanceFromLatLonInKm(KUDACHI_CENTER.lat, KUDACHI_CENTER.lng, lat, lng);
        if (distance > MAX_DISTANCE_KM) {
            setLocationStatus('error');
            setLocationError(`${distance.toFixed(1)} km from Kudachi — outside service area.`);
            setLocation(null);
        } else { setLocation({ lat, lng }); setLocationStatus('success'); }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); setError('');
        if (formData.pin !== formData.confirmPin) { setError('PINs do not match'); return; }
        if (formData.pin.length < 4 || formData.pin.length > 6) { setError('PIN must be 4-6 digits'); return; }
        if (!location) { setError('Please verify your location first'); return; }
        setLoading(true);
        try {
            const res = await axios.post('/api/customer-auth/register', {
                ...formData, latitude: location.lat, longitude: location.lng
            });
            if (res.data.token) { localStorage.setItem('customerToken', res.data.token); window.location.href = '/customer'; }
            else navigate('/customer/login');
        } catch (err: any) {
            const d = err.response?.data?.details?.distance;
            setError(d ? `Service not available. You are ${d} away.` : err.response?.data?.message || 'Registration failed.');
        } finally { setLoading(false); }
    };

    return (
        <Box sx={{
            minHeight: '100vh', width: '100%', bgcolor: '#080C18',
            backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(0,229,255,0.06) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(178,0,255,0.06) 0%, transparent 50%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4,
        }}>
            <Container maxWidth="md">
                <Box sx={{
                    opacity: mounted ? 1 : 0,
                    transform: mounted ? 'none' : 'translateY(16px)',
                    transition: 'all 0.4s cubic-bezier(0.2,0.8,0.2,1)',
                }}>
                    {/* Header */}
                    <Box sx={{ textAlign: 'center', mb: 5 }}>
                        <Box sx={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            width: 56, height: 56, borderRadius: 3,
                            background: 'linear-gradient(135deg, #00E5FF, #0080FF)',
                            boxShadow: '0 0 32px rgba(0,229,255,0.3)', mb: 2.5
                        }}>
                            <WaterIcon sx={{ color: '#fff', fontSize: 28 }} />
                        </Box>
                        <Typography variant="h4" fontWeight={900} sx={{ color: '#fff', mb: 1 }}>Create Account</Typography>
                        <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.95rem' }}>
                            Join AquaMarket to order water in Kudachi
                        </Typography>
                    </Box>

                    {/* Form Card */}
                    <Box sx={{
                        bgcolor: 'rgba(255,255,255,0.025)', backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255,255,255,0.07)', borderRadius: 4,
                        p: { xs: 3, md: 5 }
                    }}>
                        {error && (
                            <Alert severity="error" sx={{ mb: 3, bgcolor: 'rgba(239,68,68,0.08)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 2 }}>
                                {error}
                            </Alert>
                        )}

                        <Box component="form" onSubmit={handleSubmit}>
                            <Grid container spacing={2.5}>
                                <Grid item xs={12} sm={6}>
                                    <TextField name="name" required fullWidth label="Full Name" value={formData.name} onChange={handleChange}
                                        InputProps={{ startAdornment: <InputAdornment position="start"><PersonAddIcon sx={{ color: 'rgba(255,255,255,0.25)', fontSize: 18 }} /></InputAdornment> }}
                                        sx={inputSx} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField name="phone" required fullWidth label="Phone Number" value={formData.phone} onChange={handleChange}
                                        InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon sx={{ color: 'rgba(255,255,255,0.25)', fontSize: 18 }} /></InputAdornment> }}
                                        sx={inputSx} />
                                </Grid>

                                {/* Location Verification */}
                                <Grid item xs={12}>
                                    <Box sx={{
                                        borderRadius: 3,
                                        border: `1px solid ${locationStatus === 'success' ? 'rgba(34,197,94,0.3)' : locationStatus === 'error' ? 'rgba(248,113,113,0.3)' : 'rgba(255,255,255,0.08)'}`,
                                        p: 3, bgcolor: 'rgba(255,255,255,0.02)', transition: 'border-color 0.3s'
                                    }}>
                                        <Typography variant="body2" fontWeight={700} sx={{ color: 'rgba(255,255,255,0.6)', mb: 2, textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: 1 }}>
                                            Location Verification <span style={{ color: '#f87171' }}>*</span>
                                        </Typography>

                                        {locationStatus === 'success' ? (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                                                <CheckCircleIcon sx={{ color: '#22c55e', fontSize: 20 }} />
                                                <Typography sx={{ color: '#22c55e', fontWeight: 700, fontSize: '0.9rem' }}>
                                                    Location Verified
                                                </Typography>
                                                <Chip
                                                    label={`${location?.lat.toFixed(4)}, ${location?.lng.toFixed(4)}`}
                                                    size="small"
                                                    sx={{ bgcolor: 'rgba(34,197,94,0.08)', color: 'rgba(34,197,94,0.8)', border: '1px solid rgba(34,197,94,0.2)', fontFamily: 'monospace', fontSize: '0.65rem' }}
                                                />
                                            </Box>
                                        ) : (
                                            <Grid container spacing={2} alignItems="flex-end">
                                                <Grid item xs={12} sm={6}>
                                                    <Button variant="outlined" fullWidth
                                                        startIcon={locationStatus === 'locating' ? <CircularProgress size={16} sx={{ color: '#00E5FF' }} /> : <LocationOnIcon />}
                                                        onClick={handleLocationClick} disabled={locationStatus === 'locating'}
                                                        sx={{ borderColor: 'rgba(0,229,255,0.3)', color: '#00E5FF', borderRadius: 2.5, py: 1.2, textTransform: 'none', fontWeight: 700, '&:hover': { bgcolor: 'rgba(0,229,255,0.05)', borderColor: '#00E5FF' } }}>
                                                        {locationStatus === 'locating' ? 'Locating...' : 'Use GPS Location'}
                                                    </Button>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <TextField
                                                            size="small" placeholder="16.6278, 74.8488"
                                                            value={manualCoords} onChange={e => setManualCoords(e.target.value)}
                                                            label="Manual Coordinates" sx={{ ...inputSx, flex: 1 }}
                                                        />
                                                        <Button variant="outlined" onClick={handleManualValidate} disabled={!manualCoords}
                                                            sx={{ borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)', borderRadius: 2, px: 2, minWidth: 0, textTransform: 'none', fontWeight: 700, '&:hover': { borderColor: 'rgba(255,255,255,0.3)' } }}>
                                                            OK
                                                        </Button>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        )}

                                        {locationStatus === 'error' && (
                                            <Typography variant="caption" sx={{ color: '#f87171', display: 'block', mt: 1.5 }}>{locationError}</Typography>
                                        )}
                                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.2)', display: 'block', mt: 1 }}>
                                            Service area: Kudachi (6 km radius)
                                        </Typography>
                                    </Box>
                                </Grid>

                                <Grid item xs={12}>
                                    <TextField name="address" required fullWidth label="Delivery Address" multiline rows={2}
                                        value={formData.address} onChange={handleChange}
                                        placeholder="House No., Street, Landmark..."
                                        InputProps={{ startAdornment: <InputAdornment position="start"><HomeIcon sx={{ color: 'rgba(255,255,255,0.25)', fontSize: 18, alignSelf: 'flex-start', mt: 1.5 }} /></InputAdornment> }}
                                        sx={inputSx} />
                                </Grid>

                                <Grid item xs={12} sm={4}>
                                    <FormControl fullWidth sx={inputSx}>
                                        <InputLabel>Customer Type</InputLabel>
                                        <Select name="customerType" value={formData.customerType} label="Customer Type"
                                            onChange={(e: any) => setFormData({ ...formData, customerType: e.target.value })}
                                            sx={{ color: '#fff', '& .MuiSvgIcon-root': { color: 'rgba(255,255,255,0.4)' } }}>
                                            <MenuItem value="home">Home</MenuItem>
                                            <MenuItem value="shop">Shop</MenuItem>
                                            <MenuItem value="office">Office</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} sm={4}>
                                    <TextField name="pin" required fullWidth label="Set PIN (4-6 digits)" type="password"
                                        value={formData.pin} onChange={handleChange} inputProps={{ maxLength: 6 }}
                                        InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon sx={{ color: 'rgba(255,255,255,0.25)', fontSize: 18 }} /></InputAdornment> }}
                                        sx={inputSx} />
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <TextField name="confirmPin" required fullWidth label="Confirm PIN" type="password"
                                        value={formData.confirmPin} onChange={handleChange} inputProps={{ maxLength: 6 }}
                                        InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon sx={{ color: 'rgba(255,255,255,0.25)', fontSize: 18 }} /></InputAdornment> }}
                                        sx={inputSx} />
                                </Grid>
                            </Grid>

                            <Button type="submit" fullWidth disabled={loading} variant="contained"
                                sx={{
                                    mt: 4, py: 1.6, borderRadius: 3, fontWeight: 900, fontSize: '1rem', textTransform: 'none',
                                    background: 'linear-gradient(90deg, #00E5FF, #0080FF)',
                                    boxShadow: '0 12px 32px rgba(0,229,255,0.25)',
                                    '&:hover': { boxShadow: '0 16px 40px rgba(0,229,255,0.4)' },
                                    '&:disabled': { opacity: 0.6 },
                                }}>
                                {loading ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : 'Create Account'}
                            </Button>

                            <Box sx={{ textAlign: 'center', mt: 3 }}>
                                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.35)' }}>
                                    Already have an account?{' '}
                                    <RouterLink to="/customer/login" style={{ color: '#00E5FF', fontWeight: 700, textDecoration: 'none' }}>
                                        Sign In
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

export default CustomerRegister;

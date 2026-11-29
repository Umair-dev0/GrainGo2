import React from 'react';
import { Box, Button, Typography, Avatar, Paper, Dialog, DialogContent, IconButton, Stack, useTheme, alpha } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { useCustomerAuth } from '../../contexts/CustomerAuthContext.tsx';

interface CustomerProfileDialogProps {
    open: boolean;
    onClose: () => void;
}

const CustomerProfileDialog: React.FC<CustomerProfileDialogProps> = ({ open, onClose }) => {
    const { customer } = useCustomerAuth();
    const theme = useTheme();

    // Calculate stats from customer object if available, or fallbacks
    // Note: Detailed stats like pendingCans usually come from a separate API call. 
    // For this reusable dialog, we might just show basic info or accept stats as props.
    // For simplicity, we'll stick to basic profile info here.

    const initials = customer?.name
        ? customer.name.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()
        : 'C';

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: 'hidden',
                    background: 'rgba(17, 25, 40, 0.95)',
                    backdropFilter: 'blur(16px) saturate(180%)',
                    border: `1px solid ${alpha('#B200FF', 0.2)}`,
                    boxShadow: `0 8px 32px ${alpha('#000', 0.5)}`
                }
            }}
        >
            {/* Header with gradient */}
            <Box
                sx={{
                    background: `linear-gradient(135deg, ${alpha('#00E5FF', 0.15)} 0%, ${alpha('#B200FF', 0.15)} 100%)`,
                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    p: 3,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}
            >
                <Box display="flex" alignItems="center" gap={2}>
                    <Avatar
                        sx={{
                            width: 64,
                            height: 64,
                            background: 'linear-gradient(45deg, #00E5FF, #B200FF)',
                            color: '#fff',
                            fontSize: 28,
                            fontWeight: 800,
                            border: `3px solid ${alpha('#111928', 0.8)}`,
                            boxShadow: `0 0 15px ${alpha('#00E5FF', 0.5)}`
                        }}
                    >
                        {initials}
                    </Avatar>
                    <Box>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: '#fff', mb: 0.3 }}>
                            {customer?.name || 'Customer'}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                            Customer Profile
                        </Typography>
                    </Box>
                </Box>
                <IconButton
                    onClick={onClose}
                    sx={{
                        color: '#fff',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
                    }}
                >
                    <CloseIcon />
                </IconButton>
            </Box>

            <DialogContent sx={{ p: 4, bgcolor: 'transparent' }}>
                <Stack spacing={2.5}>
                    {/* Name */}
                    <Paper elevation={0} sx={{
                        p: 2.5,
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        borderRadius: 2
                    }}>
                        <Box display="flex" alignItems="center" gap={2}>
                            <Box
                                sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: '50%',
                                    background: alpha('#B200FF', 0.15),
                                    border: `1px solid ${alpha('#B200FF', 0.3)}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}
                            >
                                <PersonIcon sx={{ color: '#E0B3FF', fontSize: 24 }} />
                            </Box>
                            <Box flex={1}>
                                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 600, display: 'block', mb: 0.5, letterSpacing: 1 }}>
                                    FULL NAME
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 700, color: '#fff' }}>
                                    {customer?.name || 'N/A'}
                                </Typography>
                            </Box>
                        </Box>
                    </Paper>

                    {/* Phone */}
                    <Paper elevation={0} sx={{
                        p: 2.5,
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        borderRadius: 2
                    }}>
                        <Box display="flex" alignItems="center" gap={2}>
                            <Box
                                sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: '50%',
                                    background: alpha('#00E5FF', 0.15),
                                    border: `1px solid ${alpha('#00E5FF', 0.3)}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}
                            >
                                <PhoneIcon sx={{ color: '#00E5FF', fontSize: 24 }} />
                            </Box>
                            <Box flex={1}>
                                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 600, display: 'block', mb: 0.5, letterSpacing: 1 }}>
                                    PHONE NUMBER
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 700, color: '#fff', fontFamily: 'monospace' }}>
                                    {customer?.phone || 'N/A'}
                                </Typography>
                            </Box>
                        </Box>
                    </Paper>

                    {/* Address */}
                    <Paper elevation={0} sx={{
                        p: 2.5,
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        borderRadius: 2
                    }}>
                        <Box display="flex" alignItems="center" gap={2}>
                            <Box
                                sx={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: '50%',
                                    background: alpha(theme.palette.warning.main, 0.15),
                                    border: `1px solid ${alpha(theme.palette.warning.main, 0.3)}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}
                            >
                                <LocationOnIcon sx={{ color: theme.palette.warning.light, fontSize: 24 }} />
                            </Box>
                            <Box flex={1}>
                                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 600, display: 'block', mb: 0.5, letterSpacing: 1 }}>
                                    ADDRESS
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 600, color: 'rgba(255,255,255,0.9)', lineHeight: 1.5 }}>
                                    {customer?.address || 'N/A'}
                                </Typography>
                            </Box>
                        </Box>
                    </Paper>

                </Stack>
            </DialogContent>

            {/* Footer */}
            <Box sx={{
                p: 3,
                bgcolor: 'transparent',
                borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                textAlign: 'right'
            }}>
                <Button
                    onClick={onClose}
                    variant="outlined"
                    sx={{
                        color: 'rgba(255,255,255,0.7)',
                        borderColor: alpha(theme.palette.divider, 0.2),
                        fontWeight: 700,
                        px: 4,
                        '&:hover': {
                            borderColor: '#fff',
                            color: '#fff',
                            bgcolor: 'rgba(255,255,255,0.05)'
                        }
                    }}
                >
                    Close
                </Button>
            </Box>
        </Dialog>
    );
};

export default CustomerProfileDialog;

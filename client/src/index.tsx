import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App.tsx';

declare module '@mui/material/styles' {
  interface Palette {
    edit: Palette['primary'];
  }
  interface PaletteOptions {
    edit?: PaletteOptions['primary'];
  }
}


const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#0ccddf', contrastText: '#000000' }, // Neon Cyan
    secondary: { main: '#9d00ff', contrastText: '#ffffff' }, // Neon Purple
    success: { main: '#00e676' }, // Emerald
    error: { main: '#ff1744' }, // Neon Red
    warning: { main: '#ff9100' }, // Neon Orange
    info: { main: '#00b0ff' },
    edit: { main: '#00b0ff', contrastText: '#ffffff' },
    background: {
      default: '#0f172a', // Deep Midnight Blue
      paper: 'rgba(30, 41, 59, 0.7)', // Translucent Glass
    },
    text: {
      primary: '#ffffff',
      secondary: '#94a3b8',
    }
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 800, letterSpacing: '-0.02em' },
    h2: { fontWeight: 800, letterSpacing: '-0.01em' },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#0f172a',
          backgroundImage: 'radial-gradient(circle at 15% 50%, rgba(12, 205, 223, 0.05), transparent 25%), radial-gradient(circle at 85% 30%, rgba(157, 0, 255, 0.05), transparent 25%)',
          backgroundAttachment: 'fixed',
          minHeight: '100vh',
          '&::-webkit-scrollbar': {
            width: '8px',
            height: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#0f172a',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#334155',
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: '#475569',
          },
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none', // Remove default MUI dark mode elevation overlay
          backgroundColor: 'rgba(30, 41, 59, 0.6)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.05)',
        }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          boxShadow: 'none',
        }
      }
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          borderRight: '1px solid rgba(255, 255, 255, 0.05)',
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 40px rgba(12, 205, 223, 0.1)',
            borderColor: 'rgba(12, 205, 223, 0.2)'
          }
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: '8px 24px',
          transition: 'all 0.2s ease-in-out',
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #0ccddf 0%, #00a0e9 100%)',
          boxShadow: '0 4px 14px rgba(12, 205, 223, 0.3)',
          color: '#000000',
          '&:hover': {
            boxShadow: '0 6px 20px rgba(12, 205, 223, 0.5)',
            transform: 'translateY(-2px)'
          }
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #9d00ff 0%, #7000cc 100%)',
          boxShadow: '0 4px 14px rgba(157, 0, 255, 0.3)',
          '&:hover': {
            boxShadow: '0 6px 20px rgba(157, 0, 255, 0.5)',
            transform: 'translateY(-2px)'
          }
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          padding: '16px',
        },
        head: {
          fontWeight: 600,
          backgroundColor: 'rgba(15, 23, 42, 0.4)',
          color: '#94a3b8',
        }
      }
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: 'rgba(30, 41, 59, 0.9)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
        }
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: 'rgba(15, 23, 42, 0.3)',
          transition: 'all 0.2s',
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(12, 205, 223, 0.5)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#0ccddf',
            boxShadow: '0 0 0 3px rgba(12, 205, 223, 0.1)',
          }
        },
        notchedOutline: {
          borderColor: 'rgba(255, 255, 255, 0.1)',
        }
      }
    }
  }
});

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);

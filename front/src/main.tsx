import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { AuthProvider } from './context/AuthProvider';
import App from './App';
import './index.css';

const theme = createTheme({
  palette: {
    primary: { main: '#6366F1' },
    background: { default: '#F8FAFC' },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: '"Inter", "system-ui", "Segoe UI", Roboto, sans-serif',
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);

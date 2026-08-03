import { createTheme } from '@mui/material/styles';

// Extend the theme palette to include custom status colors
declare module '@mui/material/styles' {
  interface Palette {
    status: {
      [key: string]: {
        background: string;
        text: string;
      };
    };
  }
  interface PaletteOptions {
    status?: {
      [key: string]: {
        background: string;
        text: string;
      };
    };
  }
}

// 🐴 ponytail: Centralized color palette. This is our single source of truth.
const theme = createTheme({
  palette: {
    primary: {
      main: '#6366F1', // Tono violeta principal de la landing
    },
    secondary: {
      main: '#818CF8', // Un tono más claro del primario para acentos
    },
    background: {
      default: '#F7F9FB', // Fondo de la página
      paper: '#FFFFFF', // Blanco para las tarjetas y superficies
    },
    text: {
      primary: '#0F172A', // slate-900 para texto principal
      secondary: '#64748B', // slate-500 para texto secundario
    },
    status: {
      activo: {
        background: '#DCFCE7', // Verde esmeralda claro
        text: '#15803D', // Verde esmeralda oscuro
      },
      activa: {
        background: '#DCFCE7',
        text: '#15803D',
      },
      formándose: {
        background: '#FEF3C7', // Naranja/Ámbar claro
        text: '#D97706', // Naranja cálido
      },
      formandose: {
        background: '#FEF3C7',
        text: '#D97706',
      },
      finalizado: {
        background: '#F1F5F9', // Gris Slate claro
        text: '#475569', // Gris Slate oscuro
      },
      finalizada: {
        background: '#F1F5F9',
        text: '#475569',
      },
      pausado: {
        background: '#FFF3E0', // Durazno claro
        text: '#FB8C00', // Naranja medio
      },
      pausada: {
        background: '#FFF3E0',
        text: '#FB8C00',
      },
      rechazada: {
        background: '#FEE2E2', // Rojo claro
        text: '#DC2626', // Rojo
      },
      rechazado: {
        background: '#FEE2E2',
        text: '#DC2626',
      },
      planificación: {
        background: '#E0E7FF', // Indigo claro
        text: '#3730A3', // Indigo oscuro
      },
      planificacion: {
        background: '#E0E7FF',
        text: '#3730A3',
      },
      ejecución: {
        background: '#EDE7F6', // Lavanda / Violeta claro
        text: '#5E35B1', // Violeta
      },
      ejecucion: {
        background: '#EDE7F6',
        text: '#5E35B1',
      },
      inactivo: {
        background: '#F5F5F5', // Gris neutro
        text: '#757575',
      },
      inactiva: {
        background: '#F5F5F5',
        text: '#757575',
      },
    },
  },
  typography: {
    fontFamily: 'Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    h1: {
      fontWeight: 'bold',
      fontSize: '2.5rem',
    },
    h2: {
        fontWeight: 'bold',
        fontSize: '2rem',
    },
    h4: {
        fontWeight: 'bold',
        fontSize: '1.5rem',
      },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: '1px solid #E2E8F0', // slate-200
          boxShadow: 'none',
        },
      },
    },
  },
});

export default theme;
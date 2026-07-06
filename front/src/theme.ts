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
      main: '#2A3A8D', // Un azul oscuro principal
    },
    secondary: {
      main: '#8E9FD4', // Un tono lavanda/azulado para acentos
    },
    background: {
      default: '#F4F6F8', // Gris azulado muy claro para el fondo de la pantalla
      paper: '#FFFFFF', // Blanco para las tarjetas y superficies
    },
    text: {
      primary: '#1A253C', // Azul muy oscuro para texto principal
      secondary: '#6C757D', // Gris para texto secundario
    },
    status: {
      activo: {
        background: '#E0F2F1', // Verde agua muy claro
        text: '#00796B', // Verde esmeralda
      },
      pausado: {
        background: '#FFF3E0', // Durazno claro
        text: '#FB8C00', // Naranja cálido
      },
      rechazada: {
        background: '#FFEBEE', // Rosa pálido
        text: '#D32F2F', // Rojo rosáceo
      },
      planificación: {
        background: '#FFF9C4', // Beige claro
        text: '#F57C00', // Naranja medio
      },
      finalizada: {
        background: '#ECEFF1', // Gris claro
        text: '#546E7A', // Gris azulado oscuro
      },
      ejecución: {
        background: '#EDE7F6', // Lavanda (violeta claro)
        text: '#5E35B1', // Azul violáceo
      },
      inactivo: {
        background: '#F5F5F5', // Gris muy claro
        text: '#757575', // Gris oscuro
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
          border: '1px solid #E0E0E0',
          boxShadow: 'none',
        },
      },
    },
  },
});

export default theme;
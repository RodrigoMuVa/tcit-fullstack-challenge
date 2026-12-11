import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: { main: '#12675e', dark: '#0b4f48', light: '#dcefe9' },
    background: { default: '#f2f6f4', paper: '#ffffff' },
    text: { primary: '#142b27', secondary: '#49625b' },
    divider: '#dbe5e0',
    error: { main: '#a63732' },
    success: { main: '#12675e' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { fontWeight: 750, letterSpacing: '-0.055em', lineHeight: 1.07 },
    h2: { fontWeight: 720, letterSpacing: '-0.035em', fontSize: '1.32rem' },
    button: { textTransform: 'none', fontWeight: 670 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':focus-visible': { outline: '3px solid #227b70', outlineOffset: 3 },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 44 } },
    },
    MuiIconButton: { styleOverrides: { root: { minWidth: 44, minHeight: 44 } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          '&:not(.Mui-disabled):not(.Mui-error):not(.Mui-focused) .MuiOutlinedInput-notchedOutline':
            {
              borderColor: '#687f76',
            },
        },
      },
    },
    MuiTableCell: { styleOverrides: { root: { borderColor: '#e7eeea' } } },
  },
});

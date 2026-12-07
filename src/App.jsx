import './App.css';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Login from './components/Login';
import Reviews from './components/Reviews';
const theme = createTheme({
 palette: {
   primary: { main: '#e75480' },
   secondary: { main: '#f2994a' },
   background: { default: '#fff7f0' },
 },
 typography: {
   fontFamily: '"Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif',
 },
 shape: { borderRadius: 16 },
});
function App() {
 return (
<ThemeProvider theme={theme}>
<CssBaseline />
<Box sx={{ background: 'linear-gradient(135deg, #ffe3ec 0%, #fff3e0 100%)', py: 6, px: 2, textAlign: 'center' }}>
<Typography variant="h3" sx={{ fontWeight: 'bold', color: '#c2185b' }}>
         ご機嫌取りテク図鑑
</Typography>
<Typography variant="body1" sx={{ mt: 2, color: '#6d4c41' }}>
         恋人の機嫌を取る言葉と行動を投稿し合う場所。使えると思ったら「使える！」を押してね。
</Typography>
<Typography variant="body2" sx={{ mt: 1, color: '#8d6e63' }}>
         相手が特定できる情報（名前・写真・SNSアカウント）は書かないこと。
</Typography>
<Box sx={{ mt: 3 }}>
<Login />
</Box>
</Box>
<Container maxWidth="lg" sx={{ pb: 8 }}>
<Reviews />
</Container>
</ThemeProvider>
 );
}
export default App;
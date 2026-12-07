import { useEffect, useState } from 'react';
import { collection, addDoc, onSnapshot, query, orderBy, limit, serverTimestamp, doc, deleteDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import LikeButton from './LikeButton';
import { db, auth } from '../firebase';
export default function Reviews() {
 const [cause, setCause] = useState('');
 const [solution, setSolution] = useState('');
 const [nickname, setNickname] = useState('');
 const [reviews, setReviews] = useState([]);
 const [user, setUser] = useState(null);
 const [likesMap, setLikesMap] = useState({});
 useEffect(() => {
   const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(20));
   const unsubscribe = onSnapshot(q, (snapshot) => {
     setReviews(snapshot.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) })));
   });
   return unsubscribe;
 }, []);
 useEffect(() => {
   const unsubscribe = onAuthStateChanged(auth, (currentUser) => setUser(currentUser));
   return unsubscribe;
 }, []);
 useEffect(() => {
   const unsubscribe = onSnapshot(collection(db, 'likes'), (snapshot) => {
     const map = {};
     snapshot.docs.forEach((d) => { map[d.id] = d.data().count || 0; });
     setLikesMap(map);
   });
   return unsubscribe;
 }, []);
 const handleSubmit = async () => {
   if (cause.trim() === '' || solution.trim() === '') return;
   try {
     await addDoc(collection(db, 'reviews'), {
       cause: cause,
       solution: solution,
       nickname: nickname.trim() || '名無しさん',
       createdAt: serverTimestamp(),
       uid: user.uid,
     });
     setCause('');
     setSolution('');
   } catch (error) {
     alert('投稿できませんでした（' + error.code + '）');
   }
 };
 const handleDelete = async (id) => {
   try {
     await deleteDoc(doc(db, 'reviews', id));
   } catch (error) {
     alert('消せませんでした（' + error.code + '）');
   }
 };
 const ranking = [...reviews]
   .sort((a, b) => (likesMap[b.id] || 0) - (likesMap[a.id] || 0))
   .slice(0, 5);
 return (
<Stack spacing={2} sx={{ mt: 6, textAlign: 'left' }}>
<Typography variant="h5" sx={{ fontWeight: 'bold', color: '#c2185b', borderLeft: '6px solid #e75480', pl: 1.5 }}>
       使える！ランキング TOP5
</Typography>
<Typography variant="body2" color="text.secondary">
       みんなが「使える！」を押したテクの上位5件。リアルタイムで入れ替わります。
</Typography>
     {ranking.length === 0 ? (
<Typography color="text.secondary">まだ投稿がありません。最初のテクを投稿して図鑑を始めよう。</Typography>
     ) : (
<Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap' }}>
         {ranking.map((review, index) => (
<Card key={review.id} sx={{ width: 300, borderRadius: '16px', boxShadow: 4, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
<CardContent>
<Typography variant="h5" sx={{ fontWeight: 'bold', color: ['#d4af37', '#9e9e9e', '#cd7f32'][index] || '#e75480' }}>
                 {index + 1}位
</Typography>
<Typography variant="body2" sx={{ fontWeight: 'bold', color: '#c2185b', mt: 1 }}>
                 {review.nickname || '名無しさん'}
</Typography>
<Typography variant="body2" sx={{ mt: 1 }}>
<b>原因：</b>{review.cause}
</Typography>
<Typography variant="body2" sx={{ mt: 0.5 }}>
<b>解決：</b>{review.solution}
</Typography>
</CardContent>
<CardActions>
<LikeButton id={review.id} />
</CardActions>
</Card>
         ))}
</Stack>
     )}
<Typography variant="h5" sx={{ fontWeight: 'bold', color: '#c2185b', borderLeft: '6px solid #e75480', pl: 1.5, mt: 4 }}>
       みんなが投稿したテク
</Typography>
<Typography variant="body2" color="text.secondary">
       機嫌が悪くなった原因と、それをどう解決したか教えてください。
</Typography>
     {user ? (
<Paper variant="outlined" sx={{ p: 3, borderRadius: '16px', maxWidth: 720 }}>
<Stack spacing={2}>
<TextField
             size="small"
             label="ニックネーム"
             value={nickname}
             onChange={(e) => setNickname(e.target.value)}
             slotProps={{ htmlInput: { maxLength: 20 } }}
             sx={{ width: 200 }}
           />
<TextField
             fullWidth
             size="small"
             label="機嫌が悪くなった原因（例：返信を3時間放置した）"
             value={cause}
             onChange={(e) => setCause(e.target.value)}
             slotProps={{ htmlInput: { maxLength: 100 } }}
           />
<TextField
             fullWidth
             multiline
             rows={3}
             label="解決方法（例：言い訳の前に「まず話聞くよ」と言った）"
             value={solution}
             onChange={(e) => setSolution(e.target.value)}
             slotProps={{ htmlInput: { maxLength: 200 } }}
           />
<Button variant="contained" onClick={handleSubmit} sx={{ alignSelf: 'flex-start' }}>
             投稿する
</Button>
</Stack>
</Paper>
     ) : (
<Typography color="text.secondary">ログインすると、あなたのテクを投稿できます</Typography>
     )}
<Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap' }}>
       {reviews.map((review) => (
<Card key={review.id} sx={{ width: 300, borderRadius: '16px', boxShadow: 2, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
<CardContent>
<Typography variant="body2" sx={{ fontWeight: 'bold', color: '#c2185b' }}>
               {review.nickname || '名無しさん'}
</Typography>
<Typography variant="body2" sx={{ mt: 1 }}>
<b>原因：</b>{review.cause}
</Typography>
<Typography variant="body2" sx={{ mt: 0.5 }}>
<b>解決：</b>{review.solution}
</Typography>
<Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
               {review.createdAt?.toDate().toLocaleString('ja-JP')}
</Typography>
</CardContent>
<CardActions>
<LikeButton id={review.id} />
             {user && review.uid === user.uid && (
<Button size="small" color="error" onClick={() => handleDelete(review.id)}>
                 削除
</Button>
             )}
</CardActions>
</Card>
       ))}
</Stack>
</Stack>
 );
}
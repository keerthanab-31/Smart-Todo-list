import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase, pool } from './config/db.js';
import { requireAuth } from './middleware/auth.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import focusRoutes from './routes/focusRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

dotenv.config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('Set JWT_SECRET in .env to a random secret of at least 32 characters.');
}
const app=express();
app.use(cors({origin:process.env.CLIENT_ORIGIN||'http://localhost:3000'}));
app.use(express.json({limit:'1mb'}));
app.get('/api/health',async(_req,res)=>{try{await pool.query('SELECT 1');res.json({status:'ok',database:'connected'});}catch{res.status(503).json({status:'error',database:'disconnected'});}});
app.use('/api/auth',authRoutes);
app.use('/api/tasks',requireAuth,taskRoutes);
app.use('/api/categories',requireAuth,categoryRoutes);
app.use('/api/settings',requireAuth,settingsRoutes);
app.use('/api/focus',requireAuth,focusRoutes);
app.use('/api/analytics',requireAuth,analyticsRoutes);
app.use((err,_req,res,_next)=>{console.error('API error:',err.code||err.message);if(err.code==='ER_DUP_ENTRY')return res.status(409).json({message:'That record already exists.'});res.status(500).json({message:'Server error. Check backend terminal for details.'});});
const port=Number(process.env.PORT||5000);
try {
  await initializeDatabase();
  app.listen(port,()=>console.log(`TASKORA API running at http://localhost:${port}`));
} catch(err) {
  console.error('Database startup failed:',err.message);
  process.exit(1);
}

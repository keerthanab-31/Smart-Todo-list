import { Router } from 'express';
import { pool } from '../config/db.js';
const router=Router();
router.get('/',async(req,res,next)=>{try{const [rows]=await pool.query(`SELECT session_date AS date,COUNT(*) AS sessionsToday,COALESCE(SUM(minutes),0) AS totalMinutes FROM focus_sessions WHERE user_id=? AND session_date=CURDATE() AND mode='focus' GROUP BY session_date`,[req.user.id]);res.json({focusLog:rows[0]||{date:new Date().toISOString().slice(0,10),sessionsToday:0,totalMinutes:0}});}catch(e){next(e);}});
router.post('/',async(req,res,next)=>{try{const minutes=Math.max(1,Math.min(240,Number(req.body.minutes)||25));const taskId=req.body.taskId||null;const mode=req.body.mode==='break'?'break':'focus';await pool.query('INSERT INTO focus_sessions(user_id,task_id,session_date,minutes,mode) VALUES(?,?,?,?,?)',[req.user.id,taskId,new Date().toISOString().slice(0,10),minutes,mode]);res.status(201).json({message:'Focus session saved.'});}catch(e){next(e);}});
export default router;

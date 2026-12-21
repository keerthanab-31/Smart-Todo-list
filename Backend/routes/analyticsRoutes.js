import { Router } from 'express';
import { pool } from '../config/db.js';
const router=Router();
router.get('/',async(req,res,next)=>{try{const [[tasks]]=await pool.query(`SELECT COUNT(*) totalTasks,SUM(status='completed') completedTasks,SUM(status<>'completed') remainingTasks FROM tasks WHERE user_id=?`,[req.user.id]);const [[focus]]=await pool.query(`SELECT COUNT(*) sessions,COALESCE(SUM(minutes),0) totalMinutes FROM focus_sessions WHERE user_id=? AND mode='focus'`,[req.user.id]);res.json({analytics:{totalTasks:Number(tasks.totalTasks||0),completedTasks:Number(tasks.completedTasks||0),remainingTasks:Number(tasks.remainingTasks||0),focusSessions:Number(focus.sessions||0),focusMinutes:Number(focus.totalMinutes||0)}});}catch(e){next(e);}});
export default router;

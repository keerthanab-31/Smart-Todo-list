import { Router } from 'express';
import { pool } from '../config/db.js';
const router = Router();

function toTask(r) {
  return {
    id:r.id, title:r.title, description:r.description || '', deadline:String(r.deadline).slice(0,10),
    priority:r.priority, status:r.status, categoryId:r.category_id,
    createdAt:r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    completedAt:r.completed_at ? String(r.completed_at).slice(0,10) : null
  };
}
router.get('/', async (req,res,next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tasks WHERE user_id=? ORDER BY created_at DESC',[req.user.id]);
    res.json({tasks:rows.map(toTask)});
  } catch(err){next(err);}
});
router.post('/', async (req,res,next) => {
  try {
    const b=req.body, id=String(b.id || `task_${Date.now()}_${Math.random().toString(36).slice(2,8)}`);
    const title=String(b.title||'').trim(), deadline=String(b.deadline||'');
    if(title.length<2 || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return res.status(400).json({message:'Task title and valid deadline are required.'});
    const status=['todo','in-progress','completed'].includes(b.status)?b.status:'todo';
    const priority=['high','medium','low'].includes(b.priority)?b.priority:'medium';
    await pool.query(
      `INSERT INTO tasks (id,user_id,title,description,deadline,priority,status,category_id,created_at,completed_at)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [id,req.user.id,title,String(b.description||''),deadline,priority,status,b.categoryId||null,b.createdAt?new Date(b.createdAt):new Date(),b.completedAt||null]
    );
    const [rows]=await pool.query('SELECT * FROM tasks WHERE id=? AND user_id=?',[id,req.user.id]);
    res.status(201).json({task:toTask(rows[0])});
  } catch(err){next(err);}
});
router.put('/:id', async (req,res,next) => {
  try {
    const b=req.body;
    const [result]=await pool.query(
      `UPDATE tasks SET title=?,description=?,deadline=?,priority=?,status=?,category_id=?,completed_at=? WHERE id=? AND user_id=?`,
      [String(b.title||'').trim(),String(b.description||''),b.deadline,b.priority,b.status,b.categoryId||null,b.completedAt||null,req.params.id,req.user.id]
    );
    if(!result.affectedRows) return res.status(404).json({message:'Task not found.'});
    const [rows]=await pool.query('SELECT * FROM tasks WHERE id=? AND user_id=?',[req.params.id,req.user.id]);
    res.json({task:toTask(rows[0])});
  } catch(err){next(err);}
});
router.delete('/:id', async (req,res,next) => {
  try {
    const [result]=await pool.query('DELETE FROM tasks WHERE id=? AND user_id=?',[req.params.id,req.user.id]);
    if(!result.affectedRows) return res.status(404).json({message:'Task not found.'});
    res.json({message:'Task deleted.'});
  } catch(err){next(err);}
});
export default router;

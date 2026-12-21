import { Router } from 'express';
import { pool } from '../config/db.js';
const router=Router();
router.get('/',async(req,res,next)=>{try{const [rows]=await pool.query('SELECT user_name AS userName,theme,custom_quote AS customQuote,quote_index AS quoteIndex FROM user_settings WHERE user_id=?',[req.user.id]);res.json({settings:rows[0]||{userName:'Alex',theme:'light',customQuote:'',quoteIndex:0}});}catch(e){next(e);}});
router.put('/',async(req,res,next)=>{try{const b=req.body;const settings={userName:String(b.userName||'Alex').trim()||'Alex',theme:b.theme==='dark'?'dark':'light',customQuote:String(b.customQuote||''),quoteIndex:Number.isInteger(b.quoteIndex)?b.quoteIndex:0};await pool.query(`INSERT INTO user_settings(user_id,user_name,theme,custom_quote,quote_index) VALUES(?,?,?,?,?) ON DUPLICATE KEY UPDATE user_name=VALUES(user_name),theme=VALUES(theme),custom_quote=VALUES(custom_quote),quote_index=VALUES(quote_index)`,[req.user.id,settings.userName,settings.theme,settings.customQuote,settings.quoteIndex]);await pool.query('UPDATE users SET name=? WHERE id=?',[settings.userName,req.user.id]);res.json({settings});}catch(e){next(e);}});
export default router;

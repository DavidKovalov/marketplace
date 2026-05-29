const db = require('../config/db');

exports.getMessages = async (req,res)=>{

    try{

        const [messages] =
        await db.query(`
            SELECT *
            FROM messages
            WHERE sender_id=?
            OR receiver_id=?
            ORDER BY created_at DESC
        `,[
            req.user.id,
            req.user.id
        ]);

        res.json(messages);

    }catch(err){

        res.status(500).json({
            error:err.message
        });

    }
};

exports.sendMessage = async (req,res)=>{

    try{

        const {
            receiver_id,
            car_id,
            message_text
        } = req.body;

        await db.query(`
            INSERT INTO messages(
                sender_id,
                receiver_id,
                car_id,
                message_text
            )
            VALUES(?,?,?,?)
        `,[
            req.user.id,
            receiver_id,
            car_id,
            message_text
        ]);

        res.json({
            message:'Message sent'
        });

    }catch(err){

        res.status(500).json({
            error:err.message
        });

    }
};
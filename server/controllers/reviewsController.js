const db = require('../config/db');

exports.getReviews = async (req,res)=>{

    try{

        const [reviews] =
        await db.query(`
            SELECT *
            FROM reviews
            WHERE seller_id=?
        `,[req.params.id]);

        res.json(reviews);

    }catch(err){

        res.status(500).json({
            error:err.message
        });

    }
};

exports.addReview = async (req,res)=>{

    try{

        const {
            seller_id,
            rating,
            comment
        } = req.body;

        await db.query(`
            INSERT INTO reviews(
                user_id,
                seller_id,
                rating,
                comment
            )
            VALUES(?,?,?,?)
        `,[
            req.user.id,
            seller_id,
            rating,
            comment
        ]);

        res.json({
            message:'Review added'
        });

    }catch(err){

        res.status(500).json({
            error:err.message
        });

    }
};
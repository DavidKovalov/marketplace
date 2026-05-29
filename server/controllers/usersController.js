const db =
    require('../config/db');

const bcrypt =
    require('bcryptjs');

const jwt =
    require('jsonwebtoken');

exports.register =
async (req, res) => {

    try {

        const {
            name,
            email,
            password,
            phone
        } = req.body;

        const [exists] =
            await db.query(
                'SELECT id FROM users WHERE email=?',
                [email]
            );

        if (exists.length > 0) {

            return res.status(400).json({
                message:
                'Email already exists'
            });

        }

        const hash =
            await bcrypt.hash(
                password,
                10
            );

        await db.query(
            `
            INSERT INTO users
            (
                name,
                email,
                password,
                phone
            )
            VALUES
            (?, ?, ?, ?)
            `,
            [
                name,
                email,
                hash,
                phone
            ]
        );

        res.json({
            message:
            'User created'
        });

    } catch (err) {

        res.status(500).json({
            error:
            err.message
        });

    }
};

exports.login =
async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;

        const [users] =
            await db.query(
                'SELECT * FROM users WHERE email=?',
                [email]
            );

        if (users.length === 0) {

            return res.status(400).json({
                message:
                'User not found'
            });

        }

        const user =
            users[0];

        const match =
            await bcrypt.compare(
                password,
                user.password
            );

        if (!match) {

            return res.status(400).json({
                message:
                'Wrong password'
            });

        }

        const token =
            jwt.sign(
                {
                    id: user.id,
                    email: user.email
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: '7d'
                }
            );

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });

    } catch (err) {

        res.status(500).json({
            error:
            err.message
        });

    }
};

exports.profile =
async (req, res) => {

    try {

        const [users] =
            await db.query(
                `
                SELECT
                    id,
                    name,
                    email,
                    phone,
                    rating
                FROM users
                WHERE id=?
                `,
                [
                    req.user.id
                ]
            );

        res.json(
            users[0]
        );

    } catch (err) {

        res.status(500).json({
            error:
            err.message
        });

    }
};
exports.getUserById =
async (req, res) => {

    try {

        const [users] =
        await db.query(
            `
            SELECT
                id,
                name,
                email,
                phone,
                rating
            FROM users
            WHERE id = ?
            `,
            [req.params.id]
        );

        if (users.length === 0) {

            return res.status(404).json({
                message: 'User not found'
            });

        }

        res.json(users[0]);

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }
};
exports.updateProfile =
async (req, res) => {

    try {

        const {
            name,
            phone
        } = req.body;

        await db.query(
            `
            UPDATE users
            SET
                name = ?,
                phone = ?
            WHERE id = ?
            `,
            [
                name,
                phone,
                req.user.id
            ]
        );

        res.json({
            message: 'Profile updated'
        });

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }
};
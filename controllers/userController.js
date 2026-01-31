import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const signToken = (id) => {
	return jwt.sign({ id }, process.env.JWT_SECRET, {
		expiresIn: process.env.JWT_EXPIRES_IN,
	});
};

//POST: /api/users/register
export const registerUser = async (req, res) => {
	try {
		const { name, email, password } = req.body;
		if (!name || !email || !password) {
			return res
				.status(400)
				.json({ message: 'Please provide all required fields' });
		}

		//check if user already exists
		const existingUser = await User.findOne({ email });
		if (existingUser) {
			return res.status(400).json({ message: 'User already exists' });
		}

		//create new user
		const hashPassword = await bcrypt.hash(password, 12);

		const newUser = await User.create({
			name,
			email,
			password: hashPassword,
		});

		//return success message
		const token = signToken(newUser._id);
		newUser.password = undefined; //hide password
		return res.status(201).json({
			message: 'User registered successfully',
			user: newUser,
			token,
		});
	} catch (error) {
		return res.status(500).json({ message: error.message });
	}
};

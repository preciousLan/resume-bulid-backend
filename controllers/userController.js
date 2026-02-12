import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Resume from '../models/Resume.js';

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
			return res
				.status(400)
				.json({ message: 'User already exists, please Login' });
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
		return res.status(400).json({ message: error.message });
	}
};

//controller for user login
//POST : /api/users/login
export const loginUser = async (req, res) => {
	try {
		const { email, password } = req.body;
		if (!email || !password) {
			return res
				.status(400)
				.json({ message: 'Please provide all required fields' });
		}

		//check if user exists
		const user = await User.findOne({ email });

		//check if password is correct
		if (!user || !(await user.correctPassword(password, user.password))) {
			return res.status(400).json({ message: 'Invalid email or password' });
		}

		//return success message
		const token = signToken(user._id);
		user.password = undefined; //hide password
		return res.status(200).json({
			message: 'User logged in successfully',
			user,
			token,
		});
	} catch (error) {
		return res.status(400).json({ message: error.message });
	}
};

//controller for getting current user by id
//GET : /api/users/data

export const getUserById = async (req, res) => {
	try {
		const userId = req.userId;
		const user = await User.findById(userId);
		if (!user) {
			return res.status(404).json({ message: 'User not found' });
		}
		//return User
		user.password = undefined; //hide password
		return res.status(200).json({
			message: 'User fetched successfully',
			user,
		});
	} catch (error) {
		return res.status(400).json({ message: error.message });
	}
};

//controllers for getting user resumes
//GET /api/users/resumes

export const getUserResumes = async (req, res) => {
	try {
		const userId = req.userId;

		//return user resumes
		const resumes = await Resume.find({  userId });
		return res.status(200).json({ resumes });
	} catch (error) {
		return res.status(400).json({ message: error.message });
	}
};

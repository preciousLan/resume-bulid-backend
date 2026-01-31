import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		email: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			// match: /.+\@.+\..+/,
		},
		password: {
			type: String,
			required: true,
			minlength: 6,
		},
	},
	{ timestamps: true },
);

// userSchema.pre('save', async function () {
// 	// Only run if password was modified
// 	if (!this.isModified('password')) return;

// 	// Hash the password
// 	this.password = await bcrypt.hash(this.password, 12);

// 	// Remove passwordConfirm
// 	this.passwordConfirm = undefined;

// 	// Set passwordChangedAt if NOT a new document
// 	if (!this.isNew) {
// 		this.passwordChangedAt = Date.now() - 1000; // Subtract 1 sec for token iat
// 	}
// });

userSchema.methods.correctPassword = function (password) {
	return bcrypt.compare(password, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;

import mongoose from 'mongoose';

const connectDB = async () => {
	const mongodbURI = process.env.MONGODB_URL;
	const projectName = 'resume-builder';

	if (!mongodbURI) {
		throw new Error('MONGODB_URL is not set');
	}

	const uri = mongodbURI.endsWith('/')
		? `${mongodbURI.slice(0, -1)}/${projectName}`
		: `${mongodbURI}/${projectName}`;

	mongoose.connection.on('connected', () => {
		console.log('Database connected successfully');
	});

	try {
		await mongoose.connect(uri);
	} catch (error) {
		console.error('Error connecting to MongoDB:', error);
		process.exit(1);
	}
};

export default connectDB;

import mongoose from 'mongoose';
const resumeSchema = new mongoose.Schema(
	{
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
		},
		title: {
			type: String,
			default: 'untitled resume',
		},
		public: {
			type: Boolean,
			default: false,
		},
		template: {
			type: String,
			default: 'classic',
		},
		accentColor: {
			type: String,
			default: '#3B82F6',
		},
		professional_summary: {
			type: String,
			default: '',
		},
		skills: [{ type: String }],
		personal_info: {
			image: {
				type: String,
				default: '',
			},
			full_name: {
				type: String,
				default: '',
			},
			profession: {
				type: String,
				default: '',
			},
			email: {
				type: String,
				default: '',
			},
			phone: {
				type: String,
				default: '',
			},
			location: {
				type: String,
				default: '',
			},
			linkedin: {
				type: String,
				default: '',
			},
			website: {
				type: String,
				default: '',
			},
		},

		experience: [
			{
				company: String,
				position: String,
				startDate: Date,
				endDate: Date,
				description: String,
				is_current: { type: Boolean, default: false },
			},
		],
		projects: [
			{
				name: String,
				type: String,
				description: String,
			},
		],
		education: [
			{
				institution: String,
				degree: String,
				field: String,
				graduation_Date: Date,
				gpa: String,
			},
		],
	},
	//minimize false keeps empty array
	{ timestamps: true, minimize: false },
);

const Resume = mongoose.model('Resume', resumeSchema);
export default Resume;

import ai from '../config/ai.js';
import Resume from '../models/Resume.js';

//controller for enhancing professional summary
//POST :/api/ai/enhance-pro-sum

export const enhanceProfessionalSummary = async (req, res) => {
	try {
		const { userContent } = req.body;
		if (!userContent) {
			return res.status(400).json({ message: 'missing required fields' });
		}

		const response = await ai.chat.completions.create({
			model: process.env.OPENAI_MODEL,
			messages: [
				{
					role: 'system',
					content:
						'You are a expert in resume writing. your task is to enhance the professional Summary of a resume. The summary should be 1-2 sentences also highlight key skills, experience and carrer objectives. Make it compelling and ATS-friendly and only return text no options or anything else',
				},
				{
					role: 'user',
					content: userContent,
				},
			],
		});
		console.log(response);
		const enhancedContent = response.choices[0].message.content;
		console.log(enhancedContent);
		return res.status(200).json({ enhancedContent });
	} catch (error) {
		return res.status(400).json({ message: error.message });
	}
};

//controller for enhancing a resume job description
//POST :/api/ai/enhance-job-des

export const enhanceJobDescription = async (req, res) => {
	try {
		const { userContent } = req.body;
		if (!userContent) {
			return res.status(400).json({ message: 'missing required fields' });
		}

		const response = await ai.chat.completions.create({
			model: process.env.OPENAI_MODEL,
			messages: [
				{
					role: 'system',
					content:
						'You are a expert in resume writing. your task is to enhance the job description of a resume. The summary should be 1-2 sentences also highlight key responsibilities and achievements.use action verbs and quantifiable results where possible. Make it  ATS-friendly and only return text no options or anything else',
				},
				{
					role: 'user',
					content: userContent,
				},
			],
		});

		const enhancedContent = response.choices[0].message.content;
		return res.status(200).json({ enhancedContent });
	} catch (error) {
		return res.status(400).json({ message: error.message });
	}
};

//controller for uploading a resume to the database
//POST: /api/ai/upload-resume

export const uploadResume = async (req, res) => {
	try {
		const { resumeText, title } = req.body;
		const userId = req.userId;
		if (!resumeText) {
			return res.status(400).json({ message: 'missing required fields' });
		}

		const systemPrompt =
			'you are an expert AI agent to extract data from resume.';

		const userPrompt = `extract data from this resume: ${resumeText}
         provide data in the following JSON format with no additional text before
         or after:
         {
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
         }
         `;

		const response = await ai.chat.completions.create({
			model: process.env.OPENAI_MODEL,
			messages: [
				{
					role: 'system',
					content: systemPrompt,
				},
				{
					role: 'user',
					content: userPrompt,
				},
			],
			response_format: { type: 'json_object' },
		});

		const extractedData = response.choices[0].message.content;
		const parsedData = JSON.parse(extractedData);
		const newResume = await Resume.create({ userId, title, ...parsedData });

		return res.status(200).json({ resumeId: newResume._id });
	} catch (error) {
		return res.status(400).json({ message: error.message });
	}
};

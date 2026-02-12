//controller for creating new resumes

import imageKit from '../config/imageKit.js';
import Resume from '../models/Resume.js';
import fs from 'fs';

//POST /api/resumes/create
export const createResume = async function (req, res) {
	try {
		const userId = req.userId;
		const { title } = req.body;

		//create new resume
		const newResume = await Resume.create({ userId, title });

		//return success message
		return res.status(201).json({
			message: 'Resume Created Succesfully',
			resume: newResume,
		});
	} catch (error) {
		return res.status(400).json({ message: error.message });
	}
};

//controller for deleting resume
// DELETE api/resumes/delete

export const deleteResume = async function (req, res) {
	try {
		const userId = req.userId;
		const { resumeId } = req.params;

		await Resume.findOneAndDelete({ userId, _id: resumeId });

		//return success message
		return res.status(200).json({
			message: 'Resume deleted Succesfully',
		});
	} catch (error) {
		return res.status(400).json({ message: error.message });
	}
};

//get User resume by Id
//GET /api/resumes/get
export const getResumeById = async function (req, res) {
	try {
		const userId = req.userId;
		const { resumeId } = req.params;

		//create new resume
		const resume = await Resume.findOne({ userId, _id: resumeId });

		if (!resume) {
			return res.status(404).json({
				status: 'fail',
				message: 'Resume not found ',
			});
		}

		resume.__v = undefined;
		resume.createdAt = undefined;
		resume.updatedAt = undefined;

		//return success message
		return res.status(201).json({
			resume,
		});
	} catch (error) {
		return res.status(400).json({ message: error.message });
	}
};

//get resume by id public
//GET: /api/resumes/public
export const getPublicResumeById = async (req, res) => {
	try {
		const { resumeId } = req.params;
		const resume = await Resume.findOne({ _id: resumeId, public: true });

		if (!resume) {
			return res.status(404).json({
				status: 'fail',
				message: 'Resume not found ',
			});
		}

		return res.status(201).json({
			resume,
		});
	} catch (error) {
		return res.status(400).json({ message: error.message });
	}
};

//Controller for updating resume
//PUT: /api/resumes/update
export const updateResume = async (req, res) => {
	try {
		const userId = req.userId;

		const { resumeId, resumeData, removeBackground } = req.body;

		let resumeDataCopy;
		if (typeof resumeData === ' string') {
			resumeDataCopy = await Json.parse(resumeData);
		} else {
			resumeDataCopy = structuredClone(resumeData);
		}

		if (req.file) {
			const imageBufferData = fs.createReadStream(req.file.path);

			const response = await imageKit.files.upload({
				file: imageBufferData,
				fileName: 'resume.png',
				folder: 'user-resumes',
				transformation: {
					pre:
						'w-300, h-300, fo-face z-0.75' +
						(removeBackground ? 'e-bgremove' : ''),
				},
			});
			resumeDataCopy.personal_info.image = response.url;
		}

		const resume = await Resume.findOneAndUpdate(
			{ _id: resumeId, userId },
			resumeDataCopy,
			{
				new: true,
				runValidators: true,
			},
		);

		if (!resume) {
			return res.status(404).json({
				message: 'Resume not found',
			});
		}

		return res.status(200).json({ message: 'saved successfully', resume });
	} catch (error) {
		return res.status(400).json({ message: error.message });
	}
};

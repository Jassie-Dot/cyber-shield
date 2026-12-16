const { handleStudyPlan } = require('../../lib/groq');
const { createPostHandler } = require('../../lib/vercel-handler');

module.exports = createPostHandler(handleStudyPlan);

const { handleQuizGeneration } = require('../../lib/groq');
const { createPostHandler } = require('../../lib/vercel-handler');

module.exports = createPostHandler(handleQuizGeneration);

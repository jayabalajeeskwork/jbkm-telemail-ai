
require("dotenv").config();

const { analyzeEmail } = require("./services/geminiService");

const testEmail = {
  subject: "Assignment submission deadline",
  from: "teacher@example.com",
  date: "Mon, 14 Dec 2026",
  body: "Please submit your assignment by 20 December 2026."
};

const testGemini = async () => {
  try {
    const result = await analyzeEmail(testEmail);

    console.log("Gemini Test Successful!");
    console.log(result);
  } catch (error) {
    console.error("Gemini Test Failed:", error.message);
  }
};

testGemini();

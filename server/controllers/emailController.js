
const { getEmails } = require("../services/gmailService");
const { analyzeEmail } = require("../services/geminiService");
const Deadline = require("../models/Deadline");

// Analyze Gmail messages and save important tasks
const analyzeEmails = async (req, res) => {
  try {
    const emails = await getEmails(req.user._id);

    const results = [];
    let savedCount = 0;

    for (const email of emails) {
      let analysis = null;
      let saved = false;

      // Step 1: Analyze email using Gemini
      try {
        analysis = await analyzeEmail(email);
      } catch (error) {
        console.error(
          `Email analysis failed for ${email.id}:`,
          error.message
        );

        results.push({
          emailId: email.id,
          subject: email.subject,
          analysis: null,
          saved: false,
          error: "Unable to analyze this email"
        });

        continue;
      }

      // Step 2: Save important tasks into MongoDB
      if (analysis.isImportant || analysis.hasDeadline) {
        try {
          await Deadline.findOneAndUpdate(
            {
              userId: req.user._id,
              emailId: email.id
            },
            {
              $set: {
                userId: req.user._id,
                emailId: email.id,
                threadId: email.threadId || "",
                subject: email.subject || "",
                from: email.from || "",
                emailDate: email.date || "",
                taskTitle: analysis.taskTitle,
                description: analysis.description,
                deadline: analysis.deadline
                  ? new Date(analysis.deadline)
                  : null,
                isImportant: analysis.isImportant,
                hasDeadline: analysis.hasDeadline,
                priority: analysis.priority,
                category: analysis.category
              }
            },
            {
              upsert: true,
              new: true,
              runValidators: true
            }
          );

          saved = true;
          savedCount++;

        } catch (error) {
          console.error(
            `Deadline save failed for ${email.id}:`,
            error.message
          );
        }
      }

      // Step 3: Return analysis to frontend
      results.push({
        emailId: email.id,
        subject: email.subject,
        from: email.from,
        date: email.date,
        analysis,
        saved
      });
    }

    return res.json({
      success: true,
      total: results.length,
      analyzed: results.filter(
        item => item.analysis !== null
      ).length,
      saved: savedCount,
      results
    });

  } catch (error) {
    console.error("Email processing error:", error.message);

    return res.status(500).json({
      message: "Unable to process emails"
    });
  }
};

module.exports = { analyzeEmails };

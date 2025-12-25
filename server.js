// server.js
import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import contactRoutes from "./routes/contactRoutes.js"; // Add this
import path from "path";
import cors from "cors";
import fs from "fs";
import nodemailer from "nodemailer";

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Ensure uploads folders exist
const uploadDirs = ["./uploads", "./uploads/projects"];
uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Serve uploaded images
app.use("/uploads", express.static(path.join("./uploads")));

// Routes
app.use("/api/services", serviceRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/contact", contactRoutes); // Add this

// ============ EMAIL ROUTE ============
app.post('/api/send-email', async (req, res) => {
  const { firstName, lastName, email } = req.body;

  // Validation
  if (!firstName || !lastName || !email) {
    return res.status(400).json({ 
      success: false, 
      message: 'Please provide all required fields' 
    });
  }

  try {
    // Create transporter using Gmail
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    // Email options - FROM and TO same email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: "bimprobuild@gmail.com",
      replyTo: email,
      subject: `New Quote Request from ${firstName} ${lastName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 2px solid #e1c563; padding: 20px;">
          <h2 style="color: #333; border-bottom: 3px solid #e1c563; padding-bottom: 10px;">
            📧 New Quote Request
          </h2>
          
          <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #e1c563;">
            <h3 style="margin: 0 0 10px 0; color: #856404;">From (Customer Details):</h3>
            <p style="margin: 5px 0; font-size: 16px;"><strong>📛 Name:</strong> ${firstName} ${lastName}</p>
            <p style="margin: 5px 0; font-size: 16px;"><strong>📧 Email:</strong> <a href="mailto:${email}" style="color: #0066cc;">${email}</a></p>
          </div>

          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>🕒 Submitted:</strong> ${new Date().toLocaleString('en-SG', { timeZone: 'Asia/Singapore' })}</p>
          </div>
          
          <hr style="border: 1px solid #e1c563;">
          
          <div style="background-color: #d4edda; padding: 15px; border-radius: 5px; border-left: 4px solid #28a745;">
            <p style="margin: 0; color: #155724;">
              💡 <strong>To Reply:</strong> Click the "Reply" button in your email client, 
              or click here: <a href="mailto:${email}" style="color: #28a745; font-weight: bold;">${email}</a>
            </p>
          </div>
        </div>
      `
    };

    // Send email
    await transporter.sendMail(mailOptions);

    res.status(200).json({ 
      success: true, 
      message: 'Email sent successfully!' 
    });

  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send email. Please try again later.',
      error: error.message
    });
  }
});

// ============ CAREER APPLICATION EMAIL ROUTE ============
app.post('/api/send-career-application', async (req, res) => {
  const { name, email, phone, position, coverLetter, resume } = req.body;

  // Validation
  if (!name || !email || !position) {
    return res.status(400).json({ 
      success: false, 
      message: 'Please provide all required fields' 
    });
  }

  try {
    // Create transporter using Gmail
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    // Email options - Send to HR
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.HR_EMAIL,
      replyTo: email,
      subject: `New Career Application - ${position} - ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 2px solid #e1c563; padding: 20px;">
          <h2 style="color: #333; border-bottom: 3px solid #e1c563; padding-bottom: 10px;">
            💼 New Career Application
          </h2>
          
          <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #e1c563;">
            <h3 style="margin: 0 0 10px 0; color: #856404;">Applicant Details:</h3>
            <p style="margin: 5px 0; font-size: 16px;"><strong>📛 Name:</strong> ${name}</p>
            <p style="margin: 5px 0; font-size: 16px;"><strong>📧 Email:</strong> <a href="mailto:${email}" style="color: #0066cc;">${email}</a></p>
            <p style="margin: 5px 0; font-size: 16px;"><strong>📞 Phone:</strong> ${phone || 'Not provided'}</p>
            <p style="margin: 5px 0; font-size: 16px;"><strong>💼 Position:</strong> ${position}</p>
          </div>

          ${coverLetter ? `
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #333;">Cover Letter:</h3>
            <p style="margin: 0; white-space: pre-wrap;">${coverLetter}</p>
          </div>
          ` : ''}

          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>🕒 Submitted:</strong> ${new Date().toLocaleString('en-SG', { timeZone: 'Asia/Singapore' })}</p>
          </div>
          
          <hr style="border: 1px solid #e1c563;">
          
          <div style="background-color: #d4edda; padding: 15px; border-radius: 5px; border-left: 4px solid #28a745;">
            <p style="margin: 0; color: #155724;">
              💡 <strong>To Reply:</strong> Click the "Reply" button in your email client, 
              or click here: <a href="mailto:${email}" style="color: #28a745; font-weight: bold;">${email}</a>
            </p>
          </div>

          ${resume ? `
          <div style="margin-top: 20px; padding: 15px; background-color: #e7f3ff; border-radius: 5px;">
            <p style="margin: 0; color: #004085;">
              📎 <strong>Resume:</strong> ${resume.name || 'Attached'} (${resume.size ? (resume.size / 1024).toFixed(2) + ' KB' : 'size unknown'})
            </p>
          </div>
          ` : ''}
        </div>
      `
    };

    // Add resume attachment if provided
    if (resume && resume.data) {
      mailOptions.attachments = [{
        filename: resume.name || 'resume.pdf',
        content: resume.data,
        encoding: 'base64'
      }];
    }

    // Send email
    await transporter.sendMail(mailOptions);

    res.status(200).json({ 
      success: true, 
      message: 'Application submitted successfully!' 
    });

  } catch (error) {
    console.error('Error sending career application:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to submit application. Please try again later.',
      error: error.message
    });
  }
});

app.get("/", (req, res) => {
  res.send("Backend is running...");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
import Mailgen from "mailgen";
import nodemailer from "nodemailer";

const sendEmail = async (options) => {
  //1. Create a Mailgen instance to generate professional email templates
  const mailGenerator = new Mailgen({
    theme: "salted",
    product: {
      name: "Project Manager",
      link: "https://projectmanagerrrrr.com",
    },
  });
  // 2. Convert the provided Mailgen content into an HTML email and plain-text for clients that don't support HTML
  const emailHTML = mailGenerator.generate(options.mailGencontent);
  const emailTextual = mailGenerator.generatePlaintext(options.mailGencontent);

  // 4. Configure Nodemailer to use Mailtrap's SMTP server for sending emails
  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_SMTP_HOST,
    port: process.env.MAILTRAP_SMTP_PORT,
    auth: {
      user: process.env.MAILTRAP_SMTP_USER,
      pass: process.env.MAILTRAP_SMTP_PASS,
    },
  });
  // 5. Prepare the email details using the data passed to this function
  const email = {
    from: "task.manager@example.com",
    to: options.email,
    subject: options.subject,
    text: emailTextual,
    html: emailHTML,
  };

  try {
    await transporter.sendMail(email);
  } catch (error) {
    console.error("couldn't send mail");
  }
};

const emailVerificationMailContent = (username, verificationURL) => {
  return {
    body: {
      name: username,
      intro: "We are pleased to welcome you!",
      action: {
        instructions: "Click the button below to verify your email.",
        button: {
          color: "#76afed",
          text: "Verify Email",
          link: verificationURL,
        },
      },
      outro: "If you have any questions or need help just reply to this email.",
    },
  };
};

const forgotPasswordMailContent = (username, passwordResetURL) => {
  return {
    body: {
      name: username,
      intro: "Reset your Password",
      action: {
        instruction:
          "We received a request to reset your password for your [Brand Name] account. No worries—it happens to the best of us! Click the button below to choose a new password and get back in.",
        button: {
          color: "#595857",
          text: "Reset",
          link: passwordResetURL,
        },
      },
      outro:
        "(If you didn’t make this request, you can safely ignore this email—your account is secure.)",
    },
  };
};

export { emailVerificationMailContent, forgotPasswordMailContent, sendEmail };

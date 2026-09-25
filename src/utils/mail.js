import Mailgen from "mailgen";
import nodemailer from "nodemailer";

const sendEmail = async (options) => {
  const mailGenerator = new Mailgen({
    theme: 'salted',
    product: {
      name: 'Project Manager',
      link: 'https://projectmanagerrrrr.com'
    }
  })

  const emailHTML = mailGenerator.generate(options.mailGencontent)
  const mailTextual =  mailGenerator.generatePlaintext(options.mailGencontent)

  nodemailer.createTransport({
    host: process.env.MAILTRAP_SMTP_HOST,
    port: process.env.MAILTRAP_SMTP_PORT,
    auth: {
      user: process.env.MAILTRAP_SMTP_USER,
      pass: process.env.MAILTRAP_SMTP_PASS
    }
  })
}



const emailVarificationMailContent = (username, varificationURL) => {
  return {
    body: {
      name: username,
      intro: 'We are pleased to welcome you!',
      action: {
        instruction: 'Click the button below to varify your email.',
        button: {
          color: '#76afed',
          text: 'Varify Email',
          link: varificationURL
        },
      },
      outro: 'If you have any questions or need help just reply to this email.'
    },
  }
}


const forgotPasswordMailContent = (username, passwordResetURL) => {
  return {
    body: {
      name: username,
      intro: 'Reset your Password',
      action: {
        instruction: 'We received a request to reset your password for your [Brand Name] account. No worries—it happens to the best of us! Click the button below to choose a new password and get back in.',
        button: {
          color: '#595857',
          text: 'Reset',
          link: passwordResetURL
        },
      },
      outro: '(If you didn’t make this request, you can safely ignore this email—your account is secure.)'
    },
  }
}

export {
  emailVarificationMailContent,
  forgotPasswordMailContent
}
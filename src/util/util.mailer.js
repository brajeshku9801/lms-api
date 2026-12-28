import dotenv from 'dotenv'
dotenv.config()

import nodemailer from "nodemailer";

const mailer = nodemailer.createTransport({
    service: 'gmail',
    port: 587,
    secure: false,
    auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD
    }
})

export const send_mail_me = async (payload) => {
    try{
        const option = {
            from: payload.email,
            to : process.env.SMTP_EMAIL,
            subject: payload.subject,
            html: payload.msg
        }

        await mailer.sendMail(option)
        return 'Email sent !'
    }
    catch(err){
        console.log(err.message)
    }
}

export const send_mail = async (payload) => {
    try{
        const option = {
            from: process.env.SMTP_EMAIL,
            to : payload.email,
            subject: payload.subject,
            html: payload.msg
        }

        await mailer.sendMail(option)
        return 'Email sent !'
    }
    catch(err){
        console.log(err.message)
    }
}
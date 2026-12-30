import dotenv from 'dotenv'
dotenv.config()
const ENV = process.env

import userModel from './auth.model.js'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import {Router} from 'express'
import upload from '../util/util.multer.js'
import {send_mail} from '../util/util.mailer.js'
import {send_mail_me} from '../util/util.mailer.js'
import { UserAdminGard, UserGard } from '../middleware/middleware.gard.js'
export const authRouter = Router()

const domain_name = ENV.NODE_ENV === 'dev' ? 'localhost' : ENV.CLIENT_DOMAIN

const createToken = async (user, res) => {
    const payload = {
        id: user._id,
        fullname: user.fullname,
        email : user.email,
        mobile: user.mobile,
        picture: user.picture,
        role: user.role
    }
    
    const access_token = await jwt.sign(payload, process.env.ACCESS_TOKEN, {'expiresIn': '15m'})
    const refresh_token = await jwt.sign(payload, process.env.REFRESH_TOKEN, {'expiresIn': '7d'})

    res.cookie('accessToken', access_token, {
        domain: domain_name,
        maxAge: 840000, // 14m in millisecond
        secure: ENV.NODE_ENV === 'dev' ? false : true,
        httpOnly: true
    })

    res.cookie('refreshToken', refresh_token, {
        domain: domain_name,
        maxAge: 518400000, // 7d in millisecond
        secure: ENV.NODE_ENV === 'dev' ? false : true,
        httpOnly: true
    })

    res.json({message: 'login success !', role: user.role})
}

authRouter.put('/upload-picture/:id', UserAdminGard, upload.single('pic'), async (req, res)=> {
    try{
        const id = req.params.id

      if (!req.userId) {
        res.status(404).json({ message: "User not found" });
        return
      }

      const user = await userModel.findById(req.userId)

      if(!user){
        res.status(404).json({ message: "User not found" });
        return
      }

        const url = `${process.env.SERVER_DOMAIN}/files/pictures/${req.file.filename}`

        await userModel.findByIdAndUpdate(id, {picture: url}, {new: true})

        createToken(user, res)
    }
    catch(err){
        res.json({message: err.message})
    }
})

const signup_template = (email, fullname) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome</title>
</head>

<body style="margin:0; padding:0; background:#f4f7fb; font-family:Arial, sans-serif;">

  <div style="max-width:600px; margin:40px auto; background:#ffffff; border-radius:12px; overflow:hidden;">

    <!-- Header -->
    <div style="background:#13A2FD; padding:30px; text-align:center;">
      <h1 style="color:white; margin:0;">
        Welcome to Our Platform 🎉
      </h1>
    </div>

    <!-- Content -->
    <div style="padding:35px;">

      <h2 style="color:#222;">
        Hello ${fullname},
      </h2>

      <p style="font-size:16px; color:#555; line-height:1.6;">
        Your account has been successfully created.
        We're happy to have you with us!
      </p>

      <div style="background:#f0f8ff; padding:20px; border-radius:8px; margin:25px 0;">

        <p style="margin:5px 0; color:#444;">
          <strong>Email:</strong> ${email}
        </p>

        <p style="margin:5px 0; color:#444;">
          <strong>Account Status:</strong>
          <span style="color:#16a34a;">Active</span>
        </p>
      </div>

      <p style="font-size:16px; color:#555; line-height:1.6;">
        You can now log in and start exploring our platform.
      </p>

      <!-- Button -->
      <div style="text-align:center; margin:30px 0;">
        <a
          href="${process.env.CLIENT_DOMAIN}/login"
          style="
            background:#13A2FD;
            color:white;
            text-decoration:none;
            padding:14px 30px;
            border-radius:7px;
            display:inline-block;
            font-size:16px;
            font-weight:bold;
          "
        >
          Login to Your Account
        </a>
      </div>

      <p style="font-size:14px; color:#777; line-height:1.6;">
        If you did not create this account, please contact our support team
        immediately.
      </p>

      <p style="margin-top:30px; color:#555;">
        Regards,<br />
        <strong>Your Platform Team</strong>
      </p>

    </div>

    <!-- Footer -->
    <div style="background:#f8fafc; padding:20px; text-align:center;">
      <p style="margin:0; font-size:13px; color:#888;">
        © 2026 Your Platform. All rights reserved.
      </p>
    </div>

  </div>

</body>
</html>
`
}

authRouter.post('/signup', async (req, res) => {
    try{
        await userModel.create(req.body)

        const payload = {
            email: req.body.email,
            subject : 'signup success',
            msg : signup_template(req.body.email, req.body.fullname)
        }

        await send_mail(payload)

        res.json({message: 'signup success'})
    }
    catch(err){
        res.status(err.status || 500).json({message: err.message})
    }
})

authRouter.post('/login', async (req, res) => {
    try{
        const {email, password} = req.body
        const user = await userModel.findOne({email})

        if(!user){
            const err = new Error('user not found')
            err.status = 404
            throw err
        }

        const isValidPassword = await bcrypt.compare(password.toString(), user.password)

        if(!isValidPassword){
            const err = new Error('invalid password')
            err.status = 403
            throw err
        }

        createToken(user, res)
    }
    catch(err){
        res.status(err.status || 500).json({message: err.message})
    }
})

authRouter.get('/session', UserAdminGard, async (req, res) => {
  try{
    const {accessToken} = req.cookies

    if(!accessToken){
      const err = new Error('Bad request !')
      err.status = 400
      throw err
    }

    const user = await jwt.verify(accessToken, ENV.ACCESS_TOKEN)
    res.json(user)
  }
  catch(err){
    res.status(err.status || 500).json({message: err.message})
  }
})

authRouter.post('/logout', UserAdminGard, async (req, res) => {
  try{
    res.cookie('accessToken', null, {
        domain: domain_name,
        maxAge: 0, 
        secure: ENV.NODE_ENV === 'dev' ? false : true,
        httpOnly: true
    })

    res.cookie('refreshToken', null, {
        domain: domain_name,
        maxAge: 0,
        secure: ENV.NODE_ENV === 'dev' ? false : true,
        httpOnly: true
    })

    res.json({message: 'logout success !'})
  }
  catch(err){
    res.status(err.status).json({message: err.message})
  }
})

const contact_template = (fullname, email, message) => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LMS - New Message</title>
</head>

<body style="margin:0; padding:0; background-color:#f1f5f9; font-family:Arial,Helvetica,sans-serif;">

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
    border="0" style="background-color:#f1f5f9; padding:30px 12px;">
    <tr>
      <td align="center">

        <table role="presentation" width="600" cellspacing="0" cellpadding="0"
          border="0" style="width:100%; max-width:600px; background-color:#ffffff; border-radius:12px; overflow:hidden;">

          <!-- Header -->
          <tr>
            <td align="center"
              style="background-color:#0f2b46; padding:35px 20px; color:#ffffff;">
              <h1 style="margin:0; font-size:28px; letter-spacing:1px;">
                LMS
              </h1>
              <p style="margin:10px 0 0; font-size:14px; color:#cbd5e1;">
                Connecting with you, simply.
              </p>
            </td>
          </tr>

          <!-- Message Content -->
          <tr>
            <td style="padding:35px 30px; color:#334155;">

              <h2 style="margin:0 0 20px; font-size:24px; color:#172033;">
                Hi sir, i am ${fullname}
              </h2>

              <p style="margin:0 0 20px; font-size:15px; line-height:1.8;">
                We hope you're doing well. You have received a new
                message from our team.
              </p>

              <!-- Message Box -->
              <table role="presentation" width="100%" cellspacing="0"
                cellpadding="0" border="0"
                style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:8px;">
                <tr>
                  <td style="padding:22px;">

                    <p style="margin:0 0 10px; font-size:12px; color:#64748b; letter-spacing:1px;">
                      MESSAGE DETAILS
                    </p>

                    <h3 style="margin:0 0 12px; font-size:19px; color:#0f172a;">
                      To ${email}
                    </h3>

                    <p style="margin:0; font-size:15px; line-height:1.8; color:#475569;">
                      ${message}
                    </p>

                  </td>
                </tr>
              </table>

              <p style="margin:28px 0 5px; font-size:14px; line-height:1.7;">
                Best regards,
              </p>
              <p style="margin:0; font-size:15px; font-weight:bold; color:#172033;">
                The lms Team
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center"
              style="background-color:#f8fafc; border-top:1px solid #e2e8f0; padding:22px 20px;">

              <p style="margin:0 0 8px; font-size:12px; color:#64748b;">
                © 2026 lms. All rights reserved.
              </p>

              <p style="margin:0; font-size:12px; line-height:1.6; color:#64748b;">
                This is an automated email. Please do not reply directly.
              </p>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`
}

authRouter.post('/contact-us', UserGard, async (req, res) => {
  try{
    const payload = {
      email: req.body.email,
      subject: req.body.subject,
      msg: contact_template(req.body.fullname, req.body.email, req.body.message)
    }

    const result = await send_mail_me(payload)
    res.json({message: result})
  }
  catch(err){
    res.status(err.status || 500).json({message: err.message})
  }
})

authRouter.get('/refresh-token', UserAdminGard, async (req, res) => {
  try{
    const {refreshToken} = req.cookies

    if(!refreshToken){
      const err = new Error('unauthorized user !')
      err.status = 401
      throw err
    }

    const user = await jwt.verify(refreshToken, process.env.REFRESH_TOKEN)

    const payload = {
      id: user.id,
      fullname: user.fullname,
      email: user.email,
      mobile: user.mobile,
      picture: user.picture,
      role: user.role
    }

    const access_token = await jwt.sign(payload, process.env.ACCESS_TOKEN, {'expiresIn': '15m'})

    res.cookie('accessToken', access_token, {
      domain: 'localhost',
      maxAge: 840000, // 14m in millisecond
      secure: false,
      httpOnly: true
    })

    res.json({message: 'access token refreshed'})
  }
  catch(err){
    res.status(err.status || 500).json({message: err.message})
  }
})
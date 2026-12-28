import path from 'path'
import dotenv from 'dotenv'
dotenv.config()
const ENV = process.env

import express from 'express'
const app = express()
app.listen(ENV.PORT, ()=> console.log(`app is running port ${ENV.PORT}`))

import mongoose from 'mongoose'
mongoose.connect(ENV.DB_URL)
.then(()=> console.log('database connected !'))
.catch((err)=> console.log('database connection failed !', err.message))

app.use(express.json())
app.use(express.urlencoded({extended: true}))

import cookieParser from 'cookie-parser'
app.use(cookieParser())

import cors from 'cors'
app.use(cors({
    origin: ENV.CLIENT_DOMAIN,
    credentials: true
}))

app.use("/files", 
    express.static(path.join(process.cwd(), "src", "files")
))


import { authRouter } from './auth/auth.controller.js'
app.use('/auth', authRouter)

import { productRouter } from './product/product.controller.js'
app.use('/product', productRouter)

import { categoryRouter } from './category/category.controller.js'
app.use('/category', categoryRouter)

import { paymentRouter } from './payment/payment.controller.js'
app.use('/payment', paymentRouter)
import paymentModel from './payment.model.js'
import Razorpay from 'razorpay'
import { Router } from 'express'
export const paymentRouter = Router()

const rzp = new Razorpay({
    key_id: process.env.RZP_KEY_ID,
    key_secret: process.env.RZP_KEY_SECRET
})

paymentRouter.get('/', async (req, res) => {
    try{
        
        const order = await rzp.orders.create({
            amount: 5000,
            currency: 'INR',
            receipt: "qwsaq1",
            notes: {
                key_id: process.env.RZP_KEY_ID
            }
        })

        res.json(order)
    }   
    catch(err){
        res.status(err.status || 500).json({message: err.message})
    }
})
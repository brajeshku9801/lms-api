import { Schema, model } from "mongoose";

const paymentSchema = new Schema({

    user: {
        type: Schema.Types.ObjectId,
        ref : 'User'
    },

    product: {
        type: Schema.Types.ObjectId,
        ref: 'Product'
    },

    price: {
        type: Number,
        required: true
    },

    discount: {
        type: Number,
        required: true
    },

    order_id: {
        type: String,
        required: true
    },

    payment_id: {
        type: String,
        required: true
    },

    method: {
        type: String,
        required: true
    },

    currency: {
        type: String,
        default: 'INR'
    }

}, {timestamps: true})

const paymentModel = model('Payment', paymentSchema)
export default paymentModel
import { Schema, model } from "mongoose";

const productSchema = new Schema({

    title: {
        type: String,
        lowercase: true,
        required: true
    },

    category: {
        type: String,
        lowercase: true,
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    discount: {
        type: Number,
        default: 0
    },

    thumbnail: {
        type: String,
        default: null
    },

    description: {
        type: String,
        required: true,
        lowercase: true
    }

}, {timestamps: true})

const productModel = model('Product', productSchema)
export default productModel
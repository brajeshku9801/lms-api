import { Schema, model } from "mongoose";

const categorySchema = new Schema({

    title: {
        type: String,
        lowercase: true,
        required: true,
        unique: true,
        trim: true
    }

}, {timestamps: true})

const categoryModel = model('Category', categorySchema)
export default categoryModel
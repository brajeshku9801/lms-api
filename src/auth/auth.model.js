import {model, Schema} from 'mongoose'
import bcrypt from 'bcrypt'

const userSchema = new Schema({

    fullname: {
        type: String,
        required: true,
        lowercase: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        index: true
    },

    mobile: {
        type: Number,
        required: true
    },

    password: {
        type: String,
        required: true
    },

    picture: {
        type: String,
        default: null
    },

    role: {
        type: String,
        default: 'user',
        enum: ['user']
    }

}, {timestamps: true})

userSchema.pre('save', async function(next){
    const encrypted = await bcrypt.hash(this.password.toString(), 12)
    this.password = encrypted
    next
})

const userModel = model('User', userSchema)
export default userModel
import { Router } from "express";
import productModel from "./product.model.js";
import {AdminGard} from '../middleware/middleware.gard.js'
import upload from "../util/util.multer.js";
export const productRouter = Router()

productRouter.put('/upload-thumbnail/:id', AdminGard, upload.single('thumb'), async (req, res)=> {
    try{
        const id = req.params.id
        
        const url = `${process.env.SERVER_DOMAIN}/files/thumbnail/${req.file.filename}`

        await productModel.findByIdAndUpdate(id, {thumbnail: url}, {new: true})

        res.json({message: 'thumbnail uploaded !'})
    }
    catch(err){
        res.json({message: err.message})
    }
})

productRouter.get('/fetch', async (req, res)=> {
    try{
        const products = await productModel.find().sort({createdAt: -1})
        res.json(products)
    }
    catch(err){
        res.json({message: err.message})
    }
})

productRouter.post('/create', AdminGard, async (req, res)=> {
    try{
        const body = req.body
        await productModel.create(body)
        res.json({message: 'Course created !'})
    }
    catch(err){
        res.json({message: err.message})
    }
})

productRouter.put('/update/:id', AdminGard, async (req, res)=> {
    try{
        const id = req.params.id
        const body = req.body
        await productModel.findByIdAndUpdate(id, body, {new: true})

        res.json({message: "Save changes !"})
    }
    catch(err){
        res.json({message: err.message})
    }
})

productRouter.delete('/delete/:id', AdminGard, async (req, res)=> {
    try{
        const id = req.params.id
        await productModel.findByIdAndDelete(id)
        res.json({message: 'Course deleted !'})
    }
    catch(err){
        res.json({message: err.message})
    }
})
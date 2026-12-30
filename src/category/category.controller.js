import { Router } from "express";
import categoryModel from "./category.model.js";
import {AdminGard} from '../middleware/middleware.gard.js'
export const categoryRouter = Router()

categoryRouter.get('/fetch', AdminGard, async (req, res)=> {
    try{
        console.log(req.userId)
        setTimeout(async ()=> {
            const categories = await categoryModel.find()
        res.json(categories)
        }, 4000)
    }
    catch(err){
        res.json({message: err.message})
    }
})

categoryRouter.post('/create', AdminGard, async (req, res)=> {
    try{
        const body = req.body
        await categoryModel.create(body)
        res.json({message: 'Category created !'})
    }
    catch(err){
        res.json({message: err.message})
    }
})

categoryRouter.delete('/delete/:id', AdminGard, async (req, res)=> {
    try{
        const id = req.params.id
        await categoryModel.findByIdAndDelete(id)
        res.json({message: 'category deleted !'})
    }
    catch(err){
        res.json({message: err.message})
    }
})
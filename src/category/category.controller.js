import { Router } from "express";
import categoryModel from "./category.model.js";
export const categoryRouter = Router()

categoryRouter.get('/fetch', async (req, res)=> {
    try{
        setTimeout(async ()=> {
            const categories = await categoryModel.find()
        res.json(categories)
        }, 4000)
    }
    catch(err){
        res.json({message: err.message})
    }
})

categoryRouter.post('/create', async (req, res)=> {
    try{
        const body = req.body
        await categoryModel.create(body)
        res.json({message: 'Category created !'})
    }
    catch(err){
        res.json({message: err.message})
    }
})

categoryRouter.delete('/delete/:id', async (req, res)=> {
    try{
        const id = req.params.id
        await categoryModel.findByIdAndDelete(id)
        res.json({message: 'category deleted !'})
    }
    catch(err){
        res.json({message: err.message})
    }
})
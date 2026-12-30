import jwt from 'jsonwebtoken'
import error from '../util/util.exception.js'

export const UserGard = async (req, res, next) => {
    try{
        const {accessToken} = req.cookies
        
        if(!accessToken){
            error('Bad request !', 400)
        }

        const user = await jwt.verify(accessToken, process.env.ACCESS_TOKEN)

        if(user.role !== 'user'){
            error('unauthorized user !', 401)
        }

        req.userId = user.id

        next()
    }
    catch(err){
        res.status(err.status || 500).json({message: err.message})
    }
}

export const AdminGard = async (req, res, next) => {
    try{
        const {accessToken} = req.cookies
        
        if(!accessToken){
            error('Bad request !', 400)
        }

        const admin = await jwt.verify(accessToken, process.env.ACCESS_TOKEN)

        if(admin.role !== 'admin'){
            error('unauthorized admin !', 401)
        }

        req.userId = admin.id

        next()
    }
    catch(err){
        res.status(err.status || 500).json({message: err.message})
    }
}

export const UserAdminGard = async (req, res, next) => {
    try{
        const {accessToken} = req.cookies
        
        if(!accessToken){
            error('Bad request !', 400)
        }

        const data = await jwt.verify(accessToken, process.env.ACCESS_TOKEN)

        if(data.role !== 'admin' && data.role !== 'user'){
            error('unauthorized admin !', 401)
        }

        req.userId = data.id

        next()
    }
    catch(err){
        res.status(err.status || 500).json({message: err.message})
    }
}
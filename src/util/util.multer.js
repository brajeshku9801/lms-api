import multer from 'multer'
import path from 'path'

const storage = multer.diskStorage({
    destination: (req, file, next) => {

        const thumbnail = path.join(process.cwd(), 'src', 'files', 'thumbnail')

        const picture = path.join(process.cwd(), 'src', 'files', 'pictures')

        const folder_name = file.fieldname === 'thumb' ? thumbnail : picture

        next(null, folder_name)
    },
    filename: (req, file, next) => {
        const file_name = file.originalname
        next(null, file_name)
    }
})

const upload = multer({storage})
export default upload
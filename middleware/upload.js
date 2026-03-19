const multer = require('multer')
const path = require('path')
const fs = require('fs')

const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination:(req,file,cb) =>{
        cb(null, 'uploads/')
    },
    
    filename:(req,file, cb) =>{
        const uniqueName = `${Date.now()} -${file.originalname}`
        cb(null,uniqueName)
    }
})

const fileFileter = (req,file,cb) =>{
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']

    if(allowedTypes.includes(file.mimetype)){
        cb(null, true)
    }
    else{
        cb(new Error('Only image files are allowed'), false)
    }
}
const upload = multer({
    storage, 
    fileFileter,
    limits:{fileSize: 5*1024 * 1024}
})
module.exports = upload;
const uploadImage = (req, res) =>{
    try{
        if(!req.file){
            return res.status(400).json({error:'No image file provided'})
        }
        const url = `/uploads/ ${req.file.filename}`;

        return res.status(200).json({url})
    }
}
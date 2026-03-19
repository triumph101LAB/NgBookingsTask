const uploadImage = (req, res) => {
  try {

    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const url = `/uploads/${req.file.filename}`;

    return res.status(200).json({ url });

  } catch (error) {
    console.error('uploadImage error:', error.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { uploadImage };
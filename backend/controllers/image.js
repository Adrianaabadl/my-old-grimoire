const Image = require('../models/Image');

exports.getImage = async (req, res) => {
  try {
    const image = await Image.findOne({ filename: req.params.filename });
    if (!image) return res.status(404).json({ error: new Error('Image not found') });
    res.set('Content-Type', image.contentType);
    // Filenames are unique per upload, so the content never changes.
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(image.data);
  } catch (error) {
    return res.status(500).json({ error });
  }
};

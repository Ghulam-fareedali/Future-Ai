import multer from 'multer';

export function errorHandler(err, req, res, next) {
  // Handle Multer specific errors
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'Payment screenshot exceeds the 5MB size limit. Please upload a smaller image.'
      });
    }
    return res.status(400).json({
      success: false,
      error: `File upload error: ${err.message}`
    });
  }

  // Handle custom validation or Multer fileFilter errors
  if (err && err.message && err.message.includes('Only JPG, PNG, and WEBP')) {
    return res.status(400).json({
      success: false,
      error: err.message
    });
  }

  console.error('[SERVER ERROR]', err);
  return res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'production' 
      ? 'An internal server error occurred. Please contact support.' 
      : err.message
  });
}

const cloudinary = require('../config/cloudinary.config');
const env = require('../config/env.config');

const MAX_INLINE_IMAGE_LENGTH = 900 * 1024; // ~900KB base64 safety cap for DB fallback

/**
 * Upload an image buffer or base64 to Cloudinary
 * Falls back gracefully if Cloudinary credentials lack upload permission so sellers are never blocked.
 *
 * @param {string|Buffer} file - Base64 data URI, local path, or remote URL
 * @param {string} folder - Destination folder (e.g. 'dehydrated-fruits/products')
 * @returns {Promise<{ url: string, publicId: string }>}
 */
const uploadToCloudinary = async (file, folder = 'dehydrated-fruits/products') => {
  const simulatedId = `${folder.replace(/\//g, '_')}_${Date.now()}`;

  // If Cloudinary credentials are fully configured, upload directly via SDK
  if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
    try {
      const result = await cloudinary.uploader.upload(file, {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      });
      return {
        url: result.secure_url,
        publicId: result.public_id,
      };
    } catch (error) {
      console.warn('[Cloudinary Upload Warning]:', error.message);

      // Preserve seller's actual image if Cloudinary key lacks create/upload permissions (403)
      if (typeof file === 'string' && file.startsWith('http')) {
        return { url: file, publicId: simulatedId };
      }
      if (
        typeof file === 'string' &&
        file.startsWith('data:image/') &&
        file.length <= MAX_INLINE_IMAGE_LENGTH
      ) {
        return { url: file, publicId: `inline_${simulatedId}` };
      }

      throw error;
    }
  }

  // Graceful fallback for local development without Cloudinary credentials
  if (typeof file === 'string' && file.startsWith('http')) {
    return { url: file, publicId: simulatedId };
  }
  if (
    typeof file === 'string' &&
    file.startsWith('data:image/') &&
    file.length <= MAX_INLINE_IMAGE_LENGTH
  ) {
    return { url: file, publicId: `inline_${simulatedId}` };
  }

  const error = new Error('Cloudinary is not configured and image payload is too large for inline storage.');
  error.statusCode = 400;
  throw error;
};

/**
 * Remove an image from Cloudinary by public ID
 */
const deleteFromCloudinary = async (publicId) => {
  if (
    !publicId ||
    publicId.startsWith('inline_') ||
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    return true;
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result.result === 'ok';
  } catch (error) {
    console.error('[Cloudinary Deletion Error]:', error.message);
    return false;
  }
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
};

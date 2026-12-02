import React, { useState, useRef } from 'react';
import { X, Plus, Upload, Loader2, AlertCircle, Image as ImageIcon } from 'lucide-react';
import Button from './Button';
import { useUploadProductImageMutation } from '../../services/productApi';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB input file limit
const MAX_IMAGE_DIMENSION = 960;

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });

const compressImageToDataUrl = async (file) => {
  if (typeof document === 'undefined' || !URL?.createObjectURL) {
    return readFileAsDataUrl(file);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const imageEl = new Image();
      imageEl.onload = () => resolve(imageEl);
      imageEl.onerror = () => reject(new Error(`Could not decode ${file.name}`));
      imageEl.src = objectUrl;
    });

    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return readFileAsDataUrl(file);

    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', 0.82);
  } catch (_) {
    return readFileAsDataUrl(file);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

const ImageUploader = ({ images = [], onChange, maxImages = 5 }) => {
  const [inputUrl, setInputUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [isUploadingFiles, setIsUploadingFiles] = useState(false);
  const fileInputRef = useRef(null);

  const [uploadProductImage] = useUploadProductImageMutation();

  const handleAddUrl = (e) => {
    if (e) e.preventDefault();
    setUploadError('');

    const trimmed = inputUrl.trim();
    if (!trimmed) {
      setUploadError('Paste an image URL first, or use "Upload from Device" below.');
      return;
    }

    try {
      const parsed = new URL(trimmed);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        setUploadError('Image URL must start with http:// or https://');
        return;
      }
    } catch (_) {
      setUploadError('Please enter a valid image URL (e.g. https://.../mango.jpg)');
      return;
    }

    onChange([...images, { url: trimmed, publicId: `img_${Date.now()}` }]);
    setInputUrl('');
  };

  const handleFileSelect = async (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = '';
    if (selectedFiles.length === 0) return;

    setUploadError('');
    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      setUploadError(`You can upload up to ${maxImages} product images.`);
      return;
    }

    const filesToUpload = selectedFiles.slice(0, remainingSlots);
    setIsUploadingFiles(true);

    try {
      const uploaded = [];
      for (const file of filesToUpload) {
        if (!file.type.startsWith('image/')) {
          throw new Error(`"${file.name}" is not a valid image file.`);
        }
        if (file.size > MAX_FILE_SIZE_BYTES) {
          throw new Error(`"${file.name}" exceeds the 5MB size limit.`);
        }

        const base64DataUri = await compressImageToDataUrl(file);
        const response = await uploadProductImage({ image: base64DataUri }).unwrap();
        const result = response?.data || {};
        if (!result.url) {
          throw new Error(`Failed to upload "${file.name}".`);
        }
        uploaded.push({
          url: result.url,
          publicId: result.publicId || `cld_${Date.now()}`,
        });
      }

      if (uploaded.length > 0) {
        onChange([...images, ...uploaded]);
      }
      if (selectedFiles.length > remainingSlots) {
        setUploadError(`Added ${uploaded.length} image(s). Maximum limit of ${maxImages} reached.`);
      }
    } catch (err) {
      setUploadError(
        err?.data?.message || err?.message || 'Image upload failed. Please try again.'
      );
    } finally {
      setIsUploadingFiles(false);
    }
  };

  const handleRemoveImage = (index) => {
    setUploadError('');
    onChange(images.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-forest">
          Product Images ({images.length}/{maxImages}) *
        </label>
        <span className="text-[10px] text-ink-muted">
          Upload from device or paste URL
        </span>
      </div>

      {/* Existing Images Thumbnails */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {images.map((img, idx) => (
            <div
              key={`${img.url}-${idx}`}
              className="relative aspect-square rounded-md overflow-hidden border border-forest/20 group bg-oat shadow-2xs"
            >
              <img
                src={img.url}
                alt={`Preview ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemoveImage(idx)}
                className="absolute top-1.5 right-1.5 p-1 rounded-full bg-tomato text-white shadow-xs hover:bg-tomato-dark transition-colors cursor-pointer"
                aria-label="Remove Image"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              {idx === 0 && (
                <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-forest text-oat text-[10px] font-bold">
                  Cover
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {uploadError && (
        <div className="p-2.5 rounded-md bg-tomato/10 border border-tomato/20 text-xs text-tomato flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Upload / URL Controls */}
      {images.length < maxImages && (
        <div className="space-y-3">
          {/* Device File Upload Dropzone / Button */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />

          <button
            type="button"
            disabled={isUploadingFiles}
            onClick={() => fileInputRef.current?.click()}
            className="w-full rounded-lg border-2 border-dashed border-forest/25 hover:border-forest/50 bg-oat-light/60 hover:bg-oat-light p-4 transition-colors flex flex-col sm:flex-row items-center justify-center gap-2.5 text-center cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isUploadingFiles ? (
              <>
                <Loader2 className="w-5 h-5 text-forest animate-spin" />
                <span className="text-xs font-semibold text-forest">
                  Uploading image(s) to Cloudinary...
                </span>
              </>
            ) : (
              <>
                <div className="w-9 h-9 rounded-full bg-forest/10 text-forest flex items-center justify-center shrink-0">
                  <Upload className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-forest">
                    Click to Upload Image from Device
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    PNG, JPG, WEBP up to 5MB each (stored on Cloudinary)
                  </p>
                </div>
              </>
            )}
          </button>

          {/* OR Paste Image URL */}
          <div className="flex flex-col xs:flex-row gap-2">
            <div className="relative flex-1">
              <ImageIcon className="w-3.5 h-3.5 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="url"
                value={inputUrl}
                onChange={(e) => {
                  setInputUrl(e.target.value);
                  if (uploadError) setUploadError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddUrl(e);
                  }
                }}
                placeholder="Or paste image URL (e.g. https://.../mango.jpg)"
                className="w-full rounded-md border border-forest/20 bg-oat-light/60 pl-8 pr-3.5 py-2 text-xs text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-1 focus:ring-forest"
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleAddUrl}
              disabled={isUploadingFiles}
            >
              <Plus className="w-4 h-4 mr-1" /> Add Image URL
            </Button>
          </div>
        </div>
      )}

      <p className="text-[11px] text-ink-muted">
        First image will be used as the primary catalog thumbnail.
      </p>
    </div>
  );
};

export default ImageUploader;

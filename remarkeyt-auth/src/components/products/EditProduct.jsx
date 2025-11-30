import React, { useState, useRef, useEffect } from 'react';

const EditProduct = ({ isOpen, product, onClose, onProductUpdated }) => {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    condition: '',
    campus: '',
  });

  // Image states
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [imagesToRemove, setImagesToRemove] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // ✅ Initialize form data when product changes
  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title || '',
        description: product.description || '',
        price: product.price?.toString() || '',
        category: product.category || '',
        condition: product.condition || '',
        campus: product.campus || '',
      });
      setExistingImages(product.images || []);
      setNewImages([]);
      setImagesToRemove([]);
      setErrors({});
    }
  }, [product]);

  // ✅ Close on Escape key
  useEffect(() => {
    const handleEscape = e => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  // ✅ Early return after hooks
  if (!isOpen || !product) return null;

  const categories = [
    { id: 'books', name: 'Books & Study Material', icon: '📚' },
    { id: 'electronics', name: 'Electronics & Gadgets', icon: '📱' },
    { id: 'furniture', name: 'Furniture & Home', icon: '🪑' },
    { id: 'sports', name: 'Sports & Fitness', icon: '⚽' },
    { id: 'other', name: 'Other Items', icon: '🔧' },
  ];

  const conditions = [
    {
      id: 'new',
      name: 'Brand New',
      description: 'Never used, with original packaging',
      color: 'green',
    },
    {
      id: 'like-new',
      name: 'Like New',
      description: 'Barely used, excellent condition',
      color: 'blue',
    },
    {
      id: 'good',
      name: 'Good',
      description: 'Some signs of use, good condition',
      color: 'yellow',
    },
    {
      id: 'fair',
      name: 'Fair',
      description: 'Well used but functional',
      color: 'orange',
    },
  ];

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleImageSelect = e => {
    const files = Array.from(e.target.files);
    addImages(files);
  };

  const addImages = files => {
    const totalImages = existingImages.length + newImages.length;
    const availableSlots = 5 - totalImages;

    if (availableSlots <= 0) {
      alert('Maximum 5 images allowed per product.');
      return;
    }

    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        alert('Please select only image files.');
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} is too large. Maximum size is 5MB per image.`);
        return false;
      }
      return true;
    });

    const filesToAdd = validFiles.slice(0, availableSlots);

    if (filesToAdd.length < validFiles.length) {
      alert(
        `Only ${filesToAdd.length} images added. Maximum 5 images total allowed.`
      );
    }

    const imagePromises = filesToAdd.map(file => {
      return new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = e => {
          resolve({
            file,
            preview: e.target.result,
            id: Date.now() + Math.random(),
          });
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(imagePromises).then(images => {
      setNewImages(prev => [...prev, ...images]);
    });
  };

  const removeExistingImage = imageUrl => {
    setImagesToRemove(prev => [...prev, imageUrl]);
    setExistingImages(prev => prev.filter(img => img !== imageUrl));
  };

  const removeNewImage = id => {
    setNewImages(prev => prev.filter(img => img.id !== id));
  };

  const handleDrag = e => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = e => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      addImages(files);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Product title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    } else if (formData.title.trim().length > 100) {
      newErrors.title = 'Title must not exceed 100 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Product description is required';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    } else if (formData.description.trim().length > 1000) {
      newErrors.description = 'Description must not exceed 1000 characters';
    }

    if (!formData.price) {
      newErrors.price = 'Price is required';
    } else {
      const price = parseFloat(formData.price);
      if (isNaN(price) || price <= 0) {
        newErrors.price = 'Price must be a positive number';
      } else if (price > 1000000) {
        newErrors.price = 'Price must not exceed ₹10,00,000';
      }
    }

    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }

    if (!formData.condition) {
      newErrors.condition = 'Please select the item condition';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (!validateForm()) {
      const firstError = document.querySelector('.border-red-500');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setLoading(true);

    try {
      console.log('✏️ Updating product:', product._id || product.id);

      const token = localStorage.getItem('token');
      const productId = product._id || product.id;

      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title.trim());
      formDataToSend.append('description', formData.description.trim());
      formDataToSend.append('price', parseFloat(formData.price));
      formDataToSend.append('category', formData.category);
      formDataToSend.append('condition', formData.condition);
      formDataToSend.append('campus', formData.campus.trim());

      // Add images to remove
      imagesToRemove.forEach(imageUrl => {
        formDataToSend.append('removeImages', imageUrl);
      });

      // Add new images
      newImages.forEach(image => {
        formDataToSend.append('images', image.file);
      });

      console.log('📤 Updating product with:');
      for (let pair of formDataToSend.entries()) {
        console.log(
          pair[0] + ': ' + (pair[1] instanceof File ? pair[1].name : pair[1])
        );
      }

      const response = await fetch(
        `http://localhost:5000/api/products/${productId}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formDataToSend,
        }
      );

      const result = await response.json();
      console.log('✏️ Update response:', result);

      if (response.ok && result.success) {
        const imageInfo =
          newImages.length > 0
            ? `\n\n📸 ${newImages.length} new image(s) added${
                imagesToRemove.length > 0
                  ? `, ${imagesToRemove.length} removed`
                  : ''
              }`
            : imagesToRemove.length > 0
            ? `\n\n📸 ${imagesToRemove.length} image(s) removed`
            : '';

        alert(`✅ Success! "${formData.title}" has been updated!${imageInfo}`);

        if (onProductUpdated) {
          onProductUpdated(result.product);
        }

        onClose();
      } else {
        const errorMessage = result.message || 'Failed to update product';
        alert(
          `❌ Error: ${errorMessage}\n\nPlease check your information and try again.`
        );
      }
    } catch (error) {
      console.error('💥 Update product error:', error);
      alert(
        '❌ Network Error\n\nUnable to connect to server. Please check:\n• Backend is running on http://localhost:5000\n• Internet connection is active'
      );
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = value => {
    const cleaned = value.replace(/[^\d.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) {
      return parts[0] + '.' + parts.slice(1).join('');
    }
    return cleaned;
  };

  const handleBackgroundClick = e => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto'
      onClick={handleBackgroundClick}
    >
      <div className='bg-white rounded-lg max-w-4xl w-full my-8'>
        {/* Header */}
        <div className='sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between rounded-t-lg z-10'>
          <div>
            <h2 className='text-xl sm:text-2xl font-bold text-gray-900'>
              Edit Product
            </h2>
            <p className='text-sm text-gray-600 mt-1'>
              Update your product listing
            </p>
          </div>
          <button
            onClick={onClose}
            type='button'
            className='p-2 hover:bg-gray-100 rounded-full transition-colors'
            aria-label='Close'
          >
            <span className='text-2xl text-gray-500'>✕</span>
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className='p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto'
        >
          {/* Current Images */}
          {(existingImages.length > 0 || newImages.length > 0) && (
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-3'>
                Product Images ({existingImages.length + newImages.length}/5)
              </label>

              <div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-4'>
                {/* Existing Images */}
                {existingImages.map((imageUrl, index) => (
                  <div key={`existing-${index}`} className='relative group'>
                    <img
                      src={`http://localhost:5000${imageUrl}`}
                      alt={`Product ${index + 1}`}
                      className='w-full h-24 object-cover rounded-lg border'
                    />
                    <button
                      type='button'
                      onClick={() => removeExistingImage(imageUrl)}
                      className='absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 transition-colors flex items-center justify-center'
                      aria-label='Remove image'
                    >
                      ✕
                    </button>
                    <div className='absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b-lg text-center'>
                      Current
                    </div>
                  </div>
                ))}

                {/* New Images */}
                {newImages.map(image => (
                  <div key={`new-${image.id}`} className='relative group'>
                    <img
                      src={image.preview}
                      alt='New preview'
                      className='w-full h-24 object-cover rounded-lg border-2 border-green-400'
                    />
                    <button
                      type='button'
                      onClick={() => removeNewImage(image.id)}
                      className='absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 transition-colors flex items-center justify-center'
                      aria-label='Remove new image'
                    >
                      ✕
                    </button>
                    <div className='absolute bottom-0 left-0 right-0 bg-green-600 bg-opacity-80 text-white text-xs p-1 rounded-b-lg text-center font-medium'>
                      New ✨
                    </div>
                  </div>
                ))}
              </div>

              {imagesToRemove.length > 0 && (
                <p className='text-sm text-orange-600 bg-orange-50 p-2 rounded'>
                  ⚠️ {imagesToRemove.length} image(s) will be removed when you
                  save
                </p>
              )}
            </div>
          )}

          {/* Add More Images */}
          {existingImages.length + newImages.length < 5 && (
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-3'>
                Add More Images (Optional)
              </label>

              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  dragActive
                    ? 'border-teal-500 bg-teal-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <div className='text-3xl mb-2'>📸</div>
                <p className='text-sm text-gray-600 mb-2'>
                  Drag & drop or click to add more images
                </p>
                <p className='text-xs text-gray-500 mb-3'>
                  {5 - (existingImages.length + newImages.length)} slot(s)
                  available
                </p>
                <button
                  type='button'
                  onClick={() => fileInputRef.current?.click()}
                  className='bg-teal-500 text-white px-4 py-2 rounded-lg hover:bg-teal-600 transition-colors text-sm'
                >
                  Choose Images
                </button>
                <input
                  ref={fileInputRef}
                  type='file'
                  multiple
                  accept='image/*'
                  onChange={handleImageSelect}
                  className='hidden'
                />
              </div>
            </div>
          )}

          {/* Product Title */}
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              Product Title *
            </label>
            <input
              type='text'
              name='title'
              value={formData.title}
              onChange={handleInputChange}
              placeholder='e.g., iPhone 13 Pro Max 128GB'
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-colors ${
                errors.title ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
              maxLength='100'
            />
            <div className='flex justify-between mt-1'>
              {errors.title && (
                <p className='text-red-500 text-sm'>{errors.title}</p>
              )}
              <p className='text-gray-400 text-sm ml-auto'>
                {formData.title.length}/100
              </p>
            </div>
          </div>

          {/* Category Selection */}
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-3'>
              Category *
            </label>
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'>
              {categories.map(category => (
                <label
                  key={category.id}
                  className={`relative flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all hover:border-teal-300 ${
                    formData.category === category.id
                      ? 'border-teal-500 bg-teal-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type='radio'
                    name='category'
                    value={category.id}
                    checked={formData.category === category.id}
                    onChange={handleInputChange}
                    className='sr-only'
                  />
                  <div className='flex items-center flex-1'>
                    <span className='text-xl mr-3'>{category.icon}</span>
                    <span className='font-medium text-gray-900 text-sm'>
                      {category.name}
                    </span>
                  </div>
                  {formData.category === category.id && (
                    <span className='text-teal-500 text-lg'>✓</span>
                  )}
                </label>
              ))}
            </div>
            {errors.category && (
              <p className='text-red-500 text-sm mt-2'>{errors.category}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              Description *
            </label>
            <textarea
              name='description'
              value={formData.description}
              onChange={handleInputChange}
              rows='4'
              placeholder='Describe your product in detail...'
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none transition-colors ${
                errors.description
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300'
              }`}
              maxLength='1000'
            />
            <div className='flex justify-between mt-1'>
              {errors.description && (
                <p className='text-red-500 text-sm'>{errors.description}</p>
              )}
              <p className='text-gray-400 text-sm ml-auto'>
                {formData.description.length}/1000
              </p>
            </div>
          </div>

          {/* Price & Condition */}
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
            {/* Price */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Price (₹) *
              </label>
              <div className='relative'>
                <span className='absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500'>
                  ₹
                </span>
                <input
                  type='text'
                  name='price'
                  value={formData.price}
                  onChange={e =>
                    handleInputChange({
                      target: {
                        name: 'price',
                        value: formatPrice(e.target.value),
                      },
                    })
                  }
                  placeholder='500'
                  className={`w-full pl-8 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-colors ${
                    errors.price
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-300'
                  }`}
                />
              </div>
              {errors.price && (
                <p className='text-red-500 text-sm mt-1'>{errors.price}</p>
              )}
            </div>

            {/* Condition */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-3'>
                Condition *
              </label>
              <div className='space-y-2'>
                {conditions.map(condition => (
                  <label
                    key={condition.id}
                    className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all hover:border-gray-300 ${
                      formData.condition === condition.id
                        ? 'border-teal-500 bg-teal-50 border-2'
                        : 'border-gray-200'
                    }`}
                  >
                    <input
                      type='radio'
                      name='condition'
                      value={condition.id}
                      checked={formData.condition === condition.id}
                      onChange={handleInputChange}
                      className='sr-only'
                    />
                    <div className='flex-1'>
                      <div className='font-medium text-gray-900 text-sm'>
                        {condition.name}
                      </div>
                      <div className='text-xs text-gray-600'>
                        {condition.description}
                      </div>
                    </div>
                    {formData.condition === condition.id && (
                      <span className='text-teal-500 text-lg'>✓</span>
                    )}
                  </label>
                ))}
              </div>
              {errors.condition && (
                <p className='text-red-500 text-sm mt-2'>{errors.condition}</p>
              )}
            </div>
          </div>

          {/* Campus */}
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              Campus/Location
            </label>
            <input
              type='text'
              name='campus'
              value={formData.campus}
              onChange={handleInputChange}
              placeholder='Your College/University'
              className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent'
            />
          </div>

          {/* Action Buttons */}
          <div className='flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 pt-6 border-t sticky bottom-0 bg-white'>
            <button
              type='button'
              onClick={onClose}
              disabled={loading}
              className='flex-1 sm:flex-none px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50'
            >
              Cancel
            </button>
            <button
              type='submit'
              disabled={loading}
              className='flex-1 bg-teal-500 text-white px-8 py-3 rounded-lg hover:bg-teal-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {loading ? (
                <span className='flex items-center justify-center'>
                  <svg
                    className='animate-spin -ml-1 mr-3 h-5 w-5 text-white'
                    xmlns='http://www.w3.org/2000/svg'
                    fill='none'
                    viewBox='0 0 24 24'
                  >
                    <circle
                      className='opacity-25'
                      cx='12'
                      cy='12'
                      r='10'
                      stroke='currentColor'
                      strokeWidth='4'
                    ></circle>
                    <path
                      className='opacity-75'
                      fill='currentColor'
                      d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                    ></path>
                  </svg>
                  Updating Product...
                </span>
              ) : (
                '💾 Update Product'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProduct;

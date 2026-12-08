export function getDiscountInfo(product) {
  const pct = Number(product?.discountPercentage) || 0;
  const price = Number(product?.price) || 0;
  if (pct >= 1 && pct < 95 && price > 0) {
    const originalPrice = Math.round((price / (1 - pct / 100)) * 100) / 100;
    return {
      hasDiscount: true,
      discountPct: Math.round(pct),
      originalPrice
    };
  }
  return {
    hasDiscount: false,
    discountPct: 0,
    originalPrice: null
  };
}

export function getRatingInfo(product) {
  const rawRating = Number(product?.rating);
  const reviewCount =
    typeof product?.reviewCount === 'number'
      ? product.reviewCount
      : Array.isArray(product?.reviews)
        ? product.reviews.length
        : 0;

  if (!Number.isNaN(rawRating) && rawRating > 0) {
    return {
      hasRating: true,
      ratingValue: Math.min(5, Math.round(rawRating * 10) / 10),
      reviewCount
    };
  }
  return {
    hasRating: false,
    ratingValue: 0,
    reviewCount: 0
  };
}

export function getShippingHint(product) {
  const price = Number(product?.price) || 0;
  if (price >= 50) {
    return { isFreeShipping: true, label: 'Free Delivery' };
  }
  if (product?.shippingInformation) {
    return { isFreeShipping: false, label: product.shippingInformation };
  }
  return { isFreeShipping: false, label: 'Ships in 24h' };
}

export function getProductImages(product) {
  const list = [];
  if (Array.isArray(product?.images)) {
    for (const img of product.images) {
      if (typeof img === 'string' && img.trim() && !list.includes(img.trim())) {
        list.push(img.trim());
      }
    }
  }
  if (product?.image && !list.includes(product.image)) {
    list.unshift(product.image);
  }
  if (product?.thumbnail && !list.includes(product.thumbnail)) {
    list.push(product.thumbnail);
  }
  return list.length > 0 ? list : ['/images/coffee-mug.svg'];
}

export function formatCategoryLabel(category) {
  if (!category) return 'General';
  return category.charAt(0).toUpperCase() + category.slice(1);
}

// ImageWithFallback component
import React, { useState } from 'react'

const ImageWithFallback = ({ src, alt, fallbackSrc,height,width,className}) => {
    const [imgSrc, setImgSrc] = useState(src);
  
    const handleError = () => {
      setImgSrc(fallbackSrc);
    };
  
    return <img className={className}  src={imgSrc} alt={alt} onError={handleError} height={height ? height : null} 
    width={width ? width : null}  />;
  };
  export default ImageWithFallback;
import { useEffect, useState } from 'react';
import { Text } from 'react-native';

const AnimatedNumber = ({ value, style, prefix = '', duration = 800 }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const startValue = displayValue;
    const endValue = value;
    
    // Jika tidak ada perubahan, skip
    if (startValue === endValue) return;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Easing function (easeOutExpo) agar melambat di akhir
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      
      const current = startValue + (endValue - startValue) * easeProgress;
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  }, [value]);

  return (
    <Text style={style}>
      {prefix}{Math.floor(displayValue).toLocaleString()}
    </Text>
  );
};

export default AnimatedNumber;
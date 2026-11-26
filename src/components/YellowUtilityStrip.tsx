import React from 'react';

interface YellowUtilityStripProps {
  text?: string;
}

export const YellowUtilityStrip: React.FC<YellowUtilityStripProps> = ({
  text = 'ONMATCH / CONNECTING POSSIBILITIES / MATCHING THE FUTURE / DIGITAL INNOVATION',
}) => {
  return (
    <div className="brand-strip" role="marquee" aria-label="Brand utility strip">
      <div className="brand-strip__inner">
        <span className="brand-strip__item">{text}</span>
        <span className="brand-strip__item">•</span>
        <span className="brand-strip__item">{text}</span>
        <span className="brand-strip__item">•</span>
        <span className="brand-strip__item">{text}</span>
      </div>
    </div>
  );
};

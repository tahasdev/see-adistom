import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

/**
 * Üst Katman Layout Bileşeni (Modal/Drawer karması)
 * Mobilde tam ekran (y-full animasyonlu), masaüstünde ortalanmış kart.
 */
const UpLayerLayout = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  iconComponent,
  actions,
  children,
  maxWidth = 'max-w-6xl',
  hideHeader = false,
  containerClassName = '',
  bodyClassName = '',
  zIndex = 'z-[10020]'
}) => {
  const [shouldRender, setShouldRender] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const HeaderIcon = Icon || iconComponent;
  const numericZIndex = typeof zIndex === 'number'
    ? zIndex
    : (parseInt(String(zIndex).replace(/[^0-9]/g, ''), 10) || 10050);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      const timer = setTimeout(() => setIsAnimating(true), 10);
      return () => clearTimeout(timer);
    } else {
      setIsAnimating(false);
      const timer = setTimeout(() => setShouldRender(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!shouldRender) return null;

  return (
    <div
      style={{ zIndex: numericZIndex }}
      className={`fixed inset-0 ${zIndex} flex items-end sm:items-center justify-center p-0 sm:p-3 font-sans transition-opacity duration-300 ease-in-out ${isAnimating ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="hidden sm:block absolute inset-0 bg-slate-900/30 backdrop-blur-sm"
      />

      {/* Modal Container */}
      <div
        className={`bg-white w-full ${maxWidth} modal-height sm:rounded-[25px] shadow-2xl overflow-hidden relative z-10 flex flex-col transition-all duration-300 ease-out ${isAnimating ? 'translate-y-0 opacity-100' : 'translate-y-full sm:translate-y-8 opacity-0'} ${containerClassName}`}
      >
        {!hideHeader && (title || HeaderIcon || actions) && (
          <div className="paddinga shrink-0 bg-white">
            <div className="flex items-center space-x-3 sm:space-x-6">
              {/* {HeaderIcon && (
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-xl sm:rounded-2xl flex items-center justify-center text-primary">
                  <HeaderIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
              )} */}
              <div>
                <h3 className="texta">{title}</h3>
                {subtitle && (
                  <div className="flex items-center space-x-2 text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-400">
                    {subtitle}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {actions}
              <button
                onClick={onClose}
                className="p-2 sm:p-4 hover:bg-mid-tones rounded-2xl transition-all"
                aria-label="Kapat"
              >
                <X className="w-6 h-6 text-slate-300" />
              </button>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className={`flex-1 overflow-hidden flex flex-col relative ${bodyClassName}`}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default UpLayerLayout;

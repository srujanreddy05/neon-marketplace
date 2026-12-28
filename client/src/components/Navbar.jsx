import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Globe,
  Menu,
  ShoppingCart,
  User,
  LogOut,
  LayoutDashboard,
} from 'lucide-react';

const LANG_NAMES = { en: 'English', hi: 'हिन्दी', es: 'Español' };

const DESTINATIONS = [
  ['IN', 'India'],
  ['AE', 'UAE'],
  ['US', 'United States'],
  ['DE', 'Germany'],
  ['GB', 'United Kingdom'],
  ['AU', 'Australia'],
];

const CURRENCIES = ['USD', 'INR', 'EUR', 'GBP', 'AED'];

export default function Navbar({
  user,
  wishlistCount = 0,
  language = 'en',
  currency = 'USD',
  onLanguageChange,
  onCurrencyChange,
  onOpenAuth,
  onOpenDashboard,
  onLogout,
  onJump,
}) {
  const [openMenu, setOpenMenu] = useState(null); // 'deliver' | 'locale' | null
  const [deliverTo, setDeliverTo] = useState('IN');
  const menuRef = useRef(null);

  useEffect(() => {
    if (!openMenu) return;

    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  return (
    <header className="w-full">
      {/* Top orange bar */}
      <div className="bg-gradient-to-r from-[#ff9100] to-[#ff6a00] px-4 py-2.5 text-white md:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-end gap-4 text-xs font-medium md:gap-6">
          <div ref={menuRef} className="relative flex items-center gap-4 md:gap-6">
            {/* Deliver to dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={openMenu === 'deliver'}
                onClick={() => setOpenMenu(openMenu === 'deliver' ? null : 'deliver')}
                className="flex flex-col items-start leading-tight hover:opacity-90"
              >
                <span className="text-[10px] opacity-90">Deliver to:</span>
                <span className="flex items-center gap-1 font-bold">
                  {deliverTo === 'IN' && (
                    <span
                      aria-label="India"
                      className="flex h-3 w-4 shrink-0 overflow-hidden rounded-[1px] border border-white/40"
                    >
                      <span className="h-full w-full bg-[linear-gradient(to_bottom,#ff9933_0%,#ff9933_33.333%,#ffffff_33.333%,#ffffff_66.666%,#138808_66.666%,#138808_100%)]" />
                    </span>
                  )}
                  {deliverTo} <ChevronDown size={13} />
                </span>
              </button>

              {openMenu === 'deliver' && (
                <div
                  role="menu"
                  className="absolute right-0 z-50 mt-2 w-48 rounded-2xl border border-gray-200 bg-white p-2 text-left text-xs text-[#14143c] shadow-lg"
                >
                  <p className="px-2 py-1 text-[10px] font-bold uppercase text-gray-400">
                    Destination Country
                  </p>
                  {DESTINATIONS.map(([code, name]) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setDeliverTo(code);
                        setOpenMenu(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-orange-50 ${
                        deliverTo === code ? 'bg-orange-50 font-bold text-[#ff6a00]' : ''
                      }`}
                    >
                      <span>{name}</span>
                      <span className="font-mono text-[10px] text-gray-500">{code}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onJump?.('section-32');
                    }}
                    className="mt-1 w-full border-t border-gray-100 px-2.5 pt-2 pb-1 text-left text-[11px] font-semibold text-[#ff6a00] hover:underline"
                  >
                    View Trade Corridors (32) →
                  </button>
                </div>
              )}
            </div>

            {/* Language & Currency dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={openMenu === 'locale'}
                onClick={() => setOpenMenu(openMenu === 'locale' ? null : 'locale')}
                className="flex items-center gap-1.5 hover:opacity-90"
              >
                <Globe size={16} />
                <span>
                  {LANG_NAMES[language] || 'English'}-{currency}
                </span>
                <ChevronDown size={13} />
              </button>

              {openMenu === 'locale' && (
                <div
                  role="menu"
                  className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-gray-200 bg-white p-3 text-left text-xs text-[#14143c] shadow-lg"
                >
                  <p className="mb-1.5 text-[10px] font-bold uppercase text-gray-400">
                    Language
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(LANG_NAMES).map(([code, label]) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onLanguageChange?.(code)}
                        className={`rounded-full px-2.5 py-1 font-semibold ${
                          language === code
                            ? 'bg-[#ff6a00] text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-orange-50'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <p className="mt-3 mb-1.5 text-[10px] font-bold uppercase text-gray-400">
                    Currency (Approx. FX)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {CURRENCIES.map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onCurrencyChange?.(code)}
                        className={`rounded-full px-2.5 py-1 font-semibold ${
                          currency === code
                            ? 'bg-[#14143c] text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-orange-50'
                        }`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onJump?.('section-52');
                    }}
                    className="mt-3 w-full border-t border-gray-100 pt-2 text-left text-[11px] font-semibold text-[#ff6a00] hover:underline"
                  >
                    Open Full Converter (52) →
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onJump?.('section-27')}
            aria-label="Open saved wishlist"
            title="Saved products (Wishlist)"
            className="relative hover:opacity-90"
          >
            <ShoppingCart size={18} />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#14143c] px-1 text-[9px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </button>

          {user ? (
            <>
              <button
                type="button"
                onClick={() => onOpenDashboard?.()}
                className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 font-semibold hover:bg-white/25"
              >
                <LayoutDashboard size={15} />
                <span className="max-w-[120px] truncate">{user.name}</span>
                <span className="rounded bg-white/25 px-1.5 py-0.5 text-[9px] uppercase">
                  {user.role}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onLogout?.()}
                className="flex items-center gap-1 rounded-full bg-white px-4 py-1.5 font-bold text-[#ff6a00] hover:bg-orange-50"
              >
                <LogOut size={14} /> Sign out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth?.('login')}
                className="flex items-center gap-1.5 font-semibold hover:opacity-90"
              >
                <User size={16} /> Sign In
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth?.('buyer')}
                className="rounded-full bg-white px-5 py-1.5 font-bold text-[#ff6a00] shadow-sm transition hover:bg-orange-50"
              >
                Create account
              </button>
            </>
          )}
        </div>
      </div>

      {/* White sub-navigation bar */}
      <nav className="border-b border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#14143c] md:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5 md:gap-7">
            <button
              type="button"
              onClick={() => onJump?.('section-03')}
              className="flex items-center gap-1.5 hover:text-[#ff6a00]"
            >
              <Menu size={16} /> All categories
            </button>
            <button
              type="button"
              onClick={() => onJump?.('section-09')}
              className="hover:text-[#ff6a00]"
            >
              Verified manufacturers
            </button>
            <button
              type="button"
              onClick={() => onJump?.('section-19')}
              className="hover:text-[#ff6a00]"
            >
              Dropshipping
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-5 md:gap-7">
            <button
              type="button"
              onClick={() => onJump?.('section-39')}
              className="hover:text-[#ff6a00]"
            >
              About Neon
            </button>
            <button
              type="button"
              onClick={() => onJump?.('section-63')}
              className="hover:text-[#ff6a00]"
            >
              Help Center
            </button>
            <button
              type="button"
              onClick={() => onJump?.('section-29')}
              className="hover:text-[#ff6a00]"
            >
              Get Quote
            </button>
            <button
              type="button"
              onClick={() => onJump?.('section-59')}
              className="hover:text-[#ff6a00]"
            >
              Sell on Neon
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
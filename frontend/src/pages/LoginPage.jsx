import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Store,
  Eye,
  EyeOff,
  Package,
  ReceiptText,
  ChartNoAxesCombined,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../contexts/auth.js';
import { useTheme } from '../contexts/theme.js';
import { Field } from '../components/common/Field.jsx';
import { Button } from '../components/ui/button.jsx';

export function LoginPage() {
  const { user, login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (user) return <Navigate to="/" replace />;
  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login({ email: email.trim(), password });
      navigate('/', { replace: true });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-page">
      <div className="login-story">
        <div className="login-copy">
          <p className="login-title">Quản lý bán hàng tại quầy</p>
          <ul className="login-features" role="list">
            <li>
              <ReceiptText size={20} aria-hidden="true" />
              Lập và in hóa đơn
            </li>
            <li>
              <Package size={20} aria-hidden="true" />
              Theo dõi hàng hóa và tồn kho
            </li>
            <li>
              <ChartNoAxesCombined size={20} aria-hidden="true" />
              Xem báo cáo doanh thu
            </li>
          </ul>
        </div>
      </div>
      <div className="login-form-section">
        <div className="login-theme-toggle">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={isDark ? 'Giao diện sáng' : 'Giao diện tối'}
          >
            {isDark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
          </Button>
        </div>
        <form className="login-form" aria-labelledby="login-heading" onSubmit={handleSubmit}>
          <div className="brand">
            <span className="brand-icon">
              <Store size={23} aria-hidden="true" />
            </span>
            Sổ Bán Hàng
          </div>
          <h1 id="login-heading">Đăng nhập</h1>
          {error && (
            <div className="form-alert" role="alert">
              {error}
            </div>
          )}
          <Field
            label="Email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ten@cuahang.vn"
          />
          <div className="password-field">
            <Field
              label="Mật khẩu"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff size={18} aria-hidden="true" />
              ) : (
                <Eye size={18} aria-hidden="true" />
              )}
            </button>
          </div>
          <Button type="submit" disabled={busy} className="w-full min-h-12 mt-2">
            {busy ? 'Đang đăng nhập…' : 'Đăng nhập'}
            <ArrowRight size={18} aria-hidden="true" />
          </Button>
          <p className="login-help">Liên hệ quản lý cửa hàng nếu bạn cần hỗ trợ tài khoản.</p>
        </form>
      </div>
    </main>
  );
}

import React, { useState } from 'react';
import { useStore } from '../hooks/useStore';
import Footer from './Footer';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const { login, register } = useStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setShowConfirmation(false);

    if (!email || !password) {
      setError('メールアドレスとパスワードを入力してください。');
      setLoading(false);
      return;
    }

    if (isLogin) {
      const { error: authError } = await login(email, password);
      if (authError) {
        setError(authError.message === 'Invalid login credentials' ? 'メールアドレスまたはパスワードが違います。' : authError.message);
      }
    } else {
      const { error: authError } = await register(email, password);
      if (authError) {
        setError(authError.message === 'User already registered' ? 'このメールアドレスは既に使用されています。' : 'エラーが発生しました。パスワードは6文字以上である必要があります。');
      } else {
        // Registration was successful, show confirmation message
        setShowConfirmation(true);
      }
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 m-4 space-y-8 bg-white rounded-lg shadow-lg">
        <div>
           <div className="flex items-center justify-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
              <h1 className="text-3xl font-bold text-gray-800">Zeni Pilot</h1>
           </div>
          <h2 className="mt-6 text-2xl font-extrabold text-center text-gray-900">
            {isLogin ? 'ログイン' : '新規登録'}
          </h2>
        </div>
        
        {showConfirmation ? (
          <div className="p-4 text-center bg-green-100 border-l-4 border-green-500 rounded-r-lg">
            <p className="font-semibold text-green-800">確認メールを送信しました</p>
            <p className="mt-1 text-sm text-green-700">メールに記載されたリンクをクリックして、登録を完了してください。</p>
          </div>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            {error && <p className="text-sm text-center text-red-600">{error}</p>}
            <div className="-space-y-px rounded-md shadow-sm">
              <div>
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="relative block w-full px-3 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-none appearance-none rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="メールアドレス"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  className="relative block w-full px-3 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-none appearance-none rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="パスワード (6文字以上)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.27 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074L3.707 2.293zM10 12a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      <path d="M2 10s3.939 5 8 5 8-5 8-5-3.939-5-8-5-8 5-8 5zm8 2a2 2 0 100-4 2 2 0 000 4z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="relative flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md group hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed"
              >
                {loading ? (isLogin ? 'ログイン中...' : '登録中...') : (isLogin ? 'ログイン' : '登録')}
              </button>
            </div>
          </form>
        )}
        <div className="text-sm text-center">
          <button onClick={() => { setIsLogin(!isLogin); setError(''); setShowConfirmation(false); }} className="font-medium text-indigo-600 hover:text-indigo-500">
            {isLogin ? 'アカウントをお持ちでないですか？新規登録' : '既にアカウントをお持ちですか？ログイン'}
          </button>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Auth;
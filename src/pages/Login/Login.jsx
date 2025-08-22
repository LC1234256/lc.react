// src/pages/Login/Login.jsx
import { useState } from 'react';
import { loginUser, registerUser } from '../../services/api';
import './Login.css';

const Login = ({ onLogin, showLogin, toggleForm }) => {
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // 清除错误和成功信息
        if (error) setError('');
        if (success) setSuccess('');
    }

    const validateForm = () => {
        if (!formData.username.trim()) {
            setError('用户名不能为空');
            return false;
        }

        if (!formData.password) {
            setError('密码不能为空');
            return false;
        }

        if (formData.username.length < 2) {
            setError('用户名长度不能少于2个字符');
            return false;
        }

        if (formData.password.length < 6) {
            setError('密码长度不能少于6个字符');
            return false;
        }

        return true;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            let result;

            if (showLogin) {
                // 登录请求
                result = await loginUser(formData.username, formData.password);
            } else {
                // 注册请求
                result = await registerUser(formData.username, formData.password);
            }

            if (result.code === 1) {
                if (showLogin) {
                    // 登录成功
                    setSuccess('登录成功！');
                    // 调用父组件的登录处理函数
                    onLogin(result.data);
                } else {
                    // 注册成功
                    setSuccess('注册成功！请登录');
                    // 自动切换到登录表单
                    setTimeout(() => {
                        toggleForm();
                    }, 1500);
                }
            } else {
                // 显示后端返回的错误信息
                setError(result.msg || (showLogin ? '登录失败' : '注册失败'));
            }
        } catch (err) {
            console.error('API请求错误:', err);
            setError('网络错误，请稍后重试');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="login-container">
            <div className="login-form">
                <div className="login-header">
                    <h2>{showLogin ? '用户登录' : '用户注册'}</h2>
                    <p>{showLogin ? '欢迎回来，请登录您的账号' : '创建新账号，开启作品之旅'}</p>
                </div>

                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="username">用户名</label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="请输入用户名"
                            disabled={loading}
                            autoComplete="username"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">密码</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="请输入密码"
                            disabled={loading}
                            autoComplete="current-password"
                        />
                    </div>

                    <button
                        type="submit"
                        className="submit-btn"
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="loading-spinner"></span>
                        ) : (
                            showLogin ? '登录' : '注册'
                        )}
                        {loading && (showLogin ? '登录中...' : '注册中...')}
                    </button>
                </form>

                <div className="form-footer">
                    <span>
                        {showLogin ? '没有账号？' : '已有账号？'}
                    </span>
                    <button
                        type="button"
                        className="toggle-form-btn"
                        onClick={toggleForm}
                        disabled={loading}
                    >
                        {showLogin ? '立即注册' : '立即登录'}
                    </button>
                </div>


            </div>
        </div>
    )
}

export default Login;
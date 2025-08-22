// src/App.jsx
import { useState, useEffect } from 'react'
import Header from './components/Layout/Header'
import WorksMarket from './pages/WorksMarket/WorksMarket'
import Requirements from './pages/Requirements/Requirements'
import CreateRequirement from './pages/CreateRequirement/CreateRequirement'
import Login from './pages/Login/Login'
import './App.css'
import MyRequirements from './pages/MyRequirements/MyRequirements';


function App() {
    const [currentPage, setCurrentPage] = useState('works')
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [user, setUser] = useState('')
    const [showLogin, setShowLogin] = useState(true) // 控制显示登录还是注册

    // 检查本地存储中是否有登录信息
    useEffect(() => {
        const savedUser = localStorage.getItem('user')
        const savedLoginStatus = localStorage.getItem('isLoggedIn')

        if (savedUser && savedLoginStatus === 'true') {
            setUser(JSON.parse(savedUser))
            setIsLoggedIn(true)
        }
    }, [])

    const handleLogin = (loginData) => {
        console.log('登录成功，接收到的数据:', loginData);

        // 处理不同的响应格式
        let userData = null;

        // 情况1: 直接包含用户信息
        if (loginData.user) {
            userData = loginData.user;
        }
        // 情况2: 数据本身就是用户信息
        else if (loginData.id || loginData.username) {
            userData = loginData;
        }
        // 情况3: 其他格式
        else {
            console.warn('未知的登录数据格式:', loginData);
            // 尝试提取可能存在的用户信息
            userData = loginData;
        }

        if (!userData) {
            console.error('无法从登录响应中提取用户数据');
            return;
        }

        // 确保用户数据至少包含username字段
        if (!userData.username) {
            if (userData.name) {
                userData.username = userData.name;
            } else {
                // 如果既没有username也没有name，创建一个默认值
                userData.username = '用户' + (userData.id || Date.now());
            }
        }

        setIsLoggedIn(true);
        setUser(userData);

        // 保存到本地存储
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('isLoggedIn', 'true');

        // 如果有token，也保存起来
        if (loginData.token) {
            localStorage.setItem('authToken', loginData.token);
        }

        setCurrentPage('works');
        console.log('用户已登录:', userData);
    };

    const handleLogout = () => {
        setIsLoggedIn(false)
        setUser('')
        localStorage.removeItem('user')
        localStorage.removeItem('isLoggedIn')
        setCurrentPage('works')
    }

    const toggleForm = () => {
        setShowLogin(!showLogin)
    }

    const renderPage = () => {
        if (!isLoggedIn) {
            return <Login onLogin={handleLogin} showLogin={showLogin} toggleForm={toggleForm} />;
        }
        switch(currentPage) {
            case 'works':
                return <WorksMarket user={user} />;
            case 'requirements':
                return <Requirements user={user} />;
            case 'create':
                // 传递 onPageChange 回调，用于切换页面
                return <CreateRequirement user={user} onPageChange={setCurrentPage} />;
            case 'my-requirements':
                return <MyRequirements user={user} />;
            default:
                return <WorksMarket user={user} />;
        }
    };
    return (
        <div className="app">
            {isLoggedIn && (
                <Header
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    onLogout={handleLogout}
                    user={user}
                />
            )}
            <main className="app-main">
                {renderPage()}
            </main>
        </div>
    )
}

export default App
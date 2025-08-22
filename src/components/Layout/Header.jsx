// src/components/Layout/Header.jsx
import './Header.css'

const Header = ({ currentPage, setCurrentPage, onLogout, user }) => {
    return (
        <header className="header">
            <div className="header-content">
                <h1 className="logo">作品交易平台</h1>

                <nav className="nav">
                    <button
                        className={currentPage === 'works' ? 'nav-btn active' : 'nav-btn'}
                        onClick={() => setCurrentPage('works')}
                    >
                        作品市场
                    </button>
                    <button
                        className={currentPage === 'requirements' ? 'nav-btn active' : 'nav-btn'}
                        onClick={() => setCurrentPage('requirements')}
                    >
                        需求列表
                    </button>
                    <button
                        className={currentPage === 'create' ? 'nav-btn active' : 'nav-btn'}
                        onClick={() => setCurrentPage('create')}
                    >
                        发布需求
                    </button>
                    <button
                        className={currentPage === 'my-requirements' ? 'nav-btn active' : 'nav-btn'}
                        onClick={() => setCurrentPage('my-requirements')}
                    >
                        我的接单
                    </button>
                </nav>

                <div className="user-info">
                    <span>欢迎，{user?.username}</span>
                    <button className="logout-btn" onClick={onLogout}>
                        退出登录
                    </button>
                </div>
            </div>
        </header>
    )
}

export default Header
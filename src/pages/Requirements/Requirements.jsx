// src/pages/Requirements/Requirements.jsx
import { useState, useEffect } from 'react';
import { getAllRequirements, acceptRequirement } from '../../services/api';
import './Requirements.css';

const Requirements = ({ user }) => {
    const [requirements, setRequirements] = useState([]);
    const [filteredRequirements, setFilteredRequirements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // 筛选和排序状态
    const [filters, setFilters] = useState({
        budgetMin: '',
        budgetMax: '',
        status: '', // 默认显示全部状态
        sortBy: 'createTime',
        sortOrder: 'desc'
    });

    // 获取需求数据
    const fetchRequirements = async () => {
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const result = await getAllRequirements();

            if (result.code === 1) {
                const requirementsData = result.data || [];
                setRequirements(requirementsData);
                applyFiltersAndSort(requirementsData, filters);

                // 如果没有需求，显示友好提示
                if (requirementsData.length === 0) {
                    setError('暂无需求');
                }
            } else {
                setError(result.msg || '获取需求失败');
            }
        } catch (err) {
            if (err.message.includes('CORS') || err.message.includes('Network')) {
                setError('网络连接错误，请检查后端服务');
            } else {
                setError('获取数据失败，请稍后重试');
            }
            console.error('获取需求错误:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequirements();
    }, []);

    // 应用筛选和排序
    const applyFiltersAndSort = (data, filterSettings) => {
        let filtered = data;

        // 状态筛选
        if (filterSettings.status) {
            filtered = filtered.filter(req => req.status === filterSettings.status);
        }

        // 预算筛选
        if (filterSettings.budgetMin) {
            filtered = filtered.filter(req => req.budget >= parseFloat(filterSettings.budgetMin));
        }

        if (filterSettings.budgetMax) {
            filtered = filtered.filter(req => req.budget <= parseFloat(filterSettings.budgetMax));
        }

        // 排序
        filtered.sort((a, b) => {
            let valueA = a[filterSettings.sortBy];
            let valueB = b[filterSettings.sortBy];

            if (filterSettings.sortBy.includes('Time')) {
                valueA = new Date(valueA || 0);
                valueB = new Date(valueB || 0);
            }

            if (filterSettings.sortOrder === 'asc') {
                return valueA > valueB ? 1 : -1;
            } else {
                return valueA < valueB ? 1 : -1;
            }
        });

        setFilteredRequirements(filtered);
    };

    // 处理筛选条件变化
    const handleFilterChange = (key, value) => {
        const newFilters = {
            ...filters,
            [key]: value
        };
        setFilters(newFilters);
        applyFiltersAndSort(requirements, newFilters);
    };

    // 重置筛选条件
    const handleResetFilters = () => {
        const resetFilters = {
            budgetMin: '',
            budgetMax: '',
            status: '',
            sortBy: 'createTime',
            sortOrder: 'desc'
        };
        setFilters(resetFilters);
        applyFiltersAndSort(requirements, resetFilters);
    };

    // 接单操作
    const handleAcceptRequirement = async (requirementId) => {
        if (!user || !user.id) {
            setError('请先登录');
            return;
        }

        try {
            const result = await acceptRequirement(requirementId, user.id);

            if (result.code === 1) {
                setSuccess('接单成功！');
                setError('');
                fetchRequirements(); // 刷新列表

                // 3秒后清除成功消息
                setTimeout(() => {
                    setSuccess('');
                }, 3000);
            } else {
                setError(result.msg || '接单失败');
            }
        } catch (err) {
            setError('接单失败，请稍后重试');
        }
    };

    // 格式化函数
    const formatDate = (dateString) => {
        if (!dateString) return '未设置';
        try {
            const date = new Date(dateString);
            return date.toLocaleString('zh-CN');
        } catch (error) {
            return '日期格式错误';
        }
    };

    const formatBudget = (budget) => {
        if (!budget) return '面议';
        return `¥${budget.toFixed(2)}`;
    };

    const getStatusText = (status) => {
        const statusMap = {
            'PUBLISHED': '待接单',
            'IN_PROGRESS': '进行中',
            'COMPLETED': '已完成',
            'CANCELLED': '已取消'
        };
        return statusMap[status] || status;
    };

    const getStatusClass = (status) => {
        return `status status-${status ? status.toLowerCase() : 'unknown'}`;
    };

    const getCategoryText = (category) => {
        const categoryMap = {
            'DESIGN': '设计',
            'DEVELOPMENT': '开发',
            'WRITING': '文案',
            'TRANSLATION': '翻译',
            'OTHER': '其他'
        };
        return categoryMap[category] || category;
    };

    if (loading) {
        return (
            <div className="requirements-container">

            </div>
        );
    }

    return (
        <div className="requirements-container">
            {/* 顶部页面标题 - 保持与作品市场一致 */}
            <div className="page-header">
                <h2>需求列表</h2>
                <p>发现适合您的项目机会，开始接单赚钱</p>
            </div>

            {success && (
                <div className="success-message">
                    <span className="icon">✓</span> {success}
                </div>
            )}

            {error && (
                <div className={`info-message ${error === '暂无需求' ? 'info' : 'error'}`}>
                    <span className="icon">{error === '暂无需求' ? 'ℹ' : '⚠'}</span>
                    {error}
                </div>
            )}

            {/* 筛选面板 - 修复了结构 */}
            <div className="filters-panel">
                <div className="filters-header">
                    <h3>筛选需求</h3>
                    <div className="filter-actions">
                        <button onClick={fetchRequirements} className="refresh-btn">
                            <span className="refresh-icon">↻</span> 刷新
                        </button>
                        <button onClick={handleResetFilters} className="reset-btn">
                            重置筛选
                        </button>
                    </div>
                </div>

                <div className="filter-grid">
                    <div className="filter-group">
                        <label>需求状态</label>
                        <select
                            value={filters.status}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                        >
                            <option value="">全部状态</option>
                            <option value="PUBLISHED">待接单</option>
                            <option value="IN_PROGRESS">进行中</option>
                            <option value="COMPLETED">已完成</option>
                        </select>
                    </div>

                    <div className="filter-group budget-filter">
                        <label>预算范围 (元)</label>
                        <div className="budget-range">
                            <input
                                type="number"
                                placeholder="最低"
                                value={filters.budgetMin}
                                onChange={(e) => handleFilterChange('budgetMin', e.target.value)}
                                min="0"
                            />
                            <span className="range-separator">-</span>
                            <input
                                type="number"
                                placeholder="最高"
                                value={filters.budgetMax}
                                onChange={(e) => handleFilterChange('budgetMax', e.target.value)}
                                min="0"
                            />
                        </div>
                    </div>

                    <div className="filter-group">
                        <label>排序方式</label>
                        <div className="sort-options">
                            <select
                                value={filters.sortBy}
                                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                            >
                                <option value="createTime">创建时间</option>
                                <option value="deliveryTime">交付时间</option>
                                <option value="budget">预算金额</option>
                            </select>
                            <select
                                value={filters.sortOrder}
                                onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                            >
                                <option value="desc">降序</option>
                                <option value="asc">升序</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* 需求列表 */}
            <div className="requirements-grid">
                <div className="list-header">
                    <span>共找到 {filteredRequirements.length} 个需求</span>
                    <div className="view-options">
                        <span className="view-option active">卡片视图</span>
                        <span className="view-option">列表视图</span>
                    </div>
                </div>

                {filteredRequirements.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">🔍</div>
                        <h3>没有找到匹配的需求</h3>
                        <p>尝试调整筛选条件或重置筛选</p>
                    </div>
                ) : (
                    <div className="cards-container">
                        {filteredRequirements.map(requirement => (
                            <div key={requirement.id} className="requirement-card">
                                <div className="card-badge">
                                    <span className="category-badge">
                                        {getCategoryText(requirement.category)}
                                    </span>
                                    <span className={getStatusClass(requirement.status)}>
                                        {getStatusText(requirement.status)}
                                    </span>
                                </div>

                                <div className="card-header">
                                    <h3 className="requirement-title">{requirement.title}</h3>
                                    <span className="budget">{formatBudget(requirement.budget)}</span>
                                </div>

                                <div className="card-content">
                                    <p className="requirement-content">{requirement.content}</p>
                                </div>

                                <div className="card-meta">
                                    <div className="meta-item">
                                        <span className="label">发布时间：</span>
                                        <span className="time">{formatDate(requirement.createTime)}</span>
                                    </div>

                                    {requirement.deliveryTime && (
                                        <div className="meta-item">
                                            <span className="label">期望交付：</span>
                                            <span className="time">{formatDate(requirement.deliveryTime)}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="card-actions">
                                    <button className="action-btn view-btn">查看详情</button>
                                    {requirement.status === 'PUBLISHED' && user && (
                                        <button
                                            className="action-btn accept-btn"
                                            onClick={() => handleAcceptRequirement(requirement.id)}
                                        >
                                            立即接单
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Requirements;
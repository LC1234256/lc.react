// src/pages/MyRequirements/MyRequirements.jsx
import { useState, useEffect } from 'react';
import {
    getMyAcceptedRequirements,
    completeRequirement,
    updatePhase
} from '../../services/api';
import './MyRequirements.css';

const MyRequirements = ({ user }) => {
    const [requirements, setRequirements] = useState([]);
    const [filteredRequirements, setFilteredRequirements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // 筛选和排序状态
    const [filters, setFilters] = useState({
        status: '',
        phase: '',
        sortBy: 'createTime',
        sortOrder: 'desc'
    });

    // 获取我的接单数据
    const fetchMyRequirements = async () => {
        if (!user || !user.id) {
            setError('请先登录');
            setLoading(false);
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const result = await getMyAcceptedRequirements(user.id);

            if (result.code === 1) {
                const requirementsData = result.data || [];
                setRequirements(requirementsData);
                applyFiltersAndSort(requirementsData, filters);

                // 如果没有接单，显示友好提示
                if (requirementsData.length === 0) {
                    setError('您暂未接单');
                }
            } else {
                // 如果后端返回空数据或错误，显示友好提示
                if (result.msg?.includes('找不到') || result.msg?.includes('不存在')) {
                    setError('您暂未接单');
                } else {
                    setError(result.msg || '获取我的接单失败');
                }
            }
        } catch (err) {
            // 处理网络错误或API错误
            if (err.message.includes('CORS') || err.message.includes('Network')) {
                setError('网络连接错误，请检查后端服务');
            } else if (err.message.includes('404') || err.message.includes('找不到')) {
                setError('您暂未接单');
            } else {
                setError('获取数据失败，请稍后重试');
            }
            console.error('获取我的接单错误:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyRequirements();
    }, [user]);

    // 应用筛选和排序
    const applyFiltersAndSort = (data, filterSettings) => {
        let filtered = data;

        // 状态筛选
        if (filterSettings.status) {
            filtered = filtered.filter(req => req.status === filterSettings.status);
        }

        // 阶段筛选
        if (filterSettings.phase) {
            filtered = filtered.filter(req => req.phase === filterSettings.phase);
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

    // 完成需求
    const handleCompleteRequirement = async (requirementId) => {
        try {
            const result = await completeRequirement(requirementId, user.id);

            if (result.code === 1) {
                setSuccess('需求已完成！');
                setError(''); // 清除错误信息
                fetchMyRequirements(); // 刷新列表

                // 3秒后清除成功消息
                setTimeout(() => {
                    setSuccess('');
                }, 3000);
            } else {
                setError(result.msg || '完成需求失败');
            }
        } catch (err) {
            setError('完成需求失败，请稍后重试');
        }
    };

    // 更新阶段
    const handleUpdatePhase = async (requirementId, newPhase) => {
        try {
            const result = await updatePhase(requirementId, user.id, newPhase);

            if (result.code === 1) {
                setSuccess('阶段更新成功！');
                setError(''); // 清除错误信息
                fetchMyRequirements(); // 刷新列表

                // 3秒后清除成功消息
                setTimeout(() => {
                    setSuccess('');
                }, 3000);
            } else {
                setError(result.msg || '更新阶段失败');
            }
        } catch (err) {
            setError('更新阶段失败，请稍后重试');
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
            'PUBLISHED': '已发布',
            'IN_PROGRESS': '已接受',
            'COMPLETED': '已完成'
        };
        return statusMap[status] || status;
    };

    const getStatusClass = (status) => {
        return `status status-${status ? status.toLowerCase() : 'unknown'}`;
    };

    const getPhaseText = (phase) => {
        const phaseMap = {
            'PHASE_1': '第一阶段',
            'PHASE_2': '第二阶段'
        };
        return phaseMap[phase] || phase;
    };

    if (loading) {
        return (
            <div className="my-requirements-container">

            </div>
        );
    }

    return (
        <div className="my-requirements-container">
            <div className="my-requirements-header">
                <h1>我的接单</h1>
                <button onClick={fetchMyRequirements} className="refresh-btn">
                    <span className="refresh-icon">↻</span> 刷新
                </button>
            </div>

            {success && (
                <div className="success-message">
                    <span className="icon">✓</span> {success}
                </div>
            )}

            {error && (
                <div className={`info-message ${error === '您暂未接单' ? 'info' : 'error'}`}>
                    <span className="icon">{error === '您暂未接单' ? 'ℹ' : '⚠'}</span>
                    {error}
                    {error === '您暂未接单' && (
                        <div className="suggestion">
                            <p>去 <a href="/requirements" className="link">需求列表</a> 寻找可接单的需求</p>
                        </div>
                    )}
                </div>
            )}

            {/* 只在有接单时显示筛选面板 */}
            {requirements.length > 0 && (
                <div className="filters-panel">
                    <h3>筛选与排序</h3>

                    <div className="filter-row">
                        <div className="filter-group">
                            <label>状态：</label>
                            <select
                                value={filters.status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                            >
                                <option value="">全部状态</option>
                                <option value="IN_PROGRESS">已接受</option>
                                <option value="COMPLETED">已完成</option>
                            </select>
                        </div>

                        <div className="filter-group">
                            <label>阶段：</label>
                            <select
                                value={filters.phase}
                                onChange={(e) => handleFilterChange('phase', e.target.value)}
                            >
                                <option value="">全部阶段</option>
                                <option value="PHASE_1">第一阶段</option>
                                <option value="PHASE_2">第二阶段</option>
                            </select>
                        </div>

                        <div className="filter-group">
                            <label>排序：</label>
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
            )}

            {/* 需求列表 */}
            <div className="requirements-grid">
                {requirements.length > 0 && (
                    <div className="list-header">
                        <span>共 {filteredRequirements.length} 个接单</span>
                    </div>
                )}

                {filteredRequirements.length === 0 && requirements.length > 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📭</div>
                        <h3>没有匹配的接单</h3>
                        <p>尝试调整筛选条件</p>
                    </div>
                ) : (
                    <div className="cards-container">
                        {filteredRequirements.map(requirement => (
                            <div key={requirement.id} className="requirement-card">
                                <div className="card-header">
                                    <h3 className="requirement-title">{requirement.title}</h3>
                                    <span className="budget">{formatBudget(requirement.budget)}</span>
                                </div>

                                <div className="card-content">
                                    <p className="requirement-content">{requirement.content}</p>
                                </div>

                                <div className="card-meta">
                                    <div className="meta-item">
                                        <span className="label">状态：</span>
                                        <span className={getStatusClass(requirement.status)}>
                                            {getStatusText(requirement.status)}
                                        </span>
                                    </div>

                                    <div className="meta-item">
                                        <span className="label">当前阶段：</span>
                                        <span className="phase-text">
                                            {getPhaseText(requirement.phase)}
                                        </span>
                                    </div>

                                    <div className="meta-item">
                                        <span className="label">发布时间：</span>
                                        <span className="time">{formatDate(requirement.createTime)}</span>
                                    </div>

                                    {requirement.deliveryTime && (
                                        <div className="meta-item">
                                            <span className="label">交付时间：</span>
                                            <span className="time">{formatDate(requirement.deliveryTime)}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="card-actions">
                                    {requirement.status === 'IN_PROGRESS' && requirement.phase === 'PHASE_1' && (
                                        <button
                                            className="action-btn phase-btn"
                                            onClick={() => handleUpdatePhase(requirement.id, 'PHASE_2')}
                                        >
                                            进入第二阶段
                                        </button>
                                    )}

                                    {requirement.status === 'IN_PROGRESS' && requirement.phase === 'PHASE_2' && (
                                        <button
                                            className="action-btn complete-btn"
                                            onClick={() => handleCompleteRequirement(requirement.id)}
                                        >
                                            完成需求
                                        </button>
                                    )}

                                    <button className="action-btn view-btn">查看详情</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyRequirements;
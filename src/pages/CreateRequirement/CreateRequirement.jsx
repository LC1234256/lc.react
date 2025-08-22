import { useState } from 'react';
import { createRequirement } from '../../services/api';
import './CreateRequirement.css';

// 接收一个用于切换页面的回调函数（替代 useNavigate）
const CreateRequirement = ({ user, onPageChange }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // 表单状态（保持不变）
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        deliveryTime: '',
        budget: '',
        category: 'OTHER'
    });

    // 处理表单输入变化（保持不变）
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // 处理表单提交（修改跳转逻辑）
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!user || !user.id) {
            setError('请先登录');
            return;
        }

        // 表单验证（保持不变）
        if (!formData.title.trim()) {
            setError('需求标题不能为空');
            return;
        }
        if (!formData.content.trim()) {
            setError('需求描述不能为空');
            return;
        }
        if (formData.content.length > 500) {
            setError('需求描述不能超过500字');
            return;
        }
        if (!formData.deliveryTime) {
            setError('请选择截止时间');
            return;
        }
        if (!formData.budget || parseFloat(formData.budget) <= 0) {
            setError('请输入有效的预算金额');
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const requirementData = {
                title: formData.title.trim(),
                content: formData.content.trim(),
                deliveryTime: new Date(formData.deliveryTime).toISOString(),
                budget: parseFloat(formData.budget),
                publisherId: user.id
            };

            const result = await createRequirement(requirementData);

            if (result.code === 1) {
                setSuccess('需求创建成功！');
                // 3秒后跳转到需求列表（通过回调修改 currentPage）
                setTimeout(() => {
                    onPageChange('requirements'); // 切换到需求列表页
                }, 3000);
            } else {
                setError(result.msg || '创建需求失败');
            }
        } catch (err) {
            console.error('创建需求错误:', err);
            setError(err.message || '创建需求失败，请稍后重试');
        } finally {
            setLoading(false);
        }
    };

    // 计算剩余字数（保持不变）
    const remainingChars = 500 - formData.content.length;

    return (
        <div className="create-requirement-container">
            <div className="page-header">
                <h2>创建新需求</h2>
                <p>发布您的项目需求，寻找合适的接单人</p>
            </div>

            <div className="create-form-container">
                {success && (
                    <div className="success-message">
                        <span className="icon">✓</span> {success}
                        <p>3秒后自动跳转到需求列表...</p>
                    </div>
                )}

                {error && (
                    <div className="error-message">
                        <span className="icon">⚠</span> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="requirement-form">
                    {/* 表单字段保持不变 */}
                    <div className="form-group">
                        <label htmlFor="title">需求标题 *</label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            placeholder="请输入需求标题"
                            maxLength={100}
                            disabled={loading}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="content">
                            需求描述 *
                            <span className="char-count">({remainingChars} 字剩余)</span>
                        </label>
                        <textarea
                            id="content"
                            name="content"
                            value={formData.content}
                            onChange={handleInputChange}
                            placeholder="请详细描述您的需求（500字以内）"
                            rows={6}
                            maxLength={500}
                            disabled={loading}
                            required
                        />
                        <div className="char-counter">
                            已输入 {formData.content.length} / 500 字
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="deliveryTime">期望交付时间 *</label>
                            <input
                                type="datetime-local"
                                id="deliveryTime"
                                name="deliveryTime"
                                value={formData.deliveryTime}
                                onChange={handleInputChange}
                                min={new Date().toISOString().slice(0, 16)}
                                disabled={loading}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="budget">预算金额 (元) *</label>
                            <input
                                type="number"
                                id="budget"
                                name="budget"
                                value={formData.budget}
                                onChange={handleInputChange}
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                                disabled={loading}
                                required
                            />
                        </div>
                    </div>



                    <div className="form-actions">
                        {/* 取消按钮：跳转到需求列表 */}
                        <button
                            type="button"
                            onClick={() => onPageChange('requirements')} // 调用回调切换页面
                            className="cancel-btn"
                            disabled={loading}
                        >
                            取消
                        </button>
                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={loading}
                        >
                            {loading ? '创建中...' : '发布需求'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateRequirement;
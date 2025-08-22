import { useState, useRef, useEffect } from 'react';
import './WorkCard.css';

const WorkCard = ({ work }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [previewPosition, setPreviewPosition] = useState('right');
    const cardRef = useRef(null);

    useEffect(() => {
        // 检测卡片在视口中的位置
        const checkCardPosition = () => {
            if (cardRef.current) {
                const rect = cardRef.current.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const viewportCenter = window.innerWidth / 2;

                // 如果卡片中心在视口中心右侧，预览图显示在左侧，反之亦然
                setPreviewPosition(centerX > viewportCenter ? 'left' : 'right');
            }
        };

        checkCardPosition();

        // 添加窗口大小变化监听
        window.addEventListener('resize', checkCardPosition);

        return () => {
            window.removeEventListener('resize', checkCardPosition);
        };
    }, []);

    return (
        <div className="work-card-container" ref={cardRef}>
            {/* 原有卡片组件 */}
            <div
                className="work-card"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <div className="work-image-container">
                    <img
                        src={work.imageUrl}

                        alt={work.title}
                        className="work-image"
                    />
                </div>

                <div className="work-info">
                    <h3>{work.title}</h3>
                    <p className="work-description">{work.description}</p>
                    <div className="work-meta">
                        <span>作者:{work.username}</span>
                        <span>发布时间: {work.createTime.toLocaleDateString()}</span>
                    </div>
                </div>
            </div>

            {/* 大图预览 - 根据卡片位置智能显示在左侧或右侧 */}
            {isHovered && (
                <div className={`large-preview ${previewPosition}-preview`}>
                    <img
                        src={work.largeImageUrl}
                        alt={`${work.title}的大图预览`}

                        className="large-preview-image"
                    />
                </div>
            )}
        </div>
    );
};

export default WorkCard;
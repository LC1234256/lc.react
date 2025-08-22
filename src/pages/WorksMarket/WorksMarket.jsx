// src/pages/WorksMarket/WorksMarket.jsx
import { useState, useEffect } from 'react'
import WorkCard from '../../components/WorkCard/WorkCard'
import Pagination from '../../components/Pagination/Pagination'
import { fetchWorks } from '../../services/api'
import './WorksMarket.css'

const WorksMarket = () => {
    const [works, setWorks] = useState([])
    const [loading, setLoading] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(12)
    const [totalPages, setTotalPages] = useState(1)
    const [totalWorks, setTotalWorks] = useState(0)
    const [error, setError] = useState(null)
    const [inputPageSize, setInputPageSize] = useState('12')

    useEffect(() => {
        loadWorks(currentPage, pageSize)
    }, [currentPage, pageSize])

    const loadWorks = async (page, size) => {
        setLoading(true)
        setError(null)
        try {
            const response = await fetchWorks(page, size)
            setWorks(response.data)
            setTotalWorks(response.total)
            setTotalPages(response.totalPages)
        } catch (err) {
            console.error('获取作品数据失败:', err)
            setError(err.message || '获取数据失败，请稍后重试')
        } finally {
            setLoading(false)
        }
    }

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage)
            window.scrollTo(0, 0)
        }
    }

    const handlePageSizeInputChange = (e) => {
        setInputPageSize(e.target.value)
    }

    const applyPageSize = () => {
        const newSize = parseInt(inputPageSize)
        if (newSize > 0 && newSize <= 50) {
            setPageSize(newSize)
            setCurrentPage(1) // 重置到第一页
        } else {
            setError('每页显示数量必须在1-50之间')
            setInputPageSize(pageSize.toString())
        }
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            applyPageSize()
        }
    }

    return (
        <div className="works-market">
            <div className="page-header">
                <h2>作品市场</h2>
                <p>探索创意灵感，发现精彩作品</p>
            </div>

            {/* 分页控制 */}
            <div className="page-controls">
                <div className="page-size-control">
                    <label htmlFor="pageSizeInput">每页显示: </label>
                    <input
                        id="pageSizeInput"
                        type="number"
                        min="1"
                        max="50"
                        value={inputPageSize}
                        onChange={handlePageSizeInputChange}
                        onKeyPress={handleKeyPress}
                        className="page-size-input"
                        placeholder="输入数量"
                    />
                    <button
                        onClick={applyPageSize}
                        className="apply-btn"
                    >
                        应用
                    </button>
                </div>
                <div className="total-info">
                    共 {totalWorks} 个作品
                </div>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="loading"></div>
            ) : (
                <>
                    <div className="works-grid">
                        {works.map(work => (
                            <WorkCard key={work.id} work={work} />
                        ))}
                    </div>

                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                    />
                </>
            )}
        </div>
    )
}

export default WorksMarket
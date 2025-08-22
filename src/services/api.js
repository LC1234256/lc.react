// src/services/api.js

// 用户认证API
export const loginUser = async (username, password) => {
    // 默认响应结构
    const defaultResponse = {
        code: 0,
        msg: "请求失败",
        data: null
    };

    try {
        // 1. 验证参数有效性
        if (!username || !password) {
            throw new Error("用户名和密码不能为空");
        }

        if (typeof username !== 'string' || typeof password !== 'string') {
            throw new Error("用户名和密码必须是字符串");
        }

        // 2. 准备请求配置
        const API_BASE_URL = 'http://localhost:8080';
        const loginUrl = `${API_BASE_URL}/login`;

        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username.trim(),
                password: password
            }),
            mode: 'cors'
        };

        console.log('正在请求登录接口:', loginUrl);
        const response = await fetch(loginUrl, requestOptions);

        if (!response.ok) {
            throw new Error(`登录请求失败 (HTTP状态: ${response.status})`);
        }

        const result = await response.json();
        console.log('登录接口返回:', result);

        // 3. 验证响应格式
        if (typeof result.code === 'undefined' || typeof result.msg === 'undefined') {
            throw new Error("无效的响应格式");
        }

        // 4. 登录成功处理
        if (result.code === 1) {
            // 保存token和用户信息到localStorage
            if (result.data && result.data.token) {
                localStorage.setItem('authToken', result.data.token);
                localStorage.setItem('userInfo', JSON.stringify(result.data.user || {}));
            }

            return {
                code: result.code,
                msg: result.msg || "登录成功",
                data: result.data
            };
        } else {
            // 登录失败
            return {
                code: result.code,
                msg: result.msg || "登录失败",
                data: null
            };
        }

    } catch (error) {
        console.error('登录请求失败:', error.message);
        return {
            ...defaultResponse,
            msg: error.message || "登录请求失败"
        };
    }
};

export const registerUser = async (username, password) => {
    // 默认响应结构
    const defaultResponse = {
        code: 0,
        msg: "请求失败",
        data: null
    };

    try {
        // 1. 验证参数有效性
        if (!username || !password) {
            throw new Error("用户名和密码不能为空");
        }

        if (username.length < 3 || username.length > 20) {
            throw new Error("用户名长度必须在3-20个字符之间");
        }

        if (password.length < 6) {
            throw new Error("密码长度不能少于6个字符");
        }

        // 2. 准备请求配置
        const API_BASE_URL = 'http://localhost:8080';
        const registerUrl = `${API_BASE_URL}/register`;

        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username.trim(),
                password: password
            }),
            mode: 'cors'
        };

        console.log('正在请求注册接口:', registerUrl);
        const response = await fetch(registerUrl, requestOptions);

        if (!response.ok) {
            throw new Error(`注册请求失败 (HTTP状态: ${response.status})`);
        }

        const result = await response.json();
        console.log('注册接口返回:', result);

        // 3. 验证响应格式
        if (typeof result.code === 'undefined' || typeof result.msg === 'undefined') {
            throw new Error("无效的响应格式");
        }

        // 4. 返回注册结果
        return {
            code: result.code,
            msg: result.msg || (result.code === 1 ? "注册成功" : "注册失败"),
            data: result.data
        };

    } catch (error) {
        console.error('注册请求失败:', error.message);
        return {
            ...defaultResponse,
            msg: error.message || "注册请求失败"
        };
    }
};

export const logoutUser = () => {
    // 清除本地存储的认证信息
    localStorage.removeItem('authToken');
    localStorage.removeItem('userInfo');

    return {
        code: 1,
        msg: "退出登录成功",
        data: null
    };
};

export const getCurrentUser = () => {
    // 从localStorage获取当前用户信息
    try {
        const userInfo = localStorage.getItem('userInfo');
        const token = localStorage.getItem('authToken');

        if (!token || !userInfo) {
            return null;
        }

        return {
            user: JSON.parse(userInfo),
            token: token
        };
    } catch (error) {
        console.error('获取用户信息失败:', error);
        return null;
    }
};

export const isAuthenticated = () => {
    // 检查用户是否已认证
    const token = localStorage.getItem('authToken');
    return !!token;
};

// 原有的获取作品列表函数
export const fetchWorks = async (page = 1, pageSize = 12) => {
    // 初始化返回数据结构（默认空数据）
    const defaultResponse = {
        data: [],
        total: 0,
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        totalPages: 0
    };

    try {
        // 1. 验证参数有效性
        const pageNum = parseInt(page);
        const sizeNum = parseInt(pageSize);
        if (isNaN(pageNum) || isNaN(sizeNum) || pageNum < 1 || sizeNum < 1) {
            throw new Error("无效的分页参数（页码和每页大小必须为正整数）");
        }

        // 2. 定义基础配置
        const API_BASE_URL = 'http://localhost:8080';
        const countUrl = `${API_BASE_URL}/count`;
        const dataUrl = `${API_BASE_URL}/page?page=${pageNum}&pageSize=${sizeNum}`;

        // 获取认证token
        const token = localStorage.getItem('authToken');

        const requestOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            },
            mode: 'cors' // 显式指定跨域模式
        };

        // 3. 获取总记录数
        console.log('[1/2] 正在请求总记录数:', countUrl);
        const countResponse = await fetch(countUrl, requestOptions);

        if (!countResponse.ok) {
            throw new Error(`获取总数失败 (HTTP状态: ${countResponse.status})`);
        }

        const countResult = await countResponse.json();
        console.log('[1/2] 总数接口返回:', countResult);

        // 验证总数接口响应格式
        if (countResult.code !== 1) {
            throw new Error(`总数接口错误: ${countResult.msg || '未知错误'}`);
        }
        const total = Number(countResult.data);
        if (isNaN(total) || total < 0) {
            throw new Error(`无效的总记录数: ${countResult.data}`);
        }

        // 4. 获取分页数据
        console.log('[2/2] 正在请求分页数据:', dataUrl);
        const dataResponse = await fetch(dataUrl, requestOptions);

        if (!dataResponse.ok) {
            throw new Error(`获取分页数据失败 (HTTP状态: ${dataResponse.status})`);
        }

        const dataResult = await dataResponse.json();
        console.log('[2/2] 分页接口返回:', dataResult);

        // 验证分页接口响应格式
        if (dataResult.code !== 1) {
            throw new Error(`分页接口错误: ${dataResult.msg || '未知错误'}`);
        }
        if (!Array.isArray(dataResult.data)) {
            throw new Error(`分页数据格式错误（预期数组，实际为: ${typeof dataResult.data}）`);
        }

        // 5. 处理分页数据（映射后端字段）
        const processedData = dataResult.data.map(work => {
            // 基础字段映射（确保每个字段都有默认值）
            return {
                id: work.id || null,
                title: work.title || '未命名作品',
                description: work.description || '无描述信息',
                userId: work.userId || null,
                username: work.username || '未知用户',
                // 处理时间格式（兼容 LocalDateTime 字符串）
                createTime: work.createTime
                    ? new Date(work.createTime.replace('T', ' ')) // 处理 "2024-08-21T12:30:00" 格式
                    : new Date(),
                // 生成默认图片（基于id确保唯一性）
                imageUrl: `https://picsum.photos/300/200?random=${work.id || Math.random()}`,
                largeImageUrl: `https://picsum.photos/300/200?random=${work.id || Math.random()}`
            };
        });

        // 6. 计算总页数
        const totalPages = Math.ceil(total / sizeNum);

        // 7. 返回最终结果
        return {
            data: processedData,
            total: total,
            page: pageNum,
            pageSize: sizeNum,
            totalPages: totalPages
        };

    } catch (error) {
        console.error('API请求失败:', error.message);
        // 错误时返回默认空数据，避免前端渲染崩溃
        return defaultResponse;
    }
};
// src/services/api.js
// 添加获取需求列表的函数
export const getAllRequirements = async () => {
    const defaultResponse = {
        code: 0,
        msg: "请求失败",
        data: []
    };

    try {
        const API_BASE_URL = 'http://localhost:8080';
        const requirementsUrl = `${API_BASE_URL}/getAllRequirement`;

        const requestOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            mode: 'cors'
        };

        console.log('正在请求需求列表:', requirementsUrl);
        const response = await fetch(requirementsUrl, requestOptions);

        if (!response.ok) {
            throw new Error(`获取需求列表失败 (HTTP状态: ${response.status})`);
        }

        const result = await response.json();
        console.log('需求列表接口返回:', result);

        return result;

    } catch (error) {
        console.error('获取需求列表失败:', error.message);
        return {
            ...defaultResponse,
            msg: error.message || "获取需求列表失败"
        };
    }
};

// src/services/api.js
// 添加需求相关的API函数

// 接取需求
// src/services/api.js
// 修复acceptRequirement函数
export const acceptRequirement = async (id, acceptorId) => {
    const defaultResponse = {
        code: 0,
        msg: "请求失败",
        data: null
    };

    try {
        const API_BASE_URL = 'http://localhost:8080';

        // 使用URL参数传递id和acceptorId
        const acceptUrl = `${API_BASE_URL}/acceptRequirement?id=${id}&acceptorId=${acceptorId}`;

        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            // 注意：GET请求不能有body，使用URL参数
            mode: 'cors'
        };

        console.log('正在接取需求:', acceptUrl);
        const response = await fetch(acceptUrl, requestOptions);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('HTTP错误响应:', errorText);
            throw new Error(`接取需求失败 (HTTP状态: ${response.status})`);
        }

        const result = await response.json();
        console.log('接取需求接口返回:', result);

        return result;

    } catch (error) {
        console.error('接取需求失败:', error.message);
        return {
            ...defaultResponse,
            msg: error.message || "接取需求失败"
        };
    }
};

// 或者如果后端期望JSON body，可以这样写：
export const acceptRequirementJson = async (id, acceptorId) => {
    const defaultResponse = {
        code: 0,
        msg: "请求失败",
        data: null
    };

    try {
        const API_BASE_URL = 'http://localhost:8080';
        const acceptUrl = `${API_BASE_URL}/acceptRequirement`;

        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ id, acceptorId }),
            mode: 'cors'
        };

        console.log('正在接取需求:', acceptUrl, { id, acceptorId });
        const response = await fetch(acceptUrl, requestOptions);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('HTTP错误响应:', errorText);
            throw new Error(`接取需求失败 (HTTP状态: ${response.status})`);
        }

        const result = await response.json();
        console.log('接取需求接口返回:', result);

        return result;

    } catch (error) {
        console.error('接取需求失败:', error.message);
        return {
            ...defaultResponse,
            msg: error.message || "接取需求失败"
        };
    }
};
// 完成需求
// 更新阶段API调用
export const updatePhase = async (id, userId) => { // 注意：后端不需要newPhase参数，由服务端内部处理阶段更新
    const defaultResponse = {
        code: 0,
        msg: "更新阶段失败",
        data: null
    };

    try {
        const API_BASE_URL = 'http://localhost:8080';
        // 后端路径为/updatePhase，通过URL参数传递id和userId
        const updatePhaseUrl = `${API_BASE_URL}/updatePhase?id=${id}&userId=${userId}`;

        const response = await fetch(updatePhaseUrl, {
            method: 'POST', // 与后端@PostMapping匹配
            headers: {
                'Content-Type': 'application/json', // 虽然传参是URL参数，仍需保持格式
                'Authorization': `Bearer ${localStorage.getItem('authToken')}` // 若需认证
            },
            mode: 'cors'
        });

        if (!response.ok) {
            throw new Error(`更新阶段失败 (HTTP状态: ${response.status})`);
        }

        const result = await response.json();
        console.log('更新阶段接口返回:', result);
        return result;

    } catch (error) {
        console.error('更新阶段API错误:', error.message);
        return {
            ...defaultResponse,
            msg: error.message || "更新阶段失败"
        };
    }
};

// 完成需求API调用
export const completeRequirement = async (id, completerId) => {
    const defaultResponse = {
        code: 0,
        msg: "完成需求失败",
        data: null
    };

    try {
        const API_BASE_URL = 'http://localhost:8080';
        // 后端路径为/completeRequirement，通过URL参数传递id和completerId
        const completeUrl = `${API_BASE_URL}/completeRequirement?id=${id}&completerId=${completerId}`;

        const response = await fetch(completeUrl, {
            method: 'POST', // 与后端@PostMapping匹配
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}` // 若需认证
            },
            mode: 'cors'
        });

        if (!response.ok) {
            throw new Error(`完成需求失败 (HTTP状态: ${response.status})`);
        }

        const result = await response.json();
        console.log('完成需求接口返回:', result);
        return result;

    } catch (error) {
        console.error('完成需求API错误:', error.message);
        return {
            ...defaultResponse,
            msg: error.message || "完成需求失败"
        };
    }
};
// 获取用户接取的需求

export const getMyAcceptedRequirements = async (userId) => {
    const defaultResponse = {
        code: 0,
        msg: "请求失败",
        data: []
    };

    try {
        const API_BASE_URL = 'http://localhost:8080';
        const myRequirementsUrl = `${API_BASE_URL}/getMyAcceptedRequirements?userId=${userId}`;

        const requestOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            mode: 'cors'
        };

        console.log('正在获取我的接单:', myRequirementsUrl);
        const response = await fetch(myRequirementsUrl, requestOptions);

        if (!response.ok) {
            throw new Error(`获取我的接单失败 (HTTP状态: ${response.status})`);
        }

        const result = await response.json();
        console.log('我的接单接口返回:', result);

        return result;

    } catch (error) {
        console.error('获取我的接单失败:', error.message);
        return {
            ...defaultResponse,
            msg: error.message || "获取我的接单失败"
        };
    }
};

// src/services/api.js - 添加创建需求API函数

// 创建需求
export const createRequirement = async (requirementData) => {
    const defaultResponse = {
        code: 0,
        msg: "请求失败",
        data: null
    };

    try {
        const API_BASE_URL = 'http://localhost:8080';
        const createUrl = `${API_BASE_URL}/createRequirement`;

        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requirementData),
            mode: 'cors'
        };

        console.log('正在创建需求:', createUrl, requirementData);
        const response = await fetch(createUrl, requestOptions);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('HTTP错误响应:', response.status, errorText);
            throw new Error(`创建需求失败 (HTTP状态: ${response.status})`);
        }

        const result = await response.json();
        console.log('创建需求接口返回:', result);

        return result;

    } catch (error) {
        console.error('创建需求失败:', error.message);
        return {
            ...defaultResponse,
            msg: error.message || "创建需求失败"
        };
    }
};
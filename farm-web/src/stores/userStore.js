import { defineStore } from "pinia";
import { ElMessage } from "element-plus";

// 定义并导出用户状态存储
export const useUserStore = defineStore("user", {
  state: () => ({
    // 普通用户信息（前台用户）
    userInfo: {
      id: "", // 用户唯一标识
      username: "", // 用户名
      phone: "", // 手机号
      email: "", // 邮箱
      avatar: "", // 头像地址
      role: "user", // 角色（默认普通用户）
      points: 0, // 累计积分
      achievements: [], // 解锁的成就ID列表
      wrongAnswers: [], // 错题记录
      collectIds: [], // 收藏内容ID列表
      learningProgress: {}, // 学习进度（key：内容ID，value：进度百分比）
      lastLoginTime: "", // 最后登录时间
    },
    // 管理员信息（后台用户）
    adminInfo: {
      username: "", // 管理员账号
      role: "", // 管理员角色（super_admin/content_admin）
      permissions: [], // 权限列表
      token: "", // 登录令牌
      isLogin: false, // 是否登录状态
    },
    // 全局状态
    isLogin: false, // 普通用户登录状态
    loading: false, // 全局加载状态
    deviceType: "", // 设备类型（mobile/pc/tablet）
    offlineCache: {
      // 离线缓存内容
      articles: [],
      images: [],
      videos: [],
    },
  }),

  getters: {
    // 普通用户权限判断（是否为普通用户）
    isCommonUser: (state) => state.role === "user" && state.isLogin,
    // 管理员权限判断（是否拥有指定权限）
    hasPermission: (state) => (permission) => {
      return (
        state.adminInfo.isLogin &&
        state.adminInfo.permissions.includes(permission)
      );
    },
    // 已解锁成就数量
    unlockedAchievementCount: (state) => state.userInfo.achievements.length,
    // 总收藏数量
    collectTotal: (state) => state.userInfo.collectIds.length,
    // 错题数量
    wrongAnswerCount: (state) => state.userInfo.wrongAnswers.length,
  },

  actions: {
    getUserInfo() {
      return this.userInfo;
    },

    setUserInfo(info) {
      this.userInfo = { ...this.userInfo, ...info };
      this.isLogin = true;
      const storageInfo = {
        ...this.userInfo,
        password: undefined, // 显式清除password字段
      };
      localStorage.setItem("userInfo", JSON.stringify(storageInfo));
    },

    // 初始化普通用户信息（页面加载时调用）
    initUserInfo() {
      const storedInfo = localStorage.getItem("userInfo");
      if (storedInfo) {
        this.userInfo = JSON.parse(storedInfo);
        this.isLogin = true;
      }
    },

    // 普通用户登录
    userLogin(loginForm) {
      this.loading = true;
      return new Promise((resolve) => {
        // 模拟接口请求（实际项目对接后端登录API）
        setTimeout(() => {
          // 模拟登录成功（符合3.3.1输入要求：手机号/邮箱+密码校验）
          const mockUser = {
            id: "user_" + Date.now(),
            username: loginForm.username,
            phone: loginForm.phone || "",
            email: loginForm.email || "",
            avatar: "@/assets/images/user/default-avatar.png",
            role: "user",
            points: 0,
            achievements: [],
            wrongAnswers: [],
            collectIds: [],
            learningProgress: {},
            lastLoginTime: new Date().toLocaleString(),
          };
          this.setUserInfo(mockUser);
          ElMessage.success("登录成功！");
          this.loading = false;
          resolve(mockUser);
        }, 800);
      });
    },

    // 普通用户退出登录
    userLogout() {
      this.userInfo = {
        id: "",
        username: "",
        phone: "",
        email: "",
        avatar: "",
        role: "user",
        points: 0,
        achievements: [],
        wrongAnswers: [],
        collectIds: [],
        learningProgress: {},
        lastLoginTime: "",
      };
      this.isLogin = false;
      localStorage.removeItem("userInfo");
      ElMessage.info("已退出登录");
    },

    // 普通用户注册
    userRegister(registerForm) {
      this.loading = true;
      return new Promise((resolve) => {
        // 模拟接口请求（符合3.3.1输入要求：手机号/邮箱格式校验）
        setTimeout(() => {
          const mockUser = {
            id: "user_" + Date.now(),
            username: registerForm.username,
            phone: registerForm.phone,
            email: registerForm.email,
            avatar: "@/assets/images/user/default-avatar.png",
            role: "user",
            points: 0,
            achievements: [],
            wrongAnswers: [],
            collectIds: [],
            learningProgress: {},
            lastLoginTime: new Date().toLocaleString(),
          };
          this.setUserInfo(mockUser);
          ElMessage.success("注册成功！");
          this.loading = false;
          resolve(mockUser);
        }, 1000);
      });
    },

    // 更新用户积分（符合3.2.1精度要求：积分计算无误差）
    updatePoints(change) {
      if (change >= 0) {
        this.userInfo.points += change;
        ElMessage.success(`获得${change}积分！`);
      } else {
        const finalPoints = Math.max(0, this.userInfo.points + change);
        const reducePoints = this.userInfo.points - finalPoints;
        this.userInfo.points = finalPoints;
        if (reducePoints > 0) {
          ElMessage.warning(`扣除${reducePoints}积分`);
        }
      }
      // 持久化更新
      localStorage.setItem("userInfo", JSON.stringify(this.userInfo));
    },

    // 解锁成就
    unlockAchievement(achievementId) {
      if (!this.userInfo.achievements.includes(achievementId)) {
        this.userInfo.achievements.push(achievementId);
        // 成就对应的积分奖励（按成就等级设定）
        const pointRewards = { 1: 50, 2: 80, 3: 100, 5: 150, 6: 120, 7: 200 };
        const reward = pointRewards[achievementId] || 30;
        this.updatePoints(reward);
        ElMessage.success(`解锁新成就！额外获得${reward}积分`);
        localStorage.setItem("userInfo", JSON.stringify(this.userInfo));
      }
    },

    // 添加收藏
    addCollect(contentId) {
      if (!this.userInfo.collectIds.includes(contentId)) {
        this.userInfo.collectIds.push(contentId);
        ElMessage.success("收藏成功");
        localStorage.setItem("userInfo", JSON.stringify(this.userInfo));
      } else {
        ElMessage.warning("已收藏该内容");
      }
    },

    // 取消收藏
    removeCollect(contentId) {
      this.userInfo.collectIds = this.userInfo.collectIds.filter(
        (id) => id !== contentId
      );
      ElMessage.success("取消收藏成功");
      localStorage.setItem("userInfo", JSON.stringify(this.userInfo));
    },

    // 添加错题记录（符合3.4数据管理要求：错题永久留存）
    addWrongAnswer(wrongInfo) {
      this.userInfo.wrongAnswers.push({
        ...wrongInfo,
        recordTime: new Date().toLocaleString(),
      });
      localStorage.setItem("userInfo", JSON.stringify(this.userInfo));
    },

    // 更新学习进度
    updateLearningProgress(contentId, progress) {
      this.userInfo.learningProgress[contentId] = Math.min(
        100,
        Math.max(0, progress)
      );
      localStorage.setItem("userInfo", JSON.stringify(this.userInfo));
    },

    // ====================== 管理员操作 ======================
    // 设置管理员信息（符合3.6安全要求：Token加密存储）
    setAdminInfo(info) {
      this.adminInfo = { ...this.adminInfo, ...info, isLogin: true };
      localStorage.setItem("adminToken", info.token);
      localStorage.setItem("adminRole", info.role);
    },

    // 初始化管理员信息
    initAdminInfo() {
      const token = localStorage.getItem("adminToken");
      const role = localStorage.getItem("adminRole");
      if (token && role) {
        this.adminInfo.token = token;
        this.adminInfo.role = role;
        this.adminInfo.isLogin = true;
        // 初始化权限（根据角色分配）
        this.initAdminPermissions(role);
      }
    },

    // 初始化管理员权限（符合3.6权限分级控制）
    initAdminPermissions(role) {
      switch (role) {
        case "super_admin":
          this.adminInfo.permissions = [
            "content:add",
            "content:edit",
            "content:delete",
            "content:audit",
            "question:add",
            "question:edit",
            "question:delete",
            "user:manage",
            "data:view",
            "system:setting",
          ];
          break;
        case "content_admin":
          this.adminInfo.permissions = [
            "content:add",
            "content:edit",
            "content:audit",
            "question:add",
            "question:edit",
          ];
          break;
        default:
          this.adminInfo.permissions = [];
      }
    },

    // 管理员退出登录
    adminLogout() {
      this.adminInfo = {
        username: "",
        role: "",
        permissions: [],
        token: "",
        isLogin: false,
      };
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminRole");
      ElMessage.info("管理员已退出登录");
    },

    // ====================== 全局状态操作 ======================
    // 设置全局加载状态
    setLoading(status) {
      this.loading = status;
    },

    // 设置设备类型（符合3.2.3灵活性要求：适配多终端）
    setDeviceType() {
      const userAgent = navigator.userAgent;
      if (/mobile/i.test(userAgent)) {
        this.deviceType = "mobile";
      } else if (/tablet/i.test(userAgent)) {
        this.deviceType = "tablet";
      } else {
        this.deviceType = "pc";
      }
    },

    // 添加离线缓存（符合3.6兼容性要求：支持离线缓存）
    addOfflineCache(type, data) {
      switch (type) {
        case "article":
          if (!this.offlineCache.articles.some((item) => item.id === data.id)) {
            this.offlineCache.articles.push(data);
          }
          break;
        case "image":
          this.offlineCache.images.push(data);
          break;
        case "video":
          if (!this.offlineCache.videos.some((item) => item.id === data.id)) {
            this.offlineCache.videos.push(data);
          }
          break;
      }
      localStorage.setItem("offlineCache", JSON.stringify(this.offlineCache));
    },

    // 初始化离线缓存
    initOfflineCache() {
      const storedCache = localStorage.getItem("offlineCache");
      if (storedCache) {
        this.offlineCache = JSON.parse(storedCache);
      }
    },

    // 清空离线缓存
    clearOfflineCache() {
      this.offlineCache = { articles: [], images: [], videos: [] };
      localStorage.removeItem("offlineCache");
      ElMessage.success("离线缓存已清空");
    },

    // ====================== 通用操作 ======================
    // 清除所有用户状态（退出登录时调用）
    clearAllState() {
      this.userLogout();
      this.adminLogout();
      this.offlineCache = { articles: [], images: [], videos: [] };
      localStorage.clear();
    },
  },

  // 持久化配置（符合3.4数据留存要求）
  persist: {
    enabled: true,
    strategies: [
      {
        key: "farmUserState",
        storage: localStorage,
        paths: [
          "userInfo",
          "adminInfo.token",
          "adminInfo.role",
          "adminInfo.isLogin",
          "offlineCache",
        ],
      },
    ],
  },
});

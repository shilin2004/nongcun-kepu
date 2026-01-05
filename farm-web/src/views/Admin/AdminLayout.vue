<template>
  <div class="admin-layout-container">
    <!-- 侧边导航栏（移动端可折叠） -->
    <div class="sidebar" :class="{ 'sidebar-collapse': isCollapse }">
      <div class="sidebar-logo">
        <el-icon v-if="isCollapse" class="logo-icon"><Trophy /></el-icon>
        <h2 v-else class="logo-text">农业科普后台管理</h2>
      </div>

      <el-menu
        default-active="1"
        class="sidebar-menu"
        background-color="#2f4050"
        text-color="#fff"
        active-text-color="#ffd04b"
        :collapse="isCollapse"
        router
      >
        <el-menu-item index="/admin/dashboard">
          <el-icon><House /></el-icon>
          <template #title>后台仪表盘</template>
        </el-menu-item>

        <el-sub-menu index="2">
          <template #title>
            <el-icon><Document /></el-icon>
            <span>内容管理</span>
          </template>
          <el-menu-item index="/admin/article">文章管理</el-menu-item>
          <el-menu-item index="/admin/video">视频管理</el-menu-item>
          <el-menu-item index="/admin/season">季节分类管理</el-menu-item>
        </el-sub-menu>

        <el-menu-item index="/admin/question-bank">
          <el-icon><Book /></el-icon>
          <template #title>题库管理</template>
        </el-menu-item>

        <el-menu-item index="/admin/quiz">
          <el-icon><List /></el-icon>
          <template #title>测验管理</template>
        </el-menu-item>

        <el-menu-item index="/admin/user">
          <el-icon><User /></el-icon>
          <template #title>用户管理</template>
        </el-menu-item>

        <el-sub-menu index="6">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统设置</span>
          </template>
          <el-menu-item index="/admin/system/account">管理员账号</el-menu-item>
          <el-menu-item index="/admin/system/log">操作日志</el-menu-item>
          <el-menu-item index="/admin/system/config">系统配置</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </div>

    <!-- 主内容区域 -->
    <div class="main-content">
      <!-- 顶部导航栏 -->
      <div class="header-nav">
        <div class="header-left">
          <el-button
            type="text"
            icon="el-icon-menu"
            @click="toggleCollapse"
            class="collapse-btn"
          ></el-button>
          <AdminBreadcrumb />
        </div>

        <div class="header-right">
          <el-dropdown>
            <div class="user-info">
              <el-icon class="avatar-icon"><User /></el-icon>
              <span class="username">{{ adminName }}</span>
              <el-icon class="arrow-icon"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="gotoProfile"
                  >个人中心</el-dropdown-item
                >
                <el-dropdown-item divided @click="handleLogout"
                  >退出登录</el-dropdown-item
                >
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>

      <!-- 路由视图（承载子页面：仪表盘、题库管理等） -->
      <div class="page-container">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "AdminLayout",
};
</script>

<script setup>
// 导入核心依赖
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/userStore";
import {
  ElMessage,
  ElMenu,
  ElMenuItem,
  ElSubMenu,
  ElDropdown,
  ElDropdownMenu,
  ElDropdownItem,
  ElButton,
  ElIcon,
} from "element-plus";
import {
  House,
  Document,
  Book,
  List,
  User,
  Setting,
  Trophy,
  ArrowDown,
} from "@element-plus/icons-vue";
import AdminBreadcrumb from "./components/AdminBreadcrumb.vue"; // 面包屑组件（可选，可删除）

// 初始化路由与状态管理
const router = useRouter();
const userStore = useUserStore();

// 响应式变量
const isCollapse = ref(false); // 侧边栏是否折叠

// 计算属性：获取管理员名称
const adminName = computed(() => {
  return userStore.adminInfo.username || "管理员";
});

// 切换侧边栏折叠状态
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value;
};

// 跳转到个人中心
const gotoProfile = () => {
  router.push("/admin/system/account");
};

// 管理员退出登录
const handleLogout = () => {
  userStore.adminLogout();
  ElMessage.success("已退出后台管理系统");
  router.push("/admin/login");
};
</script>

<style scoped>
/* 全局布局容器 */
.admin-layout-container {
  display: flex;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background-color: #f3f3f4;
}

/* 侧边导航栏 */
.sidebar {
  width: 220px;
  height: 100%;
  background-color: #2f4050;
  transition: all 0.3s ease;
  z-index: 10;
}

.sidebar-collapse {
  width: 64px;
}

/* 侧边栏logo */
.sidebar-logo {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 60px;
  border-bottom: 1px solid #233140;
  padding: 0 10px;
}

.logo-icon {
  font-size: 24px;
  color: #fff;
}

.logo-text {
  font-size: 16px;
  color: #fff;
  margin: 0;
  font-weight: 600;
}

/* 侧边栏菜单 */
.sidebar-menu {
  height: calc(100vh - 60px);
  border-right: none;
}

/* 主内容区域 */
.main-content {
  flex: 1;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* 顶部导航栏 */
.header-nav {
  height: 60px;
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.collapse-btn {
  font-size: 18px;
  color: #666;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 用户信息 */
.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 5px 10px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.user-info:hover {
  background-color: #f5f5f5;
}

.avatar-icon {
  font-size: 18px;
  color: #4caf50;
}

.username {
  font-size: 14px;
  color: #333;
}

.arrow-icon {
  font-size: 12px;
  color: #666;
}

/* 页面容器（路由视图） */
.page-container {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

/* 响应式适配（移动端） */
@media (max-width: 768px) {
  .sidebar {
    position: absolute;
    left: 0;
    top: 0;
    box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  }

  .sidebar-collapse {
    left: -220px;
  }

  .header-nav {
    padding: 0 15px;
  }

  .page-container {
    padding: 15px 10px;
  }

  .username {
    display: none;
  }
}
</style>

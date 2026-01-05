<template>
  <div class="user-center-container">
    <!-- 顶部导航栏（与游戏页面风格统一） -->
    <el-header class="user-header">
      <div class="header-logo">农村四季科普 - 个人中心</div>
      <el-menu
        :default-active="activeMenuIndex"
        mode="horizontal"
        class="header-menu"
        router
      >
        <el-menu-item index="/">首页</el-menu-item>
        <el-menu-item index="/seasonal">四季科普</el-menu-item>
        <el-menu-item index="/media-library">多媒体库</el-menu-item>
        <el-menu-item index="/virtual-farm">虚拟农庄</el-menu-item>
        <el-menu-item index="/game">互动游戏</el-menu-item>
        <el-menu-item index="/quiz">知识问答</el-menu-item>
        <el-menu-item index="/user-center" class="active-menu"
          >个人中心</el-menu-item
        >
      </el-menu>
      <el-button type="text" @click="goHome" class="header-go-home">
        返回首页
      </el-button>
    </el-header>

    <!-- 个人中心主内容 -->
    <div class="user-content">
      <!-- 左侧用户信息卡片 -->
      <div class="user-sidebar">
        <el-card class="user-info-card">
          <div class="avatar-container">
            <el-avatar :size="100" class="user-avatar">
              {{ userNickname || "用" }}
            </el-avatar>
            <el-button
              type="text"
              icon="el-icon-edit"
              class="edit-avatar-btn"
              @click="showAvatarEdit = true"
            >
              更换头像
            </el-button>
          </div>
          <div class="user-base-info">
            <h3 class="user-name">{{ userNickname || "未设置昵称" }}</h3>
            <p class="user-account">账号：{{ userAccount || "游客账号" }}</p>
            <p class="user-level">用户等级：Lv.{{ userLevel }}</p>
          </div>
          <div class="user-stats">
            <div class="stats-item">
              <span class="stats-label">累计积分</span>
              <span class="stats-value">{{ userPoints }}</span>
            </div>
            <div class="stats-item">
              <span class="stats-label">解锁成就</span>
              <span class="stats-value"
                >{{ unlockedAchievements.length }}/{{
                  totalAchievements.length
                }}</span
              >
            </div>
            <div class="stats-item">
              <span class="stats-label">游戏次数</span>
              <span class="stats-value">{{ userGameCount || 0 }}</span>
            </div>
          </div>
          <el-button
            type="primary"
            class="edit-info-btn"
            @click="showInfoEdit = true"
          >
            编辑个人信息
          </el-button>
        </el-card>
      </div>

      <!-- 右侧内容区域 -->
      <div class="user-main">
        <!-- 选项卡切换 -->
        <el-tabs v-model="activeTab" class="user-tabs">
          <!-- 成就面板 -->
          <el-tab-pane label="我的成就" name="achievements">
            <el-card class="tab-content-card achievements-card">
              <div class="section-title">
                <h3>成就体系</h3>
                <p>完成指定任务即可解锁对应成就，展示你的科普与游戏实力</p>
              </div>
              <div class="achievements-list">
                <div
                  class="achievement-item"
                  v-for="(ach, index) in totalAchievements"
                  :key="index"
                  :class="{ unlocked: isAchievementUnlocked(ach.id) }"
                >
                  <div class="achievement-icon">
                    <el-icon
                      :size="48"
                      :color="
                        isAchievementUnlocked(ach.id) ? '#FFD700' : '#ccc'
                      "
                    >
                      <component :is="ach.icon" />
                    </el-icon>
                  </div>
                  <div class="achievement-info">
                    <h4 class="achievement-name">{{ ach.name }}</h4>
                    <p class="achievement-condition">{{ ach.condition }}</p>
                    <p
                      class="achievement-status"
                      v-if="isAchievementUnlocked(ach.id)"
                    >
                      ✅ 已解锁
                    </p>
                    <p class="achievement-status" v-else>⏳ 未解锁</p>
                  </div>
                </div>
              </div>
            </el-card>
          </el-tab-pane>

          <!-- 积分面板 -->
          <el-tab-pane label="积分记录" name="points">
            <el-card class="tab-content-card points-card">
              <div class="section-title">
                <h3>积分明细</h3>
                <p>记录你的积分增减情况，积分可用于兑换科普周边（后续开放）</p>
              </div>
              <el-table
                :data="pointsRecordList"
                border
                stripe
                class="points-table"
                :empty-text="`暂无积分记录，快去游戏和问答中获取积分吧～`"
              >
                <el-table-column prop="time" label="时间" width="180" />
                <el-table-column prop="source" label="获取来源" width="200" />
                <el-table-column
                  prop="change"
                  label="积分变化"
                  width="120"
                  :formatter="formatPointsChange"
                />
                <el-table-column prop="current" label="当前积分" width="120" />
              </el-table>
              <!-- 分页（模拟数据，实际可对接后端） -->
              <el-pagination
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :current-page="currentPage"
                :page-sizes="[10, 20, 50]"
                :page-size="pageSize"
                layout="total, sizes, prev, pager, next, jumper"
                :total="pointsRecordList.length"
                class="pagination"
              >
              </el-pagination>
            </el-card>
          </el-tab-pane>

          <!-- 游戏记录面板 -->
          <el-tab-pane label="游戏记录" name="game">
            <el-card class="tab-content-card game-record-card">
              <div class="section-title">
                <h3>游戏历史</h3>
                <p>记录你参与的所有互动游戏，查看每局的详细数据</p>
              </div>
              <el-table
                :data="gameRecordList"
                border
                stripe
                class="game-table"
                :empty-text="`暂无游戏记录，快去互动游戏中挑战吧～`"
              >
                <el-table-column prop="gameName" label="游戏名称" width="180" />
                <el-table-column prop="level" label="通关关卡" width="120" />
                <el-table-column prop="score" label="获得积分" width="120" />
                <el-table-column prop="time" label="游戏时间" width="180" />
                <el-table-column prop="result" label="游戏结果" width="120" />
              </el-table>
              <!-- 分页（模拟数据，实际可对接后端） -->
              <el-pagination
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :current-page="currentPage"
                :page-sizes="[10, 20, 50]"
                :page-size="pageSize"
                layout="total, sizes, prev, pager, next, jumper"
                :total="gameRecordList.length"
                class="pagination"
              >
              </el-pagination>
            </el-card>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>

    <!-- 编辑个人信息弹窗 -->
    <el-dialog
      title="编辑个人信息"
      v-model="showInfoEdit"
      width="400px"
      append-to-body
    >
      <el-form
        :model="editUserForm"
        :rules="userInfoRules"
        ref="userInfoFormRef"
        label-width="80px"
      >
        <el-form-item label="用户昵称" prop="nickname">
          <el-input
            v-model="editUserForm.nickname"
            placeholder="请输入你的昵称"
            maxlength="16"
          />
        </el-form-item>
        <el-form-item label="个人签名" prop="signature">
          <el-input
            v-model="editUserForm.signature"
            type="textarea"
            placeholder="请输入个人签名（选填）"
            rows="3"
            maxlength="50"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showInfoEdit = false">取消</el-button>
        <el-button type="primary" @click="submitUserInfo">确认修改</el-button>
      </template>
    </el-dialog>

    <!-- 更换头像弹窗（简易版，后续可扩展上传功能） -->
    <el-dialog
      title="更换头像"
      v-model="showAvatarEdit"
      width="300px"
      append-to-body
    >
      <div class="avatar-select">
        <p class="tips">选择默认头像（后续支持自定义上传）</p>
        <div class="avatar-list">
          <div
            class="avatar-option"
            v-for="(avatar, index) in defaultAvatars"
            :key="index"
            @click="selectAvatar(index)"
            :class="{ selected: selectedAvatarIndex === index }"
          >
            <el-avatar :size="60" :src="avatar" />
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="showAvatarEdit = false">取消</el-button>
        <el-button type="primary" @click="submitAvatar">确认更换</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 导入核心依赖
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/userStore";
import {
  ElHeader,
  ElMenu,
  ElMenuItem,
  ElCard,
  ElAvatar,
  ElButton,
  ElTabs,
  ElTabPane,
  ElTable,
  ElTableColumn,
  ElPagination,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElIcon,
  ElMessage,
} from "element-plus";
import { Seedling, Bug, Trophy } from "@element-plus/icons-vue";

// 初始化路由与Pinia状态
const router = useRouter();
const userStore = useUserStore();

const goHome = () => {
  router.push("/");
};

// 响应式变量
// 导航状态
const activeMenuIndex = ref("/user-center");
// 选项卡状态
const activeTab = ref("achievements");
// 弹窗状态
const showInfoEdit = ref(false);
const showAvatarEdit = ref(false);
// 分页状态
const currentPage = ref(1);
const pageSize = ref(10);
// 头像选择
const defaultAvatars = ref([
  "https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png",
  "https://cube.elemecdn.com/6/94/4d3ea53c084bad6934465f5c89ebb5jpeg.png",
  "https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940582d18011jpeg.png",
]);
const selectedAvatarIndex = ref(0);

// 个人信息表单
const editUserForm = ref({
  nickname: "",
  signature: "",
});

// 表单校验规则
const userInfoRules = ref({
  nickname: [
    { required: true, message: "请输入用户昵称", trigger: "blur" },
    { min: 2, max: 16, message: "昵称长度在2-16个字符之间", trigger: "blur" },
  ],
});

// 成就数据（与GameModule.vue保持一致）
const totalAchievements = ref([
  {
    id: 1,
    name: "播种小能手",
    icon: Seedling,
    condition: "完成播种挑战所有关卡",
  },
  {
    id: 2,
    name: "防虫达人",
    icon: Bug,
    condition: "完成病虫害防治所有关卡",
  },
  {
    id: 3,
    name: "积分达人",
    icon: Trophy,
    condition: "游戏累计积分达到500分",
  },
]);

// 模拟积分记录数据（实际项目可对接后端）
const pointsRecordList = ref([
  {
    time: "2026-01-05 14:30:25",
    source: "播种挑战（第1关）",
    change: +10,
    current: 10,
  },
  {
    time: "2026-01-05 14:35:12",
    source: "病虫害防治（第1关）",
    change: +25,
    current: 35,
  },
  {
    time: "2026-01-05 14:40:08",
    source: "播种挑战（第2关）",
    change: -5,
    current: 30,
  },
  {
    time: "2026-01-05 14:45:33",
    source: "知识问答（第1组）",
    change: +15,
    current: 45,
  },
]);

// 模拟游戏记录数据（实际项目可对接后端）
const gameRecordList = ref([
  {
    gameName: "播种挑战",
    level: "1/5",
    score: 10,
    time: "2026-01-05 14:30:25",
    result: "通关",
  },
  {
    gameName: "病虫害防治",
    level: "1/4",
    score: 25,
    time: "2026-01-05 14:35:12",
    result: "通关",
  },
  {
    gameName: "播种挑战",
    level: "2/5",
    score: -5,
    time: "2026-01-05 14:40:08",
    result: "未通关",
  },
]);

// 计算属性：获取用户信息
const userAccount = computed(() => {
  return userStore.userInfo.username || "未知账号";
});

const userNickname = computed(() => {
  return (
    userStore.userInfo.nickname || userStore.userInfo.username || "未设置昵称"
  );
});

const userPoints = computed(() => {
  return userStore.userInfo.points || 0;
});

const userLevel = computed(() => {
  // 根据积分计算等级，可自定义规则
  const points = userPoints.value;
  if (points >= 500) return 5;
  if (points >= 300) return 4;
  if (points >= 100) return 3;
  if (points >= 50) return 2;
  return 1;
});

const userGameCount = computed(() => {
  return gameRecordList.value.length;
});

const unlockedAchievements = computed(() => {
  const userAchievements = userStore.userInfo.achievements || [];
  return totalAchievements.value.filter((ach) =>
    userAchievements.includes(ach.id)
  );
});

// 方法：判断成就是否解锁
const isAchievementUnlocked = (achievementId) => {
  const userAchievements = userStore.userInfo.achievements || [];
  return userAchievements.includes(achievementId);
};

// 方法：格式化积分变化显示
const formatPointsChange = (row) => {
  return row.change > 0 ? `+${row.change}` : row.change;
};

// 方法：分页相关
const handleSizeChange = (val) => {
  pageSize.value = val;
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
};

// 方法：选择头像
const selectAvatar = (index) => {
  selectedAvatarIndex.value = index;
};

// 方法：提交个人信息修改
const submitUserInfo = () => {
  // 简单校验（实际可通过el-form的validate方法校验）
  if (!editUserForm.value.nickname) {
    ElMessage.warning("请输入用户昵称");
    return;
  }
  // 更新Pinia中的用户信息
  userStore.userInfo.nickname = editUserForm.value.nickname;
  userStore.userInfo.signature = editUserForm.value.signature || "";
  userStore.setUserInfo(userStore.userInfo);
  // 关闭弹窗并提示
  showInfoEdit.value = false;
  ElMessage.success("个人信息修改成功！");
};

// 方法：提交头像修改
const submitAvatar = () => {
  // 模拟更新头像（实际可对接上传接口）
  userStore.userInfo.avatar = defaultAvatars.value[selectedAvatarIndex.value];
  userStore.setUserInfo(userStore.userInfo);
  // 关闭弹窗并提示
  showAvatarEdit.value = false;
  ElMessage.success("头像更换成功！");
};

// 页面挂载时初始化表单
onMounted(() => {
  // 初始化编辑表单
  editUserForm.value.nickname = userNickname.value;
  editUserForm.value.signature = userStore.userInfo.signature || "";
  // 初始化头像选择（若用户已有头像，匹配默认头像）
  if (userStore.userInfo.avatar) {
    const index = defaultAvatars.value.findIndex(
      (avatar) => avatar === userStore.userInfo.avatar
    );
    if (index !== -1) {
      selectedAvatarIndex.value = index;
    }
  }
});
</script>

<style scoped>
/* 全局容器样式 */
.user-center-container {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
}

/* 顶部导航样式 */
.user-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 50px;
  height: 60px;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-logo {
  font-size: 22px;
  font-weight: bold;
  color: #4caf50;
}

.header-menu {
  flex: 1;
  margin: 0 50px;
}

.active-menu {
  color: #4caf50 !important;
  font-weight: 600;
}

/* 主内容布局 */
.user-content {
  display: flex;
  padding: 30px 50px;
  gap: 30px;
  flex: 1;
}

.user-sidebar {
  width: 300px;
  flex-shrink: 0;
}

.user-main {
  flex: 1;
}

/* 左侧用户信息卡片 */
.user-info-card {
  padding: 20px;
  text-align: center;
}

.avatar-container {
  position: relative;
  display: inline-block;
  margin-bottom: 15px;
}

.user-avatar {
  border: 3px solid #4caf50;
}

.edit-avatar-btn {
  position: absolute;
  bottom: 0;
  right: 0;
  background-color: rgba(0, 0, 0, 0.5);
  color: #fff;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.user-base-info {
  margin-bottom: 20px;
}

.user-name {
  font-size: 20px;
  color: #333;
  margin: 0 0 5px 0;
}

.user-account,
.user-level {
  font-size: 14px;
  color: #666;
  margin: 0 0 3px 0;
}

.user-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 20px;
  padding: 15px 0;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
}

.stats-item {
  text-align: center;
}

.stats-label {
  font-size: 13px;
  color: #999;
  display: block;
  margin-bottom: 5px;
}

.stats-value {
  font-size: 16px;
  color: #333;
  font-weight: 600;
}

.edit-info-btn {
  width: 100%;
}

/* 右侧选项卡样式 */
.user-tabs {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  padding: 20px;
}

.tab-content-card {
  border: none;
  box-shadow: none;
  padding: 0;
}

.section-title {
  text-align: center;
  margin-bottom: 30px;
}

.section-title h3 {
  font-size: 22px;
  color: #333;
  margin: 0 0 8px 0;
}

.section-title p {
  font-size: 14px;
  color: #666;
  margin: 0;
}

/* 成就面板样式 */
.achievements-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.achievement-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
  transition: all 0.3s ease;
  border: 1px solid #eee;
}

.achievement-item.unlocked {
  background-color: #fffbeb;
  border-color: #ffd700;
}

.achievement-info {
  flex: 1;
}

.achievement-name {
  font-size: 16px;
  color: #333;
  margin: 0 0 5px 0;
}

.achievement-condition {
  font-size: 13px;
  color: #666;
  margin: 0 0 5px 0;
}

.achievement-status {
  font-size: 12px;
  font-weight: 500;
}

.achievement-status:nth-child(3) {
  color: #4caf50;
}

.achievement-status:nth-child(4) {
  color: #999;
}

/* 积分与游戏记录面板样式 */
.points-card,
.game-record-card {
  padding: 0;
}

.points-table,
.game-table {
  width: 100%;
  margin-bottom: 20px;
}

.pagination {
  text-align: right;
  margin-top: 10px;
}

/* 弹窗样式 */
.avatar-select {
  text-align: center;
}

.tips {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
}

.avatar-list {
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
}

.avatar-option {
  cursor: pointer;
  padding: 5px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.avatar-option.selected {
  border: 2px solid #4caf50;
  background-color: #e8f5e9;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .user-header {
    padding: 0 20px;
  }

  .header-menu {
    display: none;
  }

  .user-content {
    flex-direction: column;
    padding: 15px;
    gap: 20px;
  }

  .user-sidebar {
    width: 100%;
  }

  .achievements-list {
    grid-template-columns: 1fr;
  }
}
</style>

<template>
  <div class="seasonal-container">
    <!-- 顶部导航栏（响应式设计，适配跨端需求） -->
    <el-header class="header">
      <div class="logo">农村四季科普</div>
      <el-menu :default-active="activeIndex" mode="horizontal" class="menu">
        <el-menu-item index="1" @click="$router.push('/')">首页</el-menu-item>
        <el-menu-item index="2" @click="$router.push('/virtual-farm')"
          >虚拟农庄</el-menu-item
        >
        <el-menu-item index="3">四季科普</el-menu-item>
        <el-menu-item index="4" @click="$router.push('/quiz')"
          >知识问答</el-menu-item
        >
        <el-menu-item index="5" @click="$router.push('/user-center')"
          >个人中心</el-menu-item
        >
      </el-menu>
    </el-header>

    <!-- 筛选区：季节选择 + 关键词搜索（符合输入约束要求） -->
    <div class="filter-bar">
      <el-radio-group
        v-model="selectedSeason"
        @change="loadContent"
        class="season-radio"
      >
        <el-radio label="spring">春耕</el-radio>
        <el-radio label="summer">夏耘</el-radio>
        <el-radio label="autumn">秋收</el-radio>
        <el-radio label="winter">冬藏</el-radio>
      </el-radio-group>
      <el-input
        v-model="searchKeyword"
        placeholder="搜索内容（如：播种、病虫害）"
        class="search-input"
        @keyup.enter="searchContent"
        prefix-icon="el-icon-search"
        maxlength="20"
      ></el-input>
    </div>

    <!-- 内容展示区（图文/视频列表，适配输出要求） -->
    <div class="content-list">
      <el-card
        v-for="(item, idx) in contentList"
        :key="idx"
        class="content-card"
      >
        <!-- 内容封面 + 类型标签 -->
        <div class="card-header">
          <img :src="item.coverImg" alt="内容封面" class="cover-img" />
          <el-tag :type="getTagType(item.type)">{{ item.typeText }}</el-tag>
        </div>
        <!-- 内容标题 + 摘要 -->
        <h3 class="card-title">{{ item.title }}</h3>
        <p class="card-desc">{{ item.summary }}</p>
        <!-- 操作按钮（收藏/查看详情） -->
        <div class="card-actions">
          <el-button
            type="text"
            icon="el-icon-star-off"
            @click="collectContent(item.id)"
            >收藏</el-button
          >
          <el-button type="primary" size="small" @click="viewDetail(item.id)"
            >查看详情</el-button
          >
        </div>
      </el-card>

      <!-- 无数据提示 -->
      <el-empty
        description="暂无相关科普内容"
        v-if="contentList.length === 0"
        class="no-data"
      ></el-empty>
    </div>
  </div>
</template>

<script>
// 组件名声明（多单词，符合Vue规范）
export default {
  name: "SeasonalList",
};
</script>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus"; // 导入ElMessage，解决未定义错误

const router = useRouter();
// 响应式变量（符合输入约束要求）
const selectedSeason = ref("spring"); // 默认春耕
const searchKeyword = ref(""); // 搜索关键词（1-20字符）
const contentList = ref([]); // 科普内容列表
const activeIndex = ref("3"); // 当前激活导航

// 页面加载时默认加载春耕内容
onMounted(() => {
  loadContent("spring");
});

// 按季节加载内容（模拟接口数据，后续可对接后端）
const loadContent = (season) => {
  // 模拟四季内容数据（符合输出格式：图文/视频）
  const mockData = {
    spring: [
      {
        id: 1,
        title: "春耕播种前的土壤准备",
        summary: "春季播种需检测土壤墒情，pH值6.5-7.5最适宜农作物生长",
        type: "article",
        typeText: "文章",
        coverImg: "@/assets/images/spring1.jpg",
      },
      {
        id: 2,
        title: "玉米春季播种密度控制",
        summary: "华北地区玉米每亩播种3500-4000株，保证通风透光",
        type: "video",
        typeText: "视频",
        coverImg: "@/assets/images/spring2.jpg",
      },
    ],
    summer: [
      {
        id: 3,
        title: "夏季水稻病虫害防治",
        summary: "稻飞虱可用生物农药防治，减少化学残留，保护生态环境",
        type: "article",
        typeText: "文章",
        coverImg: "@/assets/images/summer1.jpg",
      },
    ],
    autumn: [
      {
        id: 4,
        title: "秋收玉米收割时机判断",
        summary: "玉米苞叶变黄、籽粒变硬时即可收割，避免过早或过晚影响产量",
        type: "video",
        typeText: "视频",
        coverImg: "@/assets/images/autumn1.jpg",
      },
    ],
    winter: [
      {
        id: 5,
        title: "冬季大棚蔬菜保温技术",
        summary: "采用双层膜覆盖，夜间温度可提高3-5℃，保障蔬菜正常生长",
        type: "article",
        typeText: "文章",
        coverImg: "@/assets/images/winter1.jpg",
      },
    ],
  };
  contentList.value = mockData[season] || [];
};

// 关键词搜索（符合检索功能要求）
const searchContent = () => {
  if (!searchKeyword.value.trim()) {
    loadContent(selectedSeason.value);
    return;
  }
  // 模拟模糊搜索（匹配标题/摘要）
  const filtered = contentList.value.filter(
    (item) =>
      item.title.includes(searchKeyword.value) ||
      item.summary.includes(searchKeyword.value)
  );
  contentList.value = filtered;
  if (filtered.length === 0) ElMessage.info("未找到匹配内容，请更换关键词");
};

// 内容类型标签样式（文章-绿色，视频-蓝色）
const getTagType = (type) => (type === "article" ? "success" : "primary");

// 收藏内容（使用id参数，解决未使用错误）
const collectContent = (id) => {
  ElMessage.success(`收藏成功！内容ID：${id}`); // 明确使用id参数
  // 后续对接收藏接口：await collectApi(id);
};

// 查看详情（使用id参数，解决未使用错误）
const viewDetail = (id) => {
  router.push(`/seasonal/detail/${id}`);
  console.log("跳转详情页，内容ID：", id); // 明确使用id参数
};
</script>

<style scoped>
/* 全局容器样式 */
.seasonal-container {
  width: 100%;
  min-height: 100vh;
  background: #f5f5f5;
}

/* 顶部导航 */
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 50px;
  height: 60px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.logo {
  font-size: 22px;
  font-weight: bold;
  color: #4caf50;
}

.menu {
  flex: 1;
  margin: 0 50px;
}

/* 筛选区 */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 30px;
  padding: 20px 50px;
  background: #fff;
}

.season-radio {
  display: flex;
  gap: 20px;
}

.search-input {
  width: 300px;
  margin-left: auto;
}

/* 内容列表 */
.content-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  padding: 20px 50px;
}

.content-card {
  height: 320px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-header {
  position: relative;
  margin-bottom: 15px;
}

.cover-img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  border-radius: 4px;
}

.el-tag {
  position: absolute;
  top: 10px;
  right: 10px;
}

.card-title {
  font-size: 18px;
  margin-bottom: 10px;
}

.card-desc {
  color: #666;
  font-size: 14px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
}

.no-data {
  padding: 50px;
  text-align: center;
}

/* 响应式适配（符合跨端要求） */
@media (max-width: 768px) {
  .filter-bar {
    flex-direction: column;
    align-items: flex-start;
  }
  .search-input {
    width: 100%;
    margin-left: 0;
    margin-top: 10px;
  }
  .content-list {
    grid-template-columns: 1fr; /* 移动端单列显示 */
  }
  .header {
    padding: 0 20px;
  }
  .menu {
    display: none; /* 移动端隐藏横向菜单，可后续添加汉堡菜单 */
  }
}
</style>

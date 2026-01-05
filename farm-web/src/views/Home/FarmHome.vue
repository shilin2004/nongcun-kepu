<template>
  <div class="farm-home-container">
    <!-- 顶部导航栏 -->
    <el-header class="home-header">
      <div class="header-logo">农村四季科普</div>
      <el-menu
        :default-active="activeMenuIndex"
        mode="horizontal"
        class="header-menu"
      >
        <el-menu-item index="1">首页</el-menu-item>
        <el-menu-item index="2" @click="$router.push('/seasonal')"
          >四季科普</el-menu-item
        >
        <el-menu-item index="3">虚拟农庄</el-menu-item>
        <el-menu-item index="4">互动游戏</el-menu-item>
        <el-menu-item index="5">知识问答</el-menu-item>
        <el-menu-item index="6" @click="$router.push('/user-center')"
          >个人中心</el-menu-item
        >
      </el-menu>
    </el-header>

    <!-- 核心轮播图（图片路径已适配你的存储目录） -->
    <el-carousel
      height="350px"
      class="home-carousel"
      indicator-position="outside"
    >
      <el-carousel-item v-for="(item, index) in carouselList" :key="index">
        <!-- 图片路径使用 @/ 指向 src 目录，完全匹配你的存储路径 -->
        <img :src="item.imgUrl" alt="四季农业科普" class="carousel-img" />
        <div class="carousel-mask">
          <h3 class="carousel-title">{{ item.title }}</h3>
          <p class="carousel-desc">{{ item.desc }}</p>
        </div>
      </el-carousel-item>
    </el-carousel>

    <!-- 功能模块入口 -->
    <div class="home-modules">
      <el-card
        v-for="(module, index) in moduleList"
        :key="index"
        class="module-card"
        @click="goToModule(module.path)"
      >
        <div class="module-icon">
          <el-icon :size="48" :color="module.color">{{ module.icon }}</el-icon>
        </div>
        <h4 class="module-title">{{ module.name }}</h4>
        <p class="module-desc">{{ module.desc }}</p>
      </el-card>
    </div>

    <!-- 热门科普内容推荐 -->
    <div class="home-hot-content">
      <h3 class="section-title">热门科普内容</h3>
      <div class="hot-content-list">
        <el-card
          v-for="(content, index) in hotContentList"
          :key="index"
          class="content-card"
        >
          <img :src="content.coverImg" alt="科普封面" class="content-cover" />
          <div class="content-info">
            <h4 class="content-title">{{ content.title }}</h4>
            <p class="content-summary">{{ content.summary }}</p>
            <el-button type="text" class="view-detail-btn"
              >查看详情 →</el-button
            >
          </div>
        </el-card>
      </div>
    </div>

    <!-- 底部版权信息 -->
    <el-footer class="home-footer">
      <p>© 2026 农村四季科普 版权所有 | 农业科普知识传播平台</p>
    </el-footer>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
// 引入Element Plus图标
import {
  Farm,
  Calendar,
  Image,
  Game,
  HelpFilled,
  User,
} from "@element-plus/icons-vue";

const router = useRouter();

// 轮播图数据（图片路径直接对应 D:\projects\farm-web\src\assets\images\目录）
const carouselList = ref([
  {
    imgUrl: "@/assets/images/spring.jpg", // 直接对应你的图片路径
    title: "春耕时节",
    desc: "了解春季播种技巧、土壤准备、作物选择的核心知识",
  },
  {
    imgUrl: "@/assets/images/summer.jpg",
    title: "夏耘养护",
    desc: "学习夏季灌溉、病虫害防治、作物生长管理要点",
  },
  {
    imgUrl: "@/assets/images/autumn.jpg",
    title: "秋收喜悦",
    desc: "掌握秋季收割时机、果实储存、作物晾晒的科学方法",
  },
  {
    imgUrl: "@/assets/images/winter.jpg",
    title: "冬藏规划",
    desc: "了解冬季农田养护、种子保存、来年种植规划知识",
  },
]);

// 功能模块数据
const moduleList = ref([
  {
    name: "四季科普",
    icon: Calendar,
    color: "#4CAF50",
    desc: "春耕夏耘，秋收冬藏",
    path: "/seasonal",
  },
  {
    name: "虚拟农庄",
    icon: Farm,
    color: "#FF9800",
    desc: "沉浸式漫游体验",
    path: "/virtual-farm",
  },
  {
    name: "多媒体库",
    icon: Image,
    color: "#2196F3",
    desc: "图文视频3D模型",
    path: "/media-library",
  },
  {
    name: "互动游戏",
    icon: Game,
    color: "#9C27B0",
    desc: "趣味学习农业知识",
    path: "/game",
  },
  {
    name: "知识问答",
    icon: HelpFilled,
    color: "#F44336",
    desc: "答题测验巩固知识",
    path: "/quiz",
  },
  {
    name: "个人中心",
    icon: User,
    color: "#00BCD4",
    desc: "学习记录积分管理",
    path: "/user-center",
  },
]);

// 热门科普内容数据
const hotContentList = ref([
  {
    coverImg: "@/assets/images/spring1.jpg",
    title: "春季播种前的土壤准备技巧",
    summary: "土壤墒情检测、pH值调节、基肥施用的科学方法",
  },
  {
    coverImg: "@/assets/images/summer1.jpg",
    title: "夏季水稻病虫害绿色防治",
    summary: "生物农药使用、天敌昆虫保护、生态防治方案",
  },
  {
    coverImg: "@/assets/images/autumn1.jpg",
    title: "玉米秋收时机判断与储存技巧",
    summary: "根据籽粒成熟度判断收割时间，安全储存避免霉变",
  },
]);

// 导航菜单激活索引
const activeMenuIndex = ref("1");

// 跳转到对应模块
const goToModule = (path) => {
  router.push(path);
};
</script>

<style scoped>
/* 全局容器样式 */
.farm-home-container {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 顶部导航栏 */
.home-header {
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

/* 轮播图样式 */
.home-carousel {
  margin: 0 auto;
  width: 100%;
  overflow: hidden;
}

.carousel-img {
  width: 100%;
  height: 100%;
  object-fit: cover; /* 图片自适应容器，不拉伸变形 */
}

.carousel-mask {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 30px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  color: #fff;
}

.carousel-title {
  font-size: 24px;
  margin-bottom: 10px;
}

.carousel-desc {
  font-size: 16px;
  opacity: 0.9;
}

/* 功能模块样式 */
.home-modules {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 30px;
  padding: 50px;
  background-color: #f9f9f9;
}

.module-card {
  height: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.module-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.module-icon {
  margin-bottom: 15px;
}

.module-title {
  font-size: 18px;
  margin-bottom: 8px;
  color: #333;
}

.module-desc {
  font-size: 14px;
  color: #666;
  text-align: center;
}

/* 热门内容样式 */
.home-hot-content {
  padding: 50px;
}

.section-title {
  font-size: 22px;
  color: #333;
  margin-bottom: 30px;
  padding-bottom: 10px;
  border-bottom: 2px solid #4caf50;
  display: inline-block;
}

.hot-content-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
}

.content-card {
  display: flex;
  flex-direction: column;
  height: 300px;
  overflow: hidden;
}

.content-cover {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

.content-info {
  padding: 15px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.content-title {
  font-size: 16px;
  margin-bottom: 10px;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.content-summary {
  font-size: 14px;
  color: #666;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.view-detail-btn {
  color: #4caf50;
  align-self: flex-start;
  margin-top: 10px;
}

/* 底部样式 */
.home-footer {
  background-color: #333;
  color: #fff;
  text-align: center;
  padding: 20px;
  margin-top: auto;
}

/* 响应式适配（符合需求3.2.3跨端要求） */
@media (max-width: 768px) {
  .home-header {
    padding: 0 20px;
  }

  .header-menu {
    display: none; /* 移动端隐藏横向菜单，后续可添加汉堡菜单 */
  }

  .home-carousel {
    height: 250px !important;
  }

  .home-modules,
  .home-hot-content {
    padding: 30px 20px;
  }

  .carousel-title {
    font-size: 20px;
  }

  .carousel-desc {
    font-size: 14px;
  }
}
</style>

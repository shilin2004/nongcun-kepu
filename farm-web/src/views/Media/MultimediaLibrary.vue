<template>
  <div class="multimedia-library-container">
    <!-- 顶部导航栏（与全局风格统一，符合需求3.6易用性要求） -->
    <el-header class="library-header">
      <div class="header-logo">农村四季科普</div>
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
        <el-menu-item index="/quiz">知识问答</el-menu-item>
        <el-menu-item index="/user-center">个人中心</el-menu-item>
      </el-menu>
    </el-header>

    <!-- 筛选与搜索区（符合需求3.3.1输入约束） -->
    <div class="filter-search-bar">
      <!-- 季节分类筛选 -->
      <el-radio-group
        v-model="selectedSeason"
        @change="filterContent"
        class="season-filter"
      >
        <el-radio label="all">全部季节</el-radio>
        <el-radio label="spring">春耕</el-radio>
        <el-radio label="summer">夏耘</el-radio>
        <el-radio label="autumn">秋收</el-radio>
        <el-radio label="winter">冬藏</el-radio>
      </el-radio-group>

      <!-- 内容类型筛选 -->
      <el-select
        v-model="selectedType"
        placeholder="选择内容类型"
        class="type-select"
        @change="filterContent"
      >
        <el-option label="全部类型" value="all"></el-option>
        <el-option label="图片" value="image"></el-option>
        <el-option label="视频" value="video"></el-option>
        <el-option label="3D模型" value="model"></el-option>
      </el-select>

      <!-- 关键词搜索 -->
      <el-input
        v-model="searchKeyword"
        placeholder="搜索内容（1-20个字符）"
        class="search-input"
        @keyup.enter="searchContent"
        prefix-icon="el-icon-search"
        maxlength="20"
      ></el-input>
    </div>

    <!-- 内容展示区（响应式布局，符合需求3.2.3跨端要求） -->
    <div class="content-grid">
      <!-- 图片类内容卡片 -->
      <el-card
        v-for="(item, index) in filteredContentList"
        :key="index"
        class="content-card"
        :class="`content-type-${item.type}`"
      >
        <!-- 内容预览区 -->
        <div class="content-preview" @click="previewContent(item)">
          <template v-if="item.type === 'image'">
            <img :src="item.url" alt="图片内容" class="preview-image" />
          </template>
          <template v-else-if="item.type === 'video'">
            <video
              class="preview-video"
              poster="item.coverUrl"
              controlsList="nodownload"
              preload="metadata"
            >
              <source :src="item.url" type="video/mp4" />
              您的浏览器不支持视频播放
            </video>
            <el-icon class="play-icon">
              <Play />
            </el-icon>
          </template>
          <template v-else-if="item.type === 'model'">
            <div class="model-preview">
              <el-icon class="model-icon">
                <Cubes />
              </el-icon>
              <p class="model-tip">点击查看3D模型</p>
            </div>
          </template>
          <!-- 类型标签 -->
          <el-tag :type="getTagType(item.type)" class="content-tag">
            {{
              item.type === "image"
                ? "图片"
                : item.type === "video"
                ? "视频"
                : "3D模型"
            }}
          </el-tag>
          <!-- 季节标签 -->
          <el-tag type="info" class="season-tag">
            {{
              item.season === "spring"
                ? "春耕"
                : item.season === "summer"
                ? "夏耘"
                : item.season === "autumn"
                ? "秋收"
                : "冬藏"
            }}
          </el-tag>
        </div>

        <!-- 内容信息区 -->
        <div class="content-info">
          <h3 class="content-title">
            {{ item.title }}
          </h3>
          <p class="content-desc">
            {{ item.description }}
          </p>
        </div>

        <!-- 操作按钮区 -->
        <div class="content-actions">
          <el-button
            type="text"
            icon="el-icon-star-off"
            :class="isCollected(item.id) ? 'collected' : ''"
            @click="handleCollection(item, $event)"
          >
            {{ isCollected(item.id) ? "已收藏" : "收藏" }}
          </el-button>
          <el-button
            type="text"
            icon="el-icon-share"
            @click="handleShare(item)"
          >
            分享
          </el-button>
          <el-button type="primary" size="small" @click="gotoDetail(item.id)">
            查看详情
          </el-button>
        </div>
      </el-card>

      <!-- 无数据提示（符合需求3.5故障处理要求） -->
      <el-empty
        description="暂无匹配的多媒体内容，请更换筛选条件或关键词"
        class="no-content"
        v-if="filteredContentList.length === 0"
      ></el-empty>
    </div>

    <!-- 内容预览弹窗 -->
    <el-dialog
      title="内容预览"
      v-model="showPreviewDialog"
      width="80%"
      append-to-body
    >
      <div class="preview-dialog-content">
        <template v-if="currentPreviewItem.type === 'image'">
          <img
            :src="currentPreviewItem.url"
            alt="图片预览"
            class="dialog-image"
          />
        </template>
        <template v-else-if="currentPreviewItem.type === 'video'">
          <video
            class="dialog-video"
            controls
            controlsList="nodownload"
            preload="auto"
          >
            <source :src="currentPreviewItem.url" type="video/mp4" />
            您的浏览器不支持视频播放
          </video>
        </template>
        <template v-else-if="currentPreviewItem.type === 'model'">
          <div class="dialog-model">
            <div class="model-loading" v-if="modelLoading">
              <el-loading-spinner></el-loading-spinner>
              <p>3D模型加载中...</p>
            </div>
            <div class="model-container" v-else>
              <!-- 实际项目中此处嵌入Three.js/Unity WebGL渲染容器 -->
              <div class="model-placeholder">
                <el-icon class="placeholder-icon">
                  <Cubes />
                </el-icon>
                <p>3D模型交互展示区</p>
                <p>支持旋转、缩放操作</p>
              </div>
            </div>
          </div>
        </template>
        <div class="preview-info">
          <h3>{{ currentPreviewItem.title }}</h3>
          <p>{{ currentPreviewItem.description }}</p>
          <div class="preview-meta">
            <span>发布时间：{{ currentPreviewItem.publishTime }}</span>
            <span>浏览量：{{ currentPreviewItem.viewCount }}</span>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 分享弹窗 -->
    <el-dialog
      title="分享内容"
      v-model="showShareDialog"
      width="500px"
      append-to-body
    >
      <div class="share-container">
        <div class="share-options">
          <div class="share-option" @click="copyLink">
            <el-icon class="share-icon">
              <Link />
            </el-icon>
            <p>复制链接</p>
          </div>
          <div class="share-option" @click="shareToWechat">
            <el-icon class="share-icon" style="color: #07c160">
              <Wechat />
            </el-icon>
            <p>微信分享</p>
          </div>
          <div class="share-option" @click="shareToQQ">
            <el-icon class="share-icon" style="color: #12b7f5">
              <Qq />
            </el-icon>
            <p>QQ分享</p>
          </div>
          <div class="share-option" @click="downloadContent">
            <el-icon class="share-icon" style="color: #ff7d00">
              <Download />
            </el-icon>
            <p>下载保存</p>
          </div>
        </div>
        <div class="share-link" v-if="currentShareItem">
          <p>分享链接：</p>
          <el-input
            :value="`${window.location.origin}/#/media-detail/${currentShareItem.id}`"
            readonly
            class="link-input"
          ></el-input>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
// 组件名声明（多单词命名，符合Vue规范）
export default {
  name: "MultimediaLibrary",
};
</script>

<script setup>
// 导入核心依赖（按规范排序，无冗余导入）
import { ref, onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/userStore";
import {
  ElMessage,
  ElDialog,
  ElCard,
  ElMenu,
  ElMenuItem,
  ElRadioGroup,
  ElRadio,
  ElSelect,
  ElOption,
  ElInput,
  ElTag,
  ElButton,
  ElIcon,
  ElEmpty,
  ElLoadingSpinner,
} from "element-plus";
import {
  Play,
  Cubes,
  Link,
  Wechat,
  Qq,
  Download,
} from "@element-plus/icons-vue";

// 初始化路由与状态管理
const router = useRouter();
const userStore = useUserStore();

// 响应式变量（按功能分类声明）
// 导航状态
const activeMenuIndex = ref("/media-library");
// 筛选与搜索状态
const selectedSeason = ref("all");
const selectedType = ref("all");
const searchKeyword = ref("");
// 内容数据（模拟农业知识库数据，符合需求3.4数据规模要求）
const contentList = ref([]);
const filteredContentList = ref([]);
// 预览与分享弹窗状态
const showPreviewDialog = ref(false);
const showShareDialog = ref(false);
const currentPreviewItem = ref({});
const currentShareItem = ref({});
const modelLoading = ref(false);

// 页面加载时初始化数据
onMounted(() => {
  // 模拟加载农业知识库数据（实际项目对接后端接口）
  loadMockContentData();
  // 从Pinia获取用户收藏数据
  userStore.getUserInfo();
});

// 监听筛选条件变化，实时更新内容列表
watch([selectedSeason, selectedType], () => {
  filterContent();
});

// 加载模拟数据（符合需求3.3.2输出格式要求）
const loadMockContentData = () => {
  contentList.value = [
    {
      id: 1,
      title: "春季土壤墒情检测实拍",
      description:
        "春耕前土壤湿度检测关键步骤，适宜播种的土壤墒情标准为60%-70%",
      type: "image",
      url: "@/assets/images/media/spring-soil.jpg",
      season: "spring",
      publishTime: "2026-01-01",
      viewCount: 1256,
      coverUrl: "",
    },
    {
      id: 2,
      title: "玉米病虫害绿色防治技术",
      description: "夏季玉米常见病虫害识别与生物农药防治方法，减少化学残留",
      type: "video",
      url: "@/assets/videos/media/corn-pest-control.mp4",
      coverUrl: "@/assets/images/media/corn-pest-cover.jpg",
      season: "summer",
      publishTime: "2026-01-02",
      viewCount: 892,
    },
    {
      id: 3,
      title: "小麦植株3D结构模型",
      description: "秋收小麦的根、茎、叶、穗完整结构3D展示，了解作物生长机理",
      type: "model",
      url: "@/assets/models/media/wheat-plant.glb",
      season: "autumn",
      publishTime: "2026-01-03",
      viewCount: 645,
    },
    {
      id: 4,
      title: "冬季大棚保温覆盖技术",
      description: "双层膜覆盖与秸秆保温对比实验，可提高棚内温度3-5℃",
      type: "image",
      url: "@/assets/images/media/winter-greenhouse.jpg",
      season: "winter",
      publishTime: "2026-01-04",
      viewCount: 923,
    },
    {
      id: 5,
      title: "水稻育秧全过程演示",
      description: "春耕水稻育秧从浸种到移栽的完整视频教程，时长3分45秒",
      type: "video",
      url: "@/assets/videos/media/rice-seedling.mp4",
      coverUrl: "@/assets/images/media/rice-seedling-cover.jpg",
      season: "spring",
      publishTime: "2026-01-05",
      viewCount: 1568,
    },
    {
      id: 6,
      title: "番茄生长周期3D模型",
      description: "从种子发芽到果实成熟的全周期3D演示，支持多角度观察",
      type: "model",
      url: "@/assets/models/media/tomato-growth.glb",
      season: "summer",
      publishTime: "2026-01-06",
      viewCount: 732,
    },
  ];
  // 初始化筛选结果
  filteredContentList.value = [...contentList.value];
};

// 按季节和类型筛选内容
const filterContent = () => {
  let result = [...contentList.value];

  // 按季节筛选
  if (selectedSeason.value !== "all") {
    result = result.filter((item) => item.season === selectedSeason.value);
  }

  // 按类型筛选
  if (selectedType.value !== "all") {
    result = result.filter((item) => item.type === selectedType.value);
  }

  filteredContentList.value = result;
};

// 关键词搜索功能（符合需求3.3.1模糊匹配要求）
const searchContent = () => {
  const keyword = searchKeyword.value.trim();
  if (!keyword) {
    filterContent();
    return;
  }

  const result = contentList.value.filter(
    (item) => item.title.includes(keyword) || item.description.includes(keyword)
  );

  filteredContentList.value = result;

  if (result.length === 0) {
    ElMessage.info("未找到匹配内容，请更换关键词");
  }
};

// 内容预览功能
const previewContent = (item) => {
  currentPreviewItem.value = { ...item };
  showPreviewDialog.value = true;

  // 3D模型加载模拟
  if (item.type === "model") {
    modelLoading.value = true;
    setTimeout(() => {
      modelLoading.value = false;
    }, 1500);
  }
};

// 收藏功能（与用户中心数据同步，符合需求3.1数据关联要求）
const handleCollection = (item, e) => {
  e.stopPropagation(); // 阻止事件冒泡，避免触发预览
  const userInfo = userStore.getUserInfo();

  if (!userInfo) {
    ElMessage.warning("请先登录后再进行收藏");
    router.push("/user-center");
    return;
  }

  const isCollected = userStore.userInfo.collections?.some(
    (col) => col.id === item.id
  );

  if (isCollected) {
    // 取消收藏
    userStore.userInfo.collections = userStore.userInfo.collections.filter(
      (col) => col.id !== item.id
    );
    ElMessage.success("取消收藏成功");
  } else {
    // 添加收藏
    if (!userStore.userInfo.collections) {
      userStore.userInfo.collections = [];
    }
    userStore.userInfo.collections.push({
      id: item.id,
      title: item.title,
      type: item.type,
      url: item.url,
      collectTime: new Date().toLocaleDateString(),
    });
    ElMessage.success("收藏成功");
  }

  // 保存到本地存储
  userStore.setUserInfo(userStore.userInfo);
};

// 检查是否已收藏
const isCollected = (id) => {
  return userStore.userInfo?.collections?.some((col) => col.id === id) || false;
};

// 分享功能
const handleShare = (item, e) => {
  e.stopPropagation();
  currentShareItem.value = { ...item };
  showShareDialog.value = true;
};

// 复制分享链接
const copyLink = () => {
  const link = `${window.location.origin}/#/media-detail/${currentShareItem.value.id}`;
  navigator.clipboard
    .writeText(link)
    .then(() => {
      ElMessage.success("链接复制成功");
    })
    .catch(() => {
      ElMessage.error("链接复制失败，请手动复制");
    });
};

// 微信分享（模拟）
const shareToWechat = () => {
  ElMessage.info("已唤起微信分享");
  // 实际项目中对接微信JS-SDK
};

// QQ分享（模拟）
const shareToQQ = () => {
  ElMessage.info("已唤起QQ分享");
  // 实际项目中对接QQ分享API
};

// 下载内容
const downloadContent = () => {
  const item = currentShareItem.value;
  ElMessage.info(
    `正在下载${
      item.type === "image" ? "图片" : item.type === "video" ? "视频" : "3D模型"
    }`
  );
  // 实际项目中实现文件下载逻辑
};

// 跳转到详情页
const gotoDetail = (id) => {
  router.push(`/media-detail/${id}`);
};

// 获取标签类型（用于样式区分）
const getTagType = (type) => {
  switch (type) {
    case "image":
      return "success";
    case "video":
      return "primary";
    case "model":
      return "warning";
    default:
      return "info";
  }
};
</script>

<style scoped>
/* 全局容器样式 */
.multimedia-library-container {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
}

/* 顶部导航样式 */
.library-header {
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

/* 筛选与搜索区样式 */
.filter-search-bar {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px 50px;
  background-color: #fff;
  flex-wrap: wrap;
}

.season-filter {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.type-select {
  width: 180px;
}

.search-input {
  width: 350px;
  margin-left: auto;
}

/* 内容展示区样式 */
.content-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 25px;
  padding: 20px 50px;
  flex: 1;
}

.content-card {
  height: 420px;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  cursor: pointer;
}

.content-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

/* 内容预览区样式 */
.content-preview {
  position: relative;
  width: 100%;
  height: 220px;
  border-radius: 4px;
  overflow: hidden;
  background-color: #fafafa;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 40px;
  color: #fff;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.model-preview {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #666;
}

.model-icon {
  font-size: 60px;
  margin-bottom: 15px;
  color: #4caf50;
}

.model-tip {
  font-size: 16px;
}

/* 标签样式 */
.content-tag {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 10;
}

.season-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 10;
}

/* 内容信息区样式 */
.content-info {
  padding: 15px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.content-title {
  font-size: 18px;
  margin: 0 0 10px 0;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.content-desc {
  font-size: 14px;
  color: #666;
  margin: 0;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 操作按钮区样式 */
.content-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 15px 15px;
}

.content-actions .el-button {
  padding: 5px 10px;
}

.collected {
  color: #ff4500;
}

/* 无内容提示样式 */
.no-content {
  grid-column: 1 / -1;
  padding: 80px 0;
}

/* 预览弹窗样式 */
.preview-dialog-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.dialog-image {
  width: 100%;
  max-height: 60vh;
  object-fit: contain;
}

.dialog-video {
  width: 100%;
  max-height: 60vh;
  object-fit: contain;
}

.dialog-model {
  width: 100%;
  height: 60vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #fafafa;
}

.model-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  color: #666;
}

.model-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  color: #666;
}

.placeholder-icon {
  font-size: 80px;
  color: #4caf50;
}

.preview-info {
  padding: 10px 0;
}

.preview-info h3 {
  margin: 0 0 10px 0;
  font-size: 20px;
}

.preview-info p {
  margin: 0 0 10px 0;
  color: #666;
  line-height: 1.6;
}

.preview-meta {
  display: flex;
  gap: 30px;
  font-size: 14px;
  color: #999;
}

/* 分享弹窗样式 */
.share-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.share-options {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: 20px;
}

.share-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 15px;
  border-radius: 8px;
  transition: background-color 0.3s ease;
}

.share-option:hover {
  background-color: #f5f5f5;
}

.share-icon {
  font-size: 36px;
}

.share-link {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.link-input {
  cursor: text;
}

/* 响应式适配（符合需求3.2.3跨端要求） */
@media (max-width: 1200px) {
  .content-grid {
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  }
}

@media (max-width: 768px) {
  .library-header {
    padding: 0 20px;
  }

  .header-menu {
    display: none;
  }

  .filter-search-bar {
    padding: 15px;
    gap: 15px;
  }

  .search-input {
    width: 100%;
    margin-left: 0;
  }

  .content-grid {
    padding: 15px;
    grid-template-columns: 1fr;
  }

  .content-card {
    height: auto;
  }

  .content-preview {
    height: 180px;
  }

  .dialog-image,
  .dialog-video,
  .dialog-model {
    max-height: 40vh;
  }

  .preview-meta {
    flex-direction: column;
    gap: 5px;
  }
}
</style>

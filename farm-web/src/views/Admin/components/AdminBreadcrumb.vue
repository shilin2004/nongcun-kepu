<template>
  <el-breadcrumb separator="/" class="breadcrumb">
    <el-breadcrumb-item :to="{ path: '/admin/dashboard' }"
      >后台首页</el-breadcrumb-item
    >
    <el-breadcrumb-item v-for="(item, index) in breadcrumbList" :key="index">{{
      item
    }}</el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script>
// 你可能原本只有 export default {}，现在补充 name 属性
export default {
  name: "AdminBreadcrumb", // 这就是你要找的代码，加在这里即可
};
</script>

<script setup>
import { ref, watch } from "vue";
import { useRoute } from "vue-router";
import { ElBreadcrumb, ElBreadcrumbItem } from "element-plus";

const route = useRoute();
const breadcrumbList = ref([]);

// 监听路由变化，更新面包屑
watch(
  () => route.path,
  (newPath) => {
    updateBreadcrumb(newPath);
  },
  { immediate: true }
);

// 更新面包屑逻辑
const updateBreadcrumb = (path) => {
  const pathMap = {
    "/admin/dashboard": "后台仪表盘",
    "/admin/question-bank": "题库管理",
    "/admin/article": "文章管理",
    "/admin/video": "视频管理",
    "/admin/season": "季节分类管理",
    "/admin/quiz": "测验管理",
    "/admin/user": "用户管理",
    "/admin/system/account": "管理员账号",
    "/admin/system/log": "操作日志",
    "/admin/system/config": "系统配置",
  };

  const segments = path.split("/").filter((seg) => seg);
  const currentPath = "/" + segments.join("/");
  breadcrumbList.value = pathMap[currentPath] ? [pathMap[currentPath]] : [];
};
</script>

<style scoped>
.breadcrumb {
  font-size: 14px;
  color: #666;
}
</style>

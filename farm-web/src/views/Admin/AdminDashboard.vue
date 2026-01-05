<template>
  <div class="admin-dashboard">
    <!-- 数据统计卡片区域 -->
    <div class="stats-card-container">
      <el-card class="stats-card" shadow="hover">
        <div class="stats-card-content">
          <el-icon class="stats-icon user-icon"><User /></el-icon>
          <div class="stats-info">
            <p class="stats-label">总注册用户数</p>
            <h3 class="stats-value">{{ totalUser }}</h3>
            <p class="stats-trend">
              <el-icon class="trend-icon up-icon"><ArrowUp /></el-icon>
              <span class="up-text">{{ userGrowthRate }}%</span> 较上月
            </p>
          </div>
        </div>
      </el-card>

      <el-card class="stats-card" shadow="hover">
        <div class="stats-card-content">
          <el-icon class="stats-icon question-icon"><Book /></el-icon>
          <div class="stats-info">
            <p class="stats-label">题库总题数</p>
            <h3 class="stats-value">{{ totalQuestion }}</h3>
            <p class="stats-trend">
              <el-icon class="trend-icon up-icon"><ArrowUp /></el-icon>
              <span class="up-text">{{ questionGrowthRate }}%</span> 较上月
            </p>
          </div>
        </div>
      </el-card>

      <el-card class="stats-card" shadow="hover">
        <div class="stats-card-content">
          <el-icon class="stats-icon quiz-icon"><List /></el-icon>
          <div class="stats-info">
            <p class="stats-label">已创建测验数</p>
            <h3 class="stats-value">{{ totalQuiz }}</h3>
            <p class="stats-trend">
              <el-icon class="trend-icon up-icon"><ArrowUp /></el-icon>
              <span class="up-text">{{ quizGrowthRate }}%</span> 较上月
            </p>
          </div>
        </div>
      </el-card>

      <el-card class="stats-card" shadow="hover">
        <div class="stats-card-content">
          <el-icon class="stats-icon article-icon"><Document /></el-icon>
          <div class="stats-info">
            <p class="stats-label">科普文章总数</p>
            <h3 class="stats-value">{{ totalArticle }}</h3>
            <p class="stats-trend">
              <el-icon class="trend-icon up-icon"><ArrowUp /></el-icon>
              <span class="up-text">{{ articleGrowthRate }}%</span> 较上月
            </p>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 -->
    <div class="chart-container">
      <el-card class="chart-card" shadow="hover">
        <div class="card-header">
          <h3 class="card-title">用户增长趋势</h3>
          <el-select
            v-model="chartTimeType"
            class="time-select"
            placeholder="选择时间范围"
          >
            <el-option label="近7天" value="7d"></el-option>
            <el-option label="近30天" value="30d"></el-option>
            <el-option label="近90天" value="90d"></el-option>
          </el-select>
        </div>
        <div class="chart-content">
          <div id="userGrowthChart" style="width: 100%; height: 300px"></div>
        </div>
      </el-card>

      <el-card class="chart-card" shadow="hover">
        <div class="card-header">
          <h3 class="card-title">题库分类分布</h3>
        </div>
        <div class="chart-content">
          <div id="questionTypeChart" style="width: 100%; height: 300px"></div>
        </div>
      </el-card>
    </div>

    <!-- 最近操作日志区域 -->
    <div class="log-container">
      <el-card class="log-card" shadow="hover">
        <div class="card-header">
          <h3 class="card-title">最近操作日志</h3>
          <el-button type="text" @click="fetchLatestLog">刷新</el-button>
        </div>
        <div class="log-table">
          <el-table
            :data="latestLogList"
            border
            stripe
            size="small"
            :show-header="true"
          >
            <el-table-column
              label="操作人"
              prop="operator"
              width="120"
              align="center"
            ></el-table-column>
            <el-table-column
              label="操作类型"
              prop="operationType"
              width="120"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="getOperationTagType(scope.row.operationType)">{{
                  scope.row.operationType
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="操作内容"
              prop="operationContent"
              min-width="200"
            ></el-table-column>
            <el-table-column
              label="操作时间"
              prop="operationTime"
              width="180"
              align="center"
            ></el-table-column>
            <el-table-column
              label="操作状态"
              prop="status"
              width="100"
              align="center"
            >
              <template #default="scope">
                <el-tag
                  :type="scope.row.status === '成功' ? 'success' : 'danger'"
                  >{{ scope.row.status }}</el-tag
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
export default {
  name: "AdminDashboard",
};
</script>

<script setup>
// 导入核心依赖
import { ref, onMounted, watch } from "vue";
import {
  ElCard,
  ElTable,
  ElTableColumn,
  ElTag,
  ElSelect,
  ElOption,
  ElButton,
  ElIcon,
} from "element-plus";
import { User, Book, List, Document, ArrowUp } from "@element-plus/icons-vue";
// 导入ECharts（数据可视化）
import echarts from "echarts";

// 响应式变量：统计数据
const totalUser = ref(1256); // 总用户数
const totalQuestion = ref(589); // 总题数
const totalQuiz = ref(36); // 总测验数
const totalArticle = ref(186); // 总文章数
const userGrowthRate = ref(12.5); // 用户增长率
const questionGrowthRate = ref(28.3); // 题库增长率
const quizGrowthRate = ref(16.7); // 测验增长率
const articleGrowthRate = ref(22.1); // 文章增长率

// 响应式变量：图表
const chartTimeType = ref("30d"); // 图表时间范围
let userGrowthChart = null; // 用户增长图表实例
let questionTypeChart = null; // 题库分类图表实例

// 响应式变量：操作日志
const latestLogList = ref([]); // 最近操作日志列表

// 页面加载时初始化
onMounted(() => {
  initCharts(); // 初始化图表
  fetchLatestLog(); // 获取最新操作日志
});

// 初始化图表
const initCharts = () => {
  // 1. 初始化用户增长趋势图表
  userGrowthChart = echarts.init(document.getElementById("userGrowthChart"));
  updateUserGrowthChart();

  // 2. 初始化题库分类分布图表
  questionTypeChart = echarts.init(
    document.getElementById("questionTypeChart")
  );
  updateQuestionTypeChart();

  // 窗口大小变化时，重置图表大小
  window.addEventListener("resize", () => {
    userGrowthChart && userGrowthChart.resize();
    questionTypeChart && questionTypeChart.resize();
  });
};

// 更新用户增长趋势图表
const updateUserGrowthChart = () => {
  // 模拟不同时间范围的图表数据
  let xData = [];
  let yData = [];

  if (chartTimeType.value === "7d") {
    xData = ["第1天", "第2天", "第3天", "第4天", "第5天", "第6天", "第7天"];
    yData = [1180, 1195, 1208, 1220, 1235, 1248, 1256];
  } else if (chartTimeType.value === "30d") {
    xData = Array.from({ length: 30 }, (_, i) => `${i + 1}日`);
    yData = Array.from(
      { length: 30 },
      (_, i) => 1000 + Math.floor(Math.random() * (i + 20))
    );
  } else if (chartTimeType.value === "90d") {
    xData = Array.from({ length: 90 }, (_, i) => `${i + 1}日`);
    yData = Array.from(
      { length: 90 },
      (_, i) => 800 + Math.floor(Math.random() * (i + 30))
    );
  }

  const option = {
    title: { show: false },
    tooltip: { trigger: "axis" },
    legend: { data: ["用户数"], align: "right" },
    grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
    xAxis: {
      type: "category",
      data: xData,
      axisLabel: { fontSize: 12 },
    },
    yAxis: {
      type: "value",
      min: Math.min(...yData) - 50,
      axisLabel: { fontSize: 12 },
    },
    series: [
      {
        name: "用户数",
        type: "line",
        data: yData,
        smooth: true,
        lineStyle: { color: "#4CAF50", width: 2 },
        itemStyle: { color: "#4CAF50" },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(76, 175, 80, 0.3)" },
              { offset: 1, color: "rgba(76, 175, 80, 0.05)" },
            ],
          },
        },
      },
    ],
  };

  userGrowthChart.setOption(option);
};

// 更新题库分类分布图表
const updateQuestionTypeChart = () => {
  const option = {
    title: { show: false },
    tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
    legend: {
      orient: "vertical",
      left: "left",
      top: "center",
      fontSize: 12,
    },
    series: [
      {
        name: "题目类型",
        type: "pie",
        radius: ["40%", "70%"],
        center: ["60%", "50%"],
        avoidLabelOverlap: false,
        label: { show: false, position: "center" },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: "bold" },
        },
        labelLine: { show: false },
        data: [
          { value: 235, name: "单选题" },
          { value: 156, name: "多选题" },
          { value: 108, name: "判断题" },
          { value: 90, name: "简答题" },
        ],
        itemStyle: {
          color: ["#4CAF50", "#2196F3", "#FFC107", "#FF5722"],
        },
      },
    ],
  };

  questionTypeChart.setOption(option);
};

// 监听图表时间类型变化，更新用户增长图表
watch(
  () => chartTimeType.value,
  () => {
    updateUserGrowthChart();
  }
);

// 获取最新操作日志
const fetchLatestLog = () => {
  // 模拟操作日志数据
  latestLogList.value = [
    {
      operator: "admin",
      operationType: "新增题目",
      operationContent: '新增春耕类单选题："水稻育秧的最佳温度是多少？"',
      operationTime: "2026-01-04 21:30:15",
      status: "成功",
    },
    {
      operator: "content_admin",
      operationType: "编辑文章",
      operationContent: "编辑文章《小麦秋收技巧》，更新核心知识点",
      operationTime: "2026-01-04 20:15:36",
      status: "成功",
    },
    {
      operator: "admin",
      operationType: "删除用户",
      operationContent: "删除无效用户账号：test123456",
      operationTime: "2026-01-04 18:45:22",
      status: "成功",
    },
    {
      operator: "content_admin",
      operationType: "导入题库",
      operationContent: "批量导入夏耘类题目Excel文件，共50题",
      operationTime: "2026-01-04 16:20:48",
      status: "成功",
    },
    {
      operator: "admin",
      operationType: "系统配置",
      operationContent: '修改网站默认标题为"农村四季科普平台"',
      operationTime: "2026-01-04 14:10:33",
      status: "成功",
    },
    {
      operator: "content_admin",
      operationType: "新增测验",
      operationContent: '新增"春耕知识达标测验"，包含20道题目',
      operationTime: "2026-01-04 12:05:18",
      status: "失败",
      failReason: "题目ID不存在",
    },
  ];
};

// 获取操作类型标签样式
const getOperationTagType = (type) => {
  switch (type) {
    case "新增题目":
    case "新增测验":
    case "新增文章":
      return "success";
    case "编辑题目":
    case "编辑文章":
    case "系统配置":
      return "primary";
    case "删除用户":
    case "删除题目":
      return "danger";
    case "导入题库":
    case "导出题库":
      return "warning";
    default:
      return "info";
  }
};
</script>

<style scoped>
/* 仪表盘全局容器 */
.admin-dashboard {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 统计卡片容器 */
.stats-card-container {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.stats-card {
  flex: 1;
  min-width: 200px;
  max-width: calc(25% - 15px);
}

@media (max-width: 1200px) {
  .stats-card {
    max-width: calc(50% - 10px);
  }
}

@media (max-width: 768px) {
  .stats-card {
    max-width: 100%;
  }
}

.stats-card-content {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px 0;
}

.stats-icon {
  font-size: 36px;
  width: 60px;
  height: 60px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  color: #fff;
}

.user-icon {
  background-color: #4caf50;
}

.question-icon {
  background-color: #2196f3;
}

.quiz-icon {
  background-color: #ffc107;
}

.article-icon {
  background-color: #ff5722;
}

.stats-info {
  flex: 1;
}

.stats-label {
  font-size: 14px;
  color: #666;
  margin: 0 0 5px 0;
}

.stats-value {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 5px 0;
}

.stats-trend {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
}

.trend-icon {
  font-size: 12px;
}

.up-icon {
  color: #4caf50;
}

.down-icon {
  color: #ff5722;
}

.up-text {
  color: #4caf50;
  font-weight: 500;
}

.down-text {
  color: #ff5722;
  font-weight: 500;
}

/* 图表容器 */
.chart-container {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  margin-top: 10px;
}

.chart-card {
  flex: 1;
  min-width: 300px;
  width: calc(50% - 10px);
}

@media (max-width: 768px) {
  .chart-card {
    width: 100%;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 15px;
}

.card-title {
  font-size: 16px;
  color: #333;
  margin: 0;
  font-weight: 600;
}

.time-select {
  width: 120px;
  font-size: 12px;
}

.chart-content {
  width: 100%;
  height: 300px;
}

/* 操作日志容器 */
.log-container {
  margin-top: 10px;
  width: 100%;
}

.log-card {
  width: 100%;
}

.log-table {
  width: 100%;
  margin-top: 15px;
}
</style>

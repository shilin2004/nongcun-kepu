<template>
  <div class="quiz-module-container">
    <!-- 顶部导航栏（与全局风格统一，符合需求3.6易用性要求） -->
    <el-header class="quiz-header">
      <div class="header-logo">农村四季科普 - 知识问答与测验</div>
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
        <el-menu-item index="/user-center">个人中心</el-menu-item>
      </el-menu>
    </el-header>

    <!-- 测验选择界面（未开始测验时显示） -->
    <div class="quiz-selection" v-if="!currentQuiz">
      <div class="section-title">
        <h2>农业知识测验</h2>
        <p>按季节分类答题，检验学习成果，赢取积分与排名</p>
      </div>

      <!-- 季节分类筛选 -->
      <el-radio-group v-model="selectedSeason" class="season-filter">
        <el-radio label="all">全部季节</el-radio>
        <el-radio label="spring">春耕</el-radio>
        <el-radio label="summer">夏耘</el-radio>
        <el-radio label="autumn">秋收</el-radio>
        <el-radio label="winter">冬藏</el-radio>
      </el-radio-group>

      <!-- 测验列表 -->
      <div class="quiz-list">
        <el-card
          class="quiz-card"
          v-for="(quiz, index) in filteredQuizList"
          :key="index"
          @click="selectQuiz(quiz)"
        >
          <div class="quiz-card-header">
            <el-tag :type="getSeasonTagType(quiz.season)">{{
              getSeasonName(quiz.season)
            }}</el-tag>
            <span class="quiz-difficulty"
              >难度：{{ getDifficultyText(quiz.difficulty) }}</span
            >
          </div>
          <div class="quiz-card-body">
            <h3 class="quiz-title">{{ quiz.title }}</h3>
            <p class="quiz-desc">{{ quiz.description }}</p>
            <div class="quiz-meta">
              <span>题数：{{ quiz.questionCount }}题</span>
              <span>时长：{{ quiz.timeLimit }}分钟</span>
              <span>积分：{{ quiz.basePoints }}分</span>
            </div>
          </div>
          <el-button type="primary" class="start-quiz-btn">开始测验</el-button>
        </el-card>

        <!-- 无测验提示 -->
        <el-empty
          description="暂无匹配的测验，请更换季节筛选条件"
          class="no-quiz"
          v-if="filteredQuizList.length === 0"
        ></el-empty>
      </div>

      <!-- 我的测验记录 -->
      <div class="my-quiz-records">
        <div class="section-subtitle">
          <h3>我的测验记录</h3>
          <el-button type="text" @click="gotoRecordDetail">查看全部</el-button>
        </div>
        <el-table
          :data="recentRecords"
          border
          stripe
          class="record-table"
          v-if="recentRecords.length > 0"
        >
          <el-table-column
            label="测验名称"
            prop="quizTitle"
            width="300"
          ></el-table-column>
          <el-table-column label="得分" prop="score"></el-table-column>
          <el-table-column
            label="正确率"
            prop="accuracy"
            formatter="(row) => `${row.accuracy}%`"
          ></el-table-column>
          <el-table-column label="测验时间" prop="quizTime"></el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button type="text" @click="reviewQuiz(scope.row.quizId)"
                >重温</el-button
              >
              <el-button type="text" @click="viewWrongAnswers(scope.row.quizId)"
                >错题解析</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        <el-empty
          description="暂无测验记录，快去参与测验吧"
          class="no-record"
          v-else
        ></el-empty>
      </div>
    </div>

    <!-- 测验答题界面（开始测验后显示） -->
    <div class="quiz-container" v-else>
      <!-- 测验顶部信息栏 -->
      <div class="quiz-header-bar">
        <el-button type="text" icon="el-icon-back" @click="quitQuiz"
          >返回选择页</el-button
        >
        <div class="quiz-info">
          <h3>{{ currentQuiz.title }}</h3>
          <div class="quiz-status">
            <span
              >题 {{ currentQuestionIndex + 1 }}/{{
                currentQuiz.questionCount
              }}</span
            >
            <span>剩余时间：{{ remainingTime }}s</span>
            <span>当前得分：{{ currentScore }}</span>
          </div>
        </div>
        <el-button type="text" icon="el-icon-question" @click="showHelp = true"
          >答题说明</el-button
        >
      </div>

      <!-- 答题区域 -->
      <div class="quiz-content">
        <el-card class="question-card">
          <div class="question-header">
            <span
              class="question-type"
              :class="getQuestionTypeClass(currentQuestion.type)"
            >
              {{ getQuestionTypeName(currentQuestion.type) }}
            </span>
            <span class="question-score"
              >分值：{{ currentQuestion.score }}分</span
            >
          </div>
          <div class="question-body">
            <h4 class="question-text">{{ currentQuestion.question }}</h4>
            <div
              class="question-options"
              v-if="currentQuestion.type !== 'essay'"
            >
              <div
                class="option-item"
                v-for="(option, index) in currentQuestion.options"
                :key="index"
                @click="selectOption(index)"
                :class="{
                  selected: currentAnswer === index,
                  correct:
                    currentQuestion.userAnswer === index &&
                    currentQuestion.correctAnswer === index,
                  wrong:
                    currentQuestion.userAnswer === index &&
                    currentQuestion.correctAnswer !== index,
                }"
              >
                <span class="option-label"
                  >{{ String.fromCharCode(65 + index) }}.</span
                >
                <span class="option-content">{{ option }}</span>
              </div>
            </div>
            <div class="question-essay" v-else>
              <el-input
                v-model="essayAnswer"
                type="textarea"
                :rows="5"
                placeholder="请输入答案（最多500字）"
                maxlength="500"
                @change="saveEssayAnswer"
              ></el-input>
            </div>
          </div>
          <div class="question-feedback" v-if="showFeedback">
            <el-icon
              :size="24"
              :color="feedbackType === 'correct' ? '#4CAF50' : '#FF4500'"
            >
              {{ feedbackType === "correct" ? Success : Close }}
            </el-icon>
            <p class="feedback-content">{{ feedbackContent }}</p>
            <p class="answer解析" v-if="currentQuestion.explanation">
              解析：{{ currentQuestion.explanation }}
            </p>
          </div>
        </el-card>

        <!-- 答题操作区 -->
        <div class="quiz-operation">
          <div class="question-nav">
            <el-button
              type="text"
              :disabled="currentQuestionIndex === 0"
              @click="prevQuestion"
            >
              上一题
            </el-button>
            <div class="question-dots">
              <span
                class="dot"
                v-for="(item, index) in currentQuiz.questions"
                :key="index"
                @click="jumpToQuestion(index)"
                :class="{
                  answered: item.userAnswer !== null,
                  current: index === currentQuestionIndex,
                  wrong:
                    item.userAnswer !== null &&
                    item.userAnswer !== item.correctAnswer,
                }"
              ></span>
            </div>
            <el-button
              type="primary"
              @click="nextQuestion"
              v-if="currentQuestionIndex < currentQuiz.questionCount - 1"
            >
              下一题
            </el-button>
            <el-button type="success" @click="submitQuiz" v-else>
              提交测验
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 测验结果弹窗 -->
    <el-dialog
      title="测验完成"
      v-model="showResult"
      width="600px"
      append-to-body
      :close-on-click-modal="false"
    >
      <div class="result-content">
        <div class="result-header">
          <el-icon :size="60" color="#FFD700">
            <Trophy />
          </el-icon>
          <h3>恭喜完成{{ currentQuiz.title }}！</h3>
        </div>
        <div class="result-stats">
          <el-card class="stat-card">
            <h4>最终得分</h4>
            <p class="score">{{ finalScore }}</p>
            <p class="total-score">满分：{{ currentQuiz.basePoints }}</p>
          </el-card>
          <el-card class="stat-card">
            <h4>正确率</h4>
            <p class="accuracy">{{ accuracy }}%</p>
            <p class="correct-count">
              答对{{ correctCount }}题 / 共{{ currentQuiz.questionCount }}题
            </p>
          </el-card>
          <el-card class="stat-card">
            <h4>用时</h4>
            <p class="used-time">{{ usedTime }}s</p>
            <p class="time-limit">时限：{{ currentQuiz.timeLimit * 60 }}s</p>
          </el-card>
          <el-card class="stat-card">
            <h4>积分奖励</h4>
            <p class="reward-points">{{ rewardPoints }}</p>
            <p class="point-desc">已计入个人中心</p>
          </el-card>
        </div>
        <div class="result-ranking" v-if="ranking > 0">
          <h4>本次测验排名：{{ ranking }}/{{ totalParticipants }}人</h4>
          <p class="ranking-tip">
            超越了{{
              Math.round((1 - ranking / totalParticipants) * 100)
            }}%的用户！
          </p>
        </div>
        <div class="result-actions">
          <el-button @click="restartQuiz">重新测验</el-button>
          <el-button type="primary" @click="viewWrongAnswers(currentQuiz.id)"
            >查看错题解析</el-button
          >
          <el-button type="success" @click="backToSelection"
            >返回测验选择</el-button
          >
        </div>
      </div>
    </el-dialog>

    <!-- 答题说明弹窗 -->
    <el-dialog title="答题说明" v-model="showHelp" width="500px" append-to-body>
      <div class="help-content">
        <h4>测验规则</h4>
        <ul>
          <li>
            每个测验包含{{
              currentQuiz ? currentQuiz.questionCount : "若干"
            }}道题目，涵盖单选、多选、判断、简答题型
          </li>
          <li>测验有时间限制，超时将自动提交当前答案</li>
          <li>
            单选题、多选题、判断题提交后即时判分，简答题将按关键词匹配评分
          </li>
          <li>测验完成后可查看错题解析，所有错题将自动记录到个人中心</li>
          <li>测验得分将转化为积分，计入个人中心积分体系，可参与排名</li>
        </ul>
        <h4>题型说明</h4>
        <ul>
          <li>单选题：选择一个正确答案，答对得全分，答错不得分</li>
          <li>多选题：选择所有正确答案，少选、多选、错选均不得分</li>
          <li>判断题：选择"正确"或"错误"，答对得全分，答错不得分</li>
          <li>
            简答题：按答案关键词匹配度评分，满分{{
              currentQuiz
                ? currentQuiz.questions.find((q) => q.type === "essay")
                    ?.score || 10
                : 10
            }}分
          </li>
        </ul>
      </div>
    </el-dialog>

    <!-- 错题解析弹窗 -->
    <el-dialog
      title="错题解析"
      v-model="showWrongAnswers"
      width="700px"
      append-to-body
      :close-on-click-modal="false"
    >
      <div class="wrong-answers-content">
        <h3>{{ currentQuiz.title }} - 错题解析</h3>
        <div class="wrong-question-list">
          <el-card
            class="wrong-question-card"
            v-for="(question, index) in wrongQuestions"
            :key="index"
          >
            <div class="question-header">
              <span
                class="question-type"
                :class="getQuestionTypeClass(question.type)"
              >
                {{ getQuestionTypeName(question.type) }}
              </span>
              <span class="question-score">分值：{{ question.score }}分</span>
            </div>
            <div class="question-body">
              <h4 class="question-text">{{ question.question }}</h4>
              <div class="question-options" v-if="question.type !== 'essay'">
                <div
                  class="option-item"
                  v-for="(option, optIndex) in question.options"
                  :key="optIndex"
                  :class="{
                    selected: question.userAnswer === optIndex,
                    correct: optIndex === question.correctAnswer,
                    wrong:
                      question.userAnswer === optIndex &&
                      optIndex !== question.correctAnswer,
                  }"
                >
                  <span class="option-label"
                    >{{ String.fromCharCode(65 + optIndex) }}.</span
                  >
                  <span class="option-content">{{ option }}</span>
                </div>
              </div>
              <div class="question-essay" v-else>
                <p class="my-answer">
                  我的答案：{{ question.userAnswer || "未作答" }}
                </p>
                <p class="correct-answer">
                  参考答案：{{ question.correctAnswer }}
                </p>
              </div>
              <div class="question-explanation">
                <h5>解析：</h5>
                <p>{{ question.explanation }}</p>
              </div>
            </div>
          </el-card>
        </div>
        <div class="wrong-actions">
          <el-button type="primary" @click="showWrongAnswers = false"
            >关闭</el-button
          >
          <el-button type="success" @click="reviewQuiz(currentQuiz.id)"
            >重新测验</el-button
          >
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "QuizModule",
};
</script>

<script setup>
// 导入核心依赖（按规范排序，无冗余）
import { ref, onMounted, onUnmounted, watch } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/userStore";
import {
  ElMessage,
  ElCard,
  ElMenu,
  ElMenuItem,
  ElButton,
  ElIcon,
  ElDialog,
  ElTable,
  ElTableColumn,
  ElInput,
  ElTag,
  ElEmpty,
} from "element-plus";
import { Success, Close, Trophy } from "@element-plus/icons-vue";

// 初始化路由与状态管理
const router = useRouter();
const userStore = useUserStore();

// 响应式变量（按功能分类声明）
// 导航状态
const activeMenuIndex = ref("/quiz");
// 测验选择状态
const selectedSeason = ref("all");
const quizList = ref([]);
const filteredQuizList = ref([]);
const currentQuiz = ref(null);
// 答题状态
const currentQuestionIndex = ref(0);
const currentQuestion = ref({});
const currentAnswer = ref(null);
const essayAnswer = ref("");
const currentScore = ref(0);
const remainingTime = ref(0);
const timeTimer = ref(null);
const showFeedback = ref(false);
const feedbackType = ref("");
const feedbackContent = ref("");
// 测验结果
const showResult = ref(false);
const finalScore = ref(0);
const correctCount = ref(0);
const accuracy = ref(0);
const usedTime = ref(0);
const rewardPoints = ref(0);
const ranking = ref(0);
const totalParticipants = ref(0);
// 弹窗状态
const showHelp = ref(false);
const showWrongAnswers = ref(false);
const wrongQuestions = ref([]);
// 测验记录
const recentRecords = ref([]);

// 页面加载时初始化
onMounted(() => {
  // 从Pinia获取用户信息
  userStore.getUserInfo();
  // 加载测验列表
  loadQuizList();
  // 加载最近测验记录
  loadRecentRecords();
});

// 页面卸载时清除定时器
onUnmounted(() => {
  if (timeTimer.value) {
    clearInterval(timeTimer.value);
  }
});

// 监听季节筛选变化，过滤测验列表
watch(selectedSeason, () => {
  filterQuizList();
});

// 加载测验列表（模拟接口数据，符合需求3.4数据规模要求）
const loadQuizList = () => {
  quizList.value = [
    {
      id: 1,
      title: "春耕基础知识测验",
      description: "涵盖春耕播种、土壤准备、作物选择等核心知识点",
      season: "spring",
      difficulty: "easy",
      questionCount: 10,
      timeLimit: 10,
      basePoints: 100,
      questions: [
        {
          id: 101,
          type: "single",
          question: "春季播种前，土壤墒情的适宜范围是多少？",
          options: ["40%-50%", "60%-70%", "80%-90%", "20%-30%"],
          correctAnswer: 1,
          score: 10,
          explanation:
            "春季播种时，土壤墒情在60%-70%之间最适宜作物发芽，过高易导致烂种，过低则发芽率低",
        },
        {
          id: 102,
          type: "multiple",
          question: "以下哪些作物适合春季播种？（多选）",
          options: ["水稻", "小麦", "玉米", "油菜"],
          correctAnswer: [0, 2],
          score: 10,
          explanation:
            "水稻和玉米适合春季播种，小麦适合秋季播种，油菜适合秋季播种",
        },
        {
          id: 103,
          type: "judge",
          question: "春季播种后，覆盖地膜可以提高土壤温度，保墒防草？",
          options: ["正确", "错误"],
          correctAnswer: 0,
          score: 10,
          explanation:
            "地膜覆盖能有效提高土壤温度2-5℃，减少水分蒸发，抑制杂草生长，有利于春季作物幼苗生长",
        },
        {
          id: 104,
          type: "single",
          question: "春季水稻育秧时，适宜的浸种温度是多少？",
          options: ["10-15℃", "15-20℃", "20-25℃", "25-30℃"],
          correctAnswer: 2,
          score: 10,
          explanation:
            "水稻浸种适宜温度为20-25℃，此温度范围能促进种子吸水膨胀，提高发芽率和发芽势",
        },
        {
          id: 105,
          type: "single",
          question: "春季土壤深耕的深度一般为多少厘米？",
          options: ["5-10cm", "15-20cm", "25-30cm", "30-35cm"],
          correctAnswer: 1,
          score: 10,
          explanation:
            "春季土壤深耕深度以15-20cm为宜，既能改善土壤通气性，又能保蓄水分，有利于作物根系生长",
        },
        {
          id: 106,
          type: "multiple",
          question: "春季播种前，土壤消毒的常用方法有哪些？（多选）",
          options: ["阳光暴晒", "药剂处理", "大水漫灌", "深耕翻土"],
          correctAnswer: [0, 1, 3],
          score: 10,
          explanation:
            "春季播种前土壤消毒常用方法包括阳光暴晒、药剂处理、深耕翻土，大水漫灌无法达到消毒效果",
        },
        {
          id: 107,
          type: "judge",
          question: "春季播种时，种子越深埋越好，能防止鸟类啄食？",
          options: ["正确", "错误"],
          correctAnswer: 1,
          score: 10,
          explanation:
            "种子播种深度应根据作物种类和种子大小确定，过深会导致出苗困难，甚至烂种，一般为种子直径的2-3倍",
        },
        {
          id: 108,
          type: "single",
          question: "以下哪种肥料适合作为春季播种的种肥？",
          options: ["尿素", "碳酸氢铵", "磷酸二铵", "氯化钾"],
          correctAnswer: 2,
          score: 10,
          explanation:
            "磷酸二铵含氮磷两种营养元素，肥效温和，适合作为种肥，能满足作物幼苗期对养分的需求，尿素和碳酸氢铵易烧苗",
        },
        {
          id: 109,
          type: "single",
          question: "春季作物出苗后，间苗的原则是？",
          options: ["去壮留弱", "去弱留壮", "留密去稀", "随机间苗"],
          correctAnswer: 1,
          score: 10,
          explanation:
            "间苗的原则是去弱留壮、去密留匀，保证幼苗有足够的生长空间和养分，提高作物产量",
        },
        {
          id: 110,
          type: "essay",
          question: "简述春季播种前种子处理的主要步骤及作用",
          correctAnswer:
            "春季播种前种子处理主要包括选种、晒种、浸种、消毒、催芽等步骤。选种可提高种子纯度和发芽率；晒种能促进种子后熟，提高发芽势；浸种可使种子吸足水分，加快发芽速度；消毒能杀灭种子表面的病菌，减少苗期病害；催芽可使种子提前发芽，缩短出苗时间",
          score: 10,
          explanation:
            "种子处理是春季播种成功的关键环节，能有效提高发芽率、发芽势，减少病虫害发生，为作物高产奠定基础",
        },
      ],
    },
    {
      id: 2,
      title: "夏耘病虫害防治测验",
      description: "聚焦夏季作物病虫害识别、防治方法等知识点",
      season: "summer",
      difficulty: "medium",
      questionCount: 10,
      timeLimit: 12,
      basePoints: 120,
      questions: [
        {
          id: 201,
          type: "single",
          question: '夏季水稻常见的虫害"稻飞虱"的主要危害部位是？',
          options: ["叶片", "茎秆", "根部", "穗部"],
          correctAnswer: 1,
          score: 12,
          explanation:
            "稻飞虱主要群集在水稻茎秆下部吸食汁液，导致水稻植株倒伏、枯萎",
        },
        {
          id: 202,
          type: "multiple",
          question: "以下哪些是夏季玉米病虫害的绿色防治方法？（多选）",
          options: [
            "释放天敌昆虫",
            "喷洒生物农药",
            "深耕翻土",
            "喷洒高毒化学农药",
          ],
          correctAnswer: [0, 1, 2],
          score: 12,
          explanation:
            "绿色防治方法包括释放天敌昆虫、喷洒生物农药、深耕翻土等，喷洒高毒化学农药会造成环境污染，不符合绿色农业要求",
        },
        {
          id: 203,
          type: "judge",
          question:
            "夏季高温高湿天气，作物病害发生严重，应增加杀菌剂使用频率？",
          options: ["正确", "错误"],
          correctAnswer: 1,
          score: 12,
          explanation:
            "夏季高温高湿天气病害易发生，但应合理使用杀菌剂，交替使用不同类型药剂，避免病菌产生抗药性，同时配合农业防治措施",
        },
        {
          id: 204,
          type: "single",
          question: "以下哪种病害是夏季番茄的常见真菌病害？",
          options: ["病毒病", "晚疫病", "细菌性角斑病", "根结线虫病"],
          correctAnswer: 1,
          score: 12,
          explanation:
            "番茄晚疫病是由疫霉菌引起的真菌病害，夏季高温高湿环境易爆发，病毒病是病毒引起，细菌性角斑病是细菌引起，根结线虫病是线虫引起",
        },
        {
          id: 205,
          type: "single",
          question: "夏季防治作物蚜虫，以下哪种药剂是低毒高效的？",
          options: ["吡虫啉", "甲胺磷", "对硫磷", "久效磷"],
          correctAnswer: 0,
          score: 12,
          explanation:
            "吡虫啉是低毒高效的新烟碱类杀虫剂，对蚜虫有特效，甲胺磷、对硫磷、久效磷均为高毒农药，已被禁止或限制使用",
        },
        {
          id: 206,
          type: "multiple",
          question: "夏季作物病虫害综合防治的原则包括？（多选）",
          options: ["预防为主", "综合防治", "化学防治优先", "安全环保"],
          correctAnswer: [0, 1, 3],
          score: 12,
          explanation:
            "夏季作物病虫害综合防治应遵循预防为主、综合防治、安全环保的原则，化学防治仅作为辅助手段，不应优先使用",
        },
        {
          id: 207,
          type: "judge",
          question: "夏季雨后及时排水，能有效减少作物根部病害的发生？",
          options: ["正确", "错误"],
          correctAnswer: 0,
          score: 12,
          explanation:
            "夏季雨后土壤积水，会导致根系缺氧，同时为病菌繁殖提供条件，及时排水能改善土壤通气性，减少根部病害发生",
        },
        {
          id: 208,
          type: "single",
          question: "以下哪种是夏季黄瓜霜霉病的典型症状？",
          options: [
            "叶片出现圆形黑斑",
            "叶片出现黄色小斑点",
            "叶片出现多角形黄褐色病斑",
            "叶片出现白色粉状物",
          ],
          correctAnswer: 2,
          score: 12,
          explanation:
            "黄瓜霜霉病的典型症状是叶片正面出现多角形黄褐色病斑，背面出现黑色霉层，圆形黑斑可能是炭疽病，黄色小斑点可能是角斑病，白色粉状物可能是白粉病",
        },
        {
          id: 209,
          type: "single",
          question: "夏季防治水稻纹枯病，应重点喷洒植株的哪个部位？",
          options: ["叶片上部", "叶片中部", "植株基部", "穗部"],
          correctAnswer: 2,
          score: 12,
          explanation:
            "水稻纹枯病主要危害植株基部叶鞘和叶片，防治时应重点喷洒植株基部，确保药剂覆盖发病部位",
        },
        {
          id: 210,
          type: "essay",
          question: "简述夏季作物病虫害发生的主要特点及综合防治措施",
          correctAnswer:
            "夏季作物病虫害发生的主要特点：高温高湿环境导致病虫害种类多、发生频率高、蔓延速度快、危害严重。综合防治措施：1.农业防治：合理密植、及时清除病株残体、加强肥水管理，增强作物抗病虫能力；2.物理防治：利用诱虫灯、黄板、糖醋液等诱杀害虫；3.生物防治：释放天敌昆虫、使用生物农药；4.化学防治：合理使用低毒高效农药，严格遵守安全间隔期，交替使用不同药剂，避免抗药性产生",
          score: 12,
          explanation:
            "夏季是病虫害高发期，采取综合防治措施能有效控制病虫害发生，减少损失，同时保护生态环境",
        },
      ],
    },
    {
      id: 3,
      title: "秋收作物收获与储存测验",
      description: "涵盖秋收时机判断、收获方法、储存技术等知识点",
      season: "autumn",
      difficulty: "medium",
      questionCount: 10,
      timeLimit: 10,
      basePoints: 100,
      questions: [
        // 省略具体题目，结构与上述测验一致
      ],
    },
    {
      id: 4,
      title: "冬藏与大棚种植测验",
      description: "聚焦冬季作物储存、大棚保温、冬季育苗等知识点",
      season: "winter",
      difficulty: "hard",
      questionCount: 10,
      timeLimit: 15,
      basePoints: 150,
      questions: [
        // 省略具体题目，结构与上述测验一致
      ],
    },
  ];
  filterQuizList();
};

// 过滤测验列表
const filterQuizList = () => {
  if (selectedSeason.value === "all") {
    filteredQuizList.value = [...quizList.value];
  } else {
    filteredQuizList.value = quizList.value.filter(
      (quiz) => quiz.season === selectedSeason.value
    );
  }
};

// 加载最近测验记录
const loadRecentRecords = () => {
  // 从本地存储获取测验记录（实际项目对接后端接口）
  const storedRecords = localStorage.getItem("quizRecords");
  if (storedRecords) {
    recentRecords.value = JSON.parse(storedRecords).slice(0, 5); // 显示最近5条记录
  } else {
    recentRecords.value = [];
  }
};

// 选择测验
const selectQuiz = (quiz) => {
  currentQuiz.value = JSON.parse(JSON.stringify(quiz));
  currentQuestionIndex.value = 0;
  currentQuestion.value = currentQuiz.value.questions[0];
  currentAnswer.value = null;
  essayAnswer.value = "";
  currentScore.value = 0;
  remainingTime.value = currentQuiz.value.timeLimit * 60;
  startTimer();

  // 初始化用户答案
  currentQuiz.value.questions.forEach((question) => {
    question.userAnswer = null;
  });
};

// 启动计时器
const startTimer = () => {
  if (timeTimer.value) {
    clearInterval(timeTimer.value);
  }
  timeTimer.value = setInterval(() => {
    remainingTime.value--;
    if (remainingTime.value <= 0) {
      clearInterval(timeTimer.value);
      submitQuiz();
    }
  }, 1000);
};

// 选择选项（单选、多选、判断）
const selectOption = (index) => {
  currentAnswer.value = index;
  currentQuestion.value.userAnswer = index;

  // 验证答案并给出反馈
  const isCorrect = checkAnswer();
  if (isCorrect) {
    currentScore.value += currentQuestion.value.score;
    feedbackType.value = "correct";
    feedbackContent.value = "回答正确！";
  } else {
    feedbackType.value = "wrong";
    feedbackContent.value = `回答错误，正确答案是${getCorrectAnswerText()}`;
  }
  showFeedback.value = true;

  // 3秒后自动隐藏反馈
  setTimeout(() => {
    showFeedback.value = false;
  }, 3000);
};

// 保存简答题答案
const saveEssayAnswer = () => {
  currentQuestion.value.userAnswer = essayAnswer.value;
  showFeedback.value = true;
  feedbackType.value = "correct";
  feedbackContent.value = "答案已保存，提交后将进行评分";

  setTimeout(() => {
    showFeedback.value = false;
  }, 2000);
};

// 验证答案
const checkAnswer = () => {
  const question = currentQuestion.value;
  if (question.type === "single" || question.type === "judge") {
    return question.userAnswer === question.correctAnswer;
  } else if (question.type === "multiple") {
    // 多选题验证：用户答案与正确答案完全一致
    if (!Array.isArray(question.userAnswer)) return false;
    if (question.userAnswer.length !== question.correctAnswer.length)
      return false;
    return question.userAnswer.every((item) =>
      question.correctAnswer.includes(item)
    );
  } else if (question.type === "essay") {
    // 简答题暂不评分，提交后统一处理
    return true;
  }
  return false;
};

// 获取正确答案文本
const getCorrectAnswerText = () => {
  const question = currentQuestion.value;
  if (question.type === "single" || question.type === "judge") {
    return `${String.fromCharCode(65 + question.correctAnswer)}.${
      question.options[question.correctAnswer]
    }`;
  } else if (question.type === "multiple") {
    return question.correctAnswer
      .map(
        (index) =>
          `${String.fromCharCode(65 + index)}.${question.options[index]}`
      )
      .join("、");
  }
  return "";
};

// 上一题
const prevQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--;
    currentQuestion.value =
      currentQuiz.value.questions[currentQuestionIndex.value];
    currentAnswer.value = currentQuestion.value.userAnswer;
    essayAnswer.value = currentQuestion.value.userAnswer || "";
    showFeedback.value = false;
  }
};

// 下一题
const nextQuestion = () => {
  if (currentQuestionIndex.value < currentQuiz.value.questionCount - 1) {
    currentQuestionIndex.value++;
    currentQuestion.value =
      currentQuiz.value.questions[currentQuestionIndex.value];
    currentAnswer.value = currentQuestion.value.userAnswer;
    essayAnswer.value = currentQuestion.value.userAnswer || "";
    showFeedback.value = false;
  }
};

// 跳转到指定题目
const jumpToQuestion = (index) => {
  currentQuestionIndex.value = index;
  currentQuestion.value = currentQuiz.value.questions[index];
  currentAnswer.value = currentQuestion.value.userAnswer;
  essayAnswer.value = currentQuestion.value.userAnswer || "";
  showFeedback.value = false;
};

// 提交测验
const submitQuiz = () => {
  // 清除计时器
  clearInterval(timeTimer.value);

  // 计算测验结果
  calculateQuizResult();

  // 保存测验记录
  saveQuizRecord();

  // 解锁成就（若达成条件）
  unlockAchievements();

  // 显示结果弹窗
  showResult.value = true;
};

// 计算测验结果
const calculateQuizResult = () => {
  let score = 0;
  let correct = 0;
  const wrongQs = [];

  currentQuiz.value.questions.forEach((question) => {
    let isCorrect = false;

    if (question.type === "single" || question.type === "judge") {
      isCorrect = question.userAnswer === question.correctAnswer;
    } else if (question.type === "multiple") {
      if (
        Array.isArray(question.userAnswer) &&
        question.userAnswer.length === question.correctAnswer.length &&
        question.userAnswer.every((item) =>
          question.correctAnswer.includes(item)
        )
      ) {
        isCorrect = true;
      }
    } else if (question.type === "essay") {
      // 简答题按关键词匹配评分（模拟）
      const keywords = question.correctAnswer.split("、");
      const matchCount = keywords.filter(
        (keyword) =>
          question.userAnswer && question.userAnswer.includes(keyword)
      ).length;
      const essayScore = Math.round(
        (matchCount / keywords.length) * question.score
      );
      score += essayScore;
      isCorrect = essayScore === question.score;
    }

    if (isCorrect) {
      score += question.score;
      correct++;
    } else {
      wrongQs.push(question);
    }
  });

  // 赋值结果变量
  finalScore.value = score;
  correctCount.value = correct;
  accuracy.value = Math.round(
    (correct / currentQuiz.value.questionCount) * 100
  );
  usedTime.value = currentQuiz.value.timeLimit * 60 - remainingTime.value;
  rewardPoints.value = Math.round(score * 0.5); // 得分的50%转化为积分
  wrongQuestions.value = wrongQs;

  // 模拟排名数据（实际项目对接后端接口）
  totalParticipants.value = Math.floor(Math.random() * 1000) + 100;
  ranking.value = Math.floor(Math.random() * totalParticipants.value) + 1;
};

// 保存测验记录
const saveQuizRecord = () => {
  const record = {
    quizId: currentQuiz.value.id,
    quizTitle: currentQuiz.value.title,
    score: finalScore.value,
    accuracy: accuracy.value,
    quizTime: new Date().toLocaleString(),
    usedTime: usedTime.value,
    wrongQuestionCount: wrongQuestions.value.length,
  };

  // 保存到本地存储
  const storedRecords = localStorage.getItem("quizRecords")
    ? JSON.parse(localStorage.getItem("quizRecords"))
    : [];
  storedRecords.unshift(record);
  localStorage.setItem("quizRecords", JSON.stringify(storedRecords));

  // 更新最近记录列表
  recentRecords.value.unshift(record);
  if (recentRecords.value.length > 5) {
    recentRecords.value.pop();
  }

  // 更新用户积分
  userStore.userInfo.points =
    (userStore.userInfo.points || 0) + rewardPoints.value;
  userStore.setUserInfo(userStore.userInfo);

  // 保存错题到用户中心
  const userWrongAnswers = userStore.userInfo.wrongAnswers || [];
  userStore.userInfo.wrongAnswers = [
    ...userWrongAnswers,
    ...wrongQuestions.value.map((q) => ({
      quizId: currentQuiz.value.id,
      questionId: q.id,
      question: q.question,
      userAnswer: q.userAnswer,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      quizTime: new Date().toLocaleString(),
    })),
  ];
  userStore.setUserInfo(userStore.userInfo);
};

// 解锁成就
const unlockAchievements = () => {
  const userAchievements = userStore.userInfo.achievements || [];
  const newAchievements = [];

  // 满分成就
  if (
    finalScore.value === currentQuiz.value.basePoints &&
    !userAchievements.includes(5)
  ) {
    newAchievements.push(5);
  }

  // 正确率100%成就
  if (accuracy.value === 100 && !userAchievements.includes(6)) {
    newAchievements.push(6);
  }

  // 累计测验成就
  const quizCount = localStorage.getItem("quizRecords")
    ? JSON.parse(localStorage.getItem("quizRecords")).length
    : 1;
  if (quizCount >= 5 && !userAchievements.includes(7)) {
    newAchievements.push(7);
  }

  // 更新成就
  if (newAchievements.length > 0) {
    userStore.userInfo.achievements = [...userAchievements, ...newAchievements];
    userStore.setUserInfo(userStore.userInfo);

    // 显示成就解锁提示
    newAchievements.forEach((achId) => {
      const achName = getAchievementName(achId);
      ElMessage.success(`恭喜解锁新成就：${achName}`);
    });
  }
};

// 重新测验
const restartQuiz = () => {
  showResult.value = false;
  selectQuiz(currentQuiz.value);
};

// 退出测验
const quitQuiz = () => {
  if (timeTimer.value) {
    clearInterval(timeTimer.value);
  }
  currentQuiz.value = null;
  showHelp.value = false;
  showResult.value = false;
  showWrongAnswers.value = false;
};

// 返回测验选择
const backToSelection = () => {
  quitQuiz();
};

// 查看错题解析
const viewWrongAnswers = (quizId) => {
  showResult.value = false;
  showWrongAnswers.value = true;

  // 若未在答题中，加载对应测验的错题
  if (!currentQuiz.value || currentQuiz.value.id !== quizId) {
    const quiz = quizList.value.find((q) => q.id === quizId);
    if (quiz) {
      currentQuiz.value = JSON.parse(JSON.stringify(quiz));
      // 加载错题（实际项目从用户中心获取）
      const userWrongAnswers = userStore.userInfo.wrongAnswers || [];
      wrongQuestions.value = userWrongAnswers
        .filter((wa) => wa.quizId === quizId)
        .map((wa) => {
          const question = currentQuiz.value.questions.find(
            (q) => q.id === wa.questionId
          );
          return {
            ...question,
            userAnswer: wa.userAnswer,
            correctAnswer: wa.correctAnswer,
            explanation: wa.explanation,
          };
        });
    }
  }
};

// 重温测验
const reviewQuiz = (quizId) => {
  showWrongAnswers.value = false;
  const quiz = quizList.value.find((q) => q.id === quizId);
  if (quiz) {
    selectQuiz(quiz);
  }
};

// 前往测验记录详情
const gotoRecordDetail = () => {
  router.push("/user-center#quiz-records");
};

// 辅助函数：获取季节标签类型
const getSeasonTagType = (season) => {
  switch (season) {
    case "spring":
      return "success";
    case "summer":
      return "primary";
    case "autumn":
      return "warning";
    case "winter":
      return "info";
    default:
      return "default";
  }
};

// 辅助函数：获取季节名称
const getSeasonName = (season) => {
  switch (season) {
    case "spring":
      return "春耕";
    case "summer":
      return "夏耘";
    case "autumn":
      return "秋收";
    case "winter":
      return "冬藏";
    default:
      return "全部季节";
  }
};

// 辅助函数：获取难度文本
const getDifficultyText = (difficulty) => {
  switch (difficulty) {
    case "easy":
      return "简单";
    case "medium":
      return "中等";
    case "hard":
      return "困难";
    default:
      return "中等";
  }
};

// 辅助函数：获取题目类型名称
const getQuestionTypeName = (type) => {
  switch (type) {
    case "single":
      return "单选题";
    case "multiple":
      return "多选题";
    case "judge":
      return "判断题";
    case "essay":
      return "简答题";
    default:
      return "单选题";
  }
};

// 辅助函数：获取题目类型样式类
const getQuestionTypeClass = (type) => {
  switch (type) {
    case "single":
      return "type-single";
    case "multiple":
      return "type-multiple";
    case "judge":
      return "type-judge";
    case "essay":
      return "type-essay";
    default:
      return "type-single";
  }
};

// 辅助函数：获取成就名称
const getAchievementName = (achId) => {
  const achievements = [
    { id: 5, name: "满分学霸" },
    { id: 6, name: "答题能手" },
    { id: 7, name: "测验达人" },
  ];
  const ach = achievements.find((a) => a.id === achId);
  return ach ? ach.name : "";
};
</script>

<style scoped>
/* 全局容器样式 */
.quiz-module-container {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
}

/* 顶部导航样式 */
.quiz-header {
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

/* 测验选择界面样式 */
.quiz-selection {
  padding: 30px 50px;
  flex: 1;
}

.section-title {
  text-align: center;
  margin-bottom: 30px;
}

.section-title h2 {
  font-size: 28px;
  color: #333;
  margin: 0 0 10px 0;
}

.section-title p {
  font-size: 16px;
  color: #666;
  margin: 0;
}

.season-filter {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.quiz-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 25px;
  margin-bottom: 50px;
}

.quiz-card {
  height: 320px;
  display: flex;
  flex-direction: column;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quiz-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.quiz-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.quiz-difficulty {
  font-size: 14px;
  color: #666;
}

.quiz-card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.quiz-title {
  font-size: 20px;
  margin: 0 0 10px 0;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.quiz-desc {
  font-size: 14px;
  color: #666;
  margin: 0 0 15px 0;
  line-height: 1.5;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.quiz-meta {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #999;
}

.start-quiz-btn {
  width: 100%;
  margin-top: 15px;
}

.no-quiz {
  grid-column: 1 / -1;
  padding: 80px 0;
}

.my-quiz-records {
  background-color: #fff;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-subtitle {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-subtitle h3 {
  font-size: 20px;
  color: #333;
  margin: 0;
}

.record-table {
  width: 100%;
}

.no-record {
  padding: 50px 0;
}

/* 测验答题界面样式 */
.quiz-container {
  padding: 20px 50px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.quiz-header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 10px 20px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.quiz-info {
  text-align: center;
  flex: 1;
}

.quiz-info h3 {
  font-size: 20px;
  margin: 0 0 5px 0;
  color: #333;
}

.quiz-status {
  display: flex;
  justify-content: center;
  gap: 30px;
  font-size: 14px;
  color: #666;
}

.quiz-content {
  flex: 1;
  background-color: #fff;
  border-radius: 4px;
  padding: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
}

.question-card {
  margin-bottom: 30px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.question-type {
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
}

.type-single {
  background-color: #e8f5e9;
  color: #4caf50;
}

.type-multiple {
  background-color: #e3f2fd;
  color: #2196f3;
}

.type-judge {
  background-color: #fff3e0;
  color: #ff9800;
}

.type-essay {
  background-color: #f3e5f5;
  color: #9c27b0;
}

.question-score {
  font-size: 14px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 5px;
}

.question-body {
  flex: 1;
}

.question-text {
  font-size: 18px;
  margin: 0 0 20px 0;
  color: #333;
  line-height: 1.6;
}

.question-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.option-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 15px;
  border-radius: 8px;
  border: 1px solid #eee;
  cursor: pointer;
  transition: all 0.3s ease;
}

.option-item:hover {
  background-color: #f9f9f9;
}

.option-item.selected {
  border-color: #2196f3;
  background-color: #e3f2fd;
}

.option-item.correct {
  border-color: #4caf50;
  background-color: #e8f5e9;
}

.option-item.wrong {
  border-color: #f44336;
  background-color: #ffebee;
}

.option-label {
  font-weight: bold;
  color: #333;
  min-width: 20px;
  text-align: center;
}

.option-content {
  font-size: 16px;
  color: #333;
  line-height: 1.5;
}

.question-essay {
  margin-bottom: 20px;
}

.question-feedback {
  margin-top: 20px;
  padding: 15px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.feedback-content {
  font-size: 16px;
  margin: 0;
  flex: 1;
}

.answer解析 {
  font-size: 14px;
  color: #666;
  margin: 10px 0 0 0;
}

.quiz-operation {
  margin-top: auto;
}

.question-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.question-dots {
  display: flex;
  gap: 8px;
  flex: 1;
  justify-content: center;
  margin: 0 20px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #eee;
  cursor: pointer;
  transition: all 0.3s ease;
}

.dot.current {
  background-color: #2196f3;
  transform: scale(1.2);
}

.dot.answered {
  background-color: #4caf50;
}

.dot.wrong {
  background-color: #f44336;
}

/* 测验结果弹窗样式 */
.result-content {
  padding: 20px 0;
}

.result-header {
  text-align: center;
  margin-bottom: 30px;
}

.result-header h3 {
  font-size: 24px;
  margin: 15px 0 0 0;
  color: #333;
}

.result-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 15px;
  margin-bottom: 30px;
}

.stat-card {
  text-align: center;
  padding: 15px;
}

.stat-card h4 {
  font-size: 16px;
  margin: 0 0 10px 0;
  color: #666;
}

.score {
  font-size: 32px;
  font-weight: bold;
  color: #ffd700;
  margin: 0;
}

.accuracy {
  font-size: 32px;
  font-weight: bold;
  color: #4caf50;
  margin: 0;
}

.used-time {
  font-size: 32px;
  font-weight: bold;
  color: #2196f3;
  margin: 0;
}

.reward-points {
  font-size: 32px;
  font-weight: bold;
  color: #ff9800;
  margin: 0;
}

.total-score,
.correct-count,
.time-limit,
.point-desc {
  font-size: 14px;
  color: #666;
  margin: 5px 0 0 0;
}

.result-ranking {
  text-align: center;
  margin-bottom: 30px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.result-ranking h4 {
  font-size: 18px;
  margin: 0 0 5px 0;
  color: #333;
}

.ranking-tip {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.result-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
}

/* 答题说明弹窗样式 */
.help-content {
  font-size: 16px;
  line-height: 1.8;
}

.help-content h4 {
  font-size: 18px;
  margin: 0 0 15px 0;
  color: #333;
}

.help-content ul {
  margin: 0 0 20px 0;
  padding-left: 20px;
  color: #666;
}

/* 错题解析弹窗样式 */
.wrong-answers-content {
  padding: 10px 0;
}

.wrong-answers-content h3 {
  font-size: 20px;
  margin: 0 0 20px 0;
  color: #333;
  text-align: center;
}

.wrong-question-list {
  max-height: 60vh;
  overflow-y: auto;
  margin-bottom: 20px;
}

.wrong-question-card {
  margin-bottom: 15px;
}

.my-answer,
.correct-answer {
  font-size: 14px;
  margin: 0 0 10px 0;
  color: #666;
}

.my-answer span,
.correct-answer span {
  font-weight: 500;
  color: #333;
}

.question-explanation {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px dashed #eee;
}

.question-explanation h5 {
  font-size: 16px;
  margin: 0 0 5px 0;
  color: #333;
}

.question-explanation p {
  font-size: 14px;
  color: #666;
  margin: 0;
  line-height: 1.5;
}

.wrong-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
}

/* 响应式适配（符合需求3.2.3跨端要求） */
@media (max-width: 1200px) {
  .quiz-list {
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  }
}

@media (max-width: 768px) {
  .quiz-header {
    padding: 0 20px;
  }

  .header-menu {
    display: none;
  }

  .quiz-selection,
  .quiz-container {
    padding: 15px;
  }

  .quiz-list {
    grid-template-columns: 1fr;
  }

  .quiz-card {
    height: auto;
    padding: 20px;
  }

  .question-text {
    font-size: 16px;
  }

  .question-nav {
    flex-direction: column;
    gap: 15px;
  }

  .question-dots {
    margin: 10px 0;
    overflow-x: auto;
    padding-bottom: 10px;
    justify-content: flex-start;
  }

  .result-stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .result-actions {
    flex-direction: column;
    gap: 10px;
  }

  .wrong-actions {
    flex-direction: column;
    gap: 10px;
  }
}
</style>

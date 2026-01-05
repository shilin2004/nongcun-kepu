<template>
  <div class="game-module-container">
    <!-- 顶部导航栏（与全局风格统一，符合需求3.6易用性要求） -->
    <el-header class="game-header">
      <div class="header-logo">农村四季科普 - 互动小游戏</div>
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

    <!-- 游戏选择界面（未开始游戏时显示） -->
    <div class="game-selection" v-if="!currentGame">
      <div class="section-title">
        <h2>农业趣味挑战</h2>
        <p>通过游戏学习农业知识，累计积分可解锁成就与奖励</p>
      </div>

      <div class="game-card-list">
        <!-- 播种挑战关卡 -->
        <el-card class="game-card" @click="selectGame('sowing')">
          <div class="game-card-icon">
            <el-icon :size="60" color="#4CAF50">
              <Seedling />
            </el-icon>
          </div>
          <div class="game-card-info">
            <h3>播种挑战</h3>
            <p>根据季节与土壤条件，选择合适作物播种，考验春耕知识</p>
            <div class="game-meta">
              <span>难度：★★☆☆☆</span>
              <span>预计时长：3分钟</span>
            </div>
          </div>
          <el-button type="primary" class="start-game-btn">开始挑战</el-button>
        </el-card>

        <!-- 病虫害防治关卡 -->
        <el-card class="game-card" @click="selectGame('pestControl')">
          <div class="game-card-icon">
            <el-icon :size="60" color="#FF7D00">
              <Bug />
            </el-icon>
          </div>
          <div class="game-card-info">
            <h3>病虫害防治</h3>
            <p>识别作物病虫害类型，选择正确防治方法，掌握夏耘技巧</p>
            <div class="game-meta">
              <span>难度：★★★☆☆</span>
              <span>预计时长：4分钟</span>
            </div>
          </div>
          <el-button type="primary" class="start-game-btn">开始挑战</el-button>
        </el-card>
      </div>

      <!-- 积分与成就概览 -->
      <div class="game-achievements">
        <el-card class="achieve-card">
          <h3>我的积分：{{ userStore.userInfo.points }}</h3>
          <p>
            已解锁成就：{{ unlockedAchievements.length }}/{{
              totalAchievements.length
            }}
          </p>
          <el-button type="text" @click="gotoUserCenter"
            >前往个人中心查看</el-button
          >
        </el-card>
      </div>
    </div>

    <!-- 游戏主界面（开始游戏后显示） -->
    <div class="game-container" v-else>
      <!-- 游戏顶部信息栏 -->
      <div class="game-header-bar">
        <el-button type="text" icon="el-icon-back" @click="quitGame"
          >返回选择页</el-button
        >
        <div class="game-progress">
          <span>关卡：{{ currentLevel }}/{{ totalLevels }}</span>
          <span>积分：{{ currentScore }}</span>
          <span>时间：{{ gameTime }}s</span>
        </div>
        <el-button type="text" icon="el-icon-question" @click="showHelp = true"
          >游戏说明</el-button
        >
      </div>

      <!-- 播种挑战游戏内容 -->
      <div class="game-content" v-if="currentGame === 'sowing'">
        <div class="game-scene sowing-scene">
          <!-- 季节与土壤条件提示 -->
          <div class="game-condition">
            <h3>当前条件</h3>
            <p>季节：{{ currentCondition.season }}</p>
            <p>土壤墒情：{{ currentCondition.soilMoisture }}</p>
            <p>气温：{{ currentCondition.temperature }}</p>
          </div>

          <!-- 作物选择区 -->
          <div class="crop-selection">
            <h4>请选择合适的作物播种</h4>
            <div class="crop-list">
              <div
                class="crop-item"
                v-for="(crop, index) in currentCrops"
                :key="index"
                @click="selectCrop(crop)"
                :class="{ selected: selectedCrop === crop.id }"
              >
                <img
                  :src="`@/assets/images/game/crop-${crop.id}.png`"
                  alt="作物"
                />
                <p>{{ crop.name }}</p>
              </div>
            </div>
          </div>

          <!-- 游戏反馈区 -->
          <div class="game-feedback" v-if="feedbackVisible">
            <el-icon
              :size="36"
              :color="feedbackType === 'success' ? '#4CAF50' : '#FF4500'"
            >
              {{ feedbackType === "success" ? Success : Close }}
            </el-icon>
            <h4>{{ feedbackTitle }}</h4>
            <p>{{ feedbackContent }}</p>
            <el-button type="primary" @click="nextLevel">继续挑战</el-button>
          </div>
        </div>
      </div>

      <!-- 病虫害防治游戏内容 -->
      <div class="game-content" v-if="currentGame === 'pestControl'">
        <div class="game-scene pest-scene">
          <!-- 作物病虫害展示 -->
          <div class="pest-crop">
            <h3>请识别并防治以下作物的病虫害</h3>
            <img
              :src="`@/assets/images/game/pest-${currentPest.id}.png`"
              alt="病虫害作物"
            />
            <p class="crop-name">{{ currentPest.crop }}</p>
          </div>

          <!-- 病虫害判断与防治选择 -->
          <div class="pest-solution">
            <div class="pest-judge">
              <h4>病虫害类型</h4>
              <div class="option-list">
                <div
                  class="option-item"
                  v-for="(option, index) in pestTypeOptions"
                  :key="index"
                  @click="selectPestType(option)"
                  :class="{ selected: selectedPestType === option.id }"
                >
                  <p>{{ option.name }}</p>
                </div>
              </div>
            </div>

            <div class="pest-control">
              <h4>防治方法</h4>
              <div class="option-list">
                <div
                  class="option-item"
                  v-for="(option, index) in controlMethodOptions"
                  :key="index"
                  @click="selectControlMethod(option)"
                  :class="{ selected: selectedControlMethod === option.id }"
                >
                  <p>{{ option.name }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 提交答案按钮 -->
          <el-button
            type="primary"
            class="submit-answer-btn"
            @click="checkPestAnswer"
            :disabled="!selectedPestType || !selectedControlMethod"
          >
            提交答案
          </el-button>

          <!-- 游戏反馈区 -->
          <div class="game-feedback" v-if="feedbackVisible">
            <el-icon
              :size="36"
              :color="feedbackType === 'success' ? '#4CAF50' : '#FF4500'"
            >
              {{ feedbackType === "success" ? Success : Close }}
            </el-icon>
            <h4>{{ feedbackTitle }}</h4>
            <p>{{ feedbackContent }}</p>
            <el-button type="primary" @click="nextLevel">继续挑战</el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 游戏说明弹窗 -->
    <el-dialog title="游戏说明" v-model="showHelp" width="500px" append-to-body>
      <div class="help-content" v-if="currentGame === 'sowing'">
        <h4>播种挑战规则</h4>
        <ul>
          <li>根据当前季节、土壤墒情和气温条件，选择合适的作物进行播种</li>
          <li>每选择正确1种作物获得10积分，错误扣5积分</li>
          <li>完成5个关卡即可解锁"播种小能手"成就</li>
          <li>游戏过程中会展示相关农业知识，助力学习春耕技巧</li>
        </ul>
      </div>
      <div class="help-content" v-if="currentGame === 'pestControl'">
        <h4>病虫害防治规则</h4>
        <ul>
          <li>观察作物症状，正确识别病虫害类型并选择对应的防治方法</li>
          <li>类型识别正确得10积分，防治方法正确得15积分，均错误扣10积分</li>
          <li>完成4个关卡即可解锁"防虫达人"成就</li>
          <li>每个关卡会提供详细的病虫害知识解析，帮助掌握夏耘要点</li>
        </ul>
      </div>
      <div class="help-content" v-if="!currentGame">
        <h4>通用游戏规则</h4>
        <ul>
          <li>所有游戏积分可累计，用于个人中心兑换科普周边</li>
          <li>完成特定关卡可解锁对应成就，展示在个人中心</li>
          <li>游戏数据实时同步至个人中心，支持跨端查看</li>
          <li>遇到问题可通过"意见反馈"功能提交，我们会及时处理</li>
        </ul>
      </div>
    </el-dialog>

    <!-- 游戏结束弹窗 -->
    <el-dialog
      title="挑战完成"
      v-model="showResult"
      width="500px"
      append-to-body
    >
      <div class="result-content">
        <el-icon :size="60" color="#FFD700">
          <Trophy />
        </el-icon>
        <h3>
          恭喜完成{{ currentGame === "sowing" ? "播种挑战" : "病虫害防治" }}！
        </h3>
        <div class="result-stats">
          <p>总积分：{{ finalScore }}</p>
          <p>用时：{{ totalGameTime }}秒</p>
          <p>正确率：{{ accuracy }}%</p>
        </div>
        <div class="unlocked-achievements" v-if="unlockedNewAchievement">
          <h4>解锁新成就！</h4>
          <div class="achievement-item">
            <el-icon :size="36" color="#FFD700">
              {{ currentGame === "sowing" ? Seedling : Bug }}
            </el-icon>
            <p>{{ currentGame === "sowing" ? "播种小能手" : "防虫达人" }}</p>
          </div>
        </div>
        <div class="result-buttons">
          <el-button @click="restartGame">重新挑战</el-button>
          <el-button type="primary" @click="backToSelection"
            >返回游戏选择</el-button
          >
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "GameModule",
};
</script>

<script setup>
// 导入核心依赖（按规范排序，无冗余）
import { ref, onMounted, onUnmounted, computed } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/userStore";
import {
  ElCard,
  ElMenu,
  ElMenuItem,
  ElButton,
  ElIcon,
  ElDialog,
} from "element-plus";
import { Seedling, Bug, Success, Close, Trophy } from "@element-plus/icons-vue";

// 初始化路由与状态管理
const router = useRouter();
const userStore = useUserStore();

// 响应式变量（按功能分类声明）
// 导航状态
const activeMenuIndex = ref("/game");
// 游戏选择状态
const currentGame = ref(""); // 'sowing' 播种挑战 | 'pestControl' 病虫害防治 | '' 未选择
// 游戏配置
const currentLevel = ref(1);
const totalLevels = ref(5);
const currentScore = ref(0);
const gameTime = ref(0);
const gameTimer = ref(null);
// 游戏条件与选择
const currentCondition = ref({});
const currentCrops = ref([]);
const selectedCrop = ref(null);
const currentPest = ref({});
const pestTypeOptions = ref([]);
const controlMethodOptions = ref([]);
const selectedPestType = ref(null);
const selectedControlMethod = ref(null);
// 反馈与弹窗状态
const feedbackVisible = ref(false);
const feedbackType = ref(""); // 'success' | 'error'
const feedbackTitle = ref("");
const feedbackContent = ref("");
const showHelp = ref(false);
const showResult = ref(false);
// 游戏结果
const finalScore = ref(0);
const totalGameTime = ref(0);
const accuracy = ref(0);
const unlockedNewAchievement = ref(false);

// 成就数据（符合需求3.1成就体系要求）
const totalAchievements = ref([
  {
    id: 1,
    name: "播种小能手",
    icon: Seedling,
    condition: "完成播种挑战所有关卡",
  },
  { id: 2, name: "防虫达人", icon: Bug, condition: "完成病虫害防治所有关卡" },
  { id: 3, name: "积分达人", icon: Trophy, condition: "游戏累计积分达到500分" },
]);

// 计算已解锁成就
const unlockedAchievements = computed(() => {
  const userAchievements = userStore.userInfo.achievements || [];
  return totalAchievements.value.filter((ach) =>
    userAchievements.includes(ach.id)
  );
});

// 页面加载时初始化
onMounted(() => {
  // 从Pinia获取用户信息
  userStore.getUserInfo();
});

// 页面卸载时清除定时器
onUnmounted(() => {
  if (gameTimer.value) {
    clearInterval(gameTimer.value);
  }
});

// 选择游戏
const selectGame = (gameType) => {
  currentGame.value = gameType;
  currentLevel.value = 1;
  currentScore.value = 0;
  gameTime.value = 0;

  // 初始化对应游戏数据
  if (gameType === "sowing") {
    totalLevels.value = 5;
    initSowingGame(1);
  } else if (gameType === "pestControl") {
    totalLevels.value = 4;
    initPestControlGame(1);
  }

  // 启动游戏计时器
  startGameTimer();
};

// 初始化播种挑战游戏
const initSowingGame = (level) => {
  // 模拟不同关卡的游戏条件与作物选项（实际项目可对接后端接口）
  const levelData = [
    {
      season: "春季",
      soilMoisture: "65%（适宜）",
      temperature: "15-20℃",
      crops: [
        {
          id: 1,
          name: "水稻",
          correct: true,
          desc: "春季气温回升，土壤湿润，适合水稻播种",
        },
        {
          id: 2,
          name: "小麦",
          correct: false,
          desc: "小麦适合秋季播种，春季播种发芽率低",
        },
        {
          id: 3,
          name: "玉米",
          correct: true,
          desc: "春季气温适宜，玉米生长周期较长，适合早播",
        },
      ],
    },
    {
      season: "夏季",
      soilMoisture: "50%（偏干）",
      temperature: "25-30℃",
      crops: [
        {
          id: 4,
          name: "西瓜",
          correct: true,
          desc: "西瓜耐旱性强，夏季高温光照足，生长快速",
        },
        {
          id: 5,
          name: "萝卜",
          correct: false,
          desc: "萝卜适合凉爽气候，夏季高温易抽薹",
        },
        {
          id: 6,
          name: "棉花",
          correct: true,
          desc: "棉花喜温喜光，夏季气候条件符合生长需求",
        },
      ],
    },
    {
      season: "秋季",
      soilMoisture: "70%（湿润）",
      temperature: "18-22℃",
      crops: [
        {
          id: 7,
          name: "小麦",
          correct: true,
          desc: "秋季播种小麦，越冬后春季返青，产量更高",
        },
        {
          id: 8,
          name: "油菜",
          correct: true,
          desc: "油菜适合秋季播种，耐寒性强，春季开花",
        },
        {
          id: 9,
          name: "番茄",
          correct: false,
          desc: "番茄生长需要较高温度，秋季播种易受冻",
        },
      ],
    },
    {
      season: "冬季",
      soilMoisture: "60%（适宜）",
      temperature: "5-10℃",
      crops: [
        {
          id: 10,
          name: "菠菜",
          correct: true,
          desc: "菠菜耐寒性极强，冬季可正常生长",
        },
        {
          id: 11,
          name: "生菜",
          correct: true,
          desc: "生菜适合低温生长，冬季种植品质好",
        },
        {
          id: 12,
          name: "黄瓜",
          correct: false,
          desc: "黄瓜喜温，冬季低温无法正常生长",
        },
      ],
    },
    {
      season: "春季（南方）",
      soilMoisture: "75%（偏湿）",
      temperature: "12-18℃",
      crops: [
        {
          id: 13,
          name: "茶叶",
          correct: true,
          desc: "南方春季多雨湿润，适合茶叶萌芽生长",
        },
        {
          id: 14,
          name: "甘蔗",
          correct: true,
          desc: "甘蔗喜温暖湿润，南方春季种植适宜",
        },
        {
          id: 15,
          name: "马铃薯",
          correct: false,
          desc: "马铃薯适合排水良好的土壤，偏湿环境易烂薯",
        },
      ],
    },
  ];

  const data = levelData[level - 1];
  currentCondition.value = {
    season: data.season,
    soilMoisture: data.soilMoisture,
    temperature: data.temperature,
  };
  currentCrops.value = data.crops;
  selectedCrop.value = null;
  feedbackVisible.value = false;
};

// 初始化病虫害防治游戏
const initPestControlGame = (level) => {
  // 模拟不同关卡的病虫害数据（实际项目可对接后端接口）
  const levelData = [
    {
      pest: { id: 1, name: "稻飞虱", crop: "水稻", image: "rice-pest-01.png" },
      typeOptions: [
        { id: 1, name: "稻飞虱", correct: true },
        { id: 2, name: "稻纵卷叶螟", correct: false },
        { id: 3, name: "纹枯病", correct: false },
      ],
      controlOptions: [
        {
          id: 1,
          name: "喷洒吡虫啉",
          correct: true,
          desc: "吡虫啉对稻飞虱有特效，低毒高效",
        },
        {
          id: 2,
          name: "人工捕捉",
          correct: false,
          desc: "稻飞虱繁殖速度快，人工捕捉效率低",
        },
        {
          id: 3,
          name: "喷洒多菌灵",
          correct: false,
          desc: "多菌灵是杀菌剂，对害虫无效",
        },
      ],
    },
    {
      pest: { id: 2, name: "玉米螟", crop: "玉米", image: "corn-pest-01.png" },
      typeOptions: [
        { id: 4, name: "玉米螟", correct: true },
        { id: 5, name: "蚜虫", correct: false },
        { id: 6, name: "锈病", correct: false },
      ],
      controlOptions: [
        {
          id: 4,
          name: "释放赤眼蜂",
          correct: true,
          desc: "赤眼蜂是玉米螟的天敌，生物防治环保有效",
        },
        {
          id: 5,
          name: "喷洒百草枯",
          correct: false,
          desc: "百草枯是除草剂，对害虫无防治作用",
        },
        {
          id: 6,
          name: "深耕土壤",
          correct: false,
          desc: "深耕可减少越冬虫源，但对当前虫害无效",
        },
      ],
    },
    {
      pest: {
        id: 3,
        name: "番茄晚疫病",
        crop: "番茄",
        image: "tomato-pest-01.png",
      },
      typeOptions: [
        { id: 7, name: "晚疫病", correct: true },
        { id: 8, name: "早疫病", correct: false },
        { id: 9, name: "蚜虫", correct: false },
      ],
      controlOptions: [
        {
          id: 7,
          name: "喷洒甲霜灵锰锌",
          correct: true,
          desc: "甲霜灵锰锌是防治晚疫病的专用药剂",
        },
        {
          id: 8,
          name: "加强通风透光",
          correct: false,
          desc: "仅能辅助预防，无法治理已发生病害",
        },
        {
          id: 9,
          name: "增施氮肥",
          correct: false,
          desc: "氮肥过多会加重病害发生",
        },
      ],
    },
    {
      pest: {
        id: 4,
        name: "小麦锈病",
        crop: "小麦",
        image: "wheat-pest-01.png",
      },
      typeOptions: [
        { id: 10, name: "锈病", correct: true },
        { id: 11, name: "白粉病", correct: false },
        { id: 12, name: "麦蚜", correct: false },
      ],
      controlOptions: [
        {
          id: 10,
          name: "喷洒三唑酮",
          correct: true,
          desc: "三唑酮对小麦锈病防治效果显著",
        },
        {
          id: 11,
          name: "浇水冲洗",
          correct: false,
          desc: "无法清除叶片上的病菌孢子",
        },
        {
          id: 12,
          name: "拔除病株",
          correct: false,
          desc: "病害发生后拔除病株效果有限",
        },
      ],
    },
  ];

  const data = levelData[level - 1];
  currentPest.value = data.pest;
  pestTypeOptions.value = data.typeOptions;
  controlMethodOptions.value = data.controlOptions;
  selectedPestType.value = null;
  selectedControlMethod.value = null;
  feedbackVisible.value = false;
};

// 启动游戏计时器
const startGameTimer = () => {
  if (gameTimer.value) {
    clearInterval(gameTimer.value);
  }
  gameTime.value = 0;
  gameTimer.value = setInterval(() => {
    gameTime.value++;
  }, 1000);
};

// 选择播种作物
const selectCrop = (crop) => {
  selectedCrop.value = crop.id;

  // 验证答案并给出反馈
  if (crop.correct) {
    currentScore.value += 10;
    feedbackType.value = "success";
    feedbackTitle.value = "选择正确！";
    feedbackContent.value = crop.desc;
  } else {
    currentScore.value = Math.max(0, currentScore.value - 5);
    feedbackType.value = "error";
    feedbackTitle.value = "选择错误";
    feedbackContent.value = crop.desc;
  }

  feedbackVisible.value = true;
};

// 选择病虫害类型
const selectPestType = (option) => {
  selectedPestType.value = option.id;
};

// 选择防治方法
const selectControlMethod = (option) => {
  selectedControlMethod.value = option.id;
};

// 验证病虫害防治答案
const checkPestAnswer = () => {
  const correctType = pestTypeOptions.value.find((opt) => opt.correct).id;
  const correctControl = controlMethodOptions.value.find(
    (opt) => opt.correct
  ).id;
  const typeCorrect = selectedPestType.value === correctType;
  const controlCorrect = selectedControlMethod.value === correctControl;

  // 计算积分
  let scoreChange = 0;
  if (typeCorrect && controlCorrect) {
    scoreChange = 25;
    feedbackType.value = "success";
    feedbackTitle.value = "完全正确！";
    feedbackContent.value = `${
      pestTypeOptions.value.find((opt) => opt.id === correctType).name
    }的正确防治方法是${
      controlMethodOptions.value.find((opt) => opt.id === correctControl).name
    }，${
      controlMethodOptions.value.find((opt) => opt.id === correctControl).desc
    }`;
  } else if (typeCorrect) {
    scoreChange = 10;
    feedbackType.value = "success";
    feedbackTitle.value = "类型识别正确！";
    feedbackContent.value = `防治方法选择错误，正确方法是${
      controlMethodOptions.value.find((opt) => opt.id === correctControl).name
    }，${
      controlMethodOptions.value.find((opt) => opt.id === correctControl).desc
    }`;
  } else if (controlCorrect) {
    scoreChange = 15;
    feedbackType.value = "success";
    feedbackTitle.value = "防治方法正确！";
    feedbackContent.value = `病虫害类型识别错误，正确类型是${
      pestTypeOptions.value.find((opt) => opt.id === correctType).name
    }`;
  } else {
    scoreChange = -10;
    feedbackType.value = "error";
    feedbackTitle.value = "识别与防治均错误";
    feedbackContent.value = `正确类型是${
      pestTypeOptions.value.find((opt) => opt.id === correctType).name
    }，正确防治方法是${
      controlMethodOptions.value.find((opt) => opt.id === correctControl).name
    }，${
      controlMethodOptions.value.find((opt) => opt.id === correctControl).desc
    }`;
  }

  currentScore.value = Math.max(0, currentScore.value + scoreChange);
  feedbackVisible.value = true;
};

// 进入下一关
const nextLevel = () => {
  currentLevel.value++;
  feedbackVisible.value = false;

  // 检查是否完成所有关卡
  if (currentLevel.value > totalLevels.value) {
    finishGame();
    return;
  }

  // 初始化下一关数据
  if (currentGame.value === "sowing") {
    initSowingGame(currentLevel.value);
  } else if (currentGame.value === "pestControl") {
    initPestControlGame(currentLevel.value);
  }
};

// 完成游戏
const finishGame = () => {
  // 清除计时器
  clearInterval(gameTimer.value);

  // 计算游戏结果
  finalScore.value = currentScore.value;
  totalGameTime.value = gameTime.value;
  // 计算正确率（模拟数据，实际可根据答题记录精确计算）
  accuracy.value =
    currentGame.value === "sowing"
      ? Math.round((finalScore.value + 25) / 7.5)
      : Math.round((finalScore.value + 40) / 10);

  // 解锁对应成就
  const achievementId = currentGame.value === "sowing" ? 1 : 2;
  const userAchievements = userStore.userInfo.achievements || [];
  unlockedNewAchievement.value = !userAchievements.includes(achievementId);

  if (unlockedNewAchievement.value) {
    userStore.userInfo.achievements = [...userAchievements, achievementId];
  }

  // 更新用户积分
  userStore.userInfo.points =
    (userStore.userInfo.points || 0) + finalScore.value;
  userStore.setUserInfo(userStore.userInfo);

  // 显示游戏结果
  showResult.value = true;
};

// 退出游戏
const quitGame = () => {
  if (gameTimer.value) {
    clearInterval(gameTimer.value);
  }
  currentGame.value = "";
  showHelp.value = false;
  showResult.value = false;
};

// 重新挑战
const restartGame = () => {
  showResult.value = false;
  selectGame(currentGame.value);
};

// 返回游戏选择
const backToSelection = () => {
  showResult.value = false;
  quitGame();
};

// 前往个人中心
const gotoUserCenter = () => {
  router.push("/user-center");
};
</script>

<style scoped>
/* 全局容器样式 */
.game-module-container {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
}

/* 顶部导航样式 */
.game-header {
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

/* 游戏选择界面样式 */
.game-selection {
  padding: 30px 50px;
  flex: 1;
}

.section-title {
  text-align: center;
  margin-bottom: 40px;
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

.game-card-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 30px;
  margin-bottom: 40px;
}

.game-card {
  height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.game-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.game-card-icon {
  margin-bottom: 20px;
}

.game-card-info {
  text-align: center;
  margin-bottom: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.game-card-info h3 {
  font-size: 20px;
  margin: 0 0 10px 0;
  color: #333;
}

.game-card-info p {
  font-size: 14px;
  color: #666;
  margin: 0 0 15px 0;
  line-height: 1.5;
}

.game-meta {
  display: flex;
  justify-content: center;
  gap: 20px;
  font-size: 13px;
  color: #999;
}

.start-game-btn {
  width: 150px;
}

.game-achievements {
  display: flex;
  justify-content: center;
}

.achieve-card {
  width: 400px;
  text-align: center;
  padding: 20px;
}

.achieve-card h3 {
  font-size: 22px;
  margin: 0 0 10px 0;
  color: #ffd700;
}

.achieve-card p {
  font-size: 16px;
  color: #666;
  margin: 0 0 15px 0;
}

/* 游戏主界面样式 */
.game-container {
  padding: 20px 50px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.game-header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 10px 20px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.game-progress {
  display: flex;
  gap: 30px;
  font-size: 16px;
  color: #333;
}

.game-content {
  flex: 1;
  background-color: #fff;
  border-radius: 4px;
  padding: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.game-scene {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

/* 播种挑战场景样式 */
.sowing-scene {
  gap: 30px;
}

.game-condition {
  background-color: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  width: 100%;
  max-width: 600px;
}

.game-condition h3 {
  font-size: 18px;
  margin: 0 0 15px 0;
  color: #333;
}

.game-condition p {
  font-size: 16px;
  margin: 0 0 8px 0;
  color: #666;
}

.crop-selection {
  width: 100%;
  max-width: 800px;
  text-align: center;
}

.crop-selection h4 {
  font-size: 18px;
  margin: 0 0 20px 0;
  color: #333;
}

.crop-list {
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
}

.crop-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 120px;
  cursor: pointer;
  padding: 15px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.crop-item:hover {
  background-color: #f5f5f5;
}

.crop-item.selected {
  background-color: #e8f5e9;
  border: 2px solid #4caf50;
}

.crop-item img {
  width: 80px;
  height: 80px;
  object-fit: contain;
  margin-bottom: 10px;
}

.crop-item p {
  font-size: 16px;
  color: #333;
  margin: 0;
}

/* 病虫害防治场景样式 */
.pest-scene {
  gap: 30px;
}

.pest-crop {
  text-align: center;
  margin-bottom: 20px;
}

.pest-crop h3 {
  font-size: 18px;
  margin: 0 0 15px 0;
  color: #333;
}

.pest-crop img {
  width: 300px;
  height: 200px;
  object-fit: contain;
  margin-bottom: 10px;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 10px;
}

.crop-name {
  font-size: 16px;
  color: #666;
  margin: 0;
}

.pest-solution {
  display: flex;
  justify-content: center;
  gap: 50px;
  width: 100%;
  max-width: 900px;
  margin-bottom: 30px;
}

.pest-judge,
.pest-control {
  flex: 1;
  text-align: center;
}

.pest-judge h4,
.pest-control h4 {
  font-size: 18px;
  margin: 0 0 20px 0;
  color: #333;
}

.option-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.option-item {
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 16px;
  color: #333;
}

.option-item:hover {
  background-color: #f0f0f0;
}

.option-item.selected {
  background-color: #e8f5e9;
  border: 2px solid #4caf50;
  color: #4caf50;
  font-weight: 500;
}

.submit-answer-btn {
  padding: 10px 30px;
  font-size: 16px;
}

/* 游戏反馈区样式 */
.game-feedback {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: #fff;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  text-align: center;
  z-index: 1000;
  width: 400px;
}

.game-feedback h4 {
  font-size: 20px;
  margin: 15px 0 10px 0;
  color: #333;
}

.game-feedback p {
  font-size: 16px;
  color: #666;
  margin: 0 0 20px 0;
  line-height: 1.6;
}

/* 弹窗样式 */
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
  margin: 0;
  padding-left: 20px;
  color: #666;
}

.result-content {
  text-align: center;
  padding: 20px 0;
}

.result-stats {
  margin: 20px 0 30px 0;
  display: flex;
  justify-content: center;
  gap: 30px;
  font-size: 16px;
  color: #333;
}

.unlocked-achievements {
  margin: 20px 0;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.unlocked-achievements h4 {
  font-size: 18px;
  margin: 0 0 15px 0;
  color: #ffd700;
}

.achievement-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  font-size: 18px;
  color: #333;
}

.result-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 30px;
}

/* 响应式适配（符合需求3.2.3跨端要求） */
@media (max-width: 1200px) {
  .game-card-list {
    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  }
}

@media (max-width: 768px) {
  .game-header {
    padding: 0 20px;
  }

  .header-menu {
    display: none;
  }

  .game-selection,
  .game-container {
    padding: 15px;
  }

  .game-card-list {
    grid-template-columns: 1fr;
  }

  .game-card {
    height: auto;
    padding: 30px 20px;
  }

  .pest-solution {
    flex-direction: column;
    gap: 30px;
  }

  .game-feedback {
    width: 90%;
    padding: 20px;
  }

  .result-stats {
    flex-direction: column;
    gap: 10px;
  }
}
</style>

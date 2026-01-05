<template>
  <div class="question-bank-manager">
    <!-- 页面标题与操作区 -->
    <div class="page-header">
      <h2>题库管理</h2>
      <div class="header-actions">
        <el-upload
          class="upload-excel"
          action="/api/admin/question/import"
          :file-list="uploadFileList"
          :before-upload="beforeUploadExcel"
          :on-success="onImportSuccess"
          :on-error="onImportError"
          accept=".xlsx,.xls"
          :auto-upload="false"
        >
          <el-button type="primary" icon="el-icon-upload2">批量导入</el-button>
        </el-upload>
        <el-button
          type="success"
          icon="el-icon-download"
          @click="exportQuestionBank"
        >
          批量导出
        </el-button>
        <el-button
          type="danger"
          icon="el-icon-delete"
          @click="handleBatchDelete"
          :disabled="selectedQuestionIds.length === 0"
        >
          批量删除
        </el-button>
        <el-button
          type="primary"
          icon="el-icon-plus"
          @click="openAddQuestionDialog"
        >
          新增题目
        </el-button>
      </div>
    </div>

    <!-- 筛选与搜索区 -->
    <div class="filter-search-bar">
      <el-select
        v-model="selectedSeason"
        placeholder="选择季节分类"
        class="season-select"
        @change="fetchQuestionList"
      >
        <el-option label="全部季节" value="all"></el-option>
        <el-option label="春耕" value="spring"></el-option>
        <el-option label="夏耘" value="summer"></el-option>
        <el-option label="秋收" value="autumn"></el-option>
        <el-option label="冬藏" value="winter"></el-option>
      </el-select>

      <el-select
        v-model="selectedQuestionType"
        placeholder="选择题目类型"
        class="type-select"
        @change="fetchQuestionList"
      >
        <el-option label="全部类型" value="all"></el-option>
        <el-option label="单选题" value="single"></el-option>
        <el-option label="多选题" value="multiple"></el-option>
        <el-option label="判断题" value="judge"></el-option>
        <el-option label="简答题" value="essay"></el-option>
      </el-select>

      <el-select
        v-model="selectedDifficulty"
        placeholder="选择难度等级"
        class="difficulty-select"
        @change="fetchQuestionList"
      >
        <el-option label="全部难度" value="all"></el-option>
        <el-option label="简单" value="easy"></el-option>
        <el-option label="中等" value="medium"></el-option>
        <el-option label="困难" value="hard"></el-option>
      </el-select>

      <el-input
        v-model="searchKeyword"
        placeholder="搜索题目关键词"
        class="search-input"
        @keyup.enter="fetchQuestionList"
        prefix-icon="el-icon-search"
      ></el-input>

      <el-button type="primary" @click="fetchQuestionList">搜索</el-button>
      <el-button type="text" @click="resetFilter">重置</el-button>
    </div>

    <!-- 题目列表表格 -->
    <el-table
      :data="questionList"
      border
      stripe
      :loading="tableLoading"
      @selection-change="handleSelectionChange"
      class="question-table"
    >
      <el-table-column type="selection" width="55"></el-table-column>
      <el-table-column
        label="题目ID"
        prop="id"
        width="100"
        align="center"
      ></el-table-column>
      <el-table-column label="题目内容" prop="question" min-width="300">
        <template #default="scope">
          <span class="question-text">{{ scope.row.question }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="季节分类"
        prop="season"
        width="120"
        align="center"
      >
        <template #default="scope">
          <el-tag :type="getSeasonTagType(scope.row.season)">{{
            getSeasonName(scope.row.season)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="题目类型" prop="type" width="120" align="center">
        <template #default="scope">
          <el-tag :type="getTypeTagType(scope.row.type)">{{
            getTypeName(scope.row.type)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="难度等级"
        prop="difficulty"
        width="120"
        align="center"
      >
        <template #default="scope">
          <el-tag :type="getDifficultyTagType(scope.row.difficulty)">{{
            getDifficultyName(scope.row.difficulty)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="分值"
        prop="score"
        width="80"
        align="center"
      ></el-table-column>
      <el-table-column
        label="使用测验"
        prop="quizCount"
        width="120"
        align="center"
      >
        <template #default="scope">
          <span>{{ scope.row.quizCount }}个测验</span>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        prop="createTime"
        width="180"
        align="center"
      ></el-table-column>
      <el-table-column label="操作" width="200" align="center">
        <template #default="scope">
          <el-button type="text" @click="openEditQuestionDialog(scope.row)"
            >编辑</el-button
          >
          <el-button
            type="text"
            color="#FF4500"
            @click="handleDelete(scope.row.id)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页控件 -->
    <div class="pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        :total="totalCount"
        layout="total, sizes, prev, pager, next, jumper"
      ></el-pagination>
    </div>

    <!-- 新增/编辑题目弹窗 -->
    <el-dialog
      :title="isEditMode ? '编辑题目' : '新增题目'"
      v-model="showQuestionDialog"
      width="800px"
      append-to-body
      :close-on-click-modal="false"
    >
      <el-form
        :model="questionForm"
        :rules="questionRules"
        ref="questionFormRef"
        label-width="100px"
        class="question-form"
      >
        <el-form-item label="季节分类" prop="season">
          <el-select v-model="questionForm.season" placeholder="请选择季节分类">
            <el-option label="春耕" value="spring"></el-option>
            <el-option label="夏耘" value="summer"></el-option>
            <el-option label="秋收" value="autumn"></el-option>
            <el-option label="冬藏" value="winter"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="题目类型" prop="type">
          <el-select
            v-model="questionForm.type"
            placeholder="请选择题目类型"
            @change="handleQuestionTypeChange"
          >
            <el-option label="单选题" value="single"></el-option>
            <el-option label="多选题" value="multiple"></el-option>
            <el-option label="判断题" value="judge"></el-option>
            <el-option label="简答题" value="essay"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="难度等级" prop="difficulty">
          <el-select
            v-model="questionForm.difficulty"
            placeholder="请选择难度等级"
          >
            <el-option label="简单" value="easy"></el-option>
            <el-option label="中等" value="medium"></el-option>
            <el-option label="困难" value="hard"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="题目分值" prop="score">
          <el-input
            v-model.number="questionForm.score"
            type="number"
            min="1"
            max="100"
            placeholder="请输入题目分值"
          ></el-input>
        </el-form-item>

        <el-form-item label="题目内容" prop="question">
          <el-input
            v-model="questionForm.question"
            type="textarea"
            :rows="3"
            placeholder="请输入题目内容"
          ></el-input>
        </el-form-item>

        <!-- 选项输入区（单选/多选/判断） -->
        <template v-if="questionForm.type !== 'essay'">
          <el-form-item label="选项设置" prop="options">
            <div class="options-container">
              <div
                class="option-item"
                v-for="(option, index) in questionForm.options"
                :key="index"
              >
                <el-input
                  v-model="option.content"
                  placeholder="请输入选项内容"
                  class="option-input"
                ></el-input>
                <el-button
                  type="text"
                  color="#FF4500"
                  @click="removeOption(index)"
                  :disabled="questionForm.options.length <= getMinOptionCount()"
                >
                  删除
                </el-button>
              </div>
              <el-button
                type="text"
                @click="addOption()"
                :disabled="questionForm.options.length >= getMaxOptionCount()"
              >
                <el-icon><Plus /></el-icon> 添加选项
              </el-button>
            </div>
          </el-form-item>

          <el-form-item
            label="正确答案"
            prop="correctAnswer"
            :rules="[
              { required: true, message: '请选择正确答案', trigger: 'blur' },
              { validator: validateCorrectAnswer, trigger: 'blur' },
            ]"
          >
            <template
              v-if="
                questionForm.type === 'single' || questionForm.type === 'judge'
              "
            >
              <el-select
                v-model="questionForm.correctAnswer"
                placeholder="请选择正确答案"
              >
                <el-option
                  v-for="(option, index) in questionForm.options"
                  :key="index"
                  :label="option.content"
                  :value="index"
                ></el-option>
              </el-select>
            </template>
            <template v-if="questionForm.type === 'multiple'">
              <el-select
                v-model="questionForm.correctAnswer"
                placeholder="请选择正确答案（可多选）"
                multiple
              >
                <el-option
                  v-for="(option, index) in questionForm.options"
                  :key="index"
                  :label="option.content"
                  :value="index"
                ></el-option>
              </el-select>
              <p class="form-tip">
                提示：按住Ctrl键可多选，至少选择2个正确答案
              </p>
            </template>
          </el-form-item>
        </template>

        <!-- 简答题正确答案输入区 -->
        <template v-if="questionForm.type === 'essay'">
          <el-form-item label="参考答案" prop="correctAnswer">
            <el-input
              v-model="questionForm.correctAnswer"
              type="textarea"
              :rows="4"
              placeholder="请输入参考答案（关键词用、分隔，便于自动评分）"
            ></el-input>
            <p class="form-tip">
              提示：关键词用顿号分隔，如"选种、晒种、浸种、消毒、催芽"
            </p>
          </el-form-item>
        </template>

        <el-form-item label="题目解析" prop="explanation">
          <el-input
            v-model="questionForm.explanation"
            type="textarea"
            :rows="3"
            placeholder="请输入题目解析（可选）"
          ></el-input>
        </el-form-item>
      </el-form>

      <div class="dialog-footer">
        <el-button @click="showQuestionDialog = false">取消</el-button>
        <el-button type="primary" @click="submitQuestionForm">提交</el-button>
      </div>
    </el-dialog>

    <!-- 删除确认弹窗 -->
    <el-dialog
      title="删除确认"
      v-model="showDeleteDialog"
      width="400px"
      append-to-body
      :close-on-click-modal="false"
    >
      <p class="delete-tip">
        确认要删除选中的
        {{ deleteCount }} 道题目吗？删除后不可恢复，请谨慎操作！
      </p>
      <div class="dialog-footer">
        <el-button @click="showDeleteDialog = false">取消</el-button>
        <el-button type="danger" @click="confirmDelete">确认删除</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "QuestionBankManager",
};
</script>

<script setup>
// 导入核心依赖（按规范排序，无冗余）
import { ref, reactive, onMounted, nextTick } from "vue";
import {
  ElMessage,
  ElMessageBox,
  ElTable,
  ElTableColumn,
  ElPagination,
  ElSelect,
  ElOption,
  ElInput,
  ElButton,
  ElIcon,
  ElDialog,
  ElForm,
  ElFormItem,
  ElTag,
  ElUpload,
} from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import XLSX from "xlsx";

// 响应式变量（按功能分类声明）
// 表格数据与分页
const questionList = ref([]);
const totalCount = ref(0);
const currentPage = ref(1);
const pageSize = ref(20);
const tableLoading = ref(false);
// 筛选条件
const selectedSeason = ref("all");
const selectedQuestionType = ref("all");
const selectedDifficulty = ref("all");
const searchKeyword = ref("");
// 选中题目ID
const selectedQuestionIds = ref([]);
// 上传相关
const uploadFileList = ref([]);
// 弹窗状态
const showQuestionDialog = ref(false);
const showDeleteDialog = ref(false);
const isEditMode = ref(false);
const deleteCount = ref(1);
// 表单相关
const questionFormRef = ref(null);
const questionForm = ref({
  id: "",
  season: "spring",
  type: "single",
  difficulty: "medium",
  score: 10,
  question: "",
  options: [{ content: "" }, { content: "" }, { content: "" }, { content: "" }],
  correctAnswer: "",
  explanation: "",
});
const questionRules = reactive({
  season: [{ required: true, message: "请选择季节分类", trigger: "blur" }],
  type: [{ required: true, message: "请选择题目类型", trigger: "blur" }],
  difficulty: [{ required: true, message: "请选择难度等级", trigger: "blur" }],
  score: [
    { required: true, message: "请输入题目分值", trigger: "blur" },
    {
      type: "number",
      min: 1,
      max: 100,
      message: "分值范围1-100分",
      trigger: "blur",
    },
  ],
  question: [
    { required: true, message: "请输入题目内容", trigger: "blur" },
    { min: 5, max: 500, message: "题目内容长度5-500字", trigger: "blur" },
  ],
  options: [{ validator: validateOptions, trigger: "blur" }],
});

// 页面加载时初始化题库列表
onMounted(() => {
  fetchQuestionList();
});

// 加载题库列表（模拟接口请求，实际项目对接后端API）
const fetchQuestionList = () => {
  tableLoading.value = true;

  // 模拟筛选条件拼接
  const params = {
    page: currentPage.value,
    size: pageSize.value,
    season: selectedSeason.value !== "all" ? selectedSeason.value : "",
    type:
      selectedQuestionType.value !== "all" ? selectedQuestionType.value : "",
    difficulty:
      selectedDifficulty.value !== "all" ? selectedDifficulty.value : "",
    keyword: searchKeyword.value.trim(),
  };

  // 模拟接口请求延迟
  setTimeout(() => {
    // 模拟返回数据（符合需求3.4数据规模要求）
    const mockData = Array.from({ length: pageSize.value }, (_, index) => {
      const id = (currentPage.value - 1) * pageSize.value + index + 1;
      const seasonList = ["spring", "summer", "autumn", "winter"];
      const typeList = ["single", "multiple", "judge", "essay"];
      const difficultyList = ["easy", "medium", "hard"];
      const season = seasonList[Math.floor(Math.random() * 4)];
      const type = typeList[Math.floor(Math.random() * 4)];
      const difficulty = difficultyList[Math.floor(Math.random() * 3)];
      const score = Math.floor(Math.random() * 10) + 5;

      // 构建选项数据
      let options = [];
      let correctAnswer = "";
      if (type === "single" || type === "judge") {
        options = [
          { content: `选项A${id}` },
          { content: `选项B${id}` },
          { content: `选项C${id}` },
          { content: `选项D${id}` },
        ];
        correctAnswer = Math.floor(Math.random() * 4);
      } else if (type === "multiple") {
        options = [
          { content: `选项A${id}` },
          { content: `选项B${id}` },
          { content: `选项C${id}` },
          { content: `选项D${id}` },
          { content: `选项E${id}` },
        ];
        correctAnswer = [
          Math.floor(Math.random() * 2),
          Math.floor(Math.random() * 3) + 2,
        ];
      } else {
        correctAnswer = `参考答案${id}，关键词1、关键词2、关键词3`;
      }

      return {
        id,
        question: `测试题目${id}（${getSeasonName(season)}·${getTypeName(
          type
        )}·${getDifficultyName(difficulty)}）`,
        season,
        type,
        difficulty,
        score,
        options,
        correctAnswer,
        explanation: `题目${id}的详细解析，涵盖核心知识点与易错点说明`,
        quizCount: Math.floor(Math.random() * 10),
        createTime:
          "2026-01-" +
          String(Math.floor(Math.random() * 30) + 1).padStart(2, "0"),
      };
    });

    questionList.value = mockData;
    totalCount.value = 500; // 模拟总数据量（符合3.4题库≥300题要求）
    tableLoading.value = false;
  }, 800);
};

// 重置筛选条件
const resetFilter = () => {
  selectedSeason.value = "all";
  selectedQuestionType.value = "all";
  selectedDifficulty.value = "all";
  searchKeyword.value = "";
  currentPage.value = 1;
  fetchQuestionList();
};

// 分页相关操作
const handleSizeChange = (size) => {
  pageSize.value = size;
  currentPage.value = 1;
  fetchQuestionList();
};

const handleCurrentChange = (page) => {
  currentPage.value = page;
  fetchQuestionList();
};

// 表格选择事件
const handleSelectionChange = (val) => {
  selectedQuestionIds.value = val.map((item) => item.id);
};

// 打开新增题目弹窗
const openAddQuestionDialog = () => {
  isEditMode.value = false;
  // 重置表单
  questionForm.value = {
    id: "",
    season: "spring",
    type: "single",
    difficulty: "medium",
    score: 10,
    question: "",
    options: [
      { content: "" },
      { content: "" },
      { content: "" },
      { content: "" },
    ],
    correctAnswer: "",
    explanation: "",
  };
  showQuestionDialog.value = true;
  // 重置表单校验
  nextTick(() => {
    questionFormRef.value.resetFields();
  });
};

// 打开编辑题目弹窗
const openEditQuestionDialog = (row) => {
  isEditMode.value = true;
  // 复制行数据到表单
  questionForm.value = {
    ...row,
    // 深拷贝选项数组
    options: row.options.map((opt) => ({ content: opt.content })),
    // 处理正确答案格式
    correctAnswer: Array.isArray(row.correctAnswer)
      ? [...row.correctAnswer]
      : row.correctAnswer,
  };
  showQuestionDialog.value = true;
  // 重置表单校验
  nextTick(() => {
    questionFormRef.value.resetFields();
  });
};

// 题目类型切换处理
const handleQuestionTypeChange = () => {
  // 重置选项和正确答案
  if (questionForm.value.type === "essay") {
    questionForm.value.options = [];
    questionForm.value.correctAnswer = "";
  } else {
    // 重置为默认选项数量
    const minCount = getMinOptionCount();
    const maxCount = getMaxOptionCount();
    questionForm.value.options = Array.from({ length: minCount }, () => ({
      content: "",
    }));
    questionForm.value.correctAnswer = "";
  }
};

// 获取最小选项数量
const getMinOptionCount = () => {
  if (questionForm.value.type === "judge") return 2;
  if (questionForm.value.type === "single") return 2;
  if (questionForm.value.type === "multiple") return 4;
  return 0;
};

// 获取最大选项数量
const getMaxOptionCount = () => {
  if (questionForm.value.type === "judge") return 2;
  if (questionForm.value.type === "single") return 6;
  if (questionForm.value.type === "multiple") return 8;
  return 0;
};

// 添加选项
const addOption = () => {
  questionForm.value.options.push({ content: "" });
};

// 删除选项
const removeOption = (index) => {
  questionForm.value.options.splice(index, 1);
  // 若删除的是正确答案，重置正确答案
  if (
    questionForm.value.type === "single" ||
    questionForm.value.type === "judge"
  ) {
    if (questionForm.value.correctAnswer === index) {
      questionForm.value.correctAnswer = "";
    } else if (questionForm.value.correctAnswer > index) {
      questionForm.value.correctAnswer--;
    }
  } else if (questionForm.value.type === "multiple") {
    questionForm.value.correctAnswer = questionForm.value.correctAnswer
      .filter((val) => val !== index)
      .map((val) => (val > index ? val - 1 : val));
  }
};

// 表单校验：选项校验
const validateOptions = (rule, value, callback) => {
  if (questionForm.value.type === "essay") {
    callback();
    return;
  }

  const emptyCount = questionForm.value.options.filter(
    (opt) => !opt.content.trim()
  ).length;
  if (emptyCount > 0) {
    callback(new Error("请完善所有选项内容"));
    return;
  }

  callback();
};

// 表单校验：正确答案校验
const validateCorrectAnswer = (rule, value, callback) => {
  if (
    questionForm.value.type === "single" ||
    questionForm.value.type === "judge"
  ) {
    if (value === "" || value === null || value === undefined) {
      callback(new Error("请选择正确答案"));
      return;
    }
  } else if (questionForm.value.type === "multiple") {
    if (!Array.isArray(value) || value.length < 2) {
      callback(new Error("请至少选择2个正确答案"));
      return;
    }
  } else if (questionForm.value.type === "essay") {
    if (!value.trim()) {
      callback(new Error("请输入参考答案"));
      return;
    }
    if (!value.includes("、")) {
      callback(new Error("请用顿号分隔关键词，便于自动评分"));
      return;
    }
  }

  callback();
};

// 提交题目表单
const submitQuestionForm = () => {
  questionFormRef.value.validate((isValid) => {
    if (!isValid) return;

    // 模拟接口请求
    tableLoading.value = true;
    setTimeout(() => {
      if (isEditMode.value) {
        // 编辑题目：更新列表数据
        const index = questionList.value.findIndex(
          (item) => item.id === questionForm.value.id
        );
        if (index !== -1) {
          questionList.value.splice(index, 1, {
            ...questionForm.value,
            quizCount: questionList.value[index].quizCount,
            createTime: questionList.value[index].createTime,
          });
        }
        ElMessage.success("题目编辑成功");
      } else {
        // 新增题目：添加到列表头部
        const newQuestion = {
          ...questionForm.value,
          id: totalCount.value + 1,
          quizCount: 0,
          createTime: new Date().toLocaleDateString(),
        };
        questionList.value.unshift(newQuestion);
        totalCount.value++;
        ElMessage.success("题目新增成功");
      }

      showQuestionDialog.value = false;
      tableLoading.value = false;
    }, 800);
  });
};

// 单个题目删除
const handleDelete = (id) => {
  ElMessageBox.confirm(
    "确认要删除该题目吗？删除后不可恢复，请谨慎操作！",
    "删除确认",
    {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      type: "warning",
    }
  )
    .then(() => {
      tableLoading.value = true;
      setTimeout(() => {
        // 从列表中删除
        questionList.value = questionList.value.filter(
          (item) => item.id !== id
        );
        totalCount.value--;
        // 从选中列表中移除
        selectedQuestionIds.value = selectedQuestionIds.value.filter(
          (item) => item !== id
        );
        ElMessage.success("题目删除成功");
        tableLoading.value = false;
      }, 500);
    })
    .catch(() => {
      ElMessage.info("已取消删除");
    });
};

// 批量删除题目
const handleBatchDelete = () => {
  if (selectedQuestionIds.value.length === 0) {
    ElMessage.warning("请选择要删除的题目");
    return;
  }

  deleteCount.value = selectedQuestionIds.value.length;
  showDeleteDialog.value = true;
};

// 确认批量删除
const confirmDelete = () => {
  tableLoading.value = true;
  setTimeout(() => {
    // 从列表中删除选中项
    questionList.value = questionList.value.filter(
      (item) => !selectedQuestionIds.value.includes(item.id)
    );
    totalCount.value -= selectedQuestionIds.value.length;
    // 清空选中列表
    selectedQuestionIds.value = [];
    ElMessage.success(`成功删除${deleteCount.value}道题目`);
    showDeleteDialog.value = false;
    tableLoading.value = false;
  }, 800);
};

// 批量导入Excel
const beforeUploadExcel = (file) => {
  const isExcel =
    file.type ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    file.type === "application/vnd.ms-excel";
  if (!isExcel) {
    ElMessage.error("请上传Excel文件（.xlsx或.xls格式）");
    return false;
  }
  // 自动触发上传
  file.raw && file.raw.click();
  return true;
};

const onImportSuccess = (response) => {
  uploadFileList.value = [];
  if (response.code === 200) {
    ElMessage.success(
      `成功导入${response.data.successCount}道题目，失败${response.data.failCount}道`
    );
    fetchQuestionList();
  } else {
    ElMessage.error("导入失败：" + response.message);
  }
};

const onImportError = () => {
  uploadFileList.value = [];
  ElMessage.error("导入失败，请检查文件格式或网络状态");
};

// 批量导出Excel
const exportQuestionBank = () => {
  tableLoading.value = true;
  setTimeout(() => {
    // 构建导出数据
    const exportData = questionList.value.map((item) => ({
      题目ID: item.id,
      季节分类: getSeasonName(item.season),
      题目类型: getTypeName(item.type),
      难度等级: getDifficultyName(item.difficulty),
      分值: item.score,
      题目内容: item.question,
      选项A: item.options[0]?.content || "",
      选项B: item.options[1]?.content || "",
      选项C: item.options[2]?.content || "",
      选项D: item.options[3]?.content || "",
      选项E: item.options[4]?.content || "",
      选项F: item.options[5]?.content || "",
      正确答案: Array.isArray(item.correctAnswer)
        ? item.correctAnswer
            .map((val) => String.fromCharCode(65 + val))
            .join("、")
        : item.type === "single" || item.type === "judge"
        ? String.fromCharCode(65 + item.correctAnswer)
        : item.correctAnswer,
      题目解析: item.explanation,
      关联测验数: item.quizCount,
      创建时间: item.createTime,
    }));

    // 生成Excel文件
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "题库数据");
    XLSX.writeFile(
      workbook,
      `农业科普题库_${new Date().toLocaleDateString()}.xlsx`
    );

    ElMessage.success("题库导出成功");
    tableLoading.value = false;
  }, 800);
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
      return "未知";
  }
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

// 辅助函数：获取题目类型名称
const getTypeName = (type) => {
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
      return "未知";
  }
};

// 辅助函数：获取题目类型标签类型
const getTypeTagType = (type) => {
  switch (type) {
    case "single":
      return "primary";
    case "multiple":
      return "success";
    case "judge":
      return "warning";
    case "essay":
      return "info";
    default:
      return "default";
  }
};

// 辅助函数：获取难度名称
const getDifficultyName = (difficulty) => {
  switch (difficulty) {
    case "easy":
      return "简单";
    case "medium":
      return "中等";
    case "hard":
      return "困难";
    default:
      return "未知";
  }
};

// 辅助函数：获取难度标签类型
const getDifficultyTagType = (difficulty) => {
  switch (difficulty) {
    case "easy":
      return "success";
    case "medium":
      return "primary";
    case "hard":
      return "danger";
    default:
      return "default";
  }
};
</script>

<style scoped>
/* 全局容器样式 */
.question-bank-manager {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: calc(100vh - 60px);
}

/* 页面标题与操作区 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 20px;
  color: #333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.upload-excel {
  display: inline-block;
}

/* 筛选与搜索区 */
.filter-search-bar {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background-color: #fff;
  border-radius: 4px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.season-select,
.type-select,
.difficulty-select {
  width: 160px;
}

.search-input {
  flex: 1;
  min-width: 200px;
}

/* 题目列表表格 */
.question-table {
  width: 100%;
  background-color: #fff;
  border-radius: 4px;
}

.question-text {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}

/* 分页控件 */
.pagination {
  margin-top: 20px;
  text-align: right;
}

/* 表单样式 */
.question-form {
  padding: 10px 0;
}

.options-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.option-input {
  flex: 1;
}

.form-tip {
  margin-top: 5px;
  font-size: 12px;
  color: #999;
  margin-bottom: 0;
}

/* 弹窗底部按钮区 */
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

/* 删除提示文本 */
.delete-tip {
  color: #666;
  margin-bottom: 20px;
}

/* 响应式适配 */
@media (max-width: 1200px) {
  .filter-search-bar {
    gap: 10px;
    padding: 15px;
  }

  .season-select,
  .type-select,
  .difficulty-select {
    width: 140px;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .filter-search-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .season-select,
  .type-select,
  .difficulty-select,
  .search-input {
    width: 100%;
    min-width: auto;
  }
}
</style>

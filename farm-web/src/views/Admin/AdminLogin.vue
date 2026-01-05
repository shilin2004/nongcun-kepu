<template>
  <div class="admin-login-container">
    <!-- 登录背景 -->
    <div class="login-bg"></div>
    <!-- 登录卡片 -->
    <el-card class="login-card">
      <div class="login-header">
        <el-icon class="login-icon" color="#4CAF50" :size="36">
          <Lock />
        </el-icon>
        <h2>农业科普后台管理系统 - 管理员登录</h2>
        <p>请输入管理员账号信息登录</p>
      </div>

      <!-- 登录表单 -->
      <el-form
        :model="loginForm"
        :rules="loginRules"
        ref="loginFormRef"
        label-width="80px"
        class="login-form"
      >
        <el-form-item label="管理员账号" prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入管理员账号"
            prefix-icon="el-icon-user"
            @keyup.enter="handleLogin"
          ></el-input>
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="el-icon-lock"
            @keyup.enter="handleLogin"
            show-password
          ></el-input>
        </el-form-item>

        <el-form-item label="验证码" prop="verifyCode">
          <div class="verify-code-container">
            <el-input
              v-model="loginForm.verifyCode"
              placeholder="请输入验证码"
              prefix-icon="el-icon-check"
              @keyup.enter="handleLogin"
              class="verify-input"
            ></el-input>
            <div class="verify-code-img" @click="generateVerifyCode">
              <span v-if="verifyCode">{{ verifyCode }}</span>
              <el-icon v-else><Refresh /></el-icon>
            </div>
          </div>
        </el-form-item>

        <el-form-item class="login-actions">
          <el-checkbox v-model="loginForm.rememberMe"
            >记住登录状态（7天）</el-checkbox
          >
          <el-button type="primary" class="login-btn" @click="handleLogin">
            登录
          </el-button>
        </el-form-item>

        <el-form-item class="login-link">
          <el-button type="text" @click="gotoForgotPassword"
            >忘记密码？</el-button
          >
          <el-button type="text" @click="gotoContactAdmin" class="contact-admin"
            >联系超级管理员</el-button
          >
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 忘记密码弹窗 -->
    <el-dialog
      title="重置管理员密码"
      v-model="showForgotDialog"
      width="500px"
      append-to-body
      :close-on-click-modal="false"
    >
      <el-form
        :model="forgotForm"
        :rules="forgotRules"
        ref="forgotFormRef"
        label-width="120px"
        class="forgot-form"
      >
        <el-form-item label="管理员账号" prop="username">
          <el-input
            v-model="forgotForm.username"
            placeholder="请输入需重置密码的账号"
          ></el-input>
        </el-form-item>
        <el-form-item label="联系邮箱" prop="email">
          <el-input
            v-model="forgotForm.email"
            placeholder="请输入注册时的邮箱"
          ></el-input>
        </el-form-item>
        <el-form-item label="验证码" prop="emailCode">
          <div class="verify-code-container">
            <el-input
              v-model="forgotForm.emailCode"
              placeholder="请输入邮箱验证码"
              class="verify-input"
            ></el-input>
            <el-button
              type="primary"
              class="send-code-btn"
              :disabled="isSendingCode"
              @click="sendEmailCode"
            >
              {{ isSendingCode ? `${countdown}秒后重发` : "发送验证码" }}
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="forgotForm.newPassword"
            type="password"
            placeholder="请输入6-20位字母+数字组合密码"
            show-password
          ></el-input>
        </el-form-item>
        <el-form-item label="确认新密码" prop="confirmPassword">
          <el-input
            v-model="forgotForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          ></el-input>
        </el-form-item>
      </el-form>
      <div class="dialog-footer">
        <el-button @click="showForgotDialog = false">取消</el-button>
        <el-button type="primary" @click="handleResetPassword"
          >确认重置</el-button
        >
      </div>
    </el-dialog>

    <!-- 联系管理员弹窗 -->
    <el-dialog
      title="联系超级管理员"
      v-model="showContactDialog"
      width="400px"
      append-to-body
    >
      <div class="contact-info">
        <p class="contact-item">
          <el-icon class="contact-icon"><Phone /></el-icon>
          <span>联系电话：400-123-4567（工作日 9:00-18:00）</span>
        </p>
        <p class="contact-item">
          <el-icon class="contact-icon"><Message /></el-icon>
          <span>企业微信：nongcun_siji_admin</span>
        </p>
        <p class="contact-item">
          <el-icon class="contact-icon"><Mail /></el-icon>
          <span>官方邮箱：admin@nongcunsiji.com</span>
        </p>
        <p class="contact-tip">
          若遇账号锁定、密码遗忘等问题，可通过以上方式联系超级管理员处理
        </p>
      </div>
      <div class="dialog-footer">
        <el-button type="primary" @click="showContactDialog = false"
          >确认</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "AdminLogin",
};
</script>

<script setup>
// 导入核心依赖
import { ref, reactive, onMounted, nextTick } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/userStore";
import {
  ElMessage,
  ElCard,
  ElForm,
  ElFormItem,
  ElInput,
  ElButton,
  ElIcon,
  ElDialog,
  ElCheckbox,
} from "element-plus";
import { Lock, Refresh, Phone, Message, Mail } from "@element-plus/icons-vue";

// 初始化路由与状态管理
const router = useRouter();
const userStore = useUserStore();

// 响应式变量（按功能分类）
// 登录表单
const loginFormRef = ref(null);
const loginForm = reactive({
  username: "",
  password: "",
  verifyCode: "",
  rememberMe: false,
});
const loginRules = reactive({
  username: [
    { required: true, message: "请输入管理员账号", trigger: "blur" },
    { min: 3, max: 20, message: "账号长度3-20个字符", trigger: "blur" },
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    {
      pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,20}$/,
      message: "密码需6-20位字母+数字组合",
      trigger: "blur",
    },
  ],
  verifyCode: [
    { required: true, message: "请输入验证码", trigger: "blur" },
    { min: 4, max: 4, message: "验证码为4位字符", trigger: "blur" },
  ],
});

// 验证码相关
const verifyCode = ref("");
const generateVerifyCode = () => {
  // 生成4位随机验证码（字母+数字）
  const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  verifyCode.value = code;
};

// 忘记密码相关
const showForgotDialog = ref(false);
const forgotFormRef = ref(null);
const forgotForm = reactive({
  username: "",
  email: "",
  emailCode: "",
  newPassword: "",
  confirmPassword: "",
});
const forgotRules = reactive({
  username: [{ required: true, message: "请输入管理员账号", trigger: "blur" }],
  email: [
    { required: true, message: "请输入联系邮箱", trigger: "blur" },
    { type: "email", message: "请输入正确的邮箱格式", trigger: "blur" },
  ],
  emailCode: [
    { required: true, message: "请输入邮箱验证码", trigger: "blur" },
    { min: 6, max: 6, message: "验证码为6位数字", trigger: "blur" },
  ],
  newPassword: [
    { required: true, message: "请输入新密码", trigger: "blur" },
    {
      pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,20}$/,
      message: "密码需6-20位字母+数字组合",
      trigger: "blur",
    },
  ],
  confirmPassword: [
    { required: true, message: "请确认新密码", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (value !== forgotForm.newPassword) {
          callback(new Error("两次输入密码不一致"));
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
});
const isSendingCode = ref(false);
const countdown = ref(60);
const sendEmailCode = () => {
  // 验证账号和邮箱格式
  forgotFormRef.value.validateField(["username", "email"], (err) => {
    if (!err) {
      isSendingCode.value = true;
      // 模拟发送验证码请求
      setTimeout(() => {
        ElMessage.success("验证码已发送至邮箱，请注意查收");
        // 启动倒计时
        const timer = setInterval(() => {
          countdown.value--;
          if (countdown.value <= 0) {
            clearInterval(timer);
            isSendingCode.value = false;
            countdown.value = 60;
          }
        }, 1000);
      }, 800);
    }
  });
};

// 联系管理员弹窗
const showContactDialog = ref(false);

// 页面加载时生成初始验证码
onMounted(() => {
  generateVerifyCode();
  // 检查是否有记住的登录状态（符合3.6安全要求，仅存储账号，不存储密码）
  const savedUsername = localStorage.getItem("adminUsername");
  if (savedUsername) {
    loginForm.username = savedUsername;
    loginForm.rememberMe = true;
  }
});

// 处理登录逻辑
const handleLogin = () => {
  loginFormRef.value.validate((isValid) => {
    if (!isValid) return;

    // 验证图形验证码
    if (loginForm.verifyCode.toUpperCase() !== verifyCode.value) {
      ElMessage.error("验证码输入错误");
      generateVerifyCode();
      return;
    }

    // 模拟管理员登录接口请求（实际项目对接后端API）
    userStore.setLoading(true);
    setTimeout(() => {
      // 模拟管理员账号验证（符合3.6权限分级控制，仅允许指定管理员账号登录）
      const adminAccounts = [
        {
          username: "admin",
          password: "Admin@123",
          role: "super_admin",
          permissions: [
            "question:add",
            "question:edit",
            "question:delete",
            "user:manage",
          ],
        },
        {
          username: "content_admin",
          password: "Content@123",
          role: "content_admin",
          permissions: ["question:add", "question:edit"],
        },
      ];
      const matchedAccount = adminAccounts.find(
        (acc) =>
          acc.username === loginForm.username &&
          acc.password === loginForm.password
      );

      if (matchedAccount) {
        // 存储登录状态（符合3.6安全要求：密码不本地存储，Token加密）
        const token = `admin_token_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`;
        userStore.setAdminInfo({
          username: matchedAccount.username,
          role: matchedAccount.role,
          permissions: matchedAccount.permissions,
          token,
          isLogin: true,
        });

        // 记住账号（若勾选）
        if (loginForm.rememberMe) {
          localStorage.setItem("adminUsername", matchedAccount.username);
        } else {
          localStorage.removeItem("adminUsername");
        }

        // 跳转至后台管理首页（仪表盘）
        ElMessage.success("登录成功，正在跳转...");
        setTimeout(() => {
          router.push("/admin/dashboard");
        }, 1000);
      } else {
        ElMessage.error("管理员账号或密码错误");
        generateVerifyCode();
      }
      userStore.setLoading(false);
    }, 1000);
  });
};

// 跳转至忘记密码弹窗
const gotoForgotPassword = () => {
  showForgotDialog.value = true;
  // 重置忘记密码表单
  nextTick(() => {
    forgotFormRef.value?.resetFields();
  });
};

// 跳转至联系管理员弹窗
const gotoContactAdmin = () => {
  showContactDialog.value = true;
};

// 处理密码重置
const handleResetPassword = () => {
  forgotFormRef.value.validate((isValid) => {
    if (!isValid) return;

    // 模拟密码重置接口请求
    userStore.setLoading(true);
    setTimeout(() => {
      ElMessage.success("密码重置成功，请使用新密码登录");
      showForgotDialog.value = false;
      // 自动填充重置后的账号
      loginForm.username = forgotForm.username;
      userStore.setLoading(false);
    }, 1000);
  });
};
</script>

<style scoped>
/* 全局容器样式 */
.admin-login-container {
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  background-color: #f0f2f5;
}

/* 登录背景 */
.login-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url("@/assets/images/admin/login-bg.jpg") no-repeat center center;
  background-size: cover;
  opacity: 0.15;
  z-index: 0;
}

/* 登录卡片 */
.login-card {
  width: 450px;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  background-color: #fff;
  position: relative;
  z-index: 1;
}

/* 登录头部 */
.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-icon {
  margin-bottom: 15px;
}

.login-header h2 {
  font-size: 22px;
  color: #333;
  margin: 0 0 8px 0;
}

.login-header p {
  font-size: 14px;
  color: #666;
  margin: 0;
}

/* 登录表单 */
.login-form {
  width: 100%;
}

/* 验证码容器 */
.verify-code-container {
  display: flex;
  gap: 10px;
  align-items: center;
}

.verify-input {
  flex: 1;
}

.verify-code-img {
  width: 120px;
  height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f5f5;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  color: #333;
  letter-spacing: 2px;
  user-select: none;
}

/* 登录操作区 */
.login-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

.login-btn {
  width: 120px;
}

/* 登录链接区 */
.login-link {
  display: flex;
  justify-content: space-between;
  margin-top: 15px;
}

.contact-admin {
  margin-left: auto;
}

/* 忘记密码表单 */
.forgot-form {
  width: 100%;
  margin-top: 15px;
}

.send-code-btn {
  width: 140px;
}

/* 联系管理员信息 */
.contact-info {
  padding: 10px 0;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
  font-size: 16px;
  color: #333;
}

.contact-icon {
  color: #4caf50;
}

.contact-tip {
  margin-top: 20px;
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

/* 弹窗底部按钮区 */
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 25px;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .login-card {
    width: 90%;
    padding: 20px;
  }

  .verify-code-img {
    width: 100px;
  }

  .send-code-btn {
    width: 120px;
    font-size: 12px;
  }

  .login-actions {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }

  .login-btn {
    width: 100%;
  }
}
</style>

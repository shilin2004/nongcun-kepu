import { createRouter, createWebHistory } from "vue-router";
import FarmHome from "../views/Home/FarmHome.vue";
import SeasonalList from "../views/Seasonal/SeasonalList.vue";
import MultimediaLibrary from "../views/Media/MultimediaLibrary.vue";
import GameModule from "../views/Game/GameModule.vue";
import QuizModule from "../views/Quiz/QuizModule.vue";
import AdminLogin from "../views/Admin/AdminLogin.vue";
import AdminLayout from "../views/Admin/AdminLayout.vue";
import AdminDashboard from "../views/Admin/AdminDashboard.vue";
import UserCenter from "@/views/UserCenter.vue";

const routes = [
  {
    path: "/",
    name: "FarmHome",
    component: FarmHome,
  },
  {
    path: "/seasonal",
    name: "SeasonalList",
    component: SeasonalList,
    props: true,
  },
  {
    path: "/media-library",
    name: "MultimediaLibrary",
    component: MultimediaLibrary,
    meta: {
      title: "农村四季科普 - 多媒体内容库",
    },
  },
  {
    path: "/game",
    name: "GameModule",
    component: GameModule,
    meta: {
      title: "农村四季科普 - 互动小游戏",
    },
  },
  {
    path: "/quiz",
    name: "QuizModule",
    component: QuizModule,
    meta: {
      title: "农村四季科普 - 知识问答与测验",
    },
  },
  {
    path: "/admin/login",
    name: "AdminLogin",
    component: AdminLogin,
    meta: {
      title: "后台管理 - 管理员登录",
      requireAuth: false, // 登录页无需权限
    },
  },
  {
    path: "/admin",
    name: "AdminLayout",
    component: AdminLayout,
    redirect: "/admin/dashboard",
    meta: {
      title: "后台管理系统",
      requireAuth: true,
      role: ["super_admin", "content_admin"], // 仅允许指定角色访问
    },
    children: [
      {
        path: "dashboard",
        name: "AdminDashboard",
        component: AdminDashboard,
        meta: { title: "后台管理 - 仪表盘" },
      },
      // 已有的题库管理路由...
      {
        path: "question-bank",
        name: "QuestionBankManager",
        component: () => import("../views/Admin/QuestionBankManager.vue"),
        meta: {
          title: "后台管理 - 题库管理",
          permissions: ["question:add", "question:edit", "question:delete"], // 按钮级权限控制
        },
      },
    ],
  },
  {
    path: "/user-center",
    name: "UserCenter",
    component: UserCenter,
    meta: { title: "个人中心" },
  },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

export default router;

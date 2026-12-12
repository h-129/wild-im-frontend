import {createRouter, createWebHashHistory} from 'vue-router'
import Main from '@/layout/main/index.vue'

const routes = [
    {
        path: '/',
        name: 'Main',
        component: Main,
        redirect: '/chat',
        children: [
            {
                path: 'chat',
                name: 'Chat',
                component: () => import('@/views/chat/index.vue'),
                meta: {title: '聊天'},
                children: [
                    {
                        path: 'detail',
                        name: 'ConversationDetail',
                        component: () => import('@/views/chat/ConversationDetail.vue'),
                        meta: {title: '会话详情'}
                    }
                ]
            },
            {
                path: 'contact',
                name: 'Contact',
                component: () => import('@/views/contact/index.vue'),
                meta: {title: '联系人'},
                children: [
                    {
                        path: 'friend',
                        name: 'FriendDetail',
                        component: () => import('@/views/contact/ContactDetail.vue'),
                        meta: {title: '好友详情'}
                    },
                    {
                        path: 'group',
                        name: 'GroupDetail',
                        component: () => import('@/views/contact/GroupDetail.vue'),
                        meta: {title: '群组详情'}
                    }
                ]
            }
        ]
    },
    {
        path: '/auth',
        name: 'Auth',
        component: () => import('@/views/login/AuthLayout.vue'),
        redirect: '/auth/login',
        children: [
            {
                path: 'login',
                name: 'Login',
                component: () => import('@/views/login/LoginView.vue'),
                meta: {title: '登录'}
            },
            {
                path: 'register',
                name: 'Register',
                component: () => import('@/views/login/RegisterView.vue'),
                meta: {title: '注册'}
            }
        ]
    },
    {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: () => import('@/views/error/index.vue'),
        meta: {title: '404'}
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})

export default router

/**
 * 群组VO
 */
export interface GroupVo {
    /** 群组ID */
    id: number
    /** 关联的群聊会话ID */
    conversationId: number
    /** 群原始名称 */
    name: string
    /** 当前用户对该群的备注 */
    remark?: string
    /** 前端列表最终展示名称（优先群备注，无备注则群名称） */
    displayName: string
    /** 群头像 */
    avatar?: string
    /** 群公告 */
    notice?: string
    /** 群状态 */
    status: string
    /** 当前用户在群内的角色 */
    role: string
    /** 群成员总人数 */
    memberCount: number
    /** 当前用户入群时间 */
    joinTime: string
}

/** 群成员角色 */
export type GroupRole = 'OWNER' | 'ADMIN' | 'MEMBER'

/** 群成员信息 */
export interface GroupMemberVo {
    userId: number
    nickname: string
    avatar?: string
    role: GroupRole
}

/** 群聊详情 */
export interface GroupDetailVo {
    id: number
    name: string
    avatar?: string
    memberCount: number
    notice?: string
    ownerName: string
    myGroupNickname?: string // 当前用户在群内的备注
    myRole?: GroupRole // 当前用户在群内的角色
    createTime: string
    previewMembers: GroupMemberVo[]
}
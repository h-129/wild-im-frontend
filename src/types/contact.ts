/**
 * 联系人VO
 *在联系人列表中显示的联系人信息
 */
export interface ContactVo {
    id: number, //联系人id
    contactId: number, //联系人关系表id
    contactNickname: string,
    contactRemark: string,
    contactAvatar: string,
}

/**
 * 联系人详情 VO
 */
export interface ContactDetailVo {
    /** 联系人ID */
    id: string | number
    /** 账号 */
    username: string
    /** 真实姓名 */
    realName?: string
    /** 昵称 */
    nickname: string
    /*个性签名*/
    motto?: string
    /** 性别 (0:未知, 1:男, 2:女) */
    sex: number
    /** 省 */
    province?: string
    /** 市 */
    city?: string
    /** 国家 */
    country?: string
    /** 头像 */
    avatar?: string
    /** 地址 */
    address?: string
    /** 状态 (DEFAULT:正常, BLACK:拉黑) */
    status: string
    /** 联系人备注 */
    remark?: string
    /** 创建时间 */
    createTime?: string
}

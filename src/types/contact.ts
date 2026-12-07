/**
 * 联系人VO
 */
export interface ContactVo {
    id: number, //联系人id
    contactId: number, //联系人关系表id
    contactNickname: string,
    contactRemark: string,
    contactAvatar: string,
}
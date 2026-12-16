import request from "@/utils/request";
import type {Result} from "@/types/request";
import type {GroupVo, GroupDetailVo} from "@/types/group";
//获取群组列表接口
export const getJoinedGroupListApi = (): Promise<Result<GroupVo[]>> => {
    return request<any, Result<GroupVo[]>>({
        url: '/group/list',
        method: 'get',
    })
}
//获取群组详情接口
export const getGroupDetailApi = (groupId: number): Promise<Result<GroupDetailVo>> => {
    return request<any, Result<GroupDetailVo>>({
        url: `/group/detail/${groupId}`,
        method: 'get',
    })
}

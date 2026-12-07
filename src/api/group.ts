import request from "@/utils/request";
import type {Result} from "@/types/request";
import type {GroupVo} from "@/types/group";
//获取群组列表接口
export const getJoinedGroupListApi = (): Promise<Result<GroupVo[]>> => {
    return request<any, Result<GroupVo[]>>({
        url: '/group/joined',
        method: 'get',
    })
}
import request from '@/utils/request';
import type {Result} from "@/types/request";
import type {ContactVo} from "@/types/contact";
//获取联系人列表接口
export const getContactListApi = (): Promise<Result<ContactVo[]>> => {
    return request<any, Result<ContactVo[]>>({
        url: "/contact/list",
        method: "get",
    })
}
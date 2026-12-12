import request from '@/utils/request';
import type {Result} from "@/types/request";
import type {ContactVo, ContactDetailVo} from "@/types/contact";
//获取联系人列表接口
export const getContactListApi = (): Promise<Result<ContactVo[]>> => {
    return request<any, Result<ContactVo[]>>({
        url: "/contact/list",
        method: "get",
    })
}
//获取联系人详情接口
export const getContactDetailApi = (id: string | number): Promise<Result<ContactDetailVo>> => {
    return request<any, Result<ContactDetailVo>>({
        url: `/contact/detail/${id}`,
        method: "get",
    })
}

import type {ContactVo} from "@/types/contact";
import {getContactListApi} from "@/api/contact";
//联系人列表
const contactList = ref<ContactVo[]>([])
const loading = ref(false)
let loaded = false //是否加载完成
//请求联系人列表
const fetchContactList = async (forceRefresh: boolean = false) => {
    //如果已加载且不强制刷新，直接返回
    if (loaded && !forceRefresh) return
    if (loading.value) return //如果正在加载中，直接返回
    try {
        loading.value = true
        const res = await getContactListApi()
        contactList.value = res.data || []
        loaded = true
    } catch (e) {
        console.error(e)
    } finally {
        loading.value = false
    }
}
//重置联系人列表
const resetContactList = () => {
    loaded = false
    contactList.value = []
}
export const useContact = () => {
    return {
        contactList,
        loading,
        fetchContactList,
        resetContactList
    }
}

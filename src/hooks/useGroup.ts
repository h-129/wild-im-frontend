import type {GroupVo} from "@/types/group";
import {getJoinedGroupListApi} from "@/api/group";
//群组列表
const groupList = ref<GroupVo[]>([])
const loading = ref(false)
let loaded = false //是否加载完成
//请求群组列表
const fetchGroupList = async (forceRefresh: boolean = false) => {
    //如果已加载且不强制刷新，直接返回
    if (loaded && !forceRefresh) return
    if (loading.value) return //如果正在加载中，直接返回
    try {
        loading.value = true
        const res = await getJoinedGroupListApi()
        groupList.value = res.data || []
        loaded = true
    } catch (e) {
        console.error(e)
    } finally {
        loading.value = false
    }
}
//重置群组列表
const resetGroupList = () => {
    loaded = false
    groupList.value = []
}
export const useGroup = () => {
    return {
        groupList,
        loading,
        fetchGroupList,
        resetGroupList
    }
}

import type {AxiosResponse} from "axios";
import api from "../interceptor/axios.ts";


const baseUrl = import.meta.env.VITE_API_BASE_URL;

export interface AppoinmentsStatistic{
        total: number,
        scheduled: number;
        confirmed: number;
        completed: number;
        cancelled: number;
        todayCount: number;
        weekCount: number;
        monthCount: number;
        upcomingCount: number;
        activeDoctors:number;

}
export interface StatListResponse {
    success: boolean;
    data: AppoinmentsStatistic;

}
export const getAllStat = async (): Promise<StatListResponse> => {
    const response: AxiosResponse<StatListResponse> = await api.get(`${baseUrl}appointments/stats/overview`);
    return response.data;
};

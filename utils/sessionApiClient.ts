import axios from "axios";
import { axiosResponseBody } from "./common";

export const sessionApiClient = {
    check: (email: string) =>
        axios.post(`api/session/check`, { values: { email } }).then(axiosResponseBody),
    signIn: (profile: any) =>
        axios.post(`api/session/signin`, { values: profile }).then(axiosResponseBody),
    
}
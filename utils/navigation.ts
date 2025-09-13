// import { useNavigation } from '@react-navigation/native';

// export const useNavigation = () => {
//   const router = useRouter();

//   const navigate = (path: string, params?: Record<string, string>) => {
//     let url = path;
//     if (params) {
//       const queryParams = new URLSearchParams(params).toString();
//       url += `?${queryParams}`;
//     }
//     router.push(url);
//   };

//   const goBack = () => {
//     router.back();
//   };

//   return { navigate, goBack };
// };
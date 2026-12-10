import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
// import tasksReducer from './slices/tasksSlice';
// import attendanceReducer from './slices/attendanceSlice';
// import workloadReducer from './slices/workloadSlice';
// import notificationsReducer from './slices/notificationsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    // tasks: tasksReducer,
    // attendance: attendanceReducer,
    // workload: workloadReducer,
    // notifications: notificationsReducer,
  },
});

export default store;
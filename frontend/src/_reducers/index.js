import { combineReducers } from "redux";
import session from "./session.reducer";
import request from "./request.reducer";
import notice from "./notice.reducer";
import service from "./service.reducer";
// Use the initialState as a default value

const rootReducer = combineReducers({
  session,
  request,
  notice,
  service,
});

export default rootReducer;
import { SERVICE } from "../_constants";
const serviceaction = {
  save(data) {
    return (dispatch) => {
      dispatch({ type: SERVICE.SET, data });
    };
  },
};
export default serviceaction

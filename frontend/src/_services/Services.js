import axios from "axios";
import Qs from "qs";
import helpers from "../_helpers";
// import Cookies from 'universal-cookie';
// const cookies = new Cookies();

export default class Services {
  constructor(init) {
    this._lang = init.lang
    this._name = "ROOT";
    this.token = init?.token;
    this.baseURL = init?.baseURL;
    this.timeout = init?.timeout || 100000;
    this.endSession = init?.logout;
    this._initializer = init;
    this.headers = helpers.headers(init?.token);
    this.isFetching = false;
    // axios global config
    this.axiosConfig = {
      headers: this?.headers,
      baseURL: this?.baseURL,
      timeout: this?.timeout,
      paramsSerializer: function (params) {
        return Qs.stringify(params, { arrayFormat: "brackets" });
      }
    };
    this.setupAxios();

    this.decoratorMessage = `${this._name}::SERVICE ERROR`;

    return this;
  }

  setupAxios() {
    // let csrfToken = cookies.get('crumb');
    // this.axiosConfig.headers = {...this.axiosConfig.headers,"X-CSRF-Token":csrfToken}
    this.source = axios.CancelToken.source();
    let test = axios.create({
      ...this.axiosConfig,
      cancelToken: this.source.token,
    });
    // test.interceptors.request.use(
    //   async (config) => {
    //     if (!cookies.get('crumb')) {
    //       await axios(`${this.baseURL}/gettoken/`, {
    //         method: "GET",
    //       })
    //     }
    //     let csrfToken = cookies.get('crumb');
    //     return { ...config, headers: { ...config.headers, "X-CSRF-Token": csrfToken } };
    //   },
    //   (error) => {
    //     return Promise.reject(error);
    //   }
    // );
    this.axios = test;
  }

  // ================ OUR TOKEN AND HEADER ===============
  getHeaders = () => this.headers;
  getToken = () => this.token;

  /**
   * @method
   * @param {String | "request has been canceled"} message
   * @returns {String}
   */
  abort = (message = "Request cancelled. Reload page") => {
    this.source.cancel(message.toString());
    this.setupAxios();
  };

  setDecoratorMessage(message) {
    this.decoratorMessage = message;
  }

  /**
   * @method - Request handler decorator
   * @param {Function} request - Request Callback
   * @returns
   */
  decorate = async function (request) {
    let result = { message: "", data: null, error: null, networkError: false };
    this.isFetching = true;
    try {
      let response = await request();
      let { data } = response;
      return { ...result, data };
    } catch (error) {
      let resp = {};
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        // console.log(error.response.data);
        // console.log({'response Error':error.response})
        if (error.response.status === 401) {
          this.endSession(true);
        }
        resp = { message: "Error in  response", ...error.response.data };
      } else if (error.request) {
        // The request was made but no response was received
        // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
        // http.ClientRequest in node.js
        // console.log(error.request);
        resp = {
          message:  this._lang ==='ko' ? "인터넷 소켓 연결이 불안정 합니다."  : "Encountered network error!",
          ...error.request.data,
          networkError: true,
        };
      }
      return { ...result, error: resp };
    } finally {
      this.isFetching = false;
    }
  };
}

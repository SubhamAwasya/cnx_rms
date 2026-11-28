import Services from "./Services";
export class AuthService extends Services {
  constructor(init) {
    super(init);
    this._name = "AUTH";
    return this;
  }

  login = async (data) => {
    return await this.decorate(
      async () =>
        await this.axios("/auth/login", {
          method: "POST",
          data,
        })
    );
  };

  logout = async () => {
    return await this.decorate(
      async (data = {}) =>
        await this.axios("/auth/logout", {
          method: "POST",
          data
        })
    );
  };

 
}
export default AuthService;

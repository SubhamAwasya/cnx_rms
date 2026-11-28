import Services from "./Services";
export class AdminServices extends Services {
  constructor(init) {
    super(init);
    this._name = "Admin";
    return this;
  }

  generatePot = async (data) => {
    return await this.decorate(
      async () =>
        await this.axios("/generate/pot", {
          method: "POST",
          data,
        })
    );
  };

  changePassword = async (data) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/change/password", {
          method: "POST",
          data,
        })
    );
  };

  potHistory =  async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/admin/pot/list", {
          method: "GET",
          params,
        })
    );
  };

  errorLog = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/error-log/list", {
          method: "GET",
          params,
        })
    );
  };

  loginHistory = async (params) => {
    return await this.decorate(
      async () =>
        await this.axios("/agent/login-log/list", {
          method: "GET",
          params,
        })
    );
  };

  adminGameList = async(params)=>{
    return await this.decorate(
      async () =>
        await this.axios("/admin/game-lsit", {
          method: "GET",
          params
        })
    );
  }

  gameStatusUpdate = async(data)=>{
    return await this.decorate(
      async () =>
        await this.axios("/admin/update-game-status", {
          method: "POST",
          data
        })
    );
  }

  adminPlayGame = async(params)=>{
    return await this.decorate(
      async () =>
        await this.axios("/admin/play-game", {
          method: "GET",
          params
        })
    );
  }

  addNewSlotGames = async(data)=>{
    return await this.decorate(
      async () =>
        await this.axios("/admin/add-new-slot-game", {
          method: "POST",
          data
        })
    );
  }

  addNewLiveGames = async(data)=>{
    return await this.decorate(
      async () =>
        await this.axios("/admin/add-new-live-game", {
          method: "POST",
          data
        })
    );
  }

  userHoldings = async(params)=>{
    return await this.decorate(
      async () =>
        await this.axios("agent/user-holdings", {
          method: "GET",
          params
        })
    );
  }

  updateBalNoficiationamount = async(data)=>{
    return await this.decorate(
      async () =>
        await this.axios("/agent/notification-amount", {
          method: "PUT",
          data
        })
    );
  }


}
export default AdminServices;
